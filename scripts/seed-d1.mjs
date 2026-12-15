#!/usr/bin/env node
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const esc = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);

const tournamentsMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'tournamentsData.ts')).href);
const crestsMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'teamCrests.ts')).href);

const tournaments = tournamentsMod.TOURNAMENTS_DATA || [];
const crests = crestsMod.TEAM_CREST_URLS || {};

const lines = [
  '-- Migration: 0002_seed_existing_data.sql (additive seed from existing site data)',
];

const seenSeries = new Set();
const seenTeams = new Set();

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'unknown';
}

for (const [teamName, logoUrl] of Object.entries(crests)) {
  const id = slugify(teamName);
  if (seenTeams.has(id)) continue;
  seenTeams.add(id);
  lines.push(
    `INSERT OR IGNORE INTO teams (canonical_id, name, logo_url, source_name, verification_level) VALUES (${esc(id)}, ${esc(teamName)}, ${esc(logoUrl)}, 'existing_site', 'existing_site');`,
  );
  lines.push(
    `INSERT OR IGNORE INTO team_aliases (alias, canonical_team_id) VALUES (${esc(teamName.toLowerCase())}, ${esc(id)});`,
  );
}

for (const t of tournaments) {
  const seriesId = slugify(t.seriesId || t.league || t.id);
  const game = t.game || 'lol-pc';
  if (!seenSeries.has(seriesId)) {
    seenSeries.add(seriesId);
    lines.push(
      `INSERT OR IGNORE INTO tournament_series (series_id, name, name_ar, game, region, description_ar, logo_url, source_name, verification_level) VALUES (${esc(seriesId)}, ${esc(t.nameEn || t.name || seriesId)}, ${esc(t.nameAr || t.name)}, ${esc(game)}, ${esc(t.region || null)}, ${esc(t.descriptionAr || null)}, ${esc(t.logo || null)}, 'existing_site', 'existing_site');`,
    );
  }
  const year = Number(t.year) || 2025;
  lines.push(
    `INSERT OR IGNORE INTO tournament_editions (edition_id, series_id, year, split, name, name_ar, location, start_date, end_date, champion_team_id, runner_up_team_id, final_score, prize_pool, status, source_name, verification_level) VALUES (${esc(t.id)}, ${esc(seriesId)}, ${year}, ${esc(t.split || null)}, ${esc(t.nameEn || t.name)}, ${esc(t.nameAr || t.name)}, ${esc(t.location || null)}, ${esc(t.startDate || null)}, ${esc(t.endDate || null)}, ${esc(t.winner ? slugify(t.winner) : null)}, ${esc(t.runnerUp ? slugify(t.runnerUp) : null)}, ${esc(t.finalScore || null)}, ${esc(t.prizePool || null)}, ${esc(t.status || 'finished')}, 'existing_site', 'existing_site');`,
  );
}

const outPath = path.join(ROOT, 'migrations', '0002_seed_existing_data.sql');
writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(`Generated ${path.relative(ROOT, outPath)}: ${seenTeams.size} teams, ${seenSeries.size} series, ${tournaments.length} editions.`);
