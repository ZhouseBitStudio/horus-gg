import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { createServer } from 'vite';

const root = process.cwd();
const textExtensions = new Set(['.ts', '.svg', '.json', '.txt', '.xml', '.webmanifest', '.css', '.js', '.html']);
const baseline = JSON.parse(await readFile(path.join(root, 'docs/content-baseline.json'), 'utf8'));
const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map(async (entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
}))).flat();
const digest = (content) => createHash('sha256').update(content).digest('hex');
const digestFile = (file, content) => {
  if (!textExtensions.has(path.extname(file).toLowerCase())) return digest(content);
  return digest(content.toString('utf8').replace(/\r\n?/g, '\n'));
};
const failures = [];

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
if (!isDeepStrictEqual(exportedCounts, baseline.exports)) {
  failures.push('Data export counts changed from the protected baseline. Review all entries and fields before updating it.');
}

for (const [manifestName, directory, filter] of [
  ['dataFiles', 'src/data', (file) => file.endsWith('.ts')],
  ['publicFiles', 'public', () => true],
]) {
  const files = (await walk(path.join(root, directory))).filter(filter).sort();
  const expected = baseline[manifestName];
  const actualNames = files.map((file) => path.relative(root, file).replaceAll('\\', '/'));
  for (const name of Object.keys(expected)) {
    if (!actualNames.includes(name)) failures.push(`Missing protected content file: ${name}`);
  }
  for (const name of actualNames) {
    if (!(name in expected)) failures.push(`Unbaselined content file: ${name}`);
    else if (digestFile(name, await readFile(path.join(root, name))) !== expected[name]) {
      failures.push(`Protected content changed: ${name}`);
    }
  }
  if (files.length !== baseline.counts[manifestName]) {
    failures.push(`${directory} count changed: ${baseline.counts[manifestName]} → ${files.length}`);
  }
}

const smokeSource = await readFile(path.join(root, 'scripts/smoke.mjs'), 'utf8');
const routeBlock = smokeSource.match(/const ROUTES = \[([\s\S]*?)\n\];/)?.[1] || '';
const actualRoutes = [...routeBlock.matchAll(/^\s*\['([^']+)'/gm)].map((match) => match[1]);
if (JSON.stringify(actualRoutes) !== JSON.stringify(baseline.smokeRoutes)) {
  failures.push(`Route smoke inventory changed: expected ${baseline.smokeRoutes.length}, found ${actualRoutes.length}`);
}

if (failures.length) {
  console.error(`Content guard failed with ${failures.length} issue(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}

console.log(
  `Content guard passed: ${baseline.counts.dataFiles} data files, ${baseline.counts.publicFiles} public assets, ` +
    `${baseline.counts.tournaments} tournaments, ${baseline.counts.creators} creators, ` +
    `${baseline.counts.glossaryTerms} glossary entries, ${actualRoutes.length} smoke routes.`,
);
