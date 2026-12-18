#!/usr/bin/env node
// Champion data completeness report.
// Loads every champion dataset the site ships and reports, per champion,
// which enrichments are missing (lore summary, videos, WR ability profile...).
// It is a report, not a gate: nothing fails, it prints the gaps so they can be
// filled deliberately instead of being discovered from a half-empty page.
import { createServer } from 'vite';
import { readdir } from 'node:fs/promises';

const verbose = process.argv.includes('--verbose');
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const load = (m) => server.ssrLoadModule(`/src/data/${m}.ts`);
const filesIn = async (dir) => (await readdir(dir, { withFileTypes: true })).flatMap((e) => (e.isDirectory() ? [] : [e.name]));

const lines = [];
const out = (line = '') => lines.push(line);

try {
  const [live, stats, tricks, extra, extra2, wrAbilities, patch, videos, lore] = await Promise.all([
    load('championLiveData'),
    load('championStatsData'),
    load('championTricksData'),
    load('championTricksExtra'),
    load('championTricksExtra2'),
    load('wildRiftAbilities'),
    load('patchHistoryData'),
    load('videoGuidesData'),
    load('championLoreData'),
  ]);
  const championImages = new Set((await filesIn('public/champs')).map((f) => f.replace(/\.[a-z0-9]+$/i, '').toLowerCase()));
  const lolIds = Object.keys(live.LOL_CHAMPION_DATA).sort();
  const wrIds = Object.keys(live.WR_CHAMPION_DATA).sort();
  const allTricks = { ...tricks.CURATED_CHAMPION_TRICKS, ...extra.EXTRA_CHAMPION_TRICKS, ...extra2.EXTRA_CHAMPION_TRICKS_2 };

  out(`LoL PC champions: ${lolIds.length}`);
  out(`Wild Rift champions: ${wrIds.length}`);
  const notInLol = wrIds.filter((id) => !lolIds.includes(id));
  if (notInLol.length) out(`Wild Rift only (not in LoL list): ${notInLol.join(', ')}`);
  out();
  out('Dataset coverage');
  out(`  champion pro tricks: ${Object.keys(allTricks).length} (${Object.values(allTricks).filter((t) => t.wr).length} with Wild Rift variant)`);
  out(`  Wild Rift live stats: ${Object.keys(stats.WR_CHAMPION_STATS).length}`);
  out(`  counter matchups: ${Object.keys(stats.CHAMPION_COUNTERS).length}`);
  out(`  Wild Rift ability profiles: ${Object.keys(wrAbilities.WILD_RIFT_PROFILES).length}`);
  out(`  release metadata: ${Object.keys(patch.CHAMPION_HISTORY_META).length}`);
  out(`  champion videos: ${Object.keys(videos.CHAMPION_VIDEOS).length}`);
  out(`  lore videos: ${Object.keys(videos.CHAMPION_LORE_VIDEOS).length}`);
  out(`  local champion images: ${championImages.size}`);
  out();

  // Fields the champion page needs to show real, non-placeholder data.
  // Everything else is an enrichment (videos, curated lore summary, ...).
  const CORE_FIELDS = new Set(['startingItems', 'items', 'spells', 'keystone', 'skillPriority', 'runes', 'local-image']);

  const audit = (id, game) => {
    const data = (game === 'wr' ? live.WR_CHAMPION_DATA : live.LOL_CHAMPION_DATA)[id];
    const missing = [];
    for (const field of ['startingItems', 'items', 'spells', 'strongAgainst', 'counteredBy']) {
      if (!Array.isArray(data?.[field]) || data[field].length === 0) missing.push(field);
    }
    // Win rate / tier / rank for Wild Rift live in WR_CHAMPION_STATS, not in
    // the live item data, so only the LoL entry is checked for them here.
    for (const field of game === 'wr' ? ['keystone', 'skillPriority'] : ['keystone', 'skillPriority', 'boots', 'winRate', 'tier', 'rank']) {
      if (!data?.[field]) missing.push(field);
    }
    if (!data?.runes?.length) missing.push('runes');
    if (!data?.combos?.length) missing.push('combos');
    if (!data?.alternativeItems?.length) missing.push('alternativeItems');
    const trick = allTricks[id];
    if (!trick) missing.push('tricks');
    else if (game === 'wr' && !trick.wr) missing.push('wr-tricks');
    if (game === 'wr') {
      if (!stats.WR_CHAMPION_STATS[id]) missing.push('wr-stats');
      if (!stats.CHAMPION_COUNTERS[id]) missing.push('counters');
      const profile = wrAbilities.WILD_RIFT_PROFILES[id];
      if (!profile) missing.push('wr-abilities');
      else if (!profile.skills?.length) missing.push('wr-skills-empty');
    } else if (!stats.CHAMPION_COUNTERS[id]) {
      missing.push('counters');
    }
    const releaseMeta = patch.CHAMPION_HISTORY_META[id];
    if (!releaseMeta?.[game === 'wr' ? 'wrReleaseDate' : 'lolReleaseDate']) missing.push('release-meta');
    if (!videos.CHAMPION_VIDEOS[id]) missing.push('videos');
    if (!videos.CHAMPION_LORE_VIDEOS[id]) missing.push('lore-videos');
    if (!championImages.has(id.toLowerCase())) missing.push('local-image');
    if (lore.getChampionLoreProfile(id, ['Fighter'], id).summaryAr.includes('أحد أبطال')) missing.push('lore-summary');
    const coreMissing = missing.filter((f) => CORE_FIELDS.has(f));
    return { id, missing, coreMissing };
  };

  const byField = (rows) => {
    const map = new Map();
    for (const row of rows) for (const field of row.missing) map.set(field, [...(map.get(field) || []), row.id]);
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
  };
  const printSection = (title, rows) => {
    out(title);
    for (const [field, ids] of byField(rows)) {
      out(`  ${field}: ${ids.length}${ids.length ? ` -> ${ids.slice(0, 12).join(', ')}${ids.length > 12 ? ', ...' : ''}` : ''}`);
    }
    out();
  };

  const lolRows = lolIds.map((id) => audit(id, 'lol'));
  const wrRows = wrIds.map((id) => audit(id, 'wr'));
  printSection('LoL PC missing by field', lolRows);
  printSection('Wild Rift missing by field', wrRows);
  out(`Core data complete: LoL PC ${lolRows.filter((r) => !r.coreMissing.length).length}/${lolIds.length} | Wild Rift ${wrRows.filter((r) => !r.coreMissing.length).length}/${wrIds.length}`);
  out(`Every enrichment present: LoL PC ${lolRows.filter((r) => !r.missing.length).length}/${lolIds.length} | Wild Rift ${wrRows.filter((r) => !r.missing.length).length}/${wrIds.length}`);
  if (verbose) {
    out();
    out('Champions with 4+ missing enrichments');
    for (const row of [...lolRows, ...wrRows].filter((r) => r.missing.length >= 4).sort((a, b) => b.missing.length - a.missing.length)) {
      out(`  ${row.id} (${row.missing.length}): ${row.missing.join(', ')}`);
    }
  }
} finally {
  await server.close();
}

console.log(lines.join('\n'));
