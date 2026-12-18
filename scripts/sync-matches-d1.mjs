import { execFileSync } from 'node:child_process';
import { writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PS_KEY = process.env.PANDASCORE_API_KEY || '';
const CITO_KEY = process.env.CITO_API_KEY || '';
const KV_ID = '5e7b1e429ab94056bf157c9e87e8ea09';

async function fetchJson(url, headers = {}) {
  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'HORUS-GG-Sync/1.0', ...headers },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function formatCairo(dtRaw) {
  if (!dtRaw) return { label: 'TBD', isToday: false };
  const dt = new Date(dtRaw);
  if (Number.isNaN(dt.getTime())) return { label: String(dtRaw), isToday: false };
  const label = `${dt.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Cairo',
  })} EET`;
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const matchDay = dt.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  return { label, isToday: today === matchDay };
}

async function main() {
  const entries = [];
  const seen = new Set();

  if (PS_KEY) {
    const psHeaders = { Authorization: `Bearer ${PS_KEY}` };
    const feeds = [
      { game: 'lol-pc', status: 'live', url: 'https://api.pandascore.co/lol/matches/running?per_page=10' },
      { game: 'lol-pc', status: 'upcoming', url: 'https://api.pandascore.co/lol/matches/upcoming?per_page=12' },
      { game: 'lol-pc', status: 'completed', url: 'https://api.pandascore.co/lol/matches/past?per_page=12' },
      { game: 'valorant', status: 'live', url: 'https://api.pandascore.co/valorant/matches/running?per_page=10' },
      { game: 'valorant', status: 'upcoming', url: 'https://api.pandascore.co/valorant/matches/upcoming?per_page=10' },
      { game: 'valorant', status: 'completed', url: 'https://api.pandascore.co/valorant/matches/past?per_page=10' },
    ];
    for (const f of feeds) {
      const items = await fetchJson(f.url, psHeaders);
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        const o1 = item.opponents?.[0]?.opponent;
        const o2 = item.opponents?.[1]?.opponent;
        if (!o1?.name || !o2?.name) continue;
        const key = `${f.game}|${f.status}|${o1.name.toLowerCase()}|${o2.name.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const { label, isToday } = formatCairo(item.begin_at || item.scheduled_at);
        const s1 = item.results?.find((r) => r.team_id === o1.id)?.score;
        const s2 = item.results?.find((r) => r.team_id === o2.id)?.score;
        const streamUrl = item.streams_list?.find((s) => s.main)?.raw_url || item.streams_list?.[0]?.raw_url;
        entries.push({
          id: `ps-${f.game}-${item.id ?? `${o1.name}-${o2.name}`}`,
          status: f.status,
          game: f.game,
          event: item.league?.name || item.tournament?.name || (f.game === 'lol-pc' ? 'LoL Esports' : 'VALORANT'),
          roundInfo: item.tournament?.name,
          team1: o1.name,
          team2: o2.name,
          team1Logo: o1.image_url || undefined,
          team2Logo: o2.image_url || undefined,
          score1: s1 !== undefined ? String(s1) : undefined,
          score2: s2 !== undefined ? String(s2) : undefined,
          winnerIndex: item.winner_id ? (item.winner_id === o1.id ? 1 : item.winner_id === o2.id ? 2 : undefined) : undefined,
          timeLabel: f.status === 'live' ? 'LIVE' : label,
          url: streamUrl || `#/esports/matches/${f.game}`,
          isToday: f.status === 'live' ? true : isToday,
        });
      }
    }
  }

  if (CITO_KEY) {
    const citoRes = await fetchJson('https://api.citoapi.com/api/v1/lol/matches/recent?limit=10', {
      'x-api-key': CITO_KEY,
    });
    const arr = Array.isArray(citoRes)
      ? citoRes
      : Array.isArray(citoRes?.data)
        ? citoRes.data
        : Array.isArray(citoRes?.matches)
          ? citoRes.matches
          : [];
    for (const cm of arr) {
      if (!cm.team1 || !cm.team2) continue;
      const key = `lol-pc|completed|${cm.team1.toLowerCase()}|${cm.team2.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const { label } = formatCairo(cm.begin_at || cm.date);
      const s1 = cm.score1 !== undefined ? Number(cm.score1) : undefined;
      const s2 = cm.score2 !== undefined ? Number(cm.score2) : undefined;
      entries.push({
        id: `cito-lol-${cm.id ?? key}`,
        status: 'completed',
        game: 'lol-pc',
        event: cm.league || cm.tournament || 'LoL Esports',
        roundInfo: cm.tournament,
        team1: cm.team1,
        team2: cm.team2,
        team1Logo: cm.team1_logo,
        team2Logo: cm.team2_logo,
        score1: s1 !== undefined && !Number.isNaN(s1) ? String(s1) : undefined,
        score2: s2 !== undefined && !Number.isNaN(s2) ? String(s2) : undefined,
        winnerIndex: s1 !== undefined && s2 !== undefined && s1 !== s2 ? (s1 > s2 ? 1 : 2) : undefined,
        timeLabel: label,
        url: '#/esports/matches/lol-pc',
      });
    }
  }

  if (entries.length === 0) {
    console.log('No entries fetched; skipping KV update.');
    return;
  }

  const tmpFile = join(tmpdir(), 'horus-ps-matches.json');
  writeFileSync(tmpFile, JSON.stringify(entries), 'utf8');
  try {
    execFileSync(
      'npx',
      ['wrangler', 'kv', 'key', 'put', '--namespace-id', KV_ID, '--remote', '--ttl', '21600', 'ps:matches:v1', '--path', tmpFile],
      { stdio: 'inherit', shell: process.platform === 'win32' }
    );
    console.log(`Synced ${entries.length} matches to HORUS_CACHE (ps:matches:v1).`);
  } finally {
    try { unlinkSync(tmpFile); } catch {}
  }
}

main();
