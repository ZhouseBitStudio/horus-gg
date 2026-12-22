import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Crosshair, Package, Search, Shield, Trophy, Tv, Users } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { WILD_RIFT_ITEMS_DB } from '../data/wildRiftItems';
import { type DDragonChampionSummary, type DDragonItemInfo, type ValorantApiAgent, getDDragonChampSquare } from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import { matchesSearch } from '../utils/searchMatch';
import { isChampionInWildRift } from '../data/patchHistoryData';
import { AGENT_ENGLISH_NAME_BY_UUID } from '../data/valorantData';

// Arabic spellings people actually type for champions. The Arabic client
// name does not always match them (Garen is جارين in chat), so search needs
// these aliases on top of the official names.
const CHAMPION_ARABIC_ALIASES: Record<string, string[]> = {
  Garen: ['جارين', 'غارين'], Ahri: ['آهري', 'اهري', 'أهري'], Yasuo: ['ياسو'],
  Yone: ['يوني', 'يون'], Lux: ['لوكس'], Jinx: ['جينكس'], LeeSin: ['لي سين', 'ليسين'],
  Zed: ['زيد'], Katarina: ['كاتارينا'], Darius: ['داريوس'], Thresh: ['ثريش'],
  Lulu: ['لولو'], Veigar: ['فيجار', 'فيغار'], Nasus: ['ناسوس'], Malphite: ['مالفيت', 'مالفايت'],
  Amumu: ['أمومو', 'امومو'], Annie: ['آني', 'اني'], Brand: ['براند'], Morgana: ['مورجانا', 'مورغانا'],
  Karma: ['كارما'], Sona: ['سونا'], Soraka: ['سوراكا'], Teemo: ['تيمو'], Fizz: ['فيز'],
  Kassadin: ['كاسادين'], Akali: ['أكالي', 'اكالي'], Irelia: ['إيريليا', 'ايريليا'],
  Riven: ['ريفن'], Fiora: ['فيورا'], Jax: ['جاكس'], Vayne: ['فاين'], Kaisa: ['كايسا'],
  Ezreal: ['إزريال', 'ازريال'], Senna: ['سينا'], Pyke: ['بايك'], Nautilus: ['نوتيلوس'],
  Leona: ['ليونا'], Diana: ['ديانا'], Galio: ['غاليو', 'جاليو'], Rammus: ['راموس'],
  Sejuani: ['سيجواني'], Heimerdinger: ['هايمردينجر'], Viktor: ['فيكتور'], Azir: ['أزير', 'ازير'],
  Sylas: ['سيلاس'], Viego: ['فييغو', 'فيجو'], Gwen: ['غوين', 'جوين'], Sett: ['سيت'],
  Aatrox: ['آتروكس', 'اتروكس'], Alistar: ['أليستار'], Ashe: ['آش', 'اش'], Caitlyn: ['كيتلين'],
  Camille: ['كاميل'], Corki: ['كوركي'], Draven: ['درايفن'], Ekko: ['إيكو', 'ايكو'],
  Evelynn: ['إيفلين'], Gangplank: ['جانج بلانك'], Graves: ['جريفز'],
  Hecarim: ['هيكاريم'], Illaoi: ['إيلاوي'], JarvanIV: ['جارفان'], Jayce: ['جايس'],
  Jhin: ['جين'], Kayle: ['كايل'], Kayn: ['كاين'], Khazix: ['خازيكس'], Kindred: ['كيندرد'],
  Leblanc: ['ليبلانك'], Lucian: ['لوسيان'], MasterYi: ['ماستر يي'], MissFortune: ['مس فورتشن', 'ميس فورتشن'],
  Mordekaiser: ['موردكايزر'], Nami: ['نامي'], Nidalee: ['نيدالي'], Nilah: ['نيلا', 'نيلاه'],
  Nocturne: ['نوكتورن'], Olaf: ['أولاف'], Orianna: ['أوريانا'], Ornn: ['أورن'],
  Pantheon: ['بانثيون'], Poppy: ['بوبي'], Rakan: ['راكان'], Renekton: ['رينيكتون'],
  Rengar: ['رينجار'], Ryze: ['رايز'], Samira: ['سميرة'], Seraphine: ['سيرافين'],
  Shen: ['شين'], Shyvana: ['شيفانا'], Singed: ['سينجد'], Sion: ['سايون'], Sivir: ['سيفير'],
  Smolder: ['سمولدر'], Swain: ['سوين'], Syndra: ['سيندرا'], Taliyah: ['تالياه'],
  Talon: ['تالون'], Taric: ['تاريك'], Tristana: ['تريستانا'], Tryndamere: ['تريندامير'],
  TwistedFate: ['توستد فيت'], Twitch: ['تويتش'], Urgot: ['أورغوت'], Varus: ['فاروس'],
  Velkoz: ['فيلكوز'], Vex: ['فيكس'], Vi: ['فاي'], Vladimir: ['فلاديمير'], Volibear: ['فوليبير'],
  Warwick: ['وارويك'], Wukong: ['ووكونج', 'وكونج'], MonkeyKing: ['ووكونج', 'وكونج'],
  Xayah: ['زايا'], XinZhao: ['شين جاو'], Yuumi: ['يومي'], Zeri: ['زيري'], Ziggs: ['زيجز'],
  Zilean: ['زيليان'], Zoe: ['زوي'], Zyra: ['زايرا'], Norra: ['نورا'],
};

const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^a-z0-9\u0600-\u06FF]/g, '');

function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return rows[a.length][b.length];
}

// Substring match on normalised text, plus a small typo tolerance so
// "garn" / "جارن" still finds Garen.
function fuzzyMatches(candidate: string, rawQuery: string): boolean {
  if (matchesSearch(candidate, rawQuery)) return true;
  const c = normalizeSearchText(candidate);
  const q = normalizeSearchText(rawQuery);
  if (!c || !q) return false;
  if (c.includes(q) || q.includes(c)) return true;
  if (q.length >= 4 && Math.abs(c.length - q.length) <= 2) {
    return editDistance(c, q) <= (q.length >= 7 ? 2 : 1);
  }
  return false;
}

const gameLabel = (game: string, lang: Lang): string =>
  game === 'lol-pc' ? 'LoL PC' : game === 'wild-rift' ? (lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift') : 'VALORANT';

export interface SearchSuggestion {
  id: string;
  category: 'champion' | 'agent' | 'item' | 'player' | 'page' | 'creator' | 'team' | 'tournament';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
}

export function buildGlobalSearchMatches(
  rawQuery: string,
  lang: Lang,
  allChampions: DDragonChampionSummary[],
  allItems: Record<string, DDragonItemInfo>,
  allAgents: ValorantApiAgent[],
  creators: CreatorProfile[],
  limitPerGroup = 12
): SearchSuggestion[] {
  const q = rawQuery.trim();
  if (!q) return [];

  const results: SearchSuggestion[] = [];

  // Exact intent pages should outrank fuzzy creator matches.
  const queryHasBuildIntent = /\b(build|builds)\b|بيلد|بناء/i.test(q);
  const queryWithoutBuildIntent = q.replace(/\b(build|builds)\b|بيلد|بناء/gi, ' ').trim();
  const queryHasWildRiftItemsIntent = /wild\s*rift\s*items|items\s*wild\s*rift|أدوات\s*وايلد\s*ريفت|ايتيمات\s*وايلد/i.test(q);
  const requestedYear = q.match(/\b(20\d{2})\b/)?.[1];

  if (queryHasWildRiftItemsIntent) {
    results.push({ id: 'page-wild-rift-items', category: 'page', title: lang !== 'en' ? 'موسوعة أدوات وايلد ريفت' : 'Wild Rift Items Encyclopedia', subtitle: lang !== 'en' ? 'صفحة الأدوات' : 'Items page', href: '/items/wild-rift' });
  }

  // "نصل اللانهاية (Infinity Edge)" must not become "... (Infinity Edge) (Infinity Edge)".
  const bilingualTitle = (arName: string, enName?: string): string => {
    if (!enName || arName.toLowerCase().includes(enName.toLowerCase())) return arName;
    return `${arName} (${enName})`;
  };

  // 1. Champions
  const champMatches = allChampions
    .filter((c) =>
      [c.name, c.nameEn, c.id, c.title, ...(CHAMPION_ARABIC_ALIASES[c.id] || [])]
        .filter(Boolean)
        .some((value) => fuzzyMatches(String(value), rawQuery))
    )
    .slice(0, limitPerGroup);
  for (const c of champMatches) {
    // One result per game the champion actually exists in, each tagged with
    // its game — never a merged "LoL PC / Wild Rift" entry.
    results.push({
      id: `champ-lol-${c.id}`,
      category: 'champion',
      title: lang !== 'en' && c.nameEn && c.name !== c.nameEn ? `${c.name} (${c.nameEn})` : c.name,
      subtitle: lang !== 'en' ? `بطل LoL PC${c.title ? ` • ${c.title}` : ''}` : `LoL PC champion • ${c.title}`,
      href: `/lol-pc/all/${c.id}`,
      image: getDDragonChampSquare('16.24.1', c.id),
    });
    if (isChampionInWildRift(c.id)) {
      results.push({
        id: `champ-wr-${c.id}`,
        category: 'champion',
        title: lang !== 'en' && c.nameEn && c.name !== c.nameEn ? `${c.name} (${c.nameEn})` : c.name,
        subtitle: lang !== 'en' ? 'بطل وايلد ريفت' : 'Wild Rift champion',
        href: `/wild-rift/all/${c.id}`,
        image: getDDragonChampSquare('16.24.1', c.id),
      });
    }
  }
  // Norra is Wild Rift-exclusive and absent from the LoL PC champion feed,
  // so she never appears in allChampions; surface her from local data.
  if (!allChampions.some((c) => c.id === 'Norra') && fuzzyMatches('Norra نورا', rawQuery)) {
    results.push({
      id: 'champ-wr-Norra',
      category: 'champion',
      title: lang !== 'en' ? 'نورا (Norra)' : 'Norra',
      subtitle: lang !== 'en' ? 'بطلة وايلد ريفت حصرية' : 'Wild Rift-exclusive champion',
      href: '/wild-rift/all/Norra',
    });
  }

  if (queryHasBuildIntent) {
    const ahri = allChampions.find((c) => /^(ahri|آري|أهري)$/i.test(c.nameEn || c.name || c.id));
    if (ahri && matchesSearch('Ahri آري أهري اهري', queryWithoutBuildIntent)) {
      results.unshift({ id: 'page-ahri-build', category: 'page', title: lang !== 'en' ? 'بيلد آري' : 'Ahri Build', subtitle: lang !== 'en' ? 'بناء البطل LoL PC' : 'LoL PC champion build', href: '/lol-pc/builds/Ahri', image: getDDragonChampSquare('16.24.1', ahri.id) });
    }
  }

  // 2. VALORANT Agents
  const agentMatches = allAgents
    .filter(
      (a) =>
        fuzzyMatches(a.displayName, rawQuery) ||
        fuzzyMatches(AGENT_ENGLISH_NAME_BY_UUID[a.uuid] || '', rawQuery) ||
        matchesSearch(a.role?.displayName || '', rawQuery)
    )
    .slice(0, limitPerGroup);
  for (const a of agentMatches) {
    const englishName = AGENT_ENGLISH_NAME_BY_UUID[a.uuid];
    const displayName = englishName === 'Hush' || a.displayName === 'Hash' ? 'Hush' : a.displayName;
    results.push({
      id: `agent-${a.uuid}`,
      category: 'agent',
      title: lang !== 'en' && englishName && englishName !== displayName ? `${displayName} (${englishName})` : displayName,
      subtitle: lang !== 'en' ? `عميل VALORANT • ${a.role?.displayName || ''}` : `VALORANT Agent • ${a.role?.displayName || ''}`,
      // Every agent has its own page; the UUID resolves even when the API
      // returns localized display names.
      href: `/valorant/agents/${a.uuid}`,
      image: a.displayIcon,
    });
  }

  // 3. Items (Wild Rift + LoL PC)
  const wrMatches = Object.values(WILD_RIFT_ITEMS_DB)
    .filter((it) => matchesSearch(it.name, rawQuery) || matchesSearch(it.nameAr, rawQuery))
    .slice(0, limitPerGroup);
  for (const it of wrMatches) {
    results.push({
      id: `wr-item-${it.name}`,
      category: 'item',
      title: lang !== 'en' ? bilingualTitle(it.nameAr, it.name) : it.name,
      subtitle: lang !== 'en' ? 'أداة وايلد ريفت' : 'Wild Rift Item',
      href: `/items/wild-rift/${encodeURIComponent(it.name)}`,
    });
  }

  const seenLolItems = new Set<string>();
  let lolItemCount = 0;
  for (const [id, info] of Object.entries(allItems)) {
    if (lolItemCount >= limitPerGroup) break;
    if (!info.name || seenLolItems.has(info.name)) continue;
    if (matchesSearch(info.name, rawQuery) || matchesSearch(info.nameEn || '', rawQuery)) {
      seenLolItems.add(info.name);
      lolItemCount++;
      results.push({
        id: `lol-item-${id}`,
        category: 'item',
        title: lang !== 'en' && info.nameEn ? bilingualTitle(info.name, info.nameEn) : info.name,
        subtitle: lang !== 'en' ? 'أداة LoL PC' : 'LoL PC Item',
        href: `/items/lol-pc/${encodeURIComponent(info.name)}`,
      });
    }
  }

  // 4. Creators & Teams
  const creatorMatches = creators
    .filter(
      (c) =>
        matchesSearch(c.name, rawQuery) ||
        matchesSearch(c.nameAr || '', rawQuery) ||
        matchesSearch(c.handle, rawQuery) ||
        matchesSearch(c.specialtyAr || '', rawQuery) ||
        matchesSearch(c.specialtyEn || '', rawQuery)
    )
    .slice(0, limitPerGroup);
  for (const c of creatorMatches) {
    const g = c.games[0] || 'lol-pc';
    const isTeam = c.kind === 'team';
    results.push({
      id: `creator-${c.id}`,
      category: isTeam ? 'team' : 'creator',
      title: lang !== 'en' ? c.nameAr || c.name : c.name,
      subtitle: isTeam
        ? lang !== 'en'
          ? `فريق ${c.games.map((g) => gameLabel(g, lang)).join(' / ')} • ${c.handle}`
          : `${c.games.map((g) => gameLabel(g, lang)).join(' / ')} team • ${c.handle}`
        : lang !== 'en'
          ? `صانع محتوى ${c.games.map((g) => gameLabel(g, lang)).join(' / ')} • ${c.handle}`
          : `${c.games.map((g) => gameLabel(g, lang)).join(' / ')} creator • ${c.handle}`,
      href: isTeam
        ? `/esports/tournaments/${g}/profile/${encodeURIComponent(c.id)}`
        : `/streamers/${g}/${encodeURIComponent(c.id)}`,
      image: c.avatarUrl,
    });
  }

  // Player names come from tournament rosters and take precedence over creator
  // profiles that happen to use the same handle (for example Faker).
  const playerMatches = TOURNAMENTS_DATA
    .filter((t) => !requestedYear || t.year.includes(requestedYear))
    .flatMap((t) => t.roster.map((player) => ({ t, player })))
    .filter(({ player }) => matchesSearch(player.ign, rawQuery) || matchesSearch(player.realName || '', rawQuery))
    .sort((a, b) => Number(b.t.year.match(/20\d{2}/)?.[0] || 0) - Number(a.t.year.match(/20\d{2}/)?.[0] || 0));
  const seenPlayers = new Set<string>();
  for (const { t, player } of playerMatches) {
    const key = player.ign.toLowerCase();
    if (seenPlayers.has(key)) continue;
    seenPlayers.add(key);
    results.push({ id: `player-${key}`, category: 'player', title: player.ign, subtitle: lang !== 'en' ? `لاعب ${t.game === 'lol-pc' ? 'LoL PC' : t.game} • ${t.year}` : `${t.game} player • ${t.year}`, href: `/esports/tournaments/${t.game}/${t.id}` });
    const rosterTeam = creators.find((c) => c.kind === 'team' && c.games.includes(t.game) && matchesSearch(c.name, t.winner));
    if (rosterTeam) {
      results.push({ id: `team-${rosterTeam.id}`, category: 'team', title: lang !== 'en' ? rosterTeam.nameAr || rosterTeam.name : rosterTeam.name, subtitle: lang !== 'en' ? `فريق • ${rosterTeam.handle}` : `Esports Team • ${rosterTeam.handle}`, href: `/esports/tournaments/${t.game}/profile/${encodeURIComponent(rosterTeam.id)}`, image: rosterTeam.avatarUrl });
    }
    if (seenPlayers.size >= limitPerGroup) break;
  }

  // 5. Tournaments
  const tourneyMatches = TOURNAMENTS_DATA.filter(
    (t) =>
      (!requestedYear || t.year.includes(requestedYear)) &&
      (matchesSearch(t.nameAr || '', rawQuery) ||
        matchesSearch(t.nameEn || '', rawQuery) ||
        matchesSearch(t.winner || '', rawQuery) ||
        matchesSearch(t.location || '', rawQuery) ||
        (t.participatingTeams || []).some((team) => matchesSearch(team, rawQuery)))
  ).slice(0, limitPerGroup);
  for (const t of tourneyMatches) {
    results.push({
      id: `tourney-${t.id}`,
      category: 'tournament',
      title: lang !== 'en' ? t.nameAr : t.nameEn,
      subtitle: lang !== 'en' ? `بطولة ${gameLabel(t.game, lang)} ${t.year} • البطل: ${t.winner}` : `${gameLabel(t.game, lang)} ${t.year} tournament • Winner: ${t.winner}`,
      href: `/esports/tournaments/${t.game}/${t.id}`,
    });
  }

  // De-duplicate by destination so the same Wild Rift item or page never shows
  // up twice when two data sources share a name.
  const seenHref = new Set<string>();
  return results.filter((r) => {
    if (seenHref.has(r.href)) return false;
    seenHref.add(r.href);
    return true;
  });
}

interface GlobalSearchViewProps {
  query: string;
  lang: Lang;
  allChampions: DDragonChampionSummary[];
  allItems: Record<string, DDragonItemInfo>;
  allAgents: ValorantApiAgent[];
  creators: CreatorProfile[];
  onSearchChange: (q: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const GlobalSearchView: React.FC<GlobalSearchViewProps> = ({
  query,
  lang,
  allChampions,
  allItems,
  allAgents,
  creators,
  onSearchChange,
  onNavigate,
}) => {
  const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;
  const results = useMemo(
    () => buildGlobalSearchMatches(query, lang, allChampions, allItems, allAgents, creators, 24),
    [query, lang, allChampions, allItems, allAgents, creators]
  );

  const grouped = useMemo(() => {
    return {
      champions: results.filter((r) => r.category === 'champion'),
      pages: results.filter((r) => r.category === 'page'),
      agents: results.filter((r) => r.category === 'agent'),
      items: results.filter((r) => r.category === 'item'),
      players: results.filter((r) => r.category === 'player'),
      teams: results.filter((r) => r.category === 'team'),
      creators: results.filter((r) => r.category === 'creator'),
      tournaments: results.filter((r) => r.category === 'tournament'),
    };
  }, [results]);

  const groups: {
    key: keyof typeof grouped;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
  }[] = [
    { key: 'champions', labelAr: 'الأبطال', labelEn: 'Champions', icon: <Shield className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'pages', labelAr: 'الصفحات', labelEn: 'Pages', icon: <Search className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'agents', labelAr: 'عملاء فالورانت', labelEn: 'VALORANT Agents', icon: <Crosshair className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'items', labelAr: 'الأدوات', labelEn: 'Items', icon: <Package className="w-4 h-4 text-amber-400" /> },
    { key: 'players', labelAr: 'اللاعبون', labelEn: 'Players', icon: <Users className="w-4 h-4 text-sky-400" /> },
    { key: 'teams', labelAr: 'الفرق', labelEn: 'Teams', icon: <Users className="w-4 h-4 text-violet-400" /> },
    { key: 'creators', labelAr: 'صناع المحتوى', labelEn: 'Content Creators', icon: <Tv className="w-4 h-4 text-emerald-400" /> },
    { key: 'tournaments', labelAr: 'البطولات', labelEn: 'Tournaments', icon: <Trophy className="w-4 h-4 text-amber-400" /> },
  ];

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-sm font-bold"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang !== 'en' ? 'العودة للرئيسية' : 'Back to Home'}</span>
        </a>
        {query.trim() && (
          <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? `${results.length} نتيجة مطابقة` : `${results.length} matching results`}
          </div>
        )}
      </div>

      <div className="riot-panel p-4 sm:p-5 space-y-4">
        <h1 className="flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[var(--amber-text)]" />
          <span>{lang !== 'en' ? 'نتائج البحث الشامل' : 'Global Search Results'}</span>
        </h1>
        <div className="relative">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              onSearchChange(next);
              window.history.replaceState(null, '', next.trim() ? `/search/${encodeURIComponent(next.trim())}` : '/search');
            }}
            aria-label={lang !== 'en' ? 'بحث شامل في الموقع' : 'Search the whole site'}
            placeholder={lang !== 'en' ? 'ابحث عن بطل أو عميل أو أداة...' : 'Search champion, agent, or item...'}
            className="w-full py-3 ps-11 pe-4 rounded-xl text-sm outline-none border"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {!query.trim() ? (
        <div className="riot-panel p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-base font-black">
              {lang !== 'en' ? 'ابحث في كل حاجة' : 'Search everything'}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'أبطال، عملاء، أدوات، رونات، فرق، صنّاع محتوى، بطولات...'
                : 'Champions, agents, items, runes, teams, creators, tournaments...'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { q: 'Ahri', label: 'آهري' },
              { q: 'Yasuo', label: 'ياسو' },
              { q: 'Lux', label: 'لوكس' },
              { q: 'Jinx', label: 'جينكس' },
              { q: 'Lee Sin', label: 'لي سين' },
            ].map((s) => (
              <button
                key={s.q}
                type="button"
                onClick={() => {
                  onSearchChange(s.q);
                  window.history.replaceState(null, '', `/search/${encodeURIComponent(s.q)}`);
                }}
                className="px-3.5 py-2 min-h-9 rounded-full text-xs font-bold border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'lol-pc' as NavSection, label: lang !== 'en' ? 'أبطال لول PC' : 'LoL PC champions' },
              { id: 'wild-rift' as NavSection, label: 'وايلد ريفت' },
              { id: 'valorant' as NavSection, label: 'فالورانت' },
              { id: 'items' as NavSection, label: lang !== 'en' ? 'الأدوات' : 'Items' },
              { id: 'esports' as NavSection, label: lang !== 'en' ? 'البطولات' : 'Esports' },
              { id: 'streamers' as NavSection, label: lang !== 'en' ? 'صنّاع المحتوى' : 'Creators' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate(s.id)}
                className="px-3 py-2.5 min-h-10 rounded-xl text-xs font-extrabold border cursor-pointer hover:opacity-80 text-center"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="riot-panel p-10 text-center space-y-2">
          <div className="text-base font-black">
            {lang !== 'en' ? `مفيش نتائج مطابقة لـ «${query}»` : `No results found for "${query}"`}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'جرّب البحث باسم بطل (مثل آهري أو Ahri) أو عميل أو أداة أو صانع محتوى.' : 'Try searching for a champion (like Ahri), an agent, an item, or a creator.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((grp) => {
            const list = grouped[grp.key];
            if (list.length === 0) return null;
            return (
              <section key={grp.key} className="space-y-3">
                <h2 className="text-base font-black flex items-center gap-2">
                  {grp.icon}
                  <span>{lang !== 'en' ? `${grp.labelAr} (${list.length})` : `${grp.labelEn} (${list.length})`}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="riot-card p-3.5 min-h-[56px] flex items-center gap-3 text-start hover:border-[var(--amber-text)]/50 transition-colors"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--bg-muted)' }}
                        >
                          {grp.icon}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-sm break-words">{item.title}</div>
                        <div className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                          {item.subtitle}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
