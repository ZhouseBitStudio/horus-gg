/**
 * SEO layer for SOBEK GG (sobekgg.com).
 *
 * - Dynamic /sitemap.xml from the generated catalog (worker/seoCatalog.ts,
 *   built by scripts/build-seo-catalog.mjs from the project's real data)
 *   plus live VALORANT weapons/agents from the same valorant-api.com source
 *   the site itself uses. Arabic and English (/en) URLs are both listed
 *   with hreflang alternates; lastmod comes from the catalog (last commit
 *   date of the data behind each page kind) and is omitted when unknown.
 * - Per-route meta injection into the SPA shell (title, description,
 *   canonical, OG/Twitter, hreflang ar/en/x-default, one JSON-LD graph)
 *   plus crawlable fallback text and internal links, in Arabic for plain
 *   paths and English for /en paths, so detail pages are indexable
 *   without executing JavaScript. The fallback lives in <noscript> and a
 *   visually-hidden block that React replaces on mount (createRoot clears
 *   #root), so it never breaks the SPA or changes its look.
 * - Canonical redirects for the HORUS GG -> SOBEK GG rename, legacy paths,
 *   trailing slashes, case variants and /index.html.
 * - Honest 404 status for detail routes whose entity does not exist and
 *   for unknown sections, in both languages (no soft-404 shells).
 */
import { SEO_CATALOG, type SeoEntry } from './seoCatalog';

export const SITE_ORIGIN = 'https://sobekgg.com';
export const SITE_NAME = 'SOBEK GG';
export const SITE_NAME_AR = 'سوبك GG';

const byPath = new Map<string, SeoEntry>(SEO_CATALOG.map((e) => [e.p, e]));
const byLowerPath = new Map<string, SeoEntry>(SEO_CATALOG.map((e) => [e.p.toLowerCase(), e]));

export type SeoLang = 'ar' | 'en';

/** Split a request path into its language and the underlying Arabic path. */
export function parseLocalePath(pathname: string): { lang: SeoLang; path: string } {
  if (pathname === '/en' || pathname === '/en/') return { lang: 'en', path: '/' };
  if (pathname.startsWith('/en/')) return { lang: 'en', path: pathname.slice(3) };
  return { lang: 'ar', path: pathname };
}

const localized = (lang: SeoLang, path: string) =>
  lang === 'en' ? (path === '/' ? '/en' : `/en${path}`) : path;

/** Exact legacy -> canonical redirects (301), underlying Arabic paths. */
const REDIRECTS: Record<string, string> = {
  '/index.html': '/',
  '/horus-ai': '/sobek-ai',
  '/horus': '/',
  '/home': '/',
  '/tournaments': '/esports/tournaments/all',
  '/teams': '/esports/teams/all',
  '/matches': '/esports/matches/all',
  '/wildrift': '/wild-rift/all',
  '/wild-rift': '/wild-rift/all',
  '/lol': '/lol-pc/all',
  '/lol/champions': '/lol-pc/all',
  '/lol-pc': '/lol-pc/all',
  '/league-of-legends': '/lol-pc/all',
  '/champions': '/lol-pc/all',
  '/creators': '/streamers/all',
  '/streamers': '/streamers/all',
  '/tools': '/items/wild-rift',
  '/terms': '/glossary',
  '/runes': '/lol-pc/runes',
  '/patches': '/lol-pc/patches',
  '/esports': '/esports/tournaments/all',
  '/esports/tournaments': '/esports/tournaments/all',
  '/esports/teams': '/esports/teams/all',
  '/esports/matches': '/esports/matches/all',
  '/esports/leaks': '/leaks',
  '/items': '/items/wild-rift',
  '/lore/champions': '/lore',
  '/valorant/agent': '/valorant/agents',
  '/valorant/weapon': '/valorant/weapons',
  '/valorant/map': '/valorant/maps',
  '/tips': '/lol-pc/tricks',
  '/tricks': '/lol-pc/tricks',
};

export function redirectTarget(pathname: string): string | null {
  const { lang, path } = parseLocalePath(pathname);
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  const wrap = (target: string) => localized(lang, target);
  if (REDIRECTS[clean]) return wrap(REDIRECTS[clean]);
  // Legacy HORUS-prefixed paths keep working under the new brand.
  if (clean.startsWith('/horus-ai/')) return wrap(`/sobek-ai${clean.slice('/horus-ai'.length)}`);
  if (clean.startsWith('/wildrift/')) return wrap(`/wild-rift/${clean.slice('/wildrift/'.length)}`);
  if (clean.startsWith('/lol/champions/')) return wrap(`/lol-pc/all/${clean.slice('/lol/champions/'.length)}`);
  if (clean.startsWith('/tournaments/')) return wrap(`/esports/tournaments/${clean.slice('/tournaments/'.length)}`);
  if (clean.startsWith('/lore/region/')) return wrap(`/lore/${clean.slice('/lore/region/'.length)}`);
  // Case variant of a real page -> canonical casing (one URL per page).
  const cased = byLowerPath.get(clean.toLowerCase());
  if (cased && cased.p !== clean) return wrap(cased.p);
  // Trailing slash on a real page -> canonical without slash.
  if (clean !== path && byPath.has(clean)) return wrap(clean);
  if (pathname === '/en/') return '/en';
  return null;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const agentSlugOf = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Synthesized entry for a VALORANT weapon page (live API list, not catalog). */
function weaponEntry(slug: string): SeoEntry {
  const name = decodeURIComponent(slug);
  return {
    p: `/valorant/weapons/${slug}`,
    t: `${name} — سلاح فالورانت وسعره وضرره | SOBEK GG`,
    d: `سلاح ${name} في فالورانت: السعر، الضرر على الرأس والجسم، معدل الإطلاق وحجم الخزنة على SOBEK GG.`,
    k: 'valorant-weapon',
    i: '/hero/zaahen-card.webp',
    b: `صفحة سلاح ${name} في فالورانت على SOBEK GG، فيها السعر والضرر ومعدل الإطلاق.`,
    et: `${name} VALORANT Weapon, Price & Damage | SOBEK GG`,
    ed: `${name} in VALORANT: price, head and body damage, fire rate and magazine size on SOBEK GG.`,
  };
}

function agentEntry(slug: string): SeoEntry {
  const name = slug === 'kay-o' ? 'KAY/O' : slug.charAt(0).toUpperCase() + slug.slice(1);
  return {
    p: `/valorant/agents/${slug}`,
    t: `${name} — قدرات ولود آوت فالورانت | SOBEK GG`,
    d: `دليل العميل ${name} في فالورانت: الدور والقدرات ولود آوت الشراء وأفضل الخرائط ونصائح اللعب.`,
    k: 'valorant-agent',
    i: '/hero/zaahen-card.webp',
    b: `صفحة العميل ${name} في فالورانت على SOBEK GG.`,
    et: `${name} VALORANT Abilities & Loadout | SOBEK GG`,
    ed: `${name} guide for VALORANT: role and abilities, buy loadouts, best maps and play tips.`,
  };
}

function searchEntry(query: string): SeoEntry {
  const q = decodeURIComponent(query).replace(/[-_]+/g, ' ').trim();
  return {
    p: `/search/${query}`,
    t: q ? `بحث: ${q} | SOBEK GG` : 'البحث | SOBEK GG',
    d: 'ابحث في SOBEK GG عن الأبطال والعملاء والأدوات والقصص والفرق وصناع المحتوى.',
    k: 'tool',
    i: '/logo.png',
    b: 'صفحة البحث في SOBEK GG.',
    et: q ? `Search: ${q} | SOBEK GG` : 'Search | SOBEK GG',
    ed: 'Search SOBEK GG for champions, agents, items, stories, teams and creators.',
  };
}

/**
 * Resolve an underlying (Arabic) path to its catalog entry, normalizing
 * detail routes that the SPA also serves under other tabs (canonical
 * stays /all/<id>).
 */
export function seoEntryFor(pathname: string): SeoEntry | null {
  const { path } = parseLocalePath(pathname);
  const direct = byPath.get(path);
  if (direct) return direct;
  const loreChamp = /^\/lore\/champion\/([^/]+)\/?$/i.exec(path);
  if (loreChamp) {
    const hit = byLowerPath.get(`/lore/champion/${decodeURIComponent(loreChamp[1]).toLowerCase()}`);
    if (hit) return hit;
  }
  const loreRegion = /^\/lore\/region\/([^/]+)\/?$/i.exec(path);
  if (loreRegion) {
    const hit = byPath.get(`/lore/${loreRegion[1].toLowerCase()}`);
    if (hit) return hit;
  }
  const champ = /^\/(lol-pc|wild-rift)\/(?:all|builds|runes|items|spells|tricks|patches|tips)\/([^/]+)$/.exec(path);
  if (champ) {
    const hit = byLowerPath.get(`/${champ[1]}/all/${decodeURIComponent(champ[2]).toLowerCase()}`);
    if (hit) return hit;
  }
  const agent = /^\/valorant\/agents\/([^/]+)$/.exec(path);
  if (agent) return byPath.get(`/valorant/agents/${decodeURIComponent(agent[1]).toLowerCase()}`) || agentEntry(decodeURIComponent(agent[1]).toLowerCase());
  const weapon = /^\/valorant\/weapons\/([^/]+)$/.exec(path);
  if (weapon) return weaponEntry(weapon[1]);
  const search = /^\/search(?:\/(.+))?$/.exec(path);
  if (search) return searchEntry(search[1] || '');
  return null;
}

interface ValorantApiList { data?: Array<{ displayName?: string; splash?: string; isPlayableCharacter?: boolean }> }
const valorantCache = new Map<string, { at: number; names: string[] }>();

/** Live VALORANT entity names from valorant-api.com (the site's own source). */
export async function fetchValorantNames(kind: 'agents' | 'weapons' | 'maps'): Promise<string[] | null> {
  const cached = valorantCache.get(kind);
  if (cached && Date.now() - cached.at < 6 * 60 * 60 * 1000) return cached.names;
  try {
    const query = kind === 'agents' ? '?isPlayableCharacter=true' : '';
    const res = await fetch(`https://valorant-api.com/v1/${kind}${query}`, {
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return cached?.names || null;
    const json = (await res.json()) as ValorantApiList;
    let names = (json.data || []).map((d) => d.displayName || '').filter(Boolean);
    if (kind === 'maps') {
      names = (json.data || [])
        .filter((d) => d.splash && !(d.displayName || '').toLowerCase().includes('the range'))
        .map((d) => d.displayName || '')
        .filter(Boolean);
    }
    names = [...new Set(names)];
    if (names.length > 0) valorantCache.set(kind, { at: Date.now(), names });
    return names.length > 0 ? names : cached?.names || null;
  } catch {
    return cached?.names || null;
  }
}

export const agentSlug = agentSlugOf;

const DETAIL_PATTERNS: Array<{ re: RegExp; kind: string }> = [
  { re: /^\/(?:lol-pc|wild-rift)\/(?:all|builds|runes|items|spells|tricks|patches|tips)\/[^/]+$/, kind: 'champion' },
  { re: /^\/valorant\/agents\/[^/]+$/, kind: 'valorant-agent' },
  { re: /^\/valorant\/weapons\/[^/]+$/, kind: 'valorant-weapon' },
  // No map detail page exists in the app; /valorant/maps/<x> is not a page.
  { re: /^\/valorant\/maps\/[^/]+$/, kind: 'valorant-map' },
  { re: /^\/items\/(?:lol-pc|wild-rift)\/[^/]+$/, kind: 'item' },
  { re: /^\/lore\/champion\/[^/]+$/, kind: 'lore-champion' },
  { re: /^\/lore\/[^/]+$/, kind: 'lore-region' },
  { re: /^\/esports\/tournaments\/(?:lol-pc|wild-rift|valorant)\/[^/]+$/, kind: 'tournament' },
  { re: /^\/esports\/teams\/(?:lol-pc|wild-rift|valorant)\/profile\/[^/]+$/, kind: 'team' },
  { re: /^\/streamers\/(?:lol-pc|wild-rift|valorant)\/[^/]+$/, kind: 'creator' },
];

/** Non-catalog app routes that really exist (search, player lookup, admin). */
const APP_ROUTE_PATTERNS: RegExp[] = [
  /^\/search(?:\/.+)?$/,
  /^\/settings$/,
  /^\/match\/[^/]+$/,
  /^\/sobek-ai$/,
];

/** Routes that exist but must stay out of the index. */
export function isNoindexRoute(pathname: string): boolean {
  const { path } = parseLocalePath(pathname);
  return /^\/(search|settings|player|match)(\/|$)/.test(path);
}

/**
 * True when the path is a real page. Unknown sections and detail routes
 * whose entity does not exist are false, so the Worker answers an honest
 * 404 instead of a soft-404 SPA shell, in Arabic and English alike.
 * VALORANT weapons/agents are validated against the live API list when
 * available; if that fetch fails we do not 404 them (unknown != missing).
 */
export async function routeExists(pathname: string, search = ''): Promise<boolean> {
  const { path } = parseLocalePath(pathname);
  if (path === '/player') return /[?&](name|q|player)=[^&]+/.test(search);
  if (APP_ROUTE_PATTERNS.some((re) => re.test(path))) return true;
  const detail = DETAIL_PATTERNS.find((d) => d.re.test(path));
  if (detail?.kind === 'valorant-map') return false;
  if (detail?.kind === 'valorant-weapon') {
    const weapons = await fetchValorantNames('weapons');
    if (!weapons) return true;
    const slug = decodeURIComponent(path.split('/').pop() || '').toLowerCase();
    return weapons.some((w) => w.toLowerCase() === slug);
  }
  if (detail?.kind === 'valorant-agent' && !byPath.has(path.toLowerCase())) {
    const agents = await fetchValorantNames('agents');
    if (!agents) return false;
    const slug = decodeURIComponent(path.split('/').pop() || '').toLowerCase();
    return agents.some((a) => agentSlugOf(a) === slug);
  }
  // Catalog pages and champion-tab variants of real champions exist;
  // everything else (unknown section, wrong sub-tab, missing entity) 404s.
  return Boolean(seoEntryFor(path));
}

/** Back-compat: true when a detail-looking path has no such entity. */
export async function isMissingDetail(pathname: string): Promise<boolean> {
  const { path } = parseLocalePath(pathname);
  if (!DETAIL_PATTERNS.some((d) => d.re.test(path))) return false;
  return !(await routeExists(pathname));
}

/**
 * Synchronous known-path check for validating links Sobek AI emits.
 * Norra deliberately has no Wild Rift champion page.
 */
export function isKnownSitePath(pathname: string): boolean {
  const { path } = parseLocalePath(pathname.split(/[?#]/)[0]);
  if (/^\/wild-rift\/all\/norra$/i.test(path)) return false;
  if (byPath.has(path) || byLowerPath.has(path.toLowerCase())) return true;
  if (APP_ROUTE_PATTERNS.some((re) => re.test(path))) return true;
  if (/^\/valorant\/weapons\/[A-Za-z][A-Za-z-]*$/.test(path)) return true;
  if (/^\/(lol-pc|wild-rift)\/(?:all|builds|runes|items|spells|tricks|patches|tips)\/[^/]+$/.test(path)) {
    return Boolean(seoEntryFor(path));
  }
  return false;
}

/** Tournament pages from the catalog, as API-shaped fallback events. */
export function catalogTournamentEvents(): Array<{
  id: string; game: 'lol-pc' | 'wild-rift' | 'valorant'; status: 'completed';
  title: string; dates: string; url: string; source: 'catalog';
}> {
  return SEO_CATALOG.filter((e) => e.k === 'tournament').map((e) => {
    const parts = e.p.split('/').filter(Boolean); // esports/tournaments/<game>/<id>
    const year = (e.t.match(/\b(20\d{2})\b/) || [])[1] || '';
    return {
      id: `catalog-${parts[3] || e.p}`,
      game: (parts[2] as 'lol-pc' | 'wild-rift' | 'valorant') || 'lol-pc',
      status: 'completed' as const,
      title: e.et ? e.et.split('|')[0].trim() : e.t.split('|')[0].trim(),
      dates: year,
      url: e.p,
      source: 'catalog' as const,
    };
  });
}

const PRIORITY: Record<string, string> = {
  home: '1.0', hub: '0.9', tool: '0.8', page: '0.5',
  'lol-champion': '0.8', 'wr-champion': '0.8', 'lore-champion': '0.8',
  'lore-region': '0.7', 'valorant-agent': '0.8', 'valorant-weapon': '0.7',
  'valorant-map': '0.7', 'lol-item': '0.6', 'wr-item': '0.6',
  tournament: '0.7', team: '0.6', creator: '0.6',
};
const CHANGEFREQ: Record<string, string> = {
  home: 'daily', hub: 'daily', tool: 'weekly', page: 'monthly',
};

export async function buildSitemapXml(): Promise<string> {
  const urls = new Map<string, { kind: string; lastmod?: string }>();
  for (const e of SEO_CATALOG) urls.set(e.p, { kind: e.k, lastmod: e.m });
  // Merge live VALORANT entities so new agents/weapons appear without
  // waiting for a catalog regeneration.
  const [agents, weapons] = await Promise.all([
    fetchValorantNames('agents'),
    fetchValorantNames('weapons'),
  ]);
  for (const name of agents || []) {
    const p = `/valorant/agents/${agentSlugOf(name)}`;
    if (!urls.has(p)) urls.set(p, { kind: 'valorant-agent' });
  }
  for (const name of weapons || []) {
    urls.set(`/valorant/weapons/${encodeURIComponent(name)}`, { kind: 'valorant-weapon' });
  }
  // Maps have no detail route in the app, so only the /valorant/maps hub is
  // listed; inventing /valorant/maps/<name> URLs would be soft duplicates.

  const lines: string[] = [];
  for (const [p, meta] of [...urls.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const ar = SITE_ORIGIN + p;
    const en = SITE_ORIGIN + localized('en', p);
    const alternates =
      `<xhtml:link rel="alternate" hreflang="ar" href="${esc(ar)}"/>` +
      `<xhtml:link rel="alternate" hreflang="en" href="${esc(en)}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(ar)}"/>`;
    const lastmod = meta.lastmod ? `<lastmod>${meta.lastmod}</lastmod>` : '';
    const tail = `${lastmod}<changefreq>${CHANGEFREQ[meta.kind] || 'weekly'}</changefreq><priority>${PRIORITY[meta.kind] || '0.6'}</priority>`;
    lines.push(`  <url><loc>${esc(ar)}</loc>${alternates}${tail}</url>`);
    lines.push(`  <url><loc>${esc(en)}</loc>${alternates}${tail}</url>`);
  }
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${lines.join('\n')}\n</urlset>\n`
  );
}

export const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /settings

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;

/** Hub + related links shown in the crawlable fallback, by entry kind. */
function fallbackLinks(entry: SeoEntry, lang: SeoLang): Array<[string, string]> {
  const L = (ar: string, en: string) => (lang === 'en' ? en : ar);
  const base: Array<[string, string]> = [
    ['/', L('الرئيسية', 'Home')],
    ['/lol-pc/all', L('أبطال LoL PC', 'LoL PC Champions')],
    ['/wild-rift/all', L('أبطال وايلد ريفت', 'Wild Rift Champions')],
    ['/valorant', L('فالورانت', 'VALORANT')],
    ['/lore', L('قصص رونتيرا', 'Runeterra Stories')],
    ['/esports/tournaments/all', L('البطولات', 'Tournaments')],
    ['/esports/matches/all', L('المباريات', 'Matches')],
    ['/streamers/all', L('صناع المحتوى', 'Creators')],
    ['/sobek-ai', L('سوبك AI', 'Sobek AI')],
  ];
  const extra: Record<string, Array<[string, string]>> = {
    'lol-champion': [['/items/lol-pc', L('أدوات LoL PC', 'LoL PC Items')], ['/lol-pc/tricks', L('تريكات LoL PC', 'LoL PC Tricks')]],
    'wr-champion': [['/items/wild-rift', L('أدوات وايلد ريفت', 'Wild Rift Items')], ['/wild-rift/tricks', L('تريكات وايلد ريفت', 'Wild Rift Tricks')]],
    'lore-champion': [['/lore', L('كل قصص رونتيرا', 'All Runeterra Stories')]],
    'lore-region': [['/lore', L('كل مناطق رونتيرا', 'All Runeterra Regions')]],
    'valorant-agent': [['/valorant/agents', L('كل العملاء', 'All Agents')], ['/valorant/weapons', L('الأسلحة', 'Weapons')], ['/valorant/crosshairs', L('إعدادات التصويب', 'Crosshairs')]],
    'valorant-weapon': [['/valorant/weapons', L('كل الأسلحة', 'All Weapons')], ['/valorant/agents', L('العملاء', 'Agents')]],
    'lol-item': [['/items/lol-pc', L('كل أدوات LoL PC', 'All LoL PC Items')]],
    'wr-item': [['/items/wild-rift', L('كل أدوات وايلد ريفت', 'All Wild Rift Items')]],
    tournament: [['/esports/teams/all', L('الفرق', 'Teams')], ['/esports/matches/all', L('المباريات', 'Matches')]],
    team: [['/esports/teams/all', L('كل الفرق', 'All Teams')], ['/esports/tournaments/all', L('البطولات', 'Tournaments')]],
    creator: [['/streamers/all', L('كل صناع المحتوى', 'All Creators')]],
  };
  const links = [...(extra[entry.k] || [])];
  // Cross-links between the same champion's pages, so crawlers can walk
  // champion <-> story <-> other game without executing JavaScript.
  const champId = entry.p.split('/').pop() || '';
  if (entry.k === 'lol-champion' || entry.k === 'wr-champion' || entry.k === 'lore-champion') {
    for (const [p, label] of [
      [`/lol-pc/all/${champId}`, L(`بيلد ${champId} في LoL PC`, `${champId} LoL PC Build`)],
      [`/wild-rift/all/${champId}`, L(`بيلد ${champId} في وايلد ريفت`, `${champId} Wild Rift Build`)],
      [`/lore/champion/${champId}`, L(`قصة ${champId} الكاملة`, `${champId} Full Story`)],
    ] as Array<[string, string]>) {
      if (p !== entry.p && byPath.has(p)) links.push([p, label]);
    }
  }
  // Sibling pages of the same kind (regions, agents, tournaments...).
  const siblings = SEO_CATALOG.filter((e) => e.k === entry.k && e.p !== entry.p);
  const start = Math.max(0, siblings.findIndex((e) => e.p > entry.p));
  for (const sib of [...siblings.slice(start), ...siblings.slice(0, start)].slice(0, 8)) {
    const label = (lang === 'en' && sib.et ? sib.et : sib.t).split('|')[0].trim();
    links.push([sib.p, label]);
  }
  // Language switch to the same page in the other language.
  links.push([
    localized(lang === 'en' ? 'ar' : 'en', entry.p),
    lang === 'en' ? 'العربية' : 'English',
  ]);
  const seenHrefs = new Set<string>();
  return [...links, ...base]
    .map(([href, label]): [string, string] => [
      href.startsWith('/en') || lang === 'ar' ? href : localized(lang, href),
      label,
    ])
    .filter(([href]) => (seenHrefs.has(href) ? false : (seenHrefs.add(href), true)));
}

function jsonLd(entry: SeoEntry, canonical: string, lang: SeoLang, title: string, description: string): string {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE_NAME,
      alternateName: SITE_NAME_AR,
      inLanguage: ['ar', 'en'],
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_ORIGIN}/search/{search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_NAME_AR,
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/logo.png`,
    },
    {
      '@type': 'WebPage',
      '@id': canonical,
      url: canonical,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      primaryImageOfPage: entry.i.startsWith('http') ? entry.i : `${SITE_ORIGIN}${entry.i}`,
    },
  ];
  const segments = entry.p.split('/').filter(Boolean);
  if (segments.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: lang === 'en' ? SITE_NAME : SITE_NAME_AR, item: `${SITE_ORIGIN}${localized(lang, '/')}` },
        { '@type': 'ListItem', position: 2, name: title.split('|')[0].trim(), item: canonical },
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const RIOT_NOTICE =
  'SOBEK GG موقع معجبين غير رسمي وغير تابع لـ Riot Games. League of Legends وWild Rift وVALORANT علامات تجارية مملوكة لـ Riot Games, Inc. ' +
  'SOBEK GG is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties.';

const OG_TYPE: Record<string, string> = {
  'lore-champion': 'article',
  'lore-region': 'article',
  team: 'profile',
  creator: 'profile',
};

/**
 * Inject per-route meta + crawlable fallback into the SPA shell HTML.
 * Arabic for plain paths, English for /en paths. Returns the original
 * HTML untouched when the route is unknown.
 */
export function injectSeoMeta(html: string, pathname: string): string {
  const { lang } = parseLocalePath(pathname);
  const entry = seoEntryFor(pathname);
  if (!entry) return html;
  const title = lang === 'en' && entry.et ? entry.et : entry.t;
  const description = lang === 'en' && entry.ed ? entry.ed : entry.d;
  const canonical = SITE_ORIGIN + localized(lang, entry.p);
  const arUrl = SITE_ORIGIN + entry.p;
  const enUrl = SITE_ORIGIN + localized('en', entry.p);
  const image = entry.i.startsWith('http') ? entry.i : SITE_ORIGIN + entry.i;
  let out = html;
  // Document language/direction follow the URL language.
  out = out.replace(/<html[^>]*>/, `<html lang="${lang}" dir="${lang === 'en' ? 'ltr' : 'rtl'}">`);
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  // The shell ships its own JSON-LD and a hero preload; both are replaced
  // per route below (duplicate structured data / unused preload fixes).
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  if (entry.p !== '/') {
    out = out.replace(/<link\s+rel="preload"\s+as="image"[^>]*>/g, '');
  }
  out = out.replace(/<link\s+rel="alternate"\s+hreflang="[^"]*"[^>]*>/g, '');
  out = out.replace(/<meta\s+property="og:image:(width|height)"[^>]*>/g, '');
  const setMeta = (attr: string, key: string, value: string) => {
    const re = new RegExp(`<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
    out = re.test(out) ? out.replace(re, tag) : out.replace('</head>', `    ${tag}\n  </head>`);
  };
  setMeta('name', 'description', description);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonical);
  setMeta('property', 'og:image', image);
  if (entry.w && entry.h) {
    setMeta('property', 'og:image:width', String(entry.w));
    setMeta('property', 'og:image:height', String(entry.h));
  }
  setMeta('property', 'og:image:alt', title);
  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:type', OG_TYPE[entry.k] || 'website');
  setMeta('property', 'og:locale', lang === 'en' ? 'en_US' : 'ar_AR');
  setMeta('property', 'og:locale:alternate', lang === 'en' ? 'ar_AR' : 'en_US');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', image);
  const canonicalTag = `<link rel="canonical" href="${esc(canonical)}" />`;
  out = /<link\s+rel="canonical"[^>]*>/.test(out)
    ? out.replace(/<link\s+rel="canonical"[^>]*>/, canonicalTag)
    : out.replace('</head>', `    ${canonicalTag}\n  </head>`);
  out = out.replace(
    '</head>',
    `    <link rel="alternate" hreflang="ar" href="${esc(arUrl)}" />\n` +
      `    <link rel="alternate" hreflang="en" href="${esc(enUrl)}" />\n` +
      `    <link rel="alternate" hreflang="x-default" href="${esc(arUrl)}" />\n` +
      `    <script type="application/ld+json">${jsonLd(entry, canonical, lang, title, description)}</script>\n  </head>`
  );
  const links = fallbackLinks(entry, lang)
    .map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`)
    .join(' · ');
  const bodyText =
    lang === 'en'
      ? `${description} Explore builds, guides, stories, tournaments and creators on SOBEK GG.`
      : entry.b;
  const heading = title.split('|')[0].trim();
  const fallback =
    `<div data-seo-fallback dir="${lang === 'en' ? 'ltr' : 'rtl'}" lang="${lang}" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">` +
    `<h1>${esc(heading)}</h1><p>${esc(bodyText)}</p>` +
    `<nav>${links}</nav><p>${esc(RIOT_NOTICE)}</p></div>`;
  // No second <h1> in the noscript copy: one heading per page.
  const noscriptFallback =
    `<div dir="${lang === 'en' ? 'ltr' : 'rtl'}" lang="${lang}" style="max-width:56rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif;line-height:1.9">` +
    `<p><strong>${esc(heading)}</strong></p><p>${esc(bodyText)}</p>` +
    `<nav>${links}</nav><p>${esc(RIOT_NOTICE)}</p></div>`;
  // React's createRoot clears #root on mount, and sr-only prevents any unstyled
  // flash on refresh while keeping crawler/no-JS content intact.
  out = out.replace('<div id="root"></div>', `<div id="root">${fallback}</div><noscript>${noscriptFallback}</noscript>`);
  return out;
}

/** Honest 404 shell: right language, no canonical to home, one heading. */
export function injectNotFoundMeta(html: string, pathname: string): string {
  const { lang } = parseLocalePath(pathname);
  const title = lang === 'en' ? 'Page Not Found | SOBEK GG' : 'الصفحة غير موجودة | SOBEK GG';
  const description =
    lang === 'en'
      ? 'This page does not exist on SOBEK GG. Browse champions, agents, stories and tournaments instead.'
      : 'الصفحة دي مش موجودة على SOBEK GG. تصفح الأبطال والعملاء والقصص والبطولات بدل كده.';
  let out = html;
  out = out.replace(/<html[^>]*>/, `<html lang="${lang}" dir="${lang === 'en' ? 'ltr' : 'rtl'}">`);
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  out = out.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  out = out.replace(/<link\s+rel="canonical"[^>]*>/g, '');
  out = out.replace(/<link\s+rel="preload"\s+as="image"[^>]*>/g, '');
  out = out.replace(
    /<meta\s+name="description"[^>]*>/,
    `<meta name="description" content="${esc(description)}" />`
  );
  const home = localized(lang, '/');
  const fallback =
    `<div data-seo-fallback dir="${lang === 'en' ? 'ltr' : 'rtl'}" lang="${lang}" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">` +
    `<h1>${esc(title.split('|')[0].trim())}</h1><p>${esc(description)}</p>` +
    `<nav><a href="${home}">${lang === 'en' ? 'Home' : 'الرئيسية'}</a></nav></div>`;
  out = out.replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);
  return out;
}
