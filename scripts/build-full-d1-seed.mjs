#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const esc = (v) => (v === null || v === undefined ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'unknown';

const lines = [
  '-- Migration: 0003_full_site_catalog.sql',
  'CREATE TABLE IF NOT EXISTS champions (id TEXT PRIMARY KEY, game TEXT NOT NULL, name TEXT NOT NULL, title TEXT, roles_json TEXT NOT NULL DEFAULT \'[]\', image_url TEXT);',
  'CREATE TABLE IF NOT EXISTS items (id TEXT NOT NULL, game TEXT NOT NULL, name_ar TEXT, name_en TEXT, description_ar TEXT, image_url TEXT, PRIMARY KEY (id, game));',
  'CREATE TABLE IF NOT EXISTS glossary_terms (id TEXT PRIMARY KEY, term TEXT NOT NULL, category TEXT, definition_ar TEXT NOT NULL);',
  'CREATE TABLE IF NOT EXISTS leaks (id TEXT PRIMARY KEY, title_ar TEXT NOT NULL, game TEXT, status TEXT, date TEXT);',
  'CREATE TABLE IF NOT EXISTS creators (id TEXT PRIMARY KEY, name TEXT NOT NULL, handle TEXT, kind TEXT, country TEXT, games_json TEXT NOT NULL DEFAULT \'[]\', avatar_url TEXT, verified INTEGER NOT NULL DEFAULT 0);',
];

// 1. Champions (LoL PC + Wild Rift)
const champMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'championLiveData.ts')).href);
for (const [id, c] of Object.entries(champMod.LOL_CHAMPION_DATA || {})) {
  lines.push(
    `INSERT OR IGNORE INTO champions (id, game, name, title, roles_json, image_url) VALUES (${esc(id)}, 'lol-pc', ${esc(c.name || id)}, ${esc(c.title || null)}, ${esc(JSON.stringify(c.roles || []))}, ${esc(`/champs/${id}.webp`)});`,
  );
}
for (const [id, c] of Object.entries(champMod.WR_CHAMPION_DATA || {})) {
  lines.push(
    `INSERT OR IGNORE INTO champions (id, game, name, title, roles_json, image_url) VALUES (${esc(`wr-${id}`)}, 'wild-rift', ${esc(c.name || id)}, ${esc(c.title || null)}, ${esc(JSON.stringify(c.roles || []))}, ${esc(`/champs/${id}.webp`)});`,
  );
}

// 2. Items (LoL PC + Wild Rift)
const itemsMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'itemDescriptionsAr.ts')).href);
for (const [id, item] of Object.entries(itemsMod.LOL_ITEMS_AR || {})) {
  const nameAr = typeof item === 'string' ? id : item?.nameAr || item?.name || id;
  const descAr = typeof item === 'string' ? item : item?.descriptionAr || item?.desc || '';
  lines.push(
    `INSERT OR IGNORE INTO items (id, game, name_ar, name_en, description_ar) VALUES (${esc(id)}, 'lol-pc', ${esc(nameAr)}, ${esc(item?.name || id)}, ${esc(descAr)});`,
  );
}
for (const [id, item] of Object.entries(itemsMod.WR_ITEMS_AR || {})) {
  const nameAr = typeof item === 'string' ? id : item?.nameAr || item?.name || id;
  const descAr = typeof item === 'string' ? item : item?.descriptionAr || item?.desc || '';
  lines.push(
    `INSERT OR IGNORE INTO items (id, game, name_ar, name_en, description_ar) VALUES (${esc(id)}, 'wild-rift', ${esc(nameAr)}, ${esc(item?.name || id)}, ${esc(descAr)});`,
  );
}

// 3. Glossary
const glossaryMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'glossary.ts')).href);
for (const g of glossaryMod.GLOSSARY || []) {
  lines.push(
    `INSERT OR IGNORE INTO glossary_terms (id, term, category, definition_ar) VALUES (${esc(g.id || slugify(g.term))}, ${esc(g.term)}, ${esc(g.category || null)}, ${esc(g.definitionAr || g.definition || '')});`,
  );
}

// 4. Leaks
const leaksMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'leaksData.ts')).href);
for (const l of leaksMod.LEAKS_DATA || []) {
  lines.push(
    `INSERT OR IGNORE INTO leaks (id, title_ar, game, status, date) VALUES (${esc(l.id || slugify(l.titleAr))}, ${esc(l.titleAr || l.title || '')}, ${esc(l.game || null)}, ${esc(l.status || null)}, ${esc(l.date || null)});`,
  );
}

// 5. Enrich tournament_editions with winner/runner_up/dates/score from tournamentsData.ts
const tournMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'tournamentsData.ts')).href);
for (const t of tournMod.TOURNAMENTS_DATA || []) {
  const seriesId = slugify(t.seriesId || t.league || t.id);
  const startDate = t.startDate || (t.year ? `${t.year}` : null);
  const endDate = t.endDate || null;
  const winner = t.winner || null;
  const runnerUp = t.runnerUp || null;
  const finalScore = t.finalScore || null;
  const location = t.location || t.hostCity || null;
  const prizePool = t.prizePool || null;
  lines.push(
    `UPDATE tournament_editions SET start_date = COALESCE(start_date, ${esc(startDate)}), end_date = COALESCE(end_date, ${esc(endDate)}), location = COALESCE(location, ${esc(location)}), champion_team_id = COALESCE(champion_team_id, ${esc(winner)}), runner_up_team_id = COALESCE(runner_up_team_id, ${esc(runnerUp)}), final_score = COALESCE(final_score, ${esc(finalScore)}), prize_pool = COALESCE(prize_pool, ${esc(prizePool)}), status = ${esc(t.status || 'finished')} WHERE edition_id = ${esc(t.id)};`,
  );
  lines.push(
    `UPDATE tournament_series SET logo_url = COALESCE(logo_url, ${esc(`/tournaments/${seriesId}.svg`)}) WHERE series_id = ${esc(seriesId)};`,
  );
}

// 6. Creators & Teams parsed cleanly from creatorsData.ts
const creatorsSrc = readFileSync(path.join(ROOT, 'src', 'data', 'creatorsData.ts'), 'utf8');
const blocks = creatorsSrc.split(/\n  \{/).slice(1);
for (const b of blocks) {
  const id = (b.match(/id:\s*'([^']+)'/) || [])[1];
  const name = (b.match(/name:\s*'([^']+)'/) || [])[1];
  if (!id || !name) continue;
  const handle = (b.match(/handle:\s*'([^']+)'/) || [])[1] || null;
  const kind = (b.match(/kind:\s*'([^']+)'/) || [])[1] || 'creator';
  const country = (b.match(/country:\s*'([^']+)'/) || [])[1] || null;
  const verified = /verified:\s*true/.test(b) ? 1 : 0;
  lines.push(
    `INSERT OR IGNORE INTO creators (id, name, handle, kind, country, verified) VALUES (${esc(id)}, ${esc(name)}, ${esc(handle)}, ${esc(kind)}, ${esc(country)}, ${verified});`,
  );
}

const outPath = path.join(ROOT, 'migrations', '0003_full_site_catalog.sql');
writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
console.log(`Generated ${path.relative(ROOT, outPath)} with ${lines.length} SQL statements.`);
