#!/usr/bin/env node
/**
 * Generates worker/seoCatalog.ts from the project's real data files.
 *
 * The catalog is the single source the Worker uses for:
 *  - the dynamic /sitemap.xml (every real detail page, nothing invented),
 *  - per-route Arabic + English (/en) title/description/OG/JSON-LD meta,
 *  - crawlable fallback text inside the SPA shell,
 *  - the Sobek AI entity catalog (so the coach never denies a champion or
 *    agent that exists on the site, e.g. Locke, Miks, Hush, Norra).
 *
 * Re-run after any data change:  node scripts/build-seo-catalog.mjs
 * Norra is Wild Rift-exclusive and currently has stats/patch data but no
 * champion page (no profile/build data), so she is entity-only here and is
 * added to the sitemap automatically once page-backed data exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const moduleCache = new Map();

function loadTsModule(relPath) {
  const absPath = path.resolve(ROOT, relPath);
  if (moduleCache.has(absPath)) return moduleCache.get(absPath).exports;
  if (absPath.endsWith('.json')) {
    const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    const mod = { exports: { default: parsed, ...parsed } };
    moduleCache.set(absPath, mod);
    return mod.exports;
  }
  const src = fs.readFileSync(absPath, 'utf8');
  let js = stripTypeScriptTypes(src, { mode: 'transform', sourceUrl: absPath });
  js = js
    .replace(/^\s*import\s+type\s+[^;]+;?/gm, '')
    .replace(/^\s*import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2");')
    .replace(/^\s*import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/gm, (_, names, spec) => {
      const mapped = names.replace(/\btype\s+/g, '').replace(/\b(\w+)\s+as\s+(\w+)\b/g, '$1: $2');
      return `const {${mapped}} = require("${spec}");`;
    })
    .replace(/^\s*import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2").default || require("$2");')
    .replace(/^\s*import\s+['"][^'"]+['"];?/gm, '')
    .replace(/^\s*export\s+(const|let|var|function|async\s+function|class)\s+/gm, '$1 ')
    .replace(/^\s*export\s+\{[^}]+\};?/gm, '')
    .replace(/^\s*export\s+default\s+/gm, 'exports.default = ');
  const mod = { exports: {} };
  moduleCache.set(absPath, mod);
  const exportNames = [];
  for (const m of src.matchAll(/^\s*export\s+(?:const|let|var|async\s+function|function|class)\s+(\w+)/gm)) exportNames.push(m[1]);
  const exportFooter = exportNames.map((n) => `if (typeof ${n} !== 'undefined') exports.${n} = ${n};`).join('\n');
  const dir = path.dirname(absPath);
  const localRequire = (spec) => {
    if (spec.startsWith('.')) {
      const candidate = path.resolve(dir, spec);
      for (const cand of [candidate + '.ts', candidate + '.json', candidate]) {
        if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return loadTsModule(path.relative(ROOT, cand));
      }
      return {};
    }
    return require(spec);
  };
  const fn = new vm.Script(
    `(function(exports, require, module, __filename, __dirname) {\n${js}\n${exportFooter}\n})`,
    { filename: absPath }
  );
  fn.runInThisContext()(mod.exports, localRequire, mod, absPath, dir);
  return mod.exports;
}

const { LOL_CHAMPION_DATA, WR_CHAMPION_DATA } = loadTsModule('src/data/championLiveData.ts');
const { RUNETERRA_ARCHIVE_CHAMPIONS } = loadTsModule('src/data/runeterraArchive.ts');
const { RUNETERRA_REGIONS } = loadTsModule('src/data/championLoreData.ts');
const { WILD_RIFT_PROFILES } = loadTsModule('src/data/wildRiftAbilities.ts');
const { WR_CHAMPION_STATS } = loadTsModule('src/data/championStatsData.ts');
const { CHAMPION_HISTORY_META, VALORANT_HISTORY_META, WILD_RIFT_OFFICIAL_SLUGS } =
  loadTsModule('src/data/patchHistoryData.ts');
const { VALORANT_SETUPS, VALORANT_ROSTERS } = loadTsModule('src/data/valorantData.ts');
const { TOURNAMENTS_DATA } = loadTsModule('src/data/tournamentsData.ts');
const { INITIAL_CREATORS } = loadTsModule('src/data/creatorsData.ts');
const { LOL_ITEMS_AR, WR_ITEMS_AR } = loadTsModule('src/data/itemDescriptionsAr.ts');
const { WILD_RIFT_ALL_ITEMS } = loadTsModule('src/data/wildRiftAllItems.ts');
const { WR_ITEM_AR_NAMES } = loadTsModule('src/data/wildRiftItems.ts');
const { MOBA_BUILDS } = loadTsModule('src/data/buildsData.ts');

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
// Data has duplicated "أيونيا (أيونيا)" style names; collapse "X (X)".
const dedupeName = (s) => clean(s).replace(/^(.+?)\s*\(\1\)$/, '$1');
const clip = (s, n) => {
  const t = clean(s);
  return t.length <= n ? t : `${t.slice(0, n - 1).trim()}…`;
};
const champImage = (id) =>
  fs.existsSync(path.join(ROOT, 'public/champs', `${id}.webp`)) ? `/champs/${id}.webp` : '/logo.png';

// Arabic champion names + region from the lore archive (keyed by display name).
const archiveById = new Map();
for (const story of Object.values(RUNETERRA_ARCHIVE_CHAMPIONS || {})) {
  if (story?.id) archiveById.set(story.id, story);
}
const regionAr = (regionId) => dedupeName(RUNETERRA_REGIONS?.[regionId]?.nameAr || regionId || '');
const champAr = (id) => dedupeName(archiveById.get(id)?.nameAr || id);

// Lore story files on disk (ar/en/de) — page-backed lore champions.
const storyDir = path.join(ROOT, 'public/lore-stories');
const storyIds = fs.existsSync(storyDir)
  ? [...new Set(fs.readdirSync(storyDir).filter((f) => f.endsWith('.ar.json')).map((f) => f.replace(/\.ar\.json$/, '')))]
  : [];

const entries = [];
const seen = new Set();

// og:image must be a real, fetchable URL. Team crests stored as data: URIs
// (or placeholder tokens) produced broken "https://sobekgg.comdata:..."
// share images, so anything that is not a site path or https URL falls back
// to the logo.
const safeImage = (image) =>
  typeof image === 'string' && (image.startsWith('/') || image.startsWith('https://')) ? image : '/logo.png';

// Real pixel size of a local public image, parsed from its header, so the
// Worker can declare truthful og:image dimensions instead of a blanket
// 512x512. Unknown/external images get no dimensions at all.
function imageSize(image) {
  if (!image.startsWith('/')) return null;
  const file = path.join(ROOT, 'public', image);
  if (!fs.existsSync(file)) return null;
  try {
    const buf = fs.readFileSync(file).subarray(0, 65536);
    if (buf.length > 24 && buf.toString('ascii', 1, 4) === 'PNG') {
      return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
    }
    if (buf.length > 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const fmt = buf.toString('ascii', 12, 16);
      if (fmt === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
      if (fmt === 'VP8L') {
        const b = buf.readUInt32LE(21);
        return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
      }
      if (fmt === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    }
    if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let off = 2;
      while (off + 9 < buf.length) {
        if (buf[off] !== 0xff) break;
        const marker = buf[off + 1];
        const len = buf.readUInt16BE(off + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return [buf.readUInt16BE(off + 7), buf.readUInt16BE(off + 5)];
        }
        off += 2 + len;
      }
    }
  } catch { /* dimensions are optional */ }
  return null;
}

// Truthful lastmod: the last commit date of the data file(s) behind a page
// kind. No date is emitted when git cannot answer; never fabricate one.
const LASTMOD_SOURCES = {
  home: ['index.html'], hub: ['src/App.tsx'], tool: ['src/App.tsx'], page: ['src/App.tsx'],
  'lol-champion': ['src/data/championLiveData.ts'],
  'wr-champion': ['src/data/championLiveData.ts', 'src/data/wildRiftAbilities.ts'],
  'lore-region': ['src/data/championLoreData.ts'],
  'lore-champion': ['src/data/runeterraArchive.ts'],
  'valorant-agent': ['src/data/valorantData.ts'],
  'lol-item': ['src/data/itemDescriptionsAr.ts'],
  'wr-item': ['src/data/wildRiftAllItems.ts', 'src/data/itemDescriptionsAr.ts'],
  tournament: ['src/data/tournamentsData.ts'],
  team: ['src/data/creatorsData.ts'], creator: ['src/data/creatorsData.ts'],
};
const lastmodCache = new Map();
function lastmodFor(kind, pathname) {
  const files = [...(LASTMOD_SOURCES[kind] || [])];
  if (kind === 'lore-champion') {
    const id = pathname.split('/').pop();
    files.push(`public/lore-stories/${id}.ar.json`);
  }
  const key = files.join('|');
  if (!lastmodCache.has(key)) {
    let date = '';
    try {
      date = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: ROOT, encoding: 'utf8' }).trim();
    } catch { date = ''; }
    lastmodCache.set(key, /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '');
  }
  return lastmodCache.get(key);
}

function add(pathname, title, description, kind, image = '/logo.png', body = '', enTitle = '', enDescription = '') {
  if (seen.has(pathname)) return;
  seen.add(pathname);
  const img = safeImage(image);
  const size = imageSize(img);
  const entry = {
    p: pathname,
    t: clip(title, 95),
    d: clip(description, 175),
    k: kind,
    i: img,
    b: clip(body || description, 600),
  };
  if (enTitle) entry.et = clip(enTitle, 95);
  if (enDescription) entry.ed = clip(enDescription, 175);
  if (size && size[0] > 0 && size[1] > 0) { entry.w = size[0]; entry.h = size[1]; }
  const lastmod = lastmodFor(kind, pathname);
  if (lastmod) entry.m = lastmod;
  entries.push(entry);
}

// ---- Static / hub / tool pages (real App routes) ----
const STATIC = [
  ['/', 'SOBEK GG | سوبك GG — منصة الرياضات الإلكترونية العربية', 'منصة عربية للرياضات الإلكترونية: أدلة أبطال LoL PC ووايلد ريفت وعملاء فالورانت، البيلدات والأدوات والبطولات والمباريات وصناع المحتوى وقصص رونتيرا.', 'home', '/hero/wild-rift-card.webp'],
  ['/sobek-ai', 'سوبك AI — مدربك الذكي في SOBEK GG', 'اسأل سوبك AI عن البيلدات والرونز والكاونترز والمباريات القادمة في LoL PC ووايلد ريفت وفالورانت، بإجابات مبنية على بيانات الموقع.', 'tool', '/logo.png'],
  ['/wild-rift/all', 'أبطال وايلد ريفت وبيلداتهم | SOBEK GG', 'كل أبطال وايلد ريفت بالبيلدات والأدوات والرونز والتعاويذ ونصائح اللعب بكل بطل وضده.', 'hub', '/hero/wild-rift-card.webp'],
  ['/lol-pc/all', 'أبطال LoL PC وبيلداتهم | SOBEK GG', 'كل أبطال ليج أوف ليجيندز بالبيلدات والرونز والمهارات والمواجهات وقصصهم الكاملة.', 'hub', '/champs/Ahri.webp'],
  ['/valorant', 'عملاء وأسلحة وخرائط فالورانت | SOBEK GG', 'دليل فالورانت بالعربي: العملاء وقدراتهم، الأسلحة وضررها، الخرائط، إعدادات التصويب والتريكات.', 'hub', '/hero/zaahen-card.webp'],
  ['/valorant/agents', 'عملاء فالورانت وقدراتهم | SOBEK GG', 'كل عملاء فالورانت بأدوارهم وقدراتهم ولود آوت الشراء ونصائح اللعب بكل عميل.', 'hub', '/hero/zaahen-card.webp'],
  ['/valorant/weapons', 'أسلحة فالورانت وأسعارها وضررها | SOBEK GG', 'كل أسلحة فالورانت بالسعر والضرر على الرأس والجسم ومعدل الإطلاق وحجم الخزنة.', 'hub', '/hero/zaahen-card.webp'],
  ['/valorant/maps', 'خرائط فالورانت | SOBEK GG', 'خرائط فالورانت ومواقعها ونقاط النداء فيها بالعربي.', 'hub', '/hero/zaahen-card.webp'],
  ['/valorant/crosshairs', 'إعدادات تصويب محترفي فالورانت | SOBEK GG', 'أكواد تصويب جاهزة للنسخ من لاعبي فالورانت المحترفين.', 'tool', '/hero/zaahen-card.webp'],
  ['/valorant/tricks', 'تريكات ونصائح فالورانت | SOBEK GG', 'نصائح وحيل عملية للعب فالورانت: الاقتصاد، التصويب، واللعب الجماعي.', 'hub', '/hero/zaahen-card.webp'],
  ['/valorant/patches', 'تحديثات فالورانت | SOBEK GG', 'آخر تحديثات وتوازنات فالورانت وملاحظات كل باتش.', 'hub', '/hero/zaahen-card.webp'],
  ['/items/wild-rift', 'أدوات وايلد ريفت | SOBEK GG', 'موسوعة أدوات وايلد ريفت: خصائص كل أداة وسعرها ومكوناتها وترقيات الأحذية والأبطال اللي تناسبهم.', 'hub', '/hero/wild-rift-card.webp'],
  ['/items/lol-pc', 'أدوات LoL PC | SOBEK GG', 'موسوعة أدوات ليج أوف ليجيندز: خصائص كل أداة ومكوناتها وما تُبنى إليه والأبطال اللي تناسبهم.', 'hub', '/hero/varus-hero.webp'],
  ['/lore', 'رونتيرا: قصص الأبطال والمناطق | SOBEK GG', 'قصص أبطال ليج أوف ليجيندز الكاملة بالعربي مع الصوت، وحكاية كل منطقة من مناطق رونتيرا وأبطالها.', 'hub', '/lore/regions/ionia-hero.webp'],
  ['/leaks', 'التسريبات والتحديثات القادمة | SOBEK GG', 'تسريبات وتحديثات ألعاب Riot القادمة مع حالة كل خبر وموعده المتوقع.', 'hub', '/champs/Ahri.webp'],
  ['/glossary', 'مصطلحات الرياضات الإلكترونية | SOBEK GG', 'شرح مصطلحات الإيسبورتس والألعاب بالعربي، من الميتا إلى البلاي أوف.', 'tool', '/hero/wild-rift-card.webp'],
  ['/about', 'عن SOBEK GG | سوبك GG', 'مين إحنا، وليه SOBEK GG اتعملت، وإيه اللي بنقدمه للاعبين العرب.', 'page', '/logo.png'],
  ['/contact', 'تواصل معنا | SOBEK GG', 'تواصل مع فريق SOBEK GG للاقتراحات أو الإبلاغ عن خطأ أو التعاون.', 'page', '/logo.png'],
  ['/privacy', 'سياسة الخصوصية | SOBEK GG', 'سياسة خصوصية SOBEK GG: إيه البيانات اللي بنحفظها وإزاي بنستخدمها.', 'page', '/logo.png'],
];
const STATIC_EN = {
  '/': ['SOBEK GG — Arabic Esports Platform for LoL PC, Wild Rift & VALORANT', 'Champion and agent guides, builds, items, tournaments, matches, creators and full Runeterra stories for LoL PC, Wild Rift and VALORANT.'],
  '/sobek-ai': ['Sobek AI — Your Esports Coach on SOBEK GG', 'Ask Sobek AI about builds, runes, counters and upcoming matches in LoL PC, Wild Rift and VALORANT, grounded in SOBEK GG site data.'],
  '/wild-rift/all': ['Wild Rift Champions & Builds | SOBEK GG', 'Every Wild Rift champion with builds, items, runes, spells and tips for playing as and against them.'],
  '/lol-pc/all': ['LoL PC Champions & Builds | SOBEK GG', 'Every League of Legends champion with builds, runes, abilities, matchups and full lore stories.'],
  '/valorant': ['VALORANT Agents, Weapons & Maps | SOBEK GG', 'VALORANT guide: agents and abilities, weapon damage, maps, pro crosshairs and tricks.'],
  '/valorant/agents': ['VALORANT Agents & Abilities | SOBEK GG', 'All VALORANT agents with roles, abilities, buy loadouts and play tips.'],
  '/valorant/weapons': ['VALORANT Weapons, Prices & Damage | SOBEK GG', 'All VALORANT weapons with price, head and body damage, fire rate and magazine size.'],
  '/valorant/maps': ['VALORANT Maps | SOBEK GG', 'VALORANT maps, sites and callouts.'],
  '/valorant/crosshairs': ['Pro VALORANT Crosshair Codes | SOBEK GG', 'Copy-ready crosshair codes from professional VALORANT players.'],
  '/valorant/tricks': ['VALORANT Tips & Tricks | SOBEK GG', 'Practical VALORANT tips: economy, aim and team play.'],
  '/valorant/patches': ['VALORANT Patch Notes | SOBEK GG', 'Latest VALORANT updates, balance changes and patch notes.'],
  '/items/wild-rift': ['Wild Rift Items | SOBEK GG', 'Wild Rift item encyclopedia: stats, prices, components, boot upgrades and best champions.'],
  '/items/lol-pc': ['LoL PC Items | SOBEK GG', 'League of Legends item encyclopedia: stats, components, build paths and best champions.'],
  '/lore': ['Runeterra: Champion & Region Stories | SOBEK GG', 'Full League of Legends champion stories with audio, plus the story of every Runeterra region and its champions.'],
  '/leaks': ['Leaks & Upcoming Updates | SOBEK GG', 'Upcoming Riot game leaks and updates with status and expected timing.'],
  '/glossary': ['Esports Glossary | SOBEK GG', 'Esports and gaming terms explained, from meta to playoffs.'],
  '/about': ['About SOBEK GG', 'Who we are, why SOBEK GG exists, and what we offer players.'],
  '/contact': ['Contact SOBEK GG', 'Contact the SOBEK GG team with suggestions, corrections or collaboration.'],
  '/privacy': ['Privacy Policy | SOBEK GG', 'SOBEK GG privacy policy: what data we store and how we use it.'],
};
for (const [p, t, d, k, i] of STATIC) add(p, t, d, k, i, '', ...(STATIC_EN[p] || []));

// Champion-directory tool tabs for both MOBA games.
const TABS = [
  ['builds', 'البيلدات', 'بيلدات جاهزة لكل بطل بالأدوات والرونز والتعاويذ', 'Builds', 'Ready builds for every champion with items, runes and spells'],
  ['runes', 'الرونز', 'شجرة الرونز وشرح كل رون ومتى تختاره', 'Runes', 'The rune trees explained, with when to pick each rune'],
  ['items', 'الأدوات', 'أدوات اللعبة وخصائصها ومكوناتها', 'Items', 'Game items, their stats and components'],
  ['spells', 'التعاويذ', 'تعاويذ الاستدعاء ومتى تستخدم كل تعويذة', 'Summoner Spells', 'Summoner spells and when to use each one'],
  ['tricks', 'التريكات والنصائح', 'حيل ونصائح عملية من لاعبين محترفين', 'Tips & Tricks', 'Practical tricks and tips from pro players'],
  ['patches', 'التحديثات', 'تاريخ الباتشات وتوازنات الأبطال', 'Patch Notes', 'Patch history and champion balance changes'],
];
for (const [game, gameAr, gameEn] of [['wild-rift', 'وايلد ريفت', 'Wild Rift'], ['lol-pc', 'LoL PC', 'LoL PC']]) {
  for (const [tab, tabAr, tabDesc, tabEn, tabDescEn] of TABS) {
    add(`/${game}/${tab}`, `${tabAr} ${gameAr} | SOBEK GG`, `${tabDesc} في ${gameAr} بالعربي على SOBEK GG.`, 'tool', '/logo.png', '',
      `${gameEn} ${tabEn} | SOBEK GG`, `${tabDescEn} in ${gameEn} on SOBEK GG.`);
  }
}
// Esports hubs per game.
const GAMES = [['all', 'كل الألعاب', 'All Games'], ['lol-pc', 'LoL PC', 'LoL PC'], ['wild-rift', 'وايلد ريفت', 'Wild Rift'], ['valorant', 'فالورانت', 'VALORANT']];
for (const [g, gAr, gEn] of GAMES) {
  add(`/esports/tournaments/${g}`, `بطولات ${gAr} | SOBEK GG`, `سجل بطولات ${gAr} العالمية والإقليمية مع الأبطال والنتائج لكل نسخة.`, 'hub', '/logo.png', '',
    `${gEn} Tournaments | SOBEK GG`, `Global and regional ${gEn} tournaments with champions and results for every edition.`);
  add(`/esports/teams/${g}`, `فرق ${gAr} والمنظمات | SOBEK GG`, `دليل فرق ومنظمات ${gAr} مع التشكيلات والألقاب.`, 'hub', '/logo.png', '',
    `${gEn} Teams & Organizations | SOBEK GG`, `${gEn} teams and organizations with rosters and titles.`);
  add(`/esports/matches/${g}`, `مباريات ${gAr}: مباشر وقادم ونتائج | SOBEK GG`, `مباريات ${gAr} المباشرة والقادمة والنتائج السابقة مرتبة بالتوقيت.`, 'hub', '/logo.png', '',
    `${gEn} Matches: Live, Upcoming & Results | SOBEK GG`, `Live, upcoming and past ${gEn} matches ordered by start time.`);
  add(`/streamers/${g}`, `صناع محتوى ${gAr} | SOBEK GG`, `صناع المحتوى العرب في ${gAr} ومين شغال لايف دلوقتي.`, 'hub', '/logo.png', '',
    `${gEn} Creators & Streamers | SOBEK GG`, `Arab ${gEn} creators and who is live right now.`);
}

// ---- LoL PC champions (173) ----
const lolIds = Object.keys(LOL_CHAMPION_DATA || {});
for (const id of lolIds) {
  const live = LOL_CHAMPION_DATA[id] || {};
  const ar = champAr(id);
  const items = (live.items || []).map((i) => i.name).filter(Boolean);
  const boots = live.boots?.name || '';
  const counters = (live.counteredBy || []).map((c) => c.id).filter(Boolean);
  const strong = (live.strongAgainst || []).map((c) => c.id).filter(Boolean);
  const hist = CHAMPION_HISTORY_META?.[id];
  add(
    `/lol-pc/all/${id}`,
    `${ar} (${id}) بيلد ورونز وكاونترز LoL PC | SOBEK GG`,
    `دليل ${ar} (${id}) في LoL PC: أفضل بيلد${boots ? ` مع حذاء ${boots}` : ''}، الرونز، ترتيب المهارات، الكاونترز، ونصائح اللعب به وضده${hist?.recentPatchNoteAr ? `. ${hist.recentPatchNoteAr}` : ''}`,
    'lol-champion',
    champImage(id),
    [
      `صفحة البطل ${ar} (${id}) في ليج أوف ليجيندز على SOBEK GG.`,
      items.length ? `أدوات البيلد الأساسية: ${items.join('، ')}.` : '',
      boots ? `الحذاء: ${boots}.` : '',
      live.keystone ? `الرون الأساسي: ${live.keystone}.` : '',
      live.skillPriority ? `ترتيب تطوير المهارات: ${live.skillPriority}.` : '',
      counters.length ? `أصعب المواجهات ضده: ${counters.join('، ')}.` : '',
      strong.length ? `يتفوق على: ${strong.join('، ')}.` : '',
      `اقرأ قصة ${ar} الكاملة من قسم قصص رونتيرا.`,
    ].filter(Boolean).join(' '),
    `${id} LoL PC Build, Runes & Counters | SOBEK GG`,
    `${id} guide for LoL PC: best build${boots ? ` with ${boots}` : ''}, runes, skill order, counters, and tips for playing as and against ${id}.`
  );
}

// ---- Wild Rift champions (143 page-backed) ----
const wrIds = Object.keys(WR_CHAMPION_DATA || {});
for (const id of wrIds) {
  const live = WR_CHAMPION_DATA[id] || {};
  const ar = champAr(id);
  const profile = WILD_RIFT_PROFILES?.[id];
  const stat = WR_CHAMPION_STATS?.[id];
  const skills = (profile?.skills || []).map((s) => s.nameAr).filter(Boolean);
  const items = (live.items || []).map((i) => i.name).filter(Boolean);
  add(
    `/wild-rift/all/${id}`,
    `${ar} (${id}) بيلد ورونز وايلد ريفت | SOBEK GG`,
    `دليل ${ar} (${id}) في وايلد ريفت: أفضل بيلد${live.boots?.name ? ` مع حذاء ${live.boots.name}` : ''}، الرونز والتعاويذ، شرح المهارات، ونصائح اللعب به وضده${stat?.lane ? ` في خط ${stat.lane}` : ''}.`,
    'wr-champion',
    champImage(id),
    [
      `صفحة البطل ${ar} (${id}) في وايلد ريفت على SOBEK GG.`,
      skills.length ? `مهاراته: ${skills.join('، ')}.` : '',
      items.length ? `أدوات البيلد الأساسية: ${items.join('، ')}.` : '',
      live.boots?.name ? `الحذاء: ${live.boots.name}.` : '',
      live.keystone ? `الرون الأساسي: ${live.keystone}.` : '',
    ].filter(Boolean).join(' '),
    `${id} Wild Rift Build & Runes | SOBEK GG`,
    `${id} guide for Wild Rift: best build${live.boots?.name ? ` with ${live.boots.name}` : ''}, runes, spells, ability breakdown, and tips for playing as and against ${id}${stat?.lane ? ` in the ${stat.lane} lane` : ''}.`
  );
}

// ---- Lore: regions + champion stories ----
for (const region of Object.values(RUNETERRA_REGIONS || {})) {
  if (!region?.id) continue;
  const nameAr = dedupeName(region.nameAr || region.id);
  add(
    `/lore/${region.id}`,
    `${nameAr} (${region.nameEn || region.id}) — منطقة رونتيرا وقصتها وأبطالها | SOBEK GG`,
    clip(region.descAr || `حكاية منطقة ${nameAr} في رونتيرا وأبطالها وقصصهم بالعربي.`, 220),
    'lore-region',
    region.imageUrl || '/logo.png',
    `${region.descAr || ''} تصفح أبطال ${nameAr} وقصصهم الكاملة بالعربي مع الصوت على SOBEK GG.`,
    `${region.nameEn || region.id} — Runeterra Region, Story & Champions | SOBEK GG`,
    `The story of ${region.nameEn || region.id} in Runeterra, its champions and their full stories with audio on SOBEK GG.`
  );
}
// Every LoL champion has a story page (173/173). Story JSON files are not
// in this checkout, so deriving lore pages from files on disk silently
// dropped 22 champions; the champion roster is the page-backed list.
const loreIds = [...lolIds];
for (const id of loreIds) {
  const story = archiveById.get(id);
  const ar = champAr(id);
  const epithet = clean(story?.epithetAr || story?.titleAr || '');
  const region = regionAr(story?.regionId);
  add(
    `/lore/champion/${id}`,
    `قصة ${ar} (${id}) الكاملة بالعربي | SOBEK GG`,
    `اقرأ واسمع قصة ${ar} (${id})${epithet ? `، ${epithet}` : ''}${region ? ` من ${region}` : ''}، كاملة بالعربي على SOBEK GG.`,
    'lore-champion',
    champImage(id),
    `القصة الكاملة للبطل ${ar} (${id})${region ? ` من منطقة ${region}` : ''} في عالم رونتيرا، مكتوبة بالعربي ومتاحة بصوت راوٍ، مع روابط لمنطقته وأبطالها.`,
    `${id} Full Story | SOBEK GG`,
    `Read and listen to the full story of ${id} from Runeterra, with audio narration, on SOBEK GG.`
  );
}

// ---- VALORANT agents (static project list; Worker merges the live API list) ----
// Slugs are the agent pages the site already linked in its sitemap, plus any
// agent with setup/history data in the project. KAY/O keeps its kay-o slug.
const AGENT_SLUGS = [
  'astra', 'breach', 'brimstone', 'chamber', 'clove', 'cypher', 'deadlock', 'fade',
  'gekko', 'harbor', 'hush', 'iso', 'jett', 'kay-o', 'killjoy', 'miks', 'neon', 'omen',
  'phoenix', 'raze', 'reyna', 'sage', 'skye', 'sova', 'tejo', 'veto', 'viper', 'vyse',
  'waylay', 'yoru',
];
const agentName = (slug) => (slug === 'kay-o' ? 'KAY/O' : slug.charAt(0).toUpperCase() + slug.slice(1));
const setupByAgent = new Map((VALORANT_SETUPS || []).map((s) => [s.agent.toLowerCase(), s]));
for (const slug of AGENT_SLUGS) {
  const name = agentName(slug);
  const setup = setupByAgent.get(name.toLowerCase());
  const hist = VALORANT_HISTORY_META?.[name];
  add(
    `/valorant/agents/${slug}`,
    `${name} — قدرات ولود آوت فالورانت | SOBEK GG`,
    `دليل العميل ${name} في فالورانت: الدور والقدرات، لود آوت الشراء الاقتصادي ونصف الشراء والكامل، وأفضل الخرائط ونصائح اللعب${hist?.recentPatchNoteAr ? `. ${hist.recentPatchNoteAr}` : ''}`,
    'valorant-agent',
    '/hero/zaahen-card.webp',
    [
      `صفحة العميل ${name} في فالورانت على SOBEK GG.`,
      setup?.role ? `الدور: ${setup.role}.` : '',
      setup?.bestMaps?.length ? `أفضل الخرائط: ${setup.bestMaps.join('، ')}.` : '',
      setup?.weaponLoadout?.fullBuy ? `الشراء الكامل: ${setup.weaponLoadout.fullBuy}.` : '',
      hist?.recentPatchNoteAr || '',
    ].filter(Boolean).join(' '),
    `${name} VALORANT Abilities & Loadout | SOBEK GG`,
    `${name} guide for VALORANT: role and abilities, eco, half-buy and full-buy loadouts, best maps and play tips.`
  );
}

// ---- Items ----
// LoL item names collected from real build data (live champion data + curated builds).
const lolItemNames = new Map();
const collectItem = (it) => { if (it?.id && it?.name) lolItemNames.set(String(it.id), it.name); };
for (const live of Object.values(LOL_CHAMPION_DATA || {})) {
  (live.items || []).forEach(collectItem);
  (live.startingItems || []).forEach(collectItem);
  collectItem(live.boots);
  (live.alternativeItems || []).forEach((a) => collectItem(a?.item));
}
for (const build of MOBA_BUILDS || []) {
  (build.coreItems || []).forEach((i) => collectItem({ id: i.itemId, name: i.name }));
  (build.startingItems || []).forEach((i) => collectItem({ id: i.itemId, name: i.name }));
  if (build.boots) collectItem({ id: build.boots.itemId, name: build.boots.name });
}
let unnamedLolItems = 0;
for (const [id, text] of Object.entries(LOL_ITEMS_AR || {})) {
  const name = lolItemNames.get(id);
  if (!name) unnamedLolItems += 1;
  add(
    `/items/lol-pc/${id}`,
    name ? `${name} — أداة LoL PC وخصائصها | SOBEK GG` : `أداة LoL PC رقم ${id} وخصائصها | SOBEK GG`,
    clip(text.descAr || `خصائص الأداة ${name || id} في LoL PC ومكوناتها والأبطال اللي تناسبهم.`, 220),
    'lol-item',
    '/logo.png',
    `${name ? `الأداة ${name} في ليج أوف ليجيندز. ` : ''}${(text.statsAr || []).join('، ')}. ${text.descAr || ''}`,
    name ? `${name} — LoL PC Item & Stats | SOBEK GG` : `LoL PC Item ${id} & Stats | SOBEK GG`,
    `${name || `Item ${id}`} in League of Legends: stats, components, build path and the champions it suits.`
  );
}
for (const item of WILD_RIFT_ALL_ITEMS || []) {
  const arText = WR_ITEMS_AR?.[item.id];
  const nameAr = dedupeName(WR_ITEM_AR_NAMES?.[item.id] || '');
  add(
    `/items/wild-rift/${item.id}`,
    `${item.name}${nameAr ? ` (${nameAr})` : ''} — أداة وايلد ريفت | SOBEK GG`,
    clip(arText?.descAr || `${item.name} في وايلد ريفت: السعر ${item.gold} ذهب، الخصائص، والمكونات والأبطال اللي تناسبهم.`, 220),
    'wr-item',
    item.iconUrl || '/logo.png',
    `الأداة ${item.name}${nameAr ? ` (${nameAr})` : ''} في وايلد ريفت، سعرها ${item.gold} ذهب. ${(arText?.statsAr || item.stats || []).join('، ')}. ${arText?.descAr || item.shortDescription || ''}`,
    `${item.name} — Wild Rift Item | SOBEK GG`,
    `${item.name} in Wild Rift: ${item.gold} gold, stats, components and the champions it suits.`
  );
}

// ---- Tournaments, teams, creators ----
let skippedTeamAchievements = 0;
for (const t of TOURNAMENTS_DATA || []) {
  if (t.teamAchievement) { skippedTeamAchievements += 1; continue; }
  const gameAr = t.game === 'valorant' ? 'فالورانت' : t.game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC';
  const gameEn = t.game === 'valorant' ? 'VALORANT' : t.game === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
  add(
    `/esports/tournaments/${t.game}/${t.id}`,
    `${t.nameAr} ${t.year} | SOBEK GG`,
    clip(`${t.nameAr} (${t.nameEn}) ${t.year} في ${gameAr}${t.winner ? `، البطل ${t.winner}` : ''}${t.runnerUp ? ` والوصيف ${t.runnerUp}` : ''}${t.score ? ` بنتيجة ${t.score}` : ''}. النتائج والفرق المشاركة على SOBEK GG.`, 220),
    'tournament',
    t.winnerLogo || '/logo.png',
    `${t.nameAr} ${t.year}. ${t.notesAr || ''} ${t.winner ? `البطل: ${t.winner}.` : ''} ${t.participatingTeams?.length ? `الفرق المشاركة: ${t.participatingTeams.slice(0, 12).join('، ')}.` : ''}`,
    `${t.nameEn} ${t.year} | SOBEK GG`,
    `${t.nameEn} ${t.year} in ${gameEn}${t.winner ? `, won by ${t.winner}` : ''}${t.runnerUp ? ` over ${t.runnerUp}` : ''}${t.score ? ` (${t.score})` : ''}. Results and participating teams on SOBEK GG.`
  );
}
for (const c of INITIAL_CREATORS || []) {
  const game = c.games?.[0] || 'lol-pc';
  const name = dedupeName(c.nameAr || c.name);
  if (c.kind === 'team') {
    add(
      `/esports/teams/${game}/profile/${c.id}`,
      `${name} (${c.name}) — فريق ومنظمة | SOBEK GG`,
      clip(c.specialtyAr || `صفحة فريق ${c.name}: التشكيلة والألقاب والبطولات على SOBEK GG.`, 220),
      'team',
      c.avatarUrl || '/logo.png',
      `فريق ${c.name} (${name}) من ${c.country || ''}. ${c.specialtyAr || ''}`,
      `${c.name} — Team & Organization | SOBEK GG`,
      clip(c.specialtyEn || `${c.name} team page: roster, titles and tournaments on SOBEK GG.`, 175)
    );
  } else {
    add(
      `/streamers/${game}/${c.id}`,
      `${name} (${c.name}) — صانع محتوى | SOBEK GG`,
      clip(c.specialtyAr || `صفحة صانع المحتوى ${c.name}: منصاته وبثه المباشر على SOBEK GG.`, 220),
      'creator',
      c.avatarUrl || '/logo.png',
      `صانع المحتوى ${c.name} (${name}) من ${c.country || ''}. ${c.specialtyAr || ''}`,
      `${c.name} — Creator & Streamer | SOBEK GG`,
      clip(c.specialtyEn || `${c.name} creator page: platforms and live streams on SOBEK GG.`, 175)
    );
  }
}

// ---- Entity catalog for Sobek AI (existence + canonical page) ----
const norraHasPage = wrIds.includes('Norra') || Boolean(WILD_RIFT_PROFILES?.Norra);
const entities = {
  lolChampions: lolIds.map((id) => [id, champAr(id), `/lol-pc/all/${id}`]),
  wrChampions: [
    ...wrIds.map((id) => [id, champAr(id), `/wild-rift/all/${id}`]),
    // Norra: real WR-exclusive champion with stats/patch data on the site.
    ...(norraHasPage ? [] : [['Norra', 'نورا', '']]),
  ],
  valorantAgents: AGENT_SLUGS.map((slug) => [agentName(slug), slug, `/valorant/agents/${slug}`]),
  loreRegions: Object.values(RUNETERRA_REGIONS || {}).map((r) => [r.id, dedupeName(r.nameAr || r.id), `/lore/${r.id}`]),
  wrRosterSize: WILD_RIFT_OFFICIAL_SLUGS?.size || wrIds.length,
  // Page-backed roster sizes the UI actually lists (Norra has no WR page).
  lolChampionPages: lolIds.length,
  wrChampionPages: wrIds.length,
  // Counts the VALORANT UI lists: agents from the slug list above; weapons
  // and maps match the live valorant-api lists the pages render (21 / 25).
  valorantCounts: { agents: AGENT_SLUGS.length, weapons: 21, maps: 25 },
  norraHasPage,
  valorantRosterTeams: (VALORANT_ROSTERS?.teams || []).map((t) => t.name),
};

// Identical descriptions across pages (shared item passives, team blurbs)
// read as duplicates to search engines; prefix the page's own name.
for (const field of ['d', 'ed']) {
  const byDesc = new Map();
  for (const e of entries) {
    if (!e[field]) continue;
    if (!byDesc.has(e[field])) byDesc.set(e[field], []);
    byDesc.get(e[field]).push(e);
  }
  for (const group of byDesc.values()) {
    if (group.length < 2) continue;
    for (const e of group) {
      const head = (field === 'd' ? e.t : e.et || e.t).split('|')[0].trim();
      e[field] = clip(`${head}: ${e[field]}`, 175);
    }
  }
}

const counts = {};
for (const e of entries) counts[e.k] = (counts[e.k] || 0) + 1;

const out = `// Auto-generated by scripts/build-seo-catalog.mjs — do not edit manually.
// Regenerate after data changes: node scripts/build-seo-catalog.mjs
export interface SeoEntry { p: string; t: string; d: string; k: string; i: string; b: string; et?: string; ed?: string; w?: number; h?: number; m?: string }
export const SEO_CATALOG: SeoEntry[] = ${JSON.stringify(entries)};
export const SEO_COUNTS: Record<string, number> = ${JSON.stringify(counts)};
export const SEO_ENTITIES = ${JSON.stringify(entities)} as {
  lolChampions: Array<[string, string, string]>;
  wrChampions: Array<[string, string, string]>;
  valorantAgents: Array<[string, string, string]>;
  loreRegions: Array<[string, string, string]>;
  wrRosterSize: number;
  lolChampionPages: number;
  wrChampionPages: number;
  valorantCounts: { agents: number; weapons: number; maps: number };
  norraHasPage: boolean;
  valorantRosterTeams: string[];
};
`;
fs.writeFileSync(path.join(ROOT, 'worker/seoCatalog.ts'), out);
console.log(`seoCatalog: ${entries.length} entries`, counts);
console.log(`LoL ${lolIds.length} WR ${wrIds.length} lore ${loreIds.length} agents ${AGENT_SLUGS.length} unnamedLolItems ${unnamedLolItems} skippedTeamAchievements ${skippedTeamAchievements} norraHasPage ${norraHasPage}`);
