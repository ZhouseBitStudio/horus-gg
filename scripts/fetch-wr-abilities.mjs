#!/usr/bin/env node
// Builds src/data/wildRiftAbilities.ts from the official Wild Rift champion
// pages (Arabic and English). The pages embed the full ability list in their
// __NEXT_DATA__ JSON, so this is official data, not scraping guesses.
// Usage: npm run fetch:wr-abilities
// Then refresh the content baseline (npm run baseline:content) and review the diff.
import { createServer } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const CACHE = 'C:/Users/IBN DEV/AppData/Local/Temp/opencode/wr-abilities-cache.json';
const OUT = path.join(process.cwd(), 'src/data/wildRiftAbilities.ts');
const CONCURRENCY = 4;

const stripHtml = (value) =>
  String(value || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&[a-zA-Z#0-9]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const parseAbilities = (html) => {
  const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error('no __NEXT_DATA__');
  const data = JSON.parse(match[1]);
  const page = data.props?.pageProps?.page;
  const blade = (page?.blades || []).find((b) => Array.isArray(b.groups) && b.groups.length > 0);
  if (!blade) throw new Error('no ability groups');
  return {
    championName: page?.title || '',
    groups: blade.groups.map((g) => ({
      name: stripHtml(g.content?.title || g.label || ''),
      subtitle: stripHtml(g.content?.subtitle || ''),
      desc: stripHtml(g.content?.description?.body || ''),
      icon: g.thumbnail?.url || '',
    })),
  };
};

const slotFor = (subtitle, index) => {
  if (index === 0 || /التأثير الكامن|innate|passive/i.test(subtitle)) return 'Passive';
  if (index === 4 || /القدرة الخارقة|ultimate|ult/i.test(subtitle)) return '4';
  const num = subtitle.match(/[1-4]/)?.[0];
  return num === '1' || num === '2' || num === '3' ? num : String(index);
};

const fetchWithRetry = async (url, tries = 3) => {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25_000), headers: { 'user-agent': 'Mozilla/5.0 HORUS-GG-data-audit' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
};

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
let roster;
let slugFor;
let oldProfiles;
try {
  const live = await server.ssrLoadModule('/src/data/championLiveData.ts');
  const wr = await server.ssrLoadModule('/src/data/wildRiftAbilities.ts');
  roster = Object.keys(live.WR_CHAMPION_DATA).sort();
  slugFor = (id) => new URL(wr.getWildRiftOfficialUrl(id)).pathname.split('/').filter(Boolean).pop();
  oldProfiles = wr.WILD_RIFT_PROFILES;
} finally {
  await server.close();
}

let cache = {};
try {
  cache = JSON.parse(await readFile(CACHE, 'utf8'));
} catch {
  // first run
}

const pending = roster.filter((id) => !cache[id]?.en?.groups?.length);
console.log(`Roster: ${roster.length} | cached: ${roster.length - pending.length} | fetching: ${pending.length}`);

const fetchOne = async (id) => {
  const slug = slugFor(id);
  // The Arabic page is missing for a few champions (Riot returns 404) even
  // though the English one exists: keep the official English text then.
  const [arRes, enRes] = await Promise.allSettled([
    fetchWithRetry(`https://wildrift.leagueoflegends.com/ar-ae/champions/${slug}/`),
    fetchWithRetry(`https://wildrift.leagueoflegends.com/en-us/champions/${slug}/`),
  ]);
  if (enRes.status !== 'fulfilled') throw enRes.reason;
  const en = parseAbilities(enRes.value);
  let ar = null;
  if (arRes.status === 'fulfilled') {
    try {
      ar = parseAbilities(arRes.value);
    } catch {
      ar = null;
    }
  }
  if (!ar) console.log(`  note: ${id}: no Arabic page, using the official English text`);
  return { ar, en };
};

let index = 0;
const failures = [];
const worker = async () => {
  while (index < pending.length) {
    const id = pending[index++];
    const n = index;
    try {
      cache[id] = await fetchOne(id);
      console.log(`  [${n}/${pending.length}] ${id}`);
    } catch (err) {
      failures.push(`${id}: ${err.message}`);
      console.log(`  [${n}/${pending.length}] FAILED ${id}: ${err.message}`);
    }
  }
};
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

await writeFile(CACHE, JSON.stringify(cache, null, 2), 'utf8');
if (failures.length) {
  console.error(`\n${failures.length} champion(s) failed. Re-run to retry them:\n${failures.join('\n')}`);
  process.exit(1);
}

const profiles = {};
for (const id of roster) {
  const entry = cache[id];
  const old = oldProfiles[id];
  const arGroups = entry.ar?.groups?.length ? entry.ar.groups : entry.en.groups;
  const skills = arGroups.map((group, i) => {
    const en = entry.en.groups[i] || {};
    const ar = entry.ar?.groups?.[i] || {};
    return {
      slot: slotFor(ar.subtitle || en.subtitle, i),
      nameEn: en.name || ar.name || '',
      nameAr: ar.name || en.name || '',
      descAr: ar.desc || en.desc || '',
      descEn: en.desc || ar.desc || '',
      ...(en.icon || ar.icon ? { icon: en.icon || ar.icon } : {}),
    };
  });
  profiles[id] = {
    wrDiffAr: old?.wrDiffAr || '',
    wrDiffEn: old?.wrDiffEn || '',
    skills,
  };
}

const header = `// Generated from the official Wild Rift champion pages (ar-ae + en-us) on ${new Date().toISOString().slice(0, 10)}.
// Re-run: npm run fetch:wr-abilities  |  Then: npm run baseline:content
// Do not hand-edit the profile map; edit the generator instead.

export interface WildRiftSkill {
  slot: 'Passive' | '1' | '2' | '3' | '4';
  nameEn: string;
  nameAr: string;
  descAr: string;
  descEn: string;
  icon?: string;
}

export interface WildRiftChampProfile {
  wrDiffAr: string;
  wrDiffEn: string;
  skills: WildRiftSkill[];
}

const WR_SLUG_MAP: Record<string, string> = {
  AurelionSol: 'aurelion-sol',
  DrMundo: 'dr-mundo',
  JarvanIV: 'jarvan-iv',
  LeeSin: 'lee-sin',
  MasterYi: 'master-yi',
  MissFortune: 'miss-fortune',
  MonkeyKing: 'wukong',
  Nunu: 'nunu-and-willump',
  TwistedFate: 'twisted-fate',
  XinZhao: 'xin-zhao',
};

export function getWildRiftOfficialUrl(championId: string): string {
  const slug = WR_SLUG_MAP[championId] || championId.toLowerCase().replace(/[^a-z0-9-]/g, '');
  return \`https://wildrift.leagueoflegends.com/en-us/champions/\${slug}/\`;
}

export const WILD_RIFT_PROFILES: Record<string, WildRiftChampProfile> = `;

await writeFile(OUT, `${header}${JSON.stringify(profiles, null, 2)};\n`, 'utf8');
console.log(`\nWrote ${path.relative(process.cwd(), OUT)} with ${Object.keys(profiles).length} champion profiles.`);
