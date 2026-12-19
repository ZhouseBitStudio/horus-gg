import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Crosshair, Package, Search, Shield, Trophy, Tv, Users } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { isChampionInWildRift } from '../data/patchHistoryData';
import { WILD_RIFT_ITEMS_DB } from '../data/wildRiftItems';
import { type DDragonChampionSummary, type DDragonItemInfo, type ValorantApiAgent, getDDragonChampSquare } from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import { matchesSearch } from '../utils/searchMatch';

export interface SearchSuggestion {
  id: string;
  category: 'champion' | 'agent' | 'item' | 'player' | 'page' | 'creator' | 'team' | 'tournament';
  game?: 'wild-rift' | 'lol-pc' | 'valorant';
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

  const gameAr = (g: string) => (g === 'wild-rift' ? 'وايلد ريفت' : g === 'lol-pc' ? 'لول بي سي' : 'فالورانت');

  // 1. Champions, one result per game the champion actually exists in.
  const champMatches = allChampions
    .filter((c) =>
      // nameEn covers "Wukong" while the Arabic UI shows "ووكونغ"; matchesSearch
      // covers Arabic spelling variants like "وكونج" and small typos.
      [c.name, c.nameEn, c.id, c.title]
        .filter(Boolean)
        .some((value) => matchesSearch(String(value), rawQuery))
    )
    .slice(0, limitPerGroup);
  for (const c of champMatches) {
    results.push({
      id: `champ-lol-${c.id}`,
      category: 'champion',
      game: 'lol-pc',
      title: c.name,
      subtitle: lang !== 'en' ? 'بطل لول بي سي' : `LoL PC champion • ${c.title}`,
      href: `/lol-pc/all/${c.id}`,
      image: getDDragonChampSquare('16.24.1', c.id),
    });
    if (isChampionInWildRift(c.id)) {
      results.push({
        id: `champ-wr-${c.id}`,
        category: 'champion',
        game: 'wild-rift',
        title: c.name,
        subtitle: lang !== 'en' ? 'بطل وايلد ريفت' : `Wild Rift champion • ${c.title}`,
        href: `/wild-rift/all/${c.id}`,
        image: getDDragonChampSquare('16.24.1', c.id),
      });
    }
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
        matchesSearch(a.displayName, rawQuery) ||
        matchesSearch(a.role?.displayName || '', rawQuery)
    )
    .slice(0, limitPerGroup);
  for (const a of agentMatches) {
    results.push({
      id: `agent-${a.uuid}`,
      category: 'agent',
      game: 'valorant',
      title: a.displayName,
      subtitle: lang !== 'en' ? `عميل فالورانت • ${a.role?.displayName || ''}` : `VALORANT Agent • ${a.role?.displayName || ''}`,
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
      game: 'wild-rift',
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
        game: 'lol-pc',
        title: lang !== 'en' && info.nameEn ? bilingualTitle(info.name, info.nameEn) : info.name,
        subtitle: lang !== 'en' ? 'أداة لول بي سي' : 'LoL PC Item',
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
      game: g as SearchSuggestion['game'],
      title: lang !== 'en' ? c.nameAr || c.name : c.name,
      subtitle: isTeam
        ? lang !== 'en'
          ? `فريق ${gameAr(g)} • ${c.handle}`
          : `Esports Team • ${c.handle}`
        : lang !== 'en'
          ? `صانع محتوى ${gameAr(g)} • ${c.handle}`
          : `Content Creator • ${c.handle}`,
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
    results.push({ id: `player-${key}`, category: 'player', game: t.game, title: player.ign, subtitle: lang !== 'en' ? `لاعب ${gameAr(t.game)} • ${t.year}` : `${t.game} player • ${t.year}`, href: `/esports/tournaments/${t.game}/${t.id}` });
    // No team result here: the tournament winner is not necessarily this
    // player's team, and guessing it produced wrong team matches.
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
      game: t.game,
      title: lang !== 'en' ? t.nameAr : t.nameEn,
      subtitle: lang !== 'en' ? `بطولة ${gameAr(t.game)} ${t.year} • البطل: ${t.winner}` : `${t.year} Tournament • Winner: ${t.winner}`,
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
  loading?: boolean;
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
  loading = false,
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
      championsWr: results.filter((r) => r.category === 'champion' && r.game === 'wild-rift'),
      championsLol: results.filter((r) => r.category === 'champion' && r.game === 'lol-pc'),
      pages: results.filter((r) => r.category === 'page'),
      agents: results.filter((r) => r.category === 'agent'),
      itemsWr: results.filter((r) => r.category === 'item' && r.game === 'wild-rift'),
      itemsLol: results.filter((r) => r.category === 'item' && r.game === 'lol-pc'),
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
    { key: 'championsWr', labelAr: 'أبطال وايلد ريفت', labelEn: 'Wild Rift Champions', icon: <Shield className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'championsLol', labelAr: 'أبطال لول بي سي', labelEn: 'LoL PC Champions', icon: <Shield className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'pages', labelAr: 'الصفحات', labelEn: 'Pages', icon: <Search className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'agents', labelAr: 'عملاء فالورانت', labelEn: 'VALORANT Agents', icon: <Crosshair className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'itemsWr', labelAr: 'أدوات وايلد ريفت', labelEn: 'Wild Rift Items', icon: <Package className="w-4 h-4 text-[var(--brand-gold)]" /> },
    { key: 'itemsLol', labelAr: 'أدوات لول بي سي', labelEn: 'LoL PC Items', icon: <Package className="w-4 h-4 text-[var(--brand-gold)]" /> },
    { key: 'players', labelAr: 'اللاعبون', labelEn: 'Players', icon: <Users className="w-4 h-4 text-[var(--brand-teal)]" /> },
    { key: 'teams', labelAr: 'الفرق', labelEn: 'Teams', icon: <Users className="w-4 h-4 text-[var(--brand-teal)]" /> },
    { key: 'creators', labelAr: 'صناع المحتوى', labelEn: 'Content Creators', icon: <Tv className="w-4 h-4 text-[var(--brand-teal)]" /> },
    { key: 'tournaments', labelAr: 'البطولات', labelEn: 'Tournaments', icon: <Trophy className="w-4 h-4 text-[var(--brand-gold)]" /> },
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
          className="arrow-link"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang !== 'en' ? 'العودة إلى الرئيسية' : 'Back to home'}</span>
        </a>
        <div className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {lang !== 'en' ? `${results.length} نتيجة مطابقة` : `${results.length} matching results`}
        </div>
      </div>

      <div className="page-head" style={{ paddingBottom: 20 }}>
        <div className="ed-kicker">{lang !== 'en' ? 'البحث الشامل' : 'Global search'}</div>
        <h1 className="page-head__title">
          {lang !== 'en' ? 'نتائج البحث' : 'Search results'}
        </h1>
        <div className="relative max-w-[640px] mt-1">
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
            placeholder={lang !== 'en' ? 'ابحث عن بطل، عميل، أداة، صانع محتوى، أو بطولة...' : 'Search champion, agent, item, creator, or tournament...'}
            className="ed-input w-full ps-11 pe-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              height: 48,
            }}
          />
        </div>
      </div>

      {!query.trim() ? (
        <div className="ui-panel p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5">
            <div className="text-base font-bold">
              {lang !== 'en' ? 'ابحث في كل المحتوى' : 'Search everything'}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'أبطال، عملاء، أدوات، رونات، فرق، صنّاع محتوى، بطولات...'
                : 'Champions, agents, items, runes, teams, creators, tournaments...'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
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
                className="px-3.5 min-h-11 text-xs font-bold border cursor-pointer transition-colors hover:border-[var(--brand-gold)]"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)', borderRadius: 'var(--r-sm)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'lol-pc' as NavSection, label: lang !== 'en' ? 'أبطال لول بي سي' : 'LoL PC champions' },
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
                className="px-3 min-h-11 text-xs font-bold border cursor-pointer transition-colors hover:border-[var(--brand-gold)] text-center"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderRadius: 'var(--r-sm)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="ui-panel p-10 text-center space-y-2" role={loading ? 'status' : undefined}>
          <div className="text-base font-bold">
            {loading
              ? lang !== 'en' ? 'جارٍ تحميل بيانات البحث…' : 'Loading search data…'
              : lang !== 'en' ? `لا توجد نتائج مطابقة لـ «${query}»` : `No results found for "${query}"`}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {loading
              ? lang !== 'en' ? 'النتائج هتظهر أول ما البيانات تجهز.' : 'Results will appear once the data is ready.'
              : lang !== 'en' ? 'جرّب البحث باسم بطل (مثل آهري أو Ahri) أو عميل أو أداة أو صانع محتوى.' : 'Try searching for a champion (like Ahri), an agent, an item, or a creator.'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((grp) => {
            const list = grouped[grp.key];
            if (list.length === 0) return null;
            return (
              <section key={grp.key} className="space-y-3">
                <h2 className="section-head__title flex items-center gap-2">
                  {grp.icon}
                  <span>{lang !== 'en' ? `${grp.labelAr} (${list.length})` : `${grp.labelEn} (${list.length})`}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="ed-card p-3.5 min-h-[56px] flex items-center gap-3 text-start"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="w-10 h-10 object-cover shrink-0 border" style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }} />
                      ) : (
                        <div
                          className="w-10 h-10 flex items-center justify-center shrink-0 border"
                          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}
                        >
                          {grp.icon}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm break-words" title={item.title}>{item.title}</div>
                        <div className="text-xs break-words" title={item.subtitle} style={{ color: 'var(--text-secondary)' }}>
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
