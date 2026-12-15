#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'tournaments');
mkdirSync(OUT_DIR, { recursive: true });

const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'unknown';

const tournMod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'tournamentsData.ts')).href);
const tournaments = tournMod.TOURNAMENTS_DATA || [];

const GAME_ACCENT = {
  'lol-pc': '#C89B3C',
  valorant: '#D92638',
  'wild-rift': '#00B8D9',
};

const seen = new Set();
let created = 0;

for (const t of tournaments) {
  const seriesId = slugify(t.seriesId || t.league || t.id);
  if (seen.has(seriesId)) continue;
  seen.add(seriesId);

  const accent = GAME_ACCENT[t.game] || '#FABC4D';
  const label = (t.league || t.nameEn || seriesId)
    .replace(/[^A-Za-z0-9 ]+/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.slice(0, 3).toUpperCase())
    .join('')
    .slice(0, 5) || 'GG';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="8" fill="#141821" stroke="#262D3D" stroke-width="2"/>
  <path d="M12 14h40v22c0 12-20 18-20 18S12 48 12 36V14z" fill="#1A1F2A" stroke="${accent}" stroke-width="2"/>
  <text x="32" y="37" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="13" fill="${accent}">${label}</text>
</svg>
`;
  writeFileSync(path.join(OUT_DIR, `${seriesId}.svg`), svg, 'utf8');
  created++;
}

console.log(`Generated ${created} tournament logos in public/tournaments/.`);
