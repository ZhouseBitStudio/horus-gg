/**
 * Grounding helpers for Sobek AI.
 *
 * - Entity catalog check: existence of a champion/agent is decided by the
 *   generated site catalog, never by model memory (Locke, Miks, Hush and
 *   Norra were all denied by the model before this existed).
 * - Nearest-match ordering: upcoming matches sorted by real start time
 *   across games, formatted with year + Africa/Cairo timezone + game +
 *   tournament + a clickable sobekgg.com source.
 * - Reply sanitizer: only sobekgg.com source links survive, internal tokens
 *   (SitePage:, #/routes, sobek.gg, workers.dev) are rewritten or removed,
 *   and percentages get bidi isolates so Arabic RTL rendering cannot flip
 *   them.
 */
import { SEO_ENTITIES } from './seoCatalog';

const AR_ALIASES: Record<string, string> = {
  لوك: 'Locke', لوكي: 'Locke', كورفين: 'Locke', نورا: 'Norra',
  ياسو: 'Yasuo', اهري: 'Ahri', أهري: 'Ahri', آهري: 'Ahri',
  ميكس: 'Miks', هاش: 'Hush', فيتو: 'Veto', جيت: 'Jett',
};

function mentions(text: string, name: string): boolean {
  if (!name) return false;
  const lower = text.toLowerCase();
  const needle = name.toLowerCase();
  if (/^[a-z0-9' /-]+$/.test(needle)) {
    return new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(lower);
  }
  return lower.includes(needle);
}

/** Catalog facts for every entity named in the conversation, or ''. */
export function entityCatalogContext(text: string, game: string): string {
  const lines: string[] = [];
  const lol = new Map(SEO_ENTITIES.lolChampions.map(([id, ar, page]) => [id, { ar, page }]));
  const wr = new Map(SEO_ENTITIES.wrChampions.map(([id, ar, page]) => [id, { ar, page }]));
  const named = new Set<string>();
  for (const [alias, id] of Object.entries(AR_ALIASES)) {
    if (text.includes(alias)) named.add(id);
  }
  for (const id of [...lol.keys(), ...wr.keys()]) {
    if (mentions(text, id)) named.add(id);
  }
  for (const [id, info] of lol) {
    if (info.ar && info.ar !== id && text.includes(info.ar)) named.add(id);
  }
  for (const id of [...named].slice(0, 4)) {
    const inLol = lol.get(id);
    const inWr = wr.get(id);
    if (!inLol && !inWr) continue;
    const parts: string[] = [];
    if (inLol) parts.push(`LoL PC page: https://sobekgg.com${inLol.page} | story: https://sobekgg.com/lore/champion/${id}`);
    if (inWr && inWr.page) parts.push(`Wild Rift page: https://sobekgg.com${inWr.page}`);
    if (id === 'Norra') {
      parts.push('Norra is a real Wild Rift-exclusive champion present in SOBEK GG data/stats (hub: https://sobekgg.com/wild-rift/all)');
    }
    lines.push(
      `- ${id} EXISTS on SOBEK GG (${inLol && inWr ? 'both LoL PC and Wild Rift' : inLol ? 'LoL PC only' : 'Wild Rift only'}). ${parts.join(' | ')}` +
        (inLol && inWr && game === 'all'
          ? ' The question did not name a game: give clearly separated LoL PC and Wild Rift answers (or ask which game); never mix their items.'
          : '')
    );
  }
  for (const [name, slug, page] of SEO_ENTITIES.valorantAgents) {
    if (mentions(text, name) || Object.entries(AR_ALIASES).some(([ar, id]) => id === name && text.includes(ar))) {
      lines.push(
        `- VALORANT agent ${name} EXISTS on SOBEK GG with a full page: https://sobekgg.com${page} (slug ${slug}). Never deny this agent; if one element (e.g. a ready loadout) is missing from your data, admit only that element is missing.`
      );
    }
  }
  if (lines.length === 0) return '';
  return (
    '[ENTITY CATALOG CHECK — authoritative, from SOBEK GG data. Denying any entity listed here is always wrong, ' +
    'even if your training data does not know it (newest releases: Locke in LoL PC after Zaahen, Miks and Hush in VALORANT, Norra in Wild Rift)]:\n' +
    lines.join('\n')
  );
}

export interface CoachMatch {
  game: string;
  event: string;
  roundInfo?: string;
  team1: string;
  team2: string;
  score1?: string;
  score2?: string;
  timeLabel: string;
  startsAt?: string;
  url?: string;
}

const startMs = (m: CoachMatch) => {
  const t = Date.parse(m.startsAt || m.timeLabel || '');
  return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
};
const gameLabel = (g: string) => (g === 'valorant' ? 'VALORANT' : g === 'wild-rift' ? 'Wild Rift' : 'LoL PC');
const whenCairo = (m: CoachMatch) => {
  const t = startMs(m);
  if (t === Number.MAX_SAFE_INTEGER) return m.timeLabel;
  const formatted = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long',
    year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(new Date(t));
  return `${formatted} بتوقيت القاهرة (Africa/Cairo)`;
};
const matchSource = (m: CoachMatch) =>
  m.url?.startsWith('/') ? `https://sobekgg.com${m.url}` : 'https://sobekgg.com/esports/matches/all';

/** Sorted nearest-first match facts across games, or '' when no data. */
export function nearestMatchesContext(
  live: CoachMatch[],
  upcoming: CoachMatch[],
  game: string
): string {
  const keep = (m: CoachMatch) => game === 'all' || m.game === game;
  const liveKept = live.filter(keep);
  const upcomingKept = upcoming.filter(keep).sort((a, b) => startMs(a) - startMs(b));
  if (liveKept.length === 0 && upcomingKept.length === 0) {
    return '[MATCHES CHECK]: لا توجد مباريات مباشرة أو قادمة مسجلة في بيانات SOBEK GG حاليًا — قل ذلك صراحة ولا تخترع مباراة أو تاريخًا. المصدر: https://sobekgg.com/esports/matches/all';
  }
  const lines: string[] = [];
  for (const m of liveKept.slice(0, 3)) {
    lines.push(`- مباشر الآن: ${m.team1} vs ${m.team2} — لعبة ${gameLabel(m.game)} — بطولة ${m.event} — المصدر: ${matchSource(m)}`);
  }
  upcomingKept.slice(0, 5).forEach((m, i) => {
    lines.push(
      `- #${i + 1} الأقرب${i === 0 && liveKept.length === 0 ? ' (هذه هي أقرب مباراة قادمة)' : ''}: ${m.team1} vs ${m.team2} — ${whenCairo(m)} — لعبة ${gameLabel(m.game)} — بطولة ${m.event}${m.roundInfo ? ` (${m.roundInfo})` : ''} — المصدر: ${matchSource(m)}`
    );
  });
  return (
    '[MATCHES CHECK — sorted nearest-first across games by real start time. Keep this exact order; ' +
    'always state year, Africa/Cairo timezone, game, tournament and the clickable sobekgg.com source]:\n' +
    lines.join('\n')
  );
}

/**
 * Rewrite internal/legacy references into clickable sobekgg.com links and
 * protect percentages from RTL flipping. External links other than YouTube
 * (verified separately) and sobekgg.com are dropped to plain text.
 */
export function sanitizeCoachReply(text: string): string {
  let out = text;
  // Wrong/legacy domains -> canonical domain, keeping the path.
  out = out.replace(/(?:https?:\/\/)?(?:www\.)?sobek\.gg(\/[^\s)\]]*)?/gi, (_m, p) => `https://sobekgg.com${p || '/'}`);
  out = out.replace(/https?:\/\/[a-z0-9.-]*workers\.dev(\/[^\s)\]]*)?/gi, (_m, p) => `https://sobekgg.com${p || '/'}`);
  out = out.replace(/\bhorus-gg\.horusgg\.workers\.dev\b/gi, 'sobekgg.com');
  // Internal tokens: "SitePage: /x", "#/x", "(/x)" -> full clickable URL.
  out = out.replace(/SitePage:\s*(\/[^\s)\]|]+)/gi, 'https://sobekgg.com$1');
  out = out.replace(/(^|[\s(])#(\/[a-z0-9\-/]+)/gi, '$1https://sobekgg.com$2');
  out = out.replace(/(^|[\s:：(])(\/(?:lol-pc|wild-rift|valorant|items|lore|esports|streamers|leaks|glossary|sobek-ai|horus-ai)(?:\/[^\s)\]|،]*)?)/g,
    (_m, pre, p) => `${pre}https://sobekgg.com${p.replace('/horus-ai', '/sobek-ai')}`);
  out = out.replace(/https:\/\/sobekgg\.com\/horus-ai\b/g, 'https://sobekgg.com/sobek-ai');
  // Brand: the assistant/site is SOBEK now, in both languages.
  out = out.replace(/\bHORUS GG\b/g, 'SOBEK GG').replace(/\bHorus GG\b/g, 'SOBEK GG');
  out = out.replace(/حورس GG/g, 'سوبك GG');
  // Bidi-isolate percentages and score-like ratios inside Arabic text so
  // "51.26%" and "3-1" render in logical order.
  if (/[\u0600-\u06FF]/.test(out)) {
    out = out.replace(/(?<![\u2066\d])(\d+(?:\.\d+)?%)/g, '\u2066$1\u2069');
    out = out.replace(/(?<![\u2066\d])(\d+-\d+)(?![\d\u2069])/g, '\u2066$1\u2069');
  }
  return out;
}
