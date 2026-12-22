/**
 * SEO layer for SOBEK GG (sobekgg.com).
 *
 * - Dynamic /sitemap.xml from the generated catalog (worker/seoCatalog.ts,
 *   built by scripts/build-seo-catalog.mjs from the project's real data)
 *   plus live VALORANT weapons/maps/agents from the same valorant-api.com
 *   source the site itself uses. No lastmod is emitted: we do not track a
 *   truthful per-page modification date, and a fabricated one hurts trust.
 * - Per-route Arabic meta injection into the SPA shell (title, description,
 *   canonical, OG/Twitter, JSON-LD) plus crawlable fallback text, so detail
 *   pages are indexable without executing JavaScript. The fallback lives in
 *   <noscript> and a visually-hidden block that React replaces on mount
 *   (createRoot clears #root), so it never breaks the SPA.
 * - Canonical redirects for the HORUS GG -> SOBEK GG rename and legacy paths.
 * - Honest 404 status for detail routes whose entity does not exist.
 *
 * There are no real language routes (/en, /de) in the app — language is a
 * client-side toggle — so no hreflang alternates are emitted. Add them only
 * when localized URLs actually exist.
 */
import { SEO_CATALOG, type SeoEntry } from './seoCatalog';

export const SITE_ORIGIN = 'https://sobekgg.com';
export const SITE_NAME = 'SOBEK GG';
export const SITE_NAME_AR = 'سوبك GG';

const byPath = new Map<string, SeoEntry>(SEO_CATALOG.map((e) => [e.p, e]));

/** Exact legacy -> canonical redirects (301). */
const REDIRECTS: Record<string, string> = {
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
};

export function redirectTarget(pathname: string): string | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (REDIRECTS[clean]) return REDIRECTS[clean];
  // Legacy HORUS-prefixed paths keep working under the new brand.
  if (clean.startsWith('/horus-ai/')) return `/sobek-ai${clean.slice('/horus-ai'.length)}`;
  if (clean.startsWith('/wildrift/')) return `/wild-rift/${clean.slice('/wildrift/'.length)}`;
  if (clean.startsWith('/lol/champions/')) return `/lol-pc/all/${clean.slice('/lol/champions/'.length)}`;
  if (clean.startsWith('/tournaments/')) return `/esports/tournaments/${clean.slice('/tournaments/'.length)}`;
  if (clean.startsWith('/lore/region/')) return `/lore/${clean.slice('/lore/region/'.length)}`;
  // Trailing slash on a real page -> canonical without slash.
  if (clean !== pathname && byPath.has(clean)) return clean;
  return null;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Resolve a request path to its catalog entry, normalizing detail routes
 * that the SPA also serves under other tabs (canonical stays /all/<id>).
 */
export function seoEntryFor(pathname: string): SeoEntry | null {
  const direct = byPath.get(pathname);
  if (direct) return direct;
  const loreRegion = /^\/lore\/region\/([^/]+)\/?$/i.exec(pathname);
  if (loreRegion) {
    const hit = byPath.get(`/lore/${loreRegion[1].toLowerCase()}`);
    if (hit) return hit;
  }
  const champ = /^\/(lol-pc|wild-rift)\/(?:all|builds|runes|items|spells|tricks|patches)\/([^/]+)$/.exec(pathname);
  if (champ) {
    const id = decodeURIComponent(champ[2]);
    const hit = [...byPath.values()].find(
      (e) => e.p.startsWith(`/${champ[1]}/all/`) && e.p.slice(champ[1].length + 6).toLowerCase() === id.toLowerCase()
    );
    if (hit) return hit;
  }
  const agent = /^\/valorant\/agents\/([^/]+)$/.exec(pathname);
  if (agent) {
    const slug = decodeURIComponent(agent[1]).toLowerCase();
    const hit = byPath.get(`/valorant/agents/${slug}`);
    if (hit) return hit;
    // Agent released after the last catalog regeneration: still give the
    // page its own meta instead of the generic shell.
    const name = agentSlug(slug) === 'kay-o' ? 'KAY/O' : slug.charAt(0).toUpperCase() + slug.slice(1);
    return {
      p: `/valorant/agents/${slug}`,
      t: `${name} — قدرات ولود آوت فالورانت | SOBEK GG`,
      d: `دليل العميل ${name} في فالورانت: الدور والقدرات ولود آوت الشراء ونصائح اللعب بالعربي على SOBEK GG.`,
      k: 'valorant-agent', i: '/hero/zaahen-card.webp',
      b: `صفحة العميل ${name} في فالورانت على SOBEK GG: القدرات، لود آوت الشراء الاقتصادي ونصف الشراء والكامل، وأفضل الخرائط.`,
    };
  }
  const weapon = /^\/valorant\/weapons\/([^/]+)$/.exec(pathname);
  if (weapon) {
    const name = decodeURIComponent(weapon[1]);
    return {
      p: `/valorant/weapons/${encodeURIComponent(name)}`,
      t: `${name} — سلاح فالورانت: السعر والضرر | SOBEK GG`,
      d: `سلاح ${name} في فالورانت: السعر، الضرر على الرأس والجسم والأرجل، معدل الإطلاق وحجم الخزنة، ومتى تشتريه.`,
      k: 'valorant-weapon', i: '/hero/zaahen-card.webp',
      b: `صفحة سلاح ${name} في فالورانت على SOBEK GG: السعر والضرر بكل مدى ومعدل الإطلاق وحجم الخزنة ونصائح الشراء الاقتصادي والكامل.`,
    };
  }
  return null;
}

const DETAIL_PATTERNS: Array<{ re: RegExp; kind: string }> = [
  { re: /^\/(?:lol-pc|wild-rift)\/(?:all|builds)\/[^/]+$/, kind: 'champion' },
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

/**
 * True when the path looks like a detail page but no such entity exists, so
 * the Worker can answer an honest 404 instead of a soft-404 SPA shell.
 * VALORANT weapons are validated against the live API list when available;
 * if that fetch fails we do not 404 weapons (unknown != missing).
 */
export async function isMissingDetail(pathname: string): Promise<boolean> {
  const hit = DETAIL_PATTERNS.find((d) => d.re.test(pathname));
  if (!hit) return false;
  if (hit.kind === 'valorant-map') return true;
  // Agent/weapon entries can be synthesized for meta, so existence must be
  // checked against the catalog + live API, not seoEntryFor.
  if (hit.kind !== 'valorant-agent' && hit.kind !== 'valorant-weapon' && seoEntryFor(pathname)) return false;
  if (hit.kind === 'valorant-agent' && byPath.has(pathname.toLowerCase())) return false;
  if (hit.kind === 'valorant-weapon') {
    const weapons = await fetchValorantNames('weapons');
    if (!weapons) return false;
    const slug = decodeURIComponent(pathname.split('/').pop() || '').toLowerCase();
    return !weapons.some((w) => w.toLowerCase() === slug);
  }
  if (hit.kind === 'valorant-agent') {
    // A newly released agent may exist in the API before the catalog is
    // regenerated; only 404 when the API also does not know the slug.
    const agents = await fetchValorantNames('agents');
    if (!agents) return true;
    const slug = decodeURIComponent(pathname.split('/').pop() || '').toLowerCase();
    return !agents.some((a) => agentSlug(a) === slug);
  }
  return true;
}

export const agentSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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
  const urls = new Map<string, string>(); // path -> kind
  for (const e of SEO_CATALOG) urls.set(e.p, e.k);
  // Merge live VALORANT entities so new agents/weapons/maps appear without
  // waiting for a catalog regeneration.
  const [agents, weapons] = await Promise.all([
    fetchValorantNames('agents'),
    fetchValorantNames('weapons'),
  ]);
  for (const name of agents || []) urls.set(`/valorant/agents/${agentSlug(name)}`, 'valorant-agent');
  for (const name of weapons || []) urls.set(`/valorant/weapons/${encodeURIComponent(name)}`, 'valorant-weapon');
  // Maps have no detail route in the app, so only the /valorant/maps hub is
  // listed; inventing /valorant/maps/<name> URLs would be soft duplicates.

  const body = [...urls.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, k]) =>
      `  <url><loc>${esc(SITE_ORIGIN + p)}</loc><changefreq>${CHANGEFREQ[k] || 'weekly'}</changefreq><priority>${PRIORITY[k] || '0.6'}</priority></url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

export const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /settings

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;

/** Hub links shown in the crawlable fallback, by entry kind. */
function fallbackLinks(entry: SeoEntry): Array<[string, string]> {
  const base: Array<[string, string]> = [
    ['/', 'الرئيسية'],
    ['/lol-pc/all', 'أبطال LoL PC'],
    ['/wild-rift/all', 'أبطال وايلد ريفت'],
    ['/valorant', 'فالورانت'],
    ['/lore', 'قصص رونتيرا'],
    ['/esports/tournaments/all', 'البطولات'],
    ['/esports/matches/all', 'المباريات'],
    ['/streamers/all', 'صناع المحتوى'],
    ['/sobek-ai', 'سوبك AI'],
  ];
  const extra: Record<string, Array<[string, string]>> = {
    'lol-champion': [['/items/lol-pc', 'أدوات LoL PC'], ['/lol-pc/tricks', 'تريكات LoL PC']],
    'wr-champion': [['/items/wild-rift', 'أدوات وايلد ريفت'], ['/wild-rift/tricks', 'تريكات وايلد ريفت']],
    'lore-champion': [['/lore', 'كل قصص رونتيرا']],
    'valorant-agent': [['/valorant/agents', 'كل العملاء'], ['/valorant/weapons', 'الأسلحة'], ['/valorant/crosshairs', 'إعدادات التصويب']],
    'lol-item': [['/items/lol-pc', 'كل أدوات LoL PC']],
    'wr-item': [['/items/wild-rift', 'كل أدوات وايلد ريفت']],
    tournament: [['/esports/teams/all', 'الفرق'], ['/esports/matches/all', 'المباريات']],
  };
  return [...(extra[entry.k] || []), ...base];
}

function jsonLd(entry: SeoEntry, canonical: string): string {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE_NAME,
      alternateName: SITE_NAME_AR,
      inLanguage: 'ar',
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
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
      name: entry.t,
      description: entry.d,
      inLanguage: 'ar',
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      primaryImageOfPage: `${SITE_ORIGIN}${entry.i.startsWith('/') ? entry.i : '/logo.png'}`,
    },
  ];
  const segments = entry.p.split('/').filter(Boolean);
  if (segments.length > 1) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SITE_NAME_AR, item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: entry.t.split('|')[0].trim(), item: canonical },
      ],
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const RIOT_NOTICE =
  'SOBEK GG موقع معجبين غير رسمي وغير تابع لـ Riot Games. League of Legends وWild Rift وVALORANT علامات تجارية مملوكة لـ Riot Games, Inc. ' +
  'SOBEK GG is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties.';

/**
 * Inject per-route meta + crawlable fallback into the SPA shell HTML.
 * Returns the original HTML untouched when the route is unknown.
 */
export function injectSeoMeta(html: string, pathname: string): string {
  const entry = seoEntryFor(pathname);
  if (!entry) return html;
  const canonical = SITE_ORIGIN + entry.p;
  const image = entry.i.startsWith('http') ? entry.i : SITE_ORIGIN + entry.i;
  let out = html;
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${esc(entry.t)}</title>`);
  const setMeta = (attr: string, key: string, value: string) => {
    const re = new RegExp(`<meta\\s+${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`);
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
    out = re.test(out) ? out.replace(re, tag) : out.replace('</head>', `    ${tag}\n  </head>`);
  };
  setMeta('name', 'description', entry.d);
  setMeta('property', 'og:title', entry.t);
  setMeta('property', 'og:description', entry.d);
  setMeta('property', 'og:url', canonical);
  setMeta('property', 'og:image', image);
  setMeta('property', 'og:image:alt', entry.t);
  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:locale', 'ar_AR');
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', entry.t);
  setMeta('name', 'twitter:description', entry.d);
  setMeta('name', 'twitter:image', image);
  const canonicalTag = `<link rel="canonical" href="${esc(canonical)}" />`;
  out = /<link\s+rel="canonical"[^>]*>/.test(out)
    ? out.replace(/<link\s+rel="canonical"[^>]*>/, canonicalTag)
    : out.replace('</head>', `    ${canonicalTag}\n  </head>`);
  out = out.replace(
    '</head>',
    `    <script type="application/ld+json">${jsonLd(entry, canonical)}</script>\n  </head>`
  );
  const links = fallbackLinks(entry)
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join(' · ');
  const fallback =
    `<div data-seo-fallback dir="rtl" lang="ar" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">` +
    `<h1>${esc(entry.t.split('|')[0].trim())}</h1><p>${esc(entry.b)}</p>` +
    `<nav>${links}</nav><p>${esc(RIOT_NOTICE)}</p></div>`;
  const noscriptFallback =
    `<div dir="rtl" lang="ar" style="max-width:56rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif;line-height:1.9">` +
    `<h1>${esc(entry.t.split('|')[0].trim())}</h1><p>${esc(entry.b)}</p>` +
    `<nav>${links}</nav><p>${esc(RIOT_NOTICE)}</p></div>`;
  // React's createRoot clears #root on mount, and sr-only prevents any unstyled
  // Arabic flash on refresh while keeping crawler/no-JS content intact.
  out = out.replace('<div id="root"></div>', `<div id="root">${fallback}</div><noscript>${noscriptFallback}</noscript>`);
  return out;
}
