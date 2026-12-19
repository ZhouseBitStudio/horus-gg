import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Crosshair, Package, Search, Shield, Trophy, Tv, Users, X } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { WILD_RIFT_ITEMS_DB } from '../data/wildRiftItems';
import { type DDragonChampionSummary, type DDragonItemInfo, type ValorantApiAgent, getDDragonChampSquare } from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import { matchesSearch } from '../utils/searchMatch';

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
    results.push({ id: 'page-wild-rift-items', category: 'page', title: lang !== 'en' ? 'أدوات Wild Rift' : 'Wild Rift Items', subtitle: lang !== 'en' ? 'صفحة الأدوات' : 'Items page', href: '/items/wild-rift' });
  }

  // "نصل اللانهاية (Infinity Edge)" must not become "... (Infinity Edge) (Infinity Edge)".
  const bilingualTitle = (arName: string, enName?: string): string => {
    if (!enName || arName.toLowerCase().includes(enName.toLowerCase())) return arName;
    return `${arName} (${enName})`;
  };

  // 1. Champions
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
      id: `champ-${c.id}`,
      category: 'champion',
      title: c.name,
      subtitle: lang !== 'en' ? 'بطل LoL PC' : `Champion • ${c.title}`,
      href: `/lol-pc/all/${c.id}`,
      image: getDDragonChampSquare('16.24.1', c.id),
    });
  }

  if (queryHasBuildIntent) {
    const ahri = allChampions.find((c) => /^(ahri|آري|أهري)$/i.test(c.nameEn || c.name || c.id));
    if (ahri && matchesSearch('Ahri آري أهري اهري', queryWithoutBuildIntent)) {
      results.unshift({ id: 'page-ahri-build', category: 'page', title: lang !== 'en' ? 'بيلد آهري' : 'Ahri Build', subtitle: lang !== 'en' ? 'بيلد LoL PC' : 'LoL PC build', href: '/lol-pc/builds/Ahri', image: getDDragonChampSquare('16.24.1', ahri.id) });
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
      title: a.displayName,
      subtitle: a.role?.displayName
        ? lang !== 'en'
          ? `عميل VALORANT • ${a.role.displayName}`
          : `VALORANT Agent • ${a.role.displayName}`
        : lang !== 'en'
          ? 'عميل VALORANT'
          : 'VALORANT Agent',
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
      subtitle: lang !== 'en' ? 'أداة Wild Rift' : 'Wild Rift item',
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
        subtitle: lang !== 'en' ? 'أداة LoL PC' : 'LoL PC item',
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
          ? `فريق • ${c.handle}`
          : `Team • ${c.handle}`
        : lang !== 'en'
          ? `صانع محتوى • ${c.handle}`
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
    results.push({ id: `player-${key}`, category: 'player', title: player.ign, subtitle: lang !== 'en' ? `لاعب ${t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT'} • ${t.year}` : `${t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT'} player • ${t.year}`, href: `/esports/tournaments/${t.game}/${t.id}` });
    const rosterTeam = creators.find((c) => c.kind === 'team' && c.games.includes(t.game) && matchesSearch(c.name, t.winner));
    if (rosterTeam) {
      results.push({ id: `team-${rosterTeam.id}`, category: 'team', title: lang !== 'en' ? rosterTeam.nameAr || rosterTeam.name : rosterTeam.name, subtitle: lang !== 'en' ? `فريق • ${rosterTeam.handle}` : `Team • ${rosterTeam.handle}`, href: `/esports/tournaments/${t.game}/profile/${encodeURIComponent(rosterTeam.id)}`, image: rosterTeam.avatarUrl });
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
      subtitle: t.winner
        ? lang !== 'en'
          ? `بطولة ${t.year} • البطل: ${t.winner}`
          : `${t.year} tournament • Winner: ${t.winner}`
        : lang !== 'en'
          ? `بطولة ${t.year}`
          : `${t.year} tournament`,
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
    { key: 'champions', labelAr: 'الأبطال', labelEn: 'Champions', icon: <Shield className="w-4 h-4 text-[var(--brand-gold)]" /> },
    { key: 'pages', labelAr: 'الصفحات', labelEn: 'Pages', icon: <Search className="w-4 h-4 text-[var(--brand-gold)]" /> },
    { key: 'agents', labelAr: 'عملاء فالورانت', labelEn: 'VALORANT Agents', icon: <Crosshair className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'items', labelAr: 'الأدوات', labelEn: 'Items', icon: <Package className="w-4 h-4 text-[var(--brand-gold)]" /> },
    { key: 'players', labelAr: 'اللاعبون', labelEn: 'Players', icon: <Users className="w-4 h-4 text-[var(--text-secondary)]" /> },
    { key: 'teams', labelAr: 'الفرق', labelEn: 'Teams', icon: <Users className="w-4 h-4 text-[var(--text-secondary)]" /> },
    { key: 'creators', labelAr: 'صنّاع المحتوى', labelEn: 'Creators', icon: <Tv className="w-4 h-4 text-[var(--text-secondary)]" /> },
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
          className="hg-btn-quiet"
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang !== 'en' ? 'ارجع للرئيسية' : 'Back to home'}</span>
        </a>
        {query.trim() && (
          <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }} role="status">
            {lang !== 'en' ? (
              <>
                <span className="font-num">{results.length}</span>{' '}
                {results.length === 1 ? 'نتيجة' : 'نتائج'}
              </>
            ) : (
              <>
                <span className="font-num">{results.length}</span>{' '}
                {results.length === 1 ? 'result' : 'results'}
              </>
            )}
          </div>
        )}
      </div>

      <div className="hg-card p-4 sm:p-5 space-y-4">
        <h1 className="flex items-center gap-2.5">
          <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--brand-gold)' }} />
          <span>{lang !== 'en' ? 'البحث' : 'Search'}</span>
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
            aria-label={lang !== 'en' ? 'دوّر في الموقع' : 'Search the site'}
            placeholder={lang !== 'en' ? 'دوّر على بطل أو عميل أو أداة أو صانع محتوى أو بطولة' : 'Search champion, agent, item, creator, or tournament'}
            autoComplete="off"
            inputMode="search"
            className="w-full min-h-[48px] py-3 ps-11 pe-11 rounded-md text-sm border focus:border-[var(--brand-gold)]"
            style={{
              backgroundColor: 'var(--bg-base)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                window.history.replaceState(null, '', '/search');
              }}
              aria-label={lang !== 'en' ? 'امسح البحث' : 'Clear search'}
              className="absolute top-1/2 -translate-y-1/2 end-1.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md cursor-pointer hover:bg-[var(--bg-elevated)]"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {!query.trim() ? (
        <div className="hg-card p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-base font-bold">
              {lang !== 'en' ? 'دوّر في كل حاجة' : 'Search everything'}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'أبطال وعملاء وأدوات ولاعبين وفرق وصنّاع محتوى وبطولات.'
                : 'Champions, agents, items, players, teams, creators, and tournaments.'}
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
                className="hg-chip min-h-[40px] px-3.5 text-xs"
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'lol-pc' as NavSection, label: lang !== 'en' ? 'أبطال LoL PC' : 'LoL PC champions' },
              { id: 'wild-rift' as NavSection, label: 'Wild Rift' },
              { id: 'valorant' as NavSection, label: 'VALORANT' },
              { id: 'items' as NavSection, label: lang !== 'en' ? 'الأدوات' : 'Items' },
              { id: 'esports' as NavSection, label: lang !== 'en' ? 'البطولات' : 'Tournaments' },
              { id: 'streamers' as NavSection, label: lang !== 'en' ? 'صنّاع المحتوى' : 'Creators' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate(s.id)}
                className="hg-btn-quiet text-xs"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="hg-card p-8 sm:p-10 text-center space-y-3">
          <div className="text-base font-bold">
            {lang !== 'en' ? `مفيش نتائج لـ «${query.trim()}»` : `No results for "${query.trim()}"`}
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'اتأكد من الإملاء، أو جرّب اسم بطل زي آهري أو Ahri، أو عميل أو أداة أو صانع محتوى.'
              : 'Check the spelling, or try a champion like Ahri, an agent, an item, or a creator.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              window.history.replaceState(null, '', '/search');
            }}
            className="hg-btn-quiet"
          >
            {lang !== 'en' ? 'امسح البحث' : 'Clear search'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((grp) => {
            const list = grouped[grp.key];
            if (list.length === 0) return null;
            return (
              <section key={grp.key} className="space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  {grp.icon}
                  <span>{lang !== 'en' ? grp.labelAr : grp.labelEn}</span>
                  <span className="font-num text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {list.length}
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="hg-card p-3.5 min-h-[60px] flex items-center gap-3 text-start transition-colors hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]"
                    >
                      {item.image ? (
                        <img src={item.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="w-10 h-10 rounded-md object-cover shrink-0" />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--bg-elevated)' }}
                        >
                          {grp.icon}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm break-words">{item.title}</div>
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
