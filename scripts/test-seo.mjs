#!/usr/bin/env node
/**
 * SEO + Sobek AI grounding tests. No network: valorant-api is mocked.
 * Run: node scripts/test-seo.mjs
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
  const footer = exportNames.map((n) => `if (typeof ${n} !== 'undefined') exports.${n} = ${n};`).join('\n');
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
  new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${js}\n${footer}\n})`, { filename: absPath })
    .runInThisContext()(mod.exports, localRequire, mod, absPath, dir);
  return mod.exports;
}

// Mock valorant-api.com (agents incl. a future one, weapons, maps).
globalThis.fetch = async (url) => {
  const u = String(url);
  const data = u.includes('/agents')
    ? [{ displayName: 'Jett' }, { displayName: 'Miks' }, { displayName: 'Hush' }, { displayName: 'KAY/O' }]
    : u.includes('/weapons')
      ? [{ displayName: 'Vandal' }, { displayName: 'Operator' }, { displayName: 'Melee' }]
      : [{ displayName: 'Ascent', splash: 'x' }, { displayName: 'The Range', splash: 'x' }];
  return { ok: true, json: async () => ({ data }) };
};

let failures = 0;
const check = (name, cond) => {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  if (!cond) failures += 1;
};

const seo = loadTsModule('worker/seo.ts');
const grounding = loadTsModule('worker/coachGrounding.ts');
const { SEO_CATALOG, SEO_COUNTS, SEO_ENTITIES } = loadTsModule('worker/seoCatalog.ts');

check('catalog LoL 173', SEO_COUNTS['lol-champion'] === 173);
check('catalog WR 143', SEO_COUNTS['wr-champion'] === 143);
check('catalog lore champions 173', SEO_COUNTS['lore-champion'] === 173);
check('catalog agents >=29', SEO_COUNTS['valorant-agent'] >= 29);
check('Norra entity-only (no invented page)', SEO_ENTITIES.wrChampions.some(([id, , page]) => id === 'Norra' && page === '') && !SEO_CATALOG.some((e) => e.p === '/wild-rift/all/Norra'));
check('Locke page in catalog', SEO_CATALOG.some((e) => e.p === '/lol-pc/all/Locke'));
check('no HORUS/workers.dev in catalog', !JSON.stringify(SEO_CATALOG).match(/HORUS|workers\.dev|sobek\.gg(?!g)/));

const sitemap = await seo.buildSitemapXml();
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`sitemap urls: ${locs.length}`);
check('sitemap all sobekgg.com', locs.every((u) => u.startsWith('https://sobekgg.com')));
check('sitemap no lastmod (no fabricated dates)', !sitemap.includes('<lastmod>'));
check('sitemap has Aatrox + Locke + Miks + Hush + Vandal', ['/lol-pc/all/Aatrox', '/lol-pc/all/Locke', '/valorant/agents/miks', '/valorant/agents/hush', '/valorant/weapons/Vandal'].every((p) => locs.includes(`https://sobekgg.com${p}`)));
check('sitemap no map detail invention', !locs.some((u) => u.includes('/valorant/maps/')));
check('sitemap unique urls', new Set(locs).size === locs.length);
check('robots points at sobekgg sitemap', seo.ROBOTS_TXT.includes('Sitemap: https://sobekgg.com/sitemap.xml'));

const shell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check('index.html SOBEK + canonical, no HORUS/workers.dev', shell.includes('SOBEK GG') && shell.includes('rel="canonical" href="https://sobekgg.com/"') && !/HORUS|workers\.dev/.test(shell));
for (const [route, needle] of [
  ['/lol-pc/all/Locke', 'Locke'],
  ['/wild-rift/all/Ahri', 'Ahri'],
  ['/valorant/agents/miks', 'Miks'],
  ['/valorant/weapons/Vandal', 'Vandal'],
  ['/lore/champion/Ahri', 'Ahri'],
]) {
  const html = seo.injectSeoMeta(shell, route);
  check(`meta ${route}`, html.includes(needle) && html.includes(`rel="canonical" href="https://sobekgg.com${route}"`) && html.includes('application/ld+json') && html.includes('<noscript>') && html.includes('not endorsed by Riot Games'));
}
const titles = new Set(SEO_CATALOG.map((e) => e.t));
check(`unique titles (${titles.size}/${SEO_CATALOG.length})`, titles.size > SEO_CATALOG.length * 0.95);

check('redirect horus-ai', seo.redirectTarget('/horus-ai') === '/sobek-ai');
check('redirect tournaments', seo.redirectTarget('/tournaments') === '/esports/tournaments/all');
check('redirect wildrift', seo.redirectTarget('/wildrift') === '/wild-rift/all');
check('redirect lol/champions', seo.redirectTarget('/lol/champions') === '/lol-pc/all');
check('missing agent 404', await seo.isMissingDetail('/valorant/agents/notanagent'));
check('missing weapon 404', await seo.isMissingDetail('/valorant/weapons/NotAWeapon'));
check('valid weapon not 404', !(await seo.isMissingDetail('/valorant/weapons/Vandal')));
check('valid agent not 404', !(await seo.isMissingDetail('/valorant/agents/miks')));
check('missing champion 404', await seo.isMissingDetail('/lol-pc/all/NotAChamp'));
check('map detail 404 (no such page)', await seo.isMissingDetail('/valorant/maps/Ascent'));

const cleaned = grounding.sanitizeCoachReply('المصدر sobek.gg/lol-pc/all/Ahri و SitePage: /valorant/agents/miks و #/lore نسبة الفوز 51.26% عند HORUS GG');
check('sanitize sobek.gg/SitePage/hash/brand', cleaned.includes('https://sobekgg.com/lol-pc/all/Ahri') && cleaned.includes('https://sobekgg.com/valorant/agents/miks') && cleaned.includes('https://sobekgg.com/lore') && !cleaned.includes('SitePage') && cleaned.includes('SOBEK GG'));
check('sanitize percent bidi isolate', cleaned.includes('\u206651.26%\u2069'));

const entityCtx = grounding.entityCatalogContext('قصة Locke و Miks و Norra وبيلد Ahri', 'all');
check('entity ctx Locke/Miks/Norra/Ahri-both', entityCtx.includes('Locke EXISTS') && entityCtx.includes('Miks EXISTS') && entityCtx.includes('Norra') && entityCtx.includes('both LoL PC and Wild Rift'));

const matchCtx = grounding.nearestMatchesContext([], [
  { game: 'lol-pc', event: 'LEC', team1: 'A', team2: 'B', timeLabel: '', startsAt: '2027-01-15T17:00:00Z', url: '/esports/matches/all' },
  { game: 'valorant', event: 'VCT', team1: 'C', team2: 'D', timeLabel: '', startsAt: '2026-12-22T17:00:00Z', url: '/esports/matches/all' },
  { game: 'lol-pc', event: 'LCK', team1: 'E', team2: 'F', timeLabel: '', startsAt: '2026-12-23T17:00:00Z', url: '/esports/matches/all' },
], 'all');
check('nearest match sorted Dec before Jan with year/tz/game/source',
  matchCtx.indexOf('C vs D') < matchCtx.indexOf('E vs F') && matchCtx.indexOf('E vs F') < matchCtx.indexOf('A vs B') &&
  matchCtx.includes('2026') && matchCtx.includes('Africa/Cairo') && matchCtx.includes('VALORANT') && matchCtx.includes('https://sobekgg.com/'));

const coach = loadTsModule('src/utils/coachKnowledge.ts');
const ahriCtx = coach.buildCoachContext('بيلد Ahri في LoL PC', 'lol-pc', 'ar', null, '');
check('coach Ahri build has boots + source', /الحذاء:/.test(ahriCtx) && ahriCtx.includes('https://sobekgg.com/lol-pc/all/Ahri'));
const lockeCtx = coach.buildCoachContext('قصة Locke', 'all', 'ar', null, '');
check('coach Locke exists + story link', lockeCtx.includes('ENTITY EXISTS: Locke') && lockeCtx.includes('/lore/champion/Locke'));
const miksCtx = coach.buildCoachContext('قدرات Miks', 'valorant', 'ar', null, '');
check('coach Miks exists', miksCtx.includes('ENTITY EXISTS: VALORANT agent Miks'));
const norraCtx = coach.buildCoachContext('مين Norra', 'wild-rift', 'ar', null, '');
check('coach Norra exists', norraCtx.includes('Norra'));
check('coach no HORUS/SitePage/hash routes', !/HORUS|SitePage|#\//.test(ahriCtx + lockeCtx + miksCtx));

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
