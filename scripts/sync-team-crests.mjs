#!/usr/bin/env node
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'teams');
mkdirSync(OUT_DIR, { recursive: true });

const mod = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'teamCrests.ts')).href);
const crests = mod.TEAM_CREST_URLS || {};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

let saved = 0;
let failed = 0;
for (const [name, url] of Object.entries(crests)) {
  const slug = slugify(name);
  if (url.startsWith('data:image/webp;base64,')) {
    const b64 = url.replace('data:image/webp;base64,', '');
    writeFileSync(path.join(OUT_DIR, `${slug}.webp`), Buffer.from(b64, 'base64'));
    saved++;
    continue;
  }
  if (!url.startsWith('http')) continue;
  const dest = path.join(OUT_DIR, `${slug}.png`);
  if (existsSync(dest)) {
    saved++;
    continue;
  }
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'HORUS-GG-AssetSync/1.0 (+https://horus-gg.horusgg.workers.dev)' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(dest, buf);
    saved++;
  } catch (err) {
    console.warn(`Failed ${name}: ${err?.message || err}`);
    failed++;
  }
}

console.log(`Team crests synced to public/teams/: ${saved} saved, ${failed} failed.`);
