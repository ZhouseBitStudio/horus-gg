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

  const src = fs.readFileSync(absPath, 'utf8');
  let js = stripTypeScriptTypes(src, { mode: 'transform', sourceUrl: absPath });
  // Convert basic ESM export/import to CommonJS for vm execution
  js = js
    .replace(/^\s*import\s+\*\s+as\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2");')
    .replace(/^\s*import\s+\{([^}]+)\}\s+from\s+['"]([^'"]+)['"];?/gm, (_, names, spec) => {
      const mapped = names.replace(/\b(\w+)\s+as\s+(\w+)\b/g, '$1: $2');
      return `const {${mapped}} = require("${spec}");`;
    })
    .replace(/^\s*import\s+(\w+)\s+from\s+['"]([^'"]+)['"];?/gm, 'const $1 = require("$2").default || require("$2");')
    .replace(/^\s*export\s+(const|let|var|function|async\s+function|class)\s+/gm, '$1 ')
    .replace(/^\s*export\s+\{([^}]+)\};?/gm, '');

  const mod = { exports: {} };
  moduleCache.set(absPath, mod);

  const exportNames = [];
  for (const m of src.matchAll(/^\s*export\s+(?:const|let|var|function|class)\s+(\w+)/gm)) {
    exportNames.push(m[1]);
  }
  const exportFooter = exportNames.map((n) => `if (typeof ${n} !== 'undefined') exports.${n} = ${n};`).join('\n');

  const dir = path.dirname(absPath);
  const localRequire = (spec) => {
    if (spec.startsWith('.')) {
      const candidate = path.resolve(dir, spec);
      const tsFile = fs.existsSync(candidate + '.ts') ? candidate + '.ts' : candidate;
      if (fs.existsSync(tsFile)) {
        return loadTsModule(path.relative(ROOT, tsFile));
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

const { CURATED_CHAMPION_TRICKS } = loadTsModule('src/data/championTricksData.ts');
const { EXTRA_CHAMPION_TRICKS } = loadTsModule('src/data/championTricksExtra.ts');
const { EXTRA_CHAMPION_TRICKS_2 } = loadTsModule('src/data/championTricksExtra2.ts');
const { WILD_RIFT_ITEMS_DB } = loadTsModule('src/data/wildRiftItems.ts');
const { INITIAL_CREATORS } = loadTsModule('src/data/creatorsData.ts');
const { TOURNAMENTS_DATA } = loadTsModule('src/data/tournamentsData.ts');
const { PRO_TRICKS } = loadTsModule('src/data/buildsData.ts');
const { VALORANT_TRICKS, CROSSHAIR_PRESETS } = loadTsModule('src/data/valorantData.ts');
const { GLOSSARY } = loadTsModule('src/data/glossary.ts');
const { PATCH_TIMELINE } = loadTsModule('src/data/patchHistoryData.ts');
const { RUNE_DESCRIPTIONS, RUNE_AR_NAMES } = loadTsModule('src/data/runeIcons.ts');
const { SUMMONER_SPELLS_INFO } = loadTsModule('src/data/spellsData.ts');
const { WR_CHAMPION_STATS } = loadTsModule('src/data/championStatsData.ts');

const allChampionTricks = { ...CURATED_CHAMPION_TRICKS, ...EXTRA_CHAMPION_TRICKS, ...EXTRA_CHAMPION_TRICKS_2 };

const sitePages = [
  { route: 'https://sobekgg.com/home', nameAr: 'الرئيسية', nameEn: 'Home' },
  { route: 'https://sobekgg.com/wild-rift/all', nameAr: 'أبطال وايلد ريفت وبيلداتهم', nameEn: 'Wild Rift Champions & Builds' },
  { route: 'https://sobekgg.com/wild-rift/tricks', nameAr: 'الحيل والنصائح (Wild Rift)', nameEn: 'Wild Rift Pro Tricks' },
  { route: 'https://sobekgg.com/lol-pc/all', nameAr: 'أبطال LoL PC وبيلداتهم', nameEn: 'LoL PC Champions & Builds' },
  { route: 'https://sobekgg.com/lol-pc/tricks', nameAr: 'الحيل والنصائح (LoL PC)', nameEn: 'LoL PC Pro Tricks' },
  { route: 'https://sobekgg.com/valorant', nameAr: 'فالورانت (العملاء، التريكات، التصويب)', nameEn: 'VALORANT Hub' },
  { route: 'https://sobekgg.com/items/wild-rift', nameAr: 'موسوعة أدوات وايلد ريفت', nameEn: 'Wild Rift Items' },
  { route: 'https://sobekgg.com/items/lol-pc', nameAr: 'موسوعة أدوات LoL PC', nameEn: 'LoL PC Items' },
  { route: 'https://sobekgg.com/runes', nameAr: 'شجرة الرونز', nameEn: 'Runes Tree' },
  { route: 'https://sobekgg.com/esports/matches', nameAr: 'المباريات المباشرة والقادمة والنتائج', nameEn: 'Esports Matches' },
  { route: 'https://sobekgg.com/esports/teams', nameAr: 'الفرق المصرية والعالمية', nameEn: 'Esports Teams' },
  { route: 'https://sobekgg.com/esports/tournaments', nameAr: 'البطولات', nameEn: 'Tournaments' },
  { route: 'https://sobekgg.com/streamers', nameAr: 'صناع المحتوى والستريمرز Live', nameEn: 'Creators & Live Streamers' },
  { route: 'https://sobekgg.com/patches', nameAr: 'التحديثات والباتشات', nameEn: 'Patches & Updates' },
  { route: 'https://sobekgg.com/glossary', nameAr: 'قاموس المصطلحات', nameEn: 'Esports Glossary' },
  { route: 'https://sobekgg.com/leaks', nameAr: 'التسريبات', nameEn: 'Leaks & Rumors' },
];

const creators = INITIAL_CREATORS.map((c) => ({
  id: c.id,
  kind: c.kind || 'creator',
  name: c.name,
  nameAr: c.nameAr || c.name,
  country: c.country,
  games: c.games,
  roleAr: c.roleBadgeAr || '',
  specialtyAr: c.specialtyAr || '',
  route: c.kind === 'team' ? `https://sobekgg.com/esports/teams/${c.games[0] || 'lol-pc'}/profile/${c.id}` : `https://sobekgg.com/streamers/${c.games[0] || 'lol-pc'}/${c.id}`,
  platforms: c.platforms,
}));

const siteData = {
  generatedAt: new Date().toISOString(),
  platform: {
    name: 'SOBEK GG | سوبك GG',
    url: 'https://sobekgg.com',
    type: 'Free Egyptian Esports & Coaching Platform (No store, no paid products)',
    support: {
      vodafoneCash: '01092427971',
      whatsapp: 'https://wa.me/201092427971',
    },
  },
  counts: {
    pages: sitePages.length,
    championTricks: Object.keys(allChampionTricks).length,
    wrChampionStats: Object.keys(WR_CHAMPION_STATS).length,
    wildRiftItems: Object.keys(WILD_RIFT_ITEMS_DB).length,
    creatorsAndTeams: creators.length,
    tournaments: TOURNAMENTS_DATA.length,
    proTricks: PRO_TRICKS.length,
    valorantTricks: VALORANT_TRICKS.length,
    crosshairPresets: CROSSHAIR_PRESETS.length,
    glossaryTerms: GLOSSARY.length,
    patches: PATCH_TIMELINE.length,
    runes: Object.keys(RUNE_DESCRIPTIONS).length,
    summonerSpells: Object.keys(SUMMONER_SPELLS_INFO).length,
  },
  pages: sitePages,
  creatorsAndTeams: creators,
  tournaments: TOURNAMENTS_DATA,
  championTricks: allChampionTricks,
  wildRiftItems: WILD_RIFT_ITEMS_DB,
  proTricks: PRO_TRICKS,
  valorantTricks: VALORANT_TRICKS,
  crosshairPresets: CROSSHAIR_PRESETS,
  glossary: GLOSSARY,
  patches: PATCH_TIMELINE,
  runes: Object.entries(RUNE_DESCRIPTIONS).map(([id, desc]) => ({
    id,
    nameAr: RUNE_AR_NAMES[id] || id,
    ...desc,
  })),
  summonerSpells: SUMMONER_SPELLS_INFO,
};

fs.mkdirSync(path.resolve(ROOT, 'knowledge'), { recursive: true });
fs.writeFileSync(
  path.resolve(ROOT, 'knowledge/site-data.json'),
  JSON.stringify(siteData, null, 2),
  'utf8'
);

const teamsList = creators.filter((c) => c.kind === 'team');
const streamersList = creators.filter((c) => c.kind !== 'team');

const mdLines = [
  '# SOBEK GG — Complete Site Knowledge',
  '',
  `- **Platform**: ${siteData.platform.name} (${siteData.platform.url})`,
  `- **Type**: 100% Free Egyptian Esports & Coaching Platform (Wild Rift, LoL PC, VALORANT)`,
  `- **Support / Contact**: Vodafone Cash \`${siteData.platform.support.vodafoneCash}\` · WhatsApp ${siteData.platform.support.whatsapp}`,
  '',
  '## Counts',
  ...Object.entries(siteData.counts).map(([k, v]) => `- **${k}**: ${v}`),
  '',
  '## Site Pages & Routes',
  ...sitePages.map((p) => `- **${p.nameAr}** (${p.nameEn}): \`${p.route}\``),
  '',
  '## Egyptian & Pro Teams',
  ...teamsList.map((t) => `- **${t.nameAr}** (${t.country}) — ${t.specialtyAr} (\`${t.route}\`)`),
  '',
  '## Featured Creators & Streamers',
  ...streamersList.map((s) => `- **${s.nameAr}** (${s.country}) — ${s.specialtyAr} (\`${s.route}\`)`),
  '',
  '## Latest Patches',
  ...PATCH_TIMELINE.slice(0, 8).map((p) => `- **${p.game} ${p.patch}**: ${p.headlineAr}`),
];

fs.writeFileSync(
  path.resolve(ROOT, 'knowledge/site-content.md'),
  mdLines.join('\n'),
  'utf8'
);

const workerDigest = [
  'SOBEK GG (sobekgg.com, formerly HORUS GG) is a 100% free Egyptian Esports & Coaching platform for Wild Rift, LoL PC, and VALORANT (no store/paid products; optional support via Vodafone Cash 01092427971 / WhatsApp).',
  `Embedded SOBEK GG knowledge base: 173 LoL PC champions, 143 Wild Rift champions (plus Norra in site data), 30 VALORANT agents, champion tricks & combos, item pro tips, ${siteData.counts.wildRiftItems} Wild Rift items, runes, summoner spells, pro macro tricks, ${siteData.counts.creatorsAndTeams} creators & esports teams, ${siteData.counts.tournaments} tournaments, VALORANT tricks & pro crosshairs, live matches & live stream checks.`,
  'Top Egyptian orgs: Anubis Gaming (Arabian League 2026 Champions, https://sobekgg.com/esports/teams/lol-pc), Team RA\'AD.',
  'Top Egyptian comedy/LoL creator: Mr Zar3a / مستر زرعة (https://sobekgg.com/streamers/lol-pc/creator-mrzar3a). LoL Facebook esports news creator: League of Shaheen / ليج أوف شاهين by Hussein Shaheen (https://sobekgg.com/streamers/lol-pc/creator-leagueofshaheen).',
  'Newest entities on the site (never deny them): Locke is the newest LoL PC champion, released after Zaahen (https://sobekgg.com/lol-pc/all/Locke, story https://sobekgg.com/lore/champion/Locke); Norra is a Wild Rift-exclusive champion in site data; Miks and Hush are VALORANT agents with full pages (https://sobekgg.com/valorant/agents/miks, https://sobekgg.com/valorant/agents/hush).',
  'Main pages: https://sobekgg.com/sobek-ai, https://sobekgg.com/wild-rift/all, https://sobekgg.com/lol-pc/all, https://sobekgg.com/valorant, https://sobekgg.com/items/wild-rift, https://sobekgg.com/items/lol-pc, https://sobekgg.com/lore, https://sobekgg.com/esports/matches/all, https://sobekgg.com/esports/tournaments/all, https://sobekgg.com/esports/teams/all, https://sobekgg.com/streamers/all, https://sobekgg.com/glossary.',
].join(' ');

fs.writeFileSync(
  path.resolve(ROOT, 'worker/siteKnowledgeSummary.ts'),
  `// Auto-generated by scripts/build-knowledge.mjs — do not edit manually\nexport const SITE_KNOWLEDGE_DIGEST = ${JSON.stringify(workerDigest)};\n`,
  'utf8'
);

console.log('Generated knowledge/site-data.json, knowledge/site-content.md, worker/siteKnowledgeSummary.ts');
console.log('Counts:', siteData.counts);
