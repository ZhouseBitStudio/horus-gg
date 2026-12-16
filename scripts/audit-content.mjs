import { createServer } from 'vite';
import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import path from 'node:path';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const load = (m) => server.ssrLoadModule(`/src/data/${m}.ts`);
const issues = [];
const flag = (kind, detail) => issues.push(`[${kind}] ${detail}`);

try {
  const [tour, creators, builds, valorant, wrItems, wrAll, live, patch, videos, glossary, leaks, spells, crests, stats, tricks, extra, extra2, wrAb, vs] = await Promise.all([
    load('tournamentsData'), load('creatorsData'), load('buildsData'), load('valorantData'),
    load('wildRiftItems'), load('wildRiftAllItems'), load('championLiveData'), load('patchHistoryData'),
    load('videoGuidesData'), load('glossary'), load('leaksData'), load('spellsData'), load('teamCrests'),
    load('championStatsData'), load('championTricksData'), load('championTricksExtra'), load('championTricksExtra2'),
    load('wildRiftAbilities'), load('championVsTips'),
  ]);

  const lolIds = new Set(Object.keys(live.LOL_CHAMPION_DATA));
  const wrIds = new Set(Object.keys(live.WR_CHAMPION_DATA));
  const allIds = new Set([...lolIds, ...wrIds]);

  // ---- duplicate ids in the main record lists
  const dup = (list, key = 'id') => {
    const seen = new Set();
    for (const row of list) {
      const v = row?.[key];
      if (!v) flag('EMPTY', `missing ${key} in a record`);
      else if (seen.has(v)) flag('DUP', `${key} duplicated: ${v}`);
      else seen.add(v);
    }
  };
  dup(tour.TOURNAMENTS_DATA);
  dup(tour.TOURNAMENTS_DATA.filter((t) => t.editionKey), 'editionKey');
  dup(creators.INITIAL_CREATORS);
  dup(builds.MOBA_BUILDS);
  dup(builds.PRO_TRICKS);
  dup(valorant.VALORANT_TRICKS);
  dup(valorant.VALORANT_SETUPS);
  dup(valorant.CROSSHAIR_PRESETS);

  // ---- tournament consistency
  for (const t of tour.TOURNAMENTS_DATA) {
    if (!/^\d{4}/.test(String(t.year || ''))) flag('TOUR', `${t.id}: bad year ${t.year}`);
    if (t.windowStart && t.year && String(t.year).slice(0, 4) !== t.windowStart.slice(0, 4) && !t.windowStart.startsWith('2025-12')) {
      flag('TOUR', `${t.id}: year ${t.year} vs windowStart ${t.windowStart}`);
    }
    if (t.status === 'complete' && !t.winner) flag('TOUR', `${t.id}: complete without winner`);
    // Aggregate season entries list several title holders ("A & B"); their
    // single score/runner-up only describes one final, so skip those.
    const aggregateWinner = Boolean(t.winner && /[&/,]/.test(t.winner));
    if (t.winner && t.runnerUp && t.score && !aggregateWinner) {
      const m = String(t.score).match(/(\d+)\s*[-–:]\s*(\d+)/);
      if (m && Number(m[1]) <= Number(m[2])) flag('TOUR', `${t.id}: winner ${t.winner} score ${t.score} vs ${t.runnerUp}`);
    }
    for (const match of t.matches || []) {
      if (match.winnerIndex === 1 && typeof match.score1 === 'number' && typeof match.score2 === 'number' && match.score1 < match.score2) {
        flag('TOUR', `${t.id}/${match.id}: winnerIndex 1 but ${match.score1}-${match.score2}`);
      }
      if (match.winnerIndex === 2 && typeof match.score1 === 'number' && typeof match.score2 === 'number' && match.score2 < match.score1) {
        flag('TOUR', `${t.id}/${match.id}: winnerIndex 2 but ${match.score1}-${match.score2}`);
      }
    }
    if (t.winner && t.finalDate && t.windowEnd && t.finalDate > t.windowEnd) flag('TOUR', `${t.id}: finalDate ${t.finalDate} after windowEnd ${t.windowEnd}`);
    const names = Array.isArray(t.participatingTeams) ? t.participatingTeams : [];
    if (t.winner && !aggregateWinner && names.length && !names.includes(t.winner)) flag('TOUR', `${t.id}: winner not in participatingTeams`);
    if (t.runnerUp && names.length && !names.includes(t.runnerUp)) flag('TOUR', `${t.id}: runner-up not in participatingTeams`);
    const players = (t.roster || []).map((p) => p.ign);
    if (new Set(players).size !== players.length) flag('TOUR', `${t.id}: duplicate roster player`);
  }

  // ---- champion id references across datasets
  const checkChampKeys = (label, obj, pool = allIds) => {
    for (const key of Object.keys(obj || {})) {
      if (!pool.has(key)) flag('CHAMPKEY', `${label}: unknown champion id "${key}"`);
    }
  };
  checkChampKeys('CHAMPION_HISTORY_META', patch.CHAMPION_HISTORY_META);
  checkChampKeys('CHAMPION_VIDEOS', videos.CHAMPION_VIDEOS);
  checkChampKeys('CHAMPION_LORE_VIDEOS', videos.CHAMPION_LORE_VIDEOS);
  checkChampKeys('CURATED_CHAMPION_TRICKS', tricks.CURATED_CHAMPION_TRICKS);
  checkChampKeys('EXTRA_CHAMPION_TRICKS', extra.EXTRA_CHAMPION_TRICKS);
  checkChampKeys('EXTRA_CHAMPION_TRICKS_2', extra2.EXTRA_CHAMPION_TRICKS_2);
  checkChampKeys('WILD_RIFT_PROFILES', wrAb.WILD_RIFT_PROFILES, wrIds);
  checkChampKeys('CHAMPION_VS_TIPS', vs.CHAMPION_VS_TIPS);
  for (const [id, tips] of Object.entries(vs.CHAMPION_VS_TIPS)) {
    if (!Array.isArray(tips) || tips.length === 0) flag('VS_TIPS', `${id}: no tips`);
    else if (tips.some((t) => typeof t !== 'string' || !t.trim())) flag('VS_TIPS', `${id}: empty tip`);
    else if (tips.some((t) => /[A-Za-z]{3,}\s*\([^)]*[A-Za-z][^)]*\)/.test(t) && /undefined|NaN/.test(t))) flag('VS_TIPS', `${id}: placeholder text`);
  }
  // Wild Rift has exclusives (Norra) that DDragon does not know about; they
  // are valid keys even though they are not in the PC-based roster.
  for (const key of Object.keys(stats.WR_CHAMPION_STATS)) {
    if (!wrIds.has(key) && !patch.isChampionInWildRift(key)) flag('CHAMPKEY', `WR_CHAMPION_STATS: unknown champion id "${key}"`);
  }
  checkChampKeys('CHAMPION_COUNTERS', stats.CHAMPION_COUNTERS, wrIds);

  // ---- live champion data internals
  for (const [game, data] of [['lol', live.LOL_CHAMPION_DATA], ['wr', live.WR_CHAMPION_DATA]]) {
    for (const [id, d] of Object.entries(data)) {
      const pool = game === 'wr' ? wrIds : lolIds;
      for (const m of [...(d.strongAgainst || []), ...(d.counteredBy || [])]) {
        if (!m?.id) flag('LIVE', `${game}/${id}: matchup without id`);
        else if (!allIds.has(m.id)) flag('LIVE', `${game}/${id}: matchup vs unknown champion "${m.id}"`);
      }
      for (const it of [...(d.startingItems || []), ...(d.items || []), ...(d.alternativeItems || []).map((a) => a.item)]) {
        if (!it?.name) flag('LIVE', `${game}/${id}: item without name`);
      }
      if ((d.spells || []).some((s) => !s || typeof s !== 'string')) flag('LIVE', `${game}/${id}: bad spell entry`);
      for (const a of d.alternativeItems || []) {
        if (typeof a.slot !== 'number' || a.slot < 0 || a.slot > 6) flag('LIVE', `${game}/${id}: alternative slot ${a.slot}`);
      }
      if (!pool.has(id)) flag('LIVE', `${game}: champion key outside its own list ${id}`);
    }
  }

  // ---- summoner spell references
  const spellKeys = new Set(Object.keys(spells.SUMMONER_SPELLS_INFO));
  const spellNames = new Set(Object.values(spells.SUMMONER_SPELLS_INFO).flatMap((s) => [s.nameEn, s.nameAr]));
  for (const [game, data] of [['lol', live.LOL_CHAMPION_DATA], ['wr', live.WR_CHAMPION_DATA]]) {
    for (const [id, d] of Object.entries(data)) {
      for (const sp of d.spells || []) {
        const clean = String(sp).replace(/^Summoner/, '');
        if (!spellKeys.has(sp) && !spellKeys.has(clean) && !spellNames.has(sp)) flag('SPELL', `${game}/${id}: unknown spell "${sp}"`);
      }
    }
  }

  // ---- item references in builds
  const itemNames = new Set([
    ...Object.values(wrItems.WILD_RIFT_ITEMS_DB).map((i) => i.name.toLowerCase()),
    ...Object.values(wrAll.WILD_RIFT_ALL_ITEMS || {}).map((i) => (i?.name || '').toLowerCase()),
  ]);
  for (const b of [...builds.MOBA_BUILDS, ...builds.PRO_TRICKS]) {
    for (const it of b.items || []) {
      const n = (it?.name || '').toLowerCase();
      if (n && itemNames.size && !itemNames.has(n)) flag('ITEMREF', `${b.id}: unknown item "${it.name}"`);
    }
  }

  // ---- video ids and urls
  const videoSets = [['CHAMPION_VIDEOS', videos.CHAMPION_VIDEOS], ['CHAMPION_LORE_VIDEOS', videos.CHAMPION_LORE_VIDEOS], ['VALORANT_VIDEOS', videos.VALORANT_VIDEOS]];
  for (const [label, obj] of videoSets) {
    for (const [key, value] of Object.entries(obj || {})) {
      const entries = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value || {});
      for (const [slot, v] of entries) {
        const vid = typeof v === 'string' ? v : v?.videoId;
        if (vid && !/^[A-Za-z0-9_-]{11}$/.test(vid)) flag('VIDEO', `${label}[${key}.${slot}]: bad id "${vid}"`);
        const url = typeof v === 'object' ? v?.url : undefined;
        if (url && !/^https:\/\//.test(url)) flag('URL', `${label}[${key}.${slot}]: ${url}`);
      }
    }
  }

  // ---- every URL in data files must be well formed
  const files = ['tournamentsData', 'creatorsData', 'buildsData', 'valorantData', 'videoGuidesData', 'leaksData', 'teamCrests'];
  for (const f of files) {
    const src = await readFile(path.join(process.cwd(), 'src/data', `${f}.ts`), 'utf8');
    for (const m of src.matchAll(/https?:\/\/[^\s'"`<>)}\]]+/g)) {
      const url = m[0].replace(/[.,;]+$/, '');
      if (/undefined|null|\[object/.test(url)) flag('URL', `${f}: ${url}`);
      if (url.startsWith('http://')) flag('URL', `${f}: insecure ${url}`);
    }
  }

  // ---- text quality scan across data + components
  const textFiles = ['src/data', 'src/components', 'worker'].flatMap((dir) =>
    readdirSync(path.join(process.cwd(), dir), { recursive: true })
      .map((x) => path.join(dir, String(x)))
      .filter((x) => /\.(ts|tsx)$/.test(x))
  );
  const badPatterns = [
    ['MOJIBAKE', /O[�\uFFFD]|[ÃØÙ][\u0080-\u00BF]/],
    ['REPLACEMENT', /\uFFFD/],
    ['PLACEHOLDER', /\[object Object\]/],
    ['TODO', /\b(TODO|FIXME|lorem ipsum)\b/i],
  ];
  for (const file of textFiles) {
    const src = await readFile(path.join(process.cwd(), file), 'utf8');
    for (const [kind, re] of badPatterns) {
      const m = src.match(re);
      if (m) {
        const idx = m.index || 0;
        flag(kind, `${file}:${src.slice(0, idx).split('\n').length}: ${JSON.stringify(src.slice(Math.max(0, idx - 40), idx + 60))}`);
      }
    }
  }

  // ---- creators
  for (const c of creators.INITIAL_CREATORS) {
    if (!c.name) flag('CREATOR', `${c.id}: empty name`);
    if (!c.games?.length) flag('CREATOR', `${c.id}: no games`);
    for (const p of c.platforms || []) {
      if (!/^https:\/\//.test(p.url || '')) flag('CREATOR', `${c.id}: bad platform url ${p.url}`);
    }
    // A team can legitimately list two Twitch channels (one per player) as
    // long as they are different channels with different labels.
    const seen = new Set();
    for (const p of c.platforms || []) {
      const key = `${p.platform}|${p.url}|${p.label || ''}`;
      if (seen.has(key)) flag('CREATOR', `${c.id}: exact duplicate platform entry ${p.platform}`);
      seen.add(key);
    }
  }

  // ---- items
  for (const [id, item] of Object.entries(wrItems.WILD_RIFT_ITEMS_DB)) {
    if (!item.name || !item.nameAr) flag('ITEM', `${id}: missing name/nameAr`);
    if (!item.statsAr?.length || !item.statsEn?.length) flag('ITEM', `${id}: missing stats`);
    if (!item.passiveAr && !item.passiveEn) flag('ITEM', `${id}: missing passive text`);
  }

  // ---- glossary / leaks
  for (const g of glossary.GLOSSARY) if (!g.term || !g.short) flag('GLOSSARY', `${g.term}: empty fields`);
  for (const l of leaks.LEAKS_DATA) if (!l.titleAr || !l.titleEn || !l.summaryAr) flag('LEAK', `${l.id || l.titleEn}: empty fields`);

  // ---- crests
  for (const [team, url] of Object.entries(crests.TEAM_CREST_URLS || {})) {
    if (!/^https:\/\//.test(url) && !/^\//.test(url) && !/^data:image\//.test(url)) flag('CREST', `${team}: bad url ${url.slice(0, 60)}`);
  }

  // Champion ids embedded in the lore maps must be spelled exactly like the
  // DDragon ids, otherwise the region/allies lookup silently misses them.
  const loreSrc = await readFile(path.join(process.cwd(), 'src/data/championLoreData.ts'), 'utf8');
  for (const blockName of ['CHAMP_REGION_MAP', 'CHAMP_CONNECTIONS']) {
    const block = loreSrc.split(`const ${blockName}`)[1]?.split('\n};')[0] || '';
    for (const m of block.matchAll(/(?:^|[\s{,])([A-Z][A-Za-z0-9]*):\s*['{]/gm)) {
      if (!allIds.has(m[1])) flag('CHAMPKEY', `${blockName}: unknown champion id "${m[1]}"`);
    }
  }
} finally {
  await server.close();
}

const grouped = new Map();
for (const line of issues) {
  const kind = line.slice(1, line.indexOf(']'));
  grouped.set(kind, [...(grouped.get(kind) || []), line]);
}
console.log(`Total issues: ${issues.length}`);
for (const [kind, lines] of [...grouped.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`\n== ${kind} (${lines.length}) ==`);
  for (const line of lines.slice(0, 25)) console.log('  ' + line);
  if (lines.length > 25) console.log(`  ... ${lines.length - 25} more`);
}
