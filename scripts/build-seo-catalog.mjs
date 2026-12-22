#!/usr/bin/env node
/**
 * Generates worker/seoCatalog.ts from the project's real data files.
 *
 * The catalog is the single source the Worker uses for:
 *  - the dynamic /sitemap.xml (every real detail page, nothing invented),
 *  - per-route Arabic title/description/OG/JSON-LD meta injection,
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
function add(pathname, title, description, kind, image = '/logo.png', body = '') {
  if (seen.has(pathname)) return;
  seen.add(pathname);
  entries.push({
    p: pathname,
    t: clip(title, 110),
    d: clip(description, 220),
    k: kind,
    i: image,
    b: clip(body || description, 600),
  });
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
for (const [p, t, d, k, i] of STATIC) add(p, t, d, k, i);

// Champion-directory tool tabs for both MOBA games.
const TABS = [
  ['builds', 'البيلدات', 'بيلدات جاهزة لكل بطل بالأدوات والرونز والتعاويذ'],
  ['runes', 'الرونز', 'شجرة الرونز وشرح كل رون ومتى تختاره'],
  ['items', 'الأدوات', 'أدوات اللعبة وخصائصها ومكوناتها'],
  ['spells', 'التعاويذ', 'تعاويذ الاستدعاء ومتى تستخدم كل تعويذة'],
  ['tricks', 'التريكات والنصائح', 'حيل ونصائح عملية من لاعبين محترفين'],
  ['patches', 'التحديثات', 'تاريخ الباتشات وتوازنات الأبطال'],
];
for (const [game, gameAr] of [['wild-rift', 'وايلد ريفت'], ['lol-pc', 'LoL PC']]) {
  for (const [tab, tabAr, tabDesc] of TABS) {
    add(`/${game}/${tab}`, `${tabAr} ${gameAr} | SOBEK GG`, `${tabDesc} في ${gameAr} بالعربي على SOBEK GG.`, 'tool');
  }
}
// Esports hubs per game.
const GAMES = [['all', 'كل الألعاب'], ['lol-pc', 'LoL PC'], ['wild-rift', 'وايلد ريفت'], ['valorant', 'فالورانت']];
for (const [g, gAr] of GAMES) {
  add(`/esports/tournaments/${g}`, `بطولات ${gAr} | SOBEK GG`, `سجل بطولات ${gAr} العالمية والإقليمية مع الأبطال والنتائج لكل نسخة.`, 'hub');
  add(`/esports/teams/${g}`, `فرق ${gAr} والمنظمات | SOBEK GG`, `دليل فرق ومنظمات ${gAr} مع التشكيلات والألقاب.`, 'hub');
  add(`/esports/matches/${g}`, `مباريات ${gAr}: مباشر وقادم ونتائج | SOBEK GG`, `مباريات ${gAr} المباشرة والقادمة والنتائج السابقة مرتبة بالتوقيت.`, 'hub');
  add(`/streamers/${g}`, `صناع محتوى ${gAr} | SOBEK GG`, `صناع المحتوى العرب في ${gAr} ومين شغال لايف دلوقتي.`, 'hub');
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
    ].filter(Boolean).join(' ')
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
    ].filter(Boolean).join(' ')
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
    `${region.descAr || ''} تصفح أبطال ${nameAr} وقصصهم الكاملة بالعربي مع الصوت على SOBEK GG.`
  );
}
const loreIds = [...new Set([...archiveById.keys(), ...storyIds])].filter((id) => lolIds.includes(id));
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
    `القصة الكاملة للبطل ${ar} (${id})${region ? ` من منطقة ${region}` : ''} في عالم رونتيرا، مكتوبة بالعربي ومتاحة بصوت راوٍ، مع روابط لمنطقته وأبطالها.`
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
    ].filter(Boolean).join(' ')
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
    `${name ? `الأداة ${name} في ليج أوف ليجيندز. ` : ''}${(text.statsAr || []).join('، ')}. ${text.descAr || ''}`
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
    `الأداة ${item.name}${nameAr ? ` (${nameAr})` : ''} في وايلد ريفت، سعرها ${item.gold} ذهب. ${(arText?.statsAr || item.stats || []).join('، ')}. ${arText?.descAr || item.shortDescription || ''}`
  );
}

// ---- Tournaments, teams, creators ----
let skippedTeamAchievements = 0;
for (const t of TOURNAMENTS_DATA || []) {
  if (t.teamAchievement) { skippedTeamAchievements += 1; continue; }
  const gameAr = t.game === 'valorant' ? 'فالورانت' : t.game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC';
  add(
    `/esports/tournaments/${t.game}/${t.id}`,
    `${t.nameAr} ${t.year} | SOBEK GG`,
    clip(`${t.nameAr} (${t.nameEn}) ${t.year} في ${gameAr}${t.winner ? `، البطل ${t.winner}` : ''}${t.runnerUp ? ` والوصيف ${t.runnerUp}` : ''}${t.score ? ` بنتيجة ${t.score}` : ''}. النتائج والفرق المشاركة على SOBEK GG.`, 220),
    'tournament',
    t.winnerLogo || '/logo.png',
    `${t.nameAr} ${t.year}. ${t.notesAr || ''} ${t.winner ? `البطل: ${t.winner}.` : ''} ${t.participatingTeams?.length ? `الفرق المشاركة: ${t.participatingTeams.slice(0, 12).join('، ')}.` : ''}`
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
      `فريق ${c.name} (${name}) من ${c.country || ''}. ${c.specialtyAr || ''}`
    );
  } else {
    add(
      `/streamers/${game}/${c.id}`,
      `${name} (${c.name}) — صانع محتوى | SOBEK GG`,
      clip(c.specialtyAr || `صفحة صانع المحتوى ${c.name}: منصاته وبثه المباشر على SOBEK GG.`, 220),
      'creator',
      c.avatarUrl || '/logo.png',
      `صانع المحتوى ${c.name} (${name}) من ${c.country || ''}. ${c.specialtyAr || ''}`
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
  norraHasPage,
  valorantRosterTeams: (VALORANT_ROSTERS?.teams || []).map((t) => t.name),
};

const counts = {};
for (const e of entries) counts[e.k] = (counts[e.k] || 0) + 1;

const out = `// Auto-generated by scripts/build-seo-catalog.mjs — do not edit manually.
// Regenerate after data changes: node scripts/build-seo-catalog.mjs
export interface SeoEntry { p: string; t: string; d: string; k: string; i: string; b: string }
export const SEO_CATALOG: SeoEntry[] = ${JSON.stringify(entries)};
export const SEO_COUNTS: Record<string, number> = ${JSON.stringify(counts)};
export const SEO_ENTITIES = ${JSON.stringify(entities)} as {
  lolChampions: Array<[string, string, string]>;
  wrChampions: Array<[string, string, string]>;
  valorantAgents: Array<[string, string, string]>;
  loreRegions: Array<[string, string, string]>;
  wrRosterSize: number;
  norraHasPage: boolean;
  valorantRosterTeams: string[];
};
`;
fs.writeFileSync(path.join(ROOT, 'worker/seoCatalog.ts'), out);
console.log(`seoCatalog: ${entries.length} entries`, counts);
console.log(`LoL ${lolIds.length} WR ${wrIds.length} lore ${loreIds.length} agents ${AGENT_SLUGS.length} unnamedLolItems ${unnamedLolItems} skippedTeamAchievements ${skippedTeamAchievements} norraHasPage ${norraHasPage}`);
