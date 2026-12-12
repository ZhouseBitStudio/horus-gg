import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';

const root = process.cwd();
const textExtensions = new Set(['.ts', '.svg', '.json', '.txt', '.xml', '.webmanifest', '.css', '.js', '.html']);
const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map(async (entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
}))).flat();
const digest = (content) => createHash('sha256').update(content).digest('hex');
const digestFile = (file, content) => {
  if (!textExtensions.has(path.extname(file).toLowerCase())) return digest(content);
  return digest(content.toString('utf8').replace(/\r\n?/g, '\n'));
};

const dataFiles = (await walk(path.join(root, 'src/data')))
  .filter((file) => file.endsWith('.ts'))
  .sort();
const hashes = {};
for (const file of dataFiles) {
  hashes[path.relative(root, file).replaceAll('\\', '/')] = digestFile(file, await readFile(file));
}

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
let exportedCounts;
try {
  const modules = [
    'tournamentsData', 'buildsData', 'creatorsData', 'glossary', 'leaksData',
    'valorantData', 'wildRiftAllItems', 'wildRiftAbilities', 'wildRiftItems',
    'spellsData', 'patchHistoryData', 'championLiveData', 'historicTeams', 'teamCrests',
  ];
  exportedCounts = {};
  for (const name of modules) {
    const module = await server.ssrLoadModule(`/src/data/${name}.ts`);
    exportedCounts[name] = Object.fromEntries(Object.entries(module).flatMap(([key, value]) => {
      if (Array.isArray(value)) return [[key, value.length]];
      if (!value || typeof value !== 'object') return [];
      if (key === 'VALORANT_ROSTERS' && Array.isArray(value.teams)) return [[key, value.teams.length]];
      return [[key, Object.keys(value).length]];
    }));
  }
} finally {
  await server.close();
}

const smokeSource = await readFile(path.join(root, 'scripts/smoke.mjs'), 'utf8');
const routeBlock = smokeSource.match(/const ROUTES = \[([\s\S]*?)\n\];/)?.[1] || '';
const smokeRoutes = [...routeBlock.matchAll(/^\s*\['([^']+)'/gm)].map((match) => match[1]);
const publicFiles = await walk(path.join(root, 'public'));
const publicHashes = {};
for (const file of publicFiles.sort()) {
  publicHashes[path.relative(root, file).replaceAll('\\', '/')] = digestFile(file, await readFile(file));
}
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.avif']);
const imageFiles = publicFiles.filter((file) => imageExtensions.has(path.extname(file).toLowerCase()));
const allData = (await Promise.all(dataFiles.map((file) => readFile(file, 'utf8')))).join('\n');
const externalLinks = new Set([...allData.matchAll(/https?:\/\/[^\s'"`<>)}\]]+/g)].map((match) => match[0].replace(/[.,;]+$/, '')));
const baseline = {
  generatedFromCommit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  counts: {
    dataFiles: dataFiles.length,
    tournaments: exportedCounts.tournamentsData.TOURNAMENTS_DATA,
    championsLoL: exportedCounts.championLiveData.LOL_CHAMPION_DATA,
    championsWildRift: exportedCounts.championLiveData.WR_CHAMPION_DATA,
    builds: exportedCounts.buildsData.MOBA_BUILDS,
    proTricks: exportedCounts.buildsData.PRO_TRICKS,
    creators: exportedCounts.creatorsData.INITIAL_CREATORS,
    glossaryTerms: exportedCounts.glossary.GLOSSARY,
    glossaryCategories: exportedCounts.glossary.GLOSSARY_CATEGORIES,
    leaks: exportedCounts.leaksData.LEAKS_DATA,
    valorantSetups: exportedCounts.valorantData.VALORANT_SETUPS,
    valorantTricks: exportedCounts.valorantData.VALORANT_TRICKS,
    crosshairPresets: exportedCounts.valorantData.CROSSHAIR_PRESETS,
    valorantTeams: exportedCounts.valorantData.VALORANT_ROSTERS,
    wildRiftItems: exportedCounts.wildRiftAllItems.WILD_RIFT_ALL_ITEMS,
    wildRiftChampionProfiles: exportedCounts.wildRiftAbilities.WILD_RIFT_PROFILES,
    lolSummonerSpells: exportedCounts.spellsData.SUMMONER_SPELLS_INFO,
    patchTimelineEntries: exportedCounts.patchHistoryData.PATCH_TIMELINE,
    championHistoryEntries: exportedCounts.patchHistoryData.CHAMPION_HISTORY_META,
    valorantHistoryEntries: exportedCounts.patchHistoryData.VALORANT_HISTORY_META,
    curatedValorantTeamRosters: exportedCounts.valorantData.VALORANT_ROSTERS,
    curatedTeamCrests: exportedCounts.teamCrests.TEAM_CREST_URLS,
    smokeRoutes: smokeRoutes.length,
    publicFiles: publicFiles.length,
    publicImages: imageFiles.length,
    dataExternalLinks: externalLinks.size,
  },
  exports: exportedCounts,
  smokeRoutes,
  dataFiles: hashes,
  publicFiles: publicHashes,
};

const output = path.join(root, 'docs/content-baseline.json');
await writeFile(output, `${JSON.stringify(baseline, null, 2)}\n`);
console.log(`Wrote ${path.relative(root, output)} with ${dataFiles.length} data-file hashes and ${smokeRoutes.length} route checks.`);
