import React, { useMemo } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  ExternalLink,
  GitBranch,
  Globe2,
  History,
  Radio,
  Search,
  Tv,
  X,
} from 'lucide-react';
import { getItemIcon } from '../data/cdn';
import { LEAKS_DATA } from '../data/leaksData';
import { PATCH_TIMELINE, getWildRiftOfficialImage } from '../data/patchHistoryData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { getGameColors } from '../utils/gameColors';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
  getDDragonSplash,
} from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import type { SearchSuggestion } from './GlobalSearchView';

interface HomeOverviewProps {
  lang: Lang;
  liveVersion: string;
  totalChampionsCount: number;
  totalAgentsCount: number;
  creators: CreatorProfile[];
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onSubmitSearch?: (q: string) => void;
  searchSuggestions?: SearchSuggestion[];
  theme?: 'dark' | 'light';
  onNavigate: (section: NavSection) => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({
  lang,
  liveVersion,
  totalChampionsCount,
  totalAgentsCount,
  creators,
  searchQuery = '',
  onSearchChange,
  onSubmitSearch,
  searchSuggestions = [],
  theme = 'dark',
  onNavigate,
}) => {
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const [liveTournaments, setLiveTournaments] = React.useState<LiveTournamentFeedItem[]>([]);
  const [matchCenter, setMatchCenter] = React.useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });
  const [selectedMatch, setSelectedMatch] = React.useState<EsportsMatchEntry | null>(null);
  const [homeTourneyTab, setHomeTourneyTab] = React.useState<'upcoming' | 'past'>('upcoming');
  const [homeNewsTab, setHomeNewsTab] = React.useState<'patches' | 'leaks'>('patches');

  React.useEffect(() => {
    let mounted = true;
    fetchLiveTournamentsFeed().then((items) => {
      if (mounted) setLiveTournaments(items);
    });
    fetchEsportsMatchCenter().then((data) => {
      if (mounted) setMatchCenter(data);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const streamersList = useMemo(() => creators.filter((c) => c.kind !== 'team'), [creators]);
  const teamsList = useMemo(() => {
    const allTeams = creators.filter((c) => c.kind === 'team');
    const priorityIds = ['creator-nigma', 'creator-kr-t1', 'creator-falcons', 'creator-geekay', 'creator-losratones', 'creator-anubis'];
    const prioritized = priorityIds
      .map((id) => allTeams.find((t) => t.id === id))
      .filter((t): t is CreatorProfile => Boolean(t));
    const rest = allTeams.filter((t) => !priorityIds.includes(t.id));
    return [...prioritized, ...rest].slice(0, 6);
  }, [creators]);
  const featuredStreamers = useMemo(() => streamersList.filter((c) => c.featured).slice(0, 7), [streamersList]);
  const homeDisplayedTournaments = useMemo(() => {
    const pool =
      homeTourneyTab === 'past'
        ? liveTournaments.filter((t) => t.status === 'completed')
        : (() => {
            const ongoingOrUpcoming = liveTournaments.filter((t) => t.status === 'ongoing' || t.status === 'upcoming');
            return ongoingOrUpcoming.length > 0 ? ongoingOrUpcoming : liveTournaments;
          })();

    // Ensure LoL PC, Wild Rift, and VALORANT are all represented instead of showing 3 VALORANT-only events
    const picked: LiveTournamentFeedItem[] = [];
    const gamesOrder: ('lol-pc' | 'wild-rift' | 'valorant')[] = ['lol-pc', 'wild-rift', 'valorant'];
    for (const g of gamesOrder) {
      const match = pool.find((t) => t.game === g && !picked.some((p) => p.id === t.id));
      if (match) {
        picked.push(match);
      } else {
        const fallback = TOURNAMENTS_DATA.find((t) => t.game === g);
        if (fallback) {
          picked.push({
            id: fallback.id,
            game: fallback.game,
            status: homeTourneyTab === 'past' ? 'completed' : 'upcoming',
            title: lang === 'ar' ? fallback.nameAr : fallback.nameEn,
            dates: fallback.year,
            prize: fallback.prizePool,
            url: `#/esports/tournaments/${fallback.game}/${fallback.id}`,
          });
        }
      }
    }
    return picked.slice(0, 3);
  }, [liveTournaments, homeTourneyTab, lang]);

  const homeMatches = useMemo(() => {
    const todayUpcoming = matchCenter.upcoming.filter((m) => m.isToday);
    return [...matchCenter.live, ...todayUpcoming];
  }, [matchCenter]);

  const q = searchQuery.trim().toLowerCase();
  const quickMatches = useMemo(() => {
    if (!q) return { creators: [], tournaments: [] };
    return {
      creators: creators
        .filter((c) => c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q))
        .slice(0, 5),
      tournaments: TOURNAMENTS_DATA.filter(
        (t) =>
          t.nameAr.toLowerCase().includes(q) ||
          t.nameEn.toLowerCase().includes(q) ||
          t.winner.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [q, creators]);

  return (
    <div className="pb-14 space-y-6 sm:space-y-8">
      {/* 1. Grand Cinematic Varus Hero */}
      <section className="relative min-h-[440px] sm:min-h-[510px] flex items-end overflow-hidden">
        <img fetchPriority="high" decoding="async"
          src={getDDragonSplash('Varus', 0)}
          alt="Varus — HORUS GG"
          className={`absolute inset-0 w-full h-full object-cover object-[70%_20%] sm:object-[65%_20%] ${
            theme === 'dark' ? 'opacity-80' : 'opacity-90'
          }`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              theme === 'light'
                ? 'linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.58) 72%, rgba(15,23,42,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(3,4,6,0.22) 0%, rgba(3,4,6,0.58) 65%, #030406 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              lang === 'ar'
                ? theme === 'light'
                  ? 'linear-gradient(270deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.45) 50%, transparent 100%)'
                  : 'linear-gradient(270deg, rgba(3,4,6,0.88) 0%, rgba(3,4,6,0.45) 50%, transparent 100%)'
                : theme === 'light'
                  ? 'linear-gradient(90deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.45) 50%, transparent 100%)'
                  : 'linear-gradient(90deg, rgba(3,4,6,0.88) 0%, rgba(3,4,6,0.45) 50%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-5">
          <div className="space-y-2 max-w-2xl">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider"
              style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.35)' }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: '#fbbf24' }} />
              {lang === 'ar' ? 'منصة الإيسبورتس' : 'Esports Hub'}
            </span>
            <h1 className="font-bold text-white leading-[1.2] tracking-tight max-w-[30ch]">
              {lang === 'ar' ? (
                <>
                  منصة الإيسبورتس لأبطال وأدوات <span className="whitespace-nowrap">وبطولات Riot</span>
                </>
              ) : (
                'Esports Hub for Champions, Items & Leagues'
              )}
            </h1>
            <p className="text-slate-200 leading-[1.65]" style={{ fontSize: 'var(--fs-body)' }}>
              {lang === 'ar' ? (
                <>
                  أبطال، أدوات، بطولات، وصناع محتوى{' '}
                  <span className="whitespace-nowrap">وايلد ريفت</span> و
                  <span className="whitespace-nowrap">LoL PC</span> و
                  <span className="whitespace-nowrap">فالورانت</span>.
                </>
              ) : (
                'Champions, items, tournaments, and creators for Wild Rift, LoL PC & VALORANT.'
              )}
            </p>
          </div>

          {/* Clean Borderless Search */}
          {onSearchChange && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim() && onSubmitSearch) {
                  onSubmitSearch(searchQuery.trim());
                }
              }}
              className="max-w-lg space-y-2.5"
            >
              <div className="relative">
                <Search
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                  style={{ color: theme === 'light' ? 'var(--text-secondary)' : '#cbd5e1' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  aria-label={lang === 'ar' ? 'ابحث عن بطل أو أداة أو صانع محتوى أو بطولة' : 'Search champion, item, creator, or tournament'}
                  placeholder={
                    lang === 'ar'
                      ? 'ابحث عن بطل، أداة، صانع محتوى، أو بطولة...'
                      : 'Search champion, item, creator, or tournament...'
                  }
                  className="w-full min-h-[46px] py-3 ps-11 pe-4 rounded-md text-sm sm:text-base outline-none transition-colors"
                  style={
                    theme === 'light'
                      ? {
                          backgroundColor: '#ffffff',
                          color: '#0f172a',
                        }
                      : {
                          backgroundColor: '#0f131a',
                          color: '#ffffff',
                        }
                  }
                />
              </div>

              {q && (searchSuggestions.length > 0 || quickMatches.creators.length > 0 || quickMatches.tournaments.length > 0) && (
                <div
                  className="p-3 rounded-2xl backdrop-blur-md border flex flex-wrap items-center gap-2"
                  style={{
                    backgroundColor: theme === 'light' ? 'var(--bg-surface)' : 'rgba(9,10,15,0.9)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  {searchSuggestions.slice(0, 6).map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      className="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold inline-flex items-center gap-1.5 bg-[#f59e0b]/15 text-[#f59e0b] hover:bg-[#f59e0b]/25 transition-colors"
                    >
                      <span>{s.title}</span>
                    </a>
                  ))}
                  {onSubmitSearch && (
                    <button
                      type="submit"
                      className="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-extrabold bg-[#f59e0b] text-[#0b0e14] cursor-pointer"
                    >
                      {lang === 'ar' ? 'عرض كل النتائج ←' : 'All Results →'}
                    </button>
                  )}
                </div>
              )}
            </form>
          )}

          {/* Single-Row Game Status Bar (First content after Hero, no 4 colored hero buttons) */}
        </div>
      </section>

      <div className="page-wrap page-stack">
        {/* 1.5. Today at a glance: three stat tiles */}
        <section
          className="grid grid-cols-3 border-y"
          style={{ borderColor: 'var(--border-strong)' }}
          aria-label={lang === 'ar' ? 'حالة المنافسات الآن' : 'Current Competition Status'}
        >
          {[
            { label: lang === 'ar' ? 'مباشر الآن' : 'Live now', value: matchCenter.live.length, accent: '#ef4444', dot: true },
            { label: lang === 'ar' ? 'قادمة اليوم' : 'Upcoming today', value: matchCenter.upcoming.filter((m) => m.isToday).length, accent: 'var(--text-primary)' },
            { label: lang === 'ar' ? 'نتائج مسجلة' : 'Results', value: matchCenter.results.length, accent: 'var(--text-secondary)' },
          ].map((t, i) => (
            <div
              key={t.label}
              className={`px-3 py-3 sm:px-5 sm:py-4 flex flex-col gap-1.5 ${i > 0 ? 'border-s' : ''}`}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <span
                className="flex items-center gap-1.5 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.14em]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t.dot && <span className="h-1.5 w-1.5 rounded-full bg-red-500" />}
                {t.label}
              </span>
              <span
                className="font-display font-bold leading-none tabular-nums"
                style={{ fontSize: 'clamp(24px, 7vw, 34px)', color: t.accent }}
              >
                {t.value}
              </span>
            </div>
          ))}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-2 -mt-2">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <a
              href="#/esports/matches/lol-pc"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('matches');
              }}
              className="inline-flex items-center gap-1.5 uppercase tracking-[0.1em] hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>{lang === 'ar' ? 'مباريات اليوم' : 'Matches'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="#/esports/tournaments/lol-pc"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('esports');
              }}
              className="inline-flex items-center gap-1.5 uppercase tracking-[0.1em] hover:opacity-80"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span>{lang === 'ar' ? 'البطولات' : 'Tournaments'}</span>
            </a>
          </div>
        </section>

        {/* 2. Choose Your Game (3 Game Tiles) */}
        <section>
          <div className="section-head">
            <div className="section-head__text">
              <h2 className="section-head__title">
                {lang === 'ar' ? 'اختر لعبتك' : 'Choose Your Game'}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-3 sm:gap-4">
            {[
              {
                id: 'wild-rift' as NavSection,
                titleAr: 'وايلد ريفت',
                titleEn: 'Wild Rift',
                subAr: 'الأبطال، البيلدات، والأدوات',
                subEn: 'Champions, Builds & Items',
                img: getWildRiftOfficialImage('Gwen') || getDDragonSplash('Gwen', 0),
                accent: getGameColors('wild-rift', theme).accent,
                tag: 'MOBILE MOBA',
              },
              {
                id: 'lol-pc' as NavSection,
                titleAr: 'ليج أوف ليجيندز PC',
                titleEn: 'League of Legends',
                subAr: `${totalChampionsCount || '169+'} بطل بالمهارات، القصص، والتجهيزات`,
                subEn: `${totalChampionsCount || '169+'} Champions, Lore & Builds`,
                img: getDDragonSplash('Zaahen', 0),
                accent: getGameColors('lol-pc', theme).accent,
                tag: 'PC MOBA',
              },
              {
                id: 'valorant' as NavSection,
                titleAr: 'فالورانت',
                titleEn: 'VALORANT',
                subAr: `${totalAgentsCount || '26+'} عميل بالقدرات، نقاط الإطلاق، ومؤشرات التصويب`,
                subEn: `${totalAgentsCount || '26+'} Agents, Lineups & Crosshairs`,
                img: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png',
                accent: getGameColors('valorant', theme).accent,
                tag: 'TACTICAL FPS',
              },
            ].map((g, gi) => (
              <div
                key={g.id}
                onClick={() => onNavigate(g.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(g.id);
                  }
                }}
                className={`group relative min-h-[230px] sm:min-h-[260px] md:min-h-0 rounded-[2px] overflow-hidden text-start cursor-pointer ${gi === 0 ? 'md:col-span-2 md:row-span-2' : ''}`}
                style={{ backgroundColor: '#0f131a', borderColor: 'var(--border-subtle)' }}
              >
                <img
                  src={g.img}
                  alt={g.titleEn}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-65 group-hover:opacity-80 group-hover:scale-[1.03] transition-all duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e14] via-[#0b0e14]/65 to-transparent" />
                <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="text-[10px] font-bold uppercase tracking-[0.18em]"
                      style={{ color: g.accent }}
                    >
                      {g.tag}
                    </span>
                    <ArrowIcon className="w-4 h-4 text-slate-300 group-hover:text-white transition-colors" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white leading-none">{lang === 'ar' ? g.titleAr : g.titleEn}</h3>
                      {gi === 0 && (
                        <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-[46ch]">{lang === 'ar' ? g.subAr : g.subEn}</p>
                      )}
                    </div>
                    {/* Inline links: only the featured tile carries them; the two compact tiles stay to tag + title */}
                    <div className={`${gi === 0 ? 'flex' : 'hidden'} flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-white/10 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-300`}>
                      {(g.id === 'wild-rift' || g.id === 'lol-pc') && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.hash = `#/items/${g.id}`;
                            }}
                            className="hover:text-white hover:underline cursor-pointer transition-colors"
                          >
                            {lang === 'ar' ? 'الأدوات' : 'Items'}
                          </button>
                          <span className="text-white/30">•</span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.hash = `#/esports/tournaments/${g.id}`;
                        }}
                        className="hover:text-white hover:underline cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'البطولات والفرق' : 'Esports'}
                      </button>
                      <span className="text-white/30">•</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.hash = `#/streamers/${g.id}`;
                        }}
                        className="hover:text-white hover:underline cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صناع المحتوى' : 'Creators'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2.5. Prominent Featured Teams (Clean Horizontal Strip Below the 3 Games) */}
        {teamsList.length > 0 && (
          <section className="space-y-3.5">
            <div className="flex items-end justify-between gap-3 border-b pb-2" style={{ borderColor: 'var(--border-strong)' }}>
              <h2 className="text-[12px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'أبرز الفرق' : 'Featured Teams'}
              </h2>
              <a
                href="#/esports/teams"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('teams');
                }}
                className="min-h-[44px] inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.1em] hover:opacity-80 cursor-pointer shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              >
                {lang === 'ar' ? 'كل الفرق ←' : 'All Teams →'}
              </a>
            </div>
            <div className="riot-panel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse" style={{ borderColor: 'var(--border-subtle)' }}>
              {teamsList.map((tm) => {
                const mainGame = tm.games[0];
                const gLabel = mainGame === 'valorant' ? 'VALORANT' : mainGame === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
                return (
                  <a
                    key={tm.id}
                    href={`#/esports/tournaments/${mainGame}/profile/${encodeURIComponent(tm.id)}`}
                    className="px-3 py-2 min-h-[44px] flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-white/[0.03] transition-colors border-b"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {tm.avatarUrl ? (
                        <img loading="lazy" decoding="async" src={tm.avatarUrl} alt={tm.name} className="w-7 h-7 rounded-[2px] object-cover shrink-0" />
                      ) : (
                        <span
                          className="w-7 h-7 rounded-[2px] text-[11px] font-semibold flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                        >
                          {tm.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 font-semibold text-sm min-w-0">
                        <span className="break-words leading-tight">{tm.name}</span>
                        {tm.verified && <BadgeCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                      </div>
                    </div>
                    <span className="text-[12px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {gLabel}
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Two Clean Feature Sections (Items & Creators) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <button
            onClick={() => onNavigate('items')}
            className="riot-card p-5 sm:p-6 text-start cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-blue)' }}>
                  <GitBranch className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'الأدوات' : 'Items'}</span>
                </span>
                <ArrowIcon className="w-4 h-4" style={{ color: 'var(--accent-blue)' }} />
              </div>
              <h3 className="text-base font-semibold">
                {lang === 'ar' ? 'الأدوات الأساسية والأحذية والترقيات' : 'All Basic, Completed & Boot Items'}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'كل أدوات Wild Rift و LoL PC بصفحات مخصصة، الخصائص، ومكونات كل أداة.'
                  : 'Every Wild Rift & LoL PC item with dedicated pages, stats, and component trees.'}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {['3031', '3078', '3089', '3026', '3153', '3071'].map((id) => (
                <img
                  key={id}
                  src={getItemIcon(id, liveVersion)!}
                  alt=""
                  loading="lazy"
                  className="w-9 h-9 rounded-lg"
                />
              ))}
            </div>
          </button>

          <button
            onClick={() => onNavigate('streamers')}
            className="riot-card p-5 sm:p-6 text-start cursor-pointer flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--brand-gold)' }}>
                  <Tv className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'صناع المحتوى' : 'Creators'}</span>
                </span>
                <ArrowIcon className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
              </div>
              <h3 className="text-base font-semibold">
                {lang === 'ar' ? 'أشهر صناع المحتوى وقنواتهم الرسمية' : 'Top Creators & Official Channels'}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'اكتشف صناع محتوى LoL PC و Wild Rift و Valorant مع المفضلة والترتيب الأبجدي.'
                  : 'Explore LoL PC, Wild Rift & Valorant creators with favorites and A-Z sorting.'}
              </p>
            </div>

            <div className="flex items-center -space-x-2 rtl:space-x-reverse">
              {featuredStreamers.map((c) =>
                c.avatarUrl ? (
                  <img
                    key={c.id}
                    src={c.avatarUrl}
                    alt={c.name}
                    loading="lazy"
                    className="w-9 h-9 rounded-full object-cover"
                  />
                ) : null
              )}
            </div>
          </button>
        </section>

        {/* 3.5. Live 1v1 / Team vs Team Matches & Global Tournaments */}
        <section className="space-y-8">
          {/* Live & Today Matches (Clean Open Scoreboard, Zero Outer Box) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${matchCenter.live.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-[#f59e0b]'}`} />
                <h2 className="section-head__title">
                  {lang === 'ar'
                    ? matchCenter.live.length > 0
                      ? `مباريات اليوم المباشرة (${matchCenter.live.length} لايف)`
                      : 'مباريات اليوم والمباشر'
                    : matchCenter.live.length > 0
                      ? `Live & Today's Matches (${matchCenter.live.length} LIVE)`
                      : "Today's Matches & Live"}
                </h2>
              </div>
              <button
                onClick={() => onNavigate('matches')}
                className="text-xs sm:text-sm font-extrabold text-[#f59e0b] hover:underline cursor-pointer"
              >
                {lang === 'ar' ? 'كل المباريات والنتائج ←' : 'All Matches →'}
              </button>
            </div>

            {homeMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {homeMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMatch(m)}
                    className="riot-card w-full px-4 py-3.5 flex flex-col gap-2.5 cursor-pointer transition-transform hover:-translate-y-0.5 text-start"
                  >
                    {/* Tournament, Game & Round Details */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 min-w-0 font-bold">
                        <span style={{ color: m.game === 'valorant' ? getGameColors('valorant', theme).accent : getGameColors('lol-pc', theme).accent }}>
                          {m.game === 'valorant' ? 'VALORANT' : 'LoL Esports'}
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>•</span>
                        <span className="truncate">{m.event}</span>
                        {m.roundInfo && (
                          <>
                            <span style={{ color: 'var(--text-secondary)' }}>•</span>
                            <span className="truncate" style={{ color: 'var(--text-secondary)' }}>{m.roundInfo}</span>
                          </>
                        )}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold shrink-0 ${
                          m.status === 'live'
                            ? 'bg-red-600 text-white'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {m.status === 'live' ? 'LIVE' : m.timeLabel}
                      </span>
                    </div>

                    {/* Scoreboard Row */}
                    <div className="flex items-center justify-between gap-3 w-full">
                      <div className="flex-1 flex items-center justify-end gap-2.5 min-w-0 text-end">
                        <span className={`font-black text-xs sm:text-sm break-words leading-tight min-w-0 ${m.winnerIndex === 1 ? 'text-[#38bdf8]' : ''}`}>
                          {m.team1}
                        </span>
                        {m.team1Logo ? (
                          <img loading="lazy" decoding="async" src={m.team1Logo} alt={m.team1} className="w-7 h-7 rounded-lg object-contain shrink-0" />
                        ) : (
                          <span className="w-7 h-7 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                            {m.team1.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="shrink-0 min-w-[70px] text-center font-display font-semibold text-base tracking-wider">
                        {m.score1 !== undefined && m.score2 !== undefined ? (
                          <span>
                            {m.score1} <span className="text-zinc-500">-</span> {m.score2}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold" style={{ color: 'var(--accent-blue)' }}>
                            {lang === 'ar' ? 'ضد' : 'VS'}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 flex items-center justify-start gap-2.5 min-w-0 text-start">
                        {m.team2Logo ? (
                          <img loading="lazy" decoding="async" src={m.team2Logo} alt={m.team2} className="w-7 h-7 rounded-lg object-contain shrink-0" />
                        ) : (
                          <span className="w-7 h-7 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                            {m.team2.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <span className={`font-black text-xs sm:text-sm break-words leading-tight min-w-0 ${m.winnerIndex === 2 ? 'text-[#38bdf8]' : ''}`}>
                          {m.team2}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div
                className="riot-card px-5 py-4 text-xs font-semibold flex flex-wrap items-center justify-between gap-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span>
                  {lang === 'ar'
                    ? 'لا توجد مباريات مباشرة أو مجدولة اليوم حالياً.'
                    : 'No live or scheduled matches for today right now.'}
                </span>
                <button
                  onClick={() => onNavigate('esports')}
                  className="text-[#f59e0b] font-bold hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'عرض جدول البطولات والنتائج ←' : 'View Schedule & Results →'}
                </button>
              </div>
            )}
          </div>

          {/* Upcoming & Past Global Tournaments + Official Teams (Open Canvas, No Outer Box) */}
          <div className="space-y-5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="section-head__title flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[#f59e0b]" />
                  <span>{lang === 'ar' ? 'البطولات العالمية (القادمة والسابقة)' : 'Global Tournaments (Upcoming & Past)'}</span>
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar'
                    ? 'جدول البطولات الكبرى في LoL PC و Valorant و Wild Rift'
                    : 'Major championships schedule across LoL PC, Valorant, and Wild Rift'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="flex items-center gap-0.5 p-0.5 rounded-md border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('upcoming')}
                    className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: homeTourneyTab === 'upcoming' ? 'var(--bg-elevated)' : 'transparent',
                      color: homeTourneyTab === 'upcoming' ? '#f59e0b' : 'var(--text-secondary)',
                    }}
                  >
                    {lang === 'ar' ? 'القادمة والجارية' : 'Upcoming'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('past')}
                    className="px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: homeTourneyTab === 'past' ? 'var(--bg-elevated)' : 'transparent',
                      color: homeTourneyTab === 'past' ? '#f59e0b' : 'var(--text-secondary)',
                    }}
                  >
                    {lang === 'ar' ? 'السابقة' : 'Past'}
                  </button>
                </div>
                <a
                  href="#/esports/tournaments/lol-pc"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('esports');
                  }}
                  className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#f59e0b] hover:underline cursor-pointer"
                >
                  {lang === 'ar' ? 'كل البطولات ←' : 'All →'}
                </a>
              </div>
            </div>

            {homeDisplayedTournaments.length > 0 ? (
              <div className="riot-panel divide-y overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
                {homeDisplayedTournaments.map((t) => {
                  const gameBadge =
                    t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT';
                  const gameColor = getGameColors(t.game, theme).accent;
                  const statusLabel =
                    t.status === 'ongoing'
                      ? lang === 'ar'
                        ? 'مباشر'
                        : 'Live'
                      : t.status === 'upcoming'
                        ? lang === 'ar'
                          ? 'قادمة'
                          : 'Upcoming'
                        : lang === 'ar'
                          ? 'انتهت'
                          : 'Completed';
                  const statusDot =
                    t.status === 'ongoing'
                      ? 'bg-red-500 animate-pulse'
                      : t.status === 'upcoming'
                        ? 'bg-amber-400'
                        : 'bg-zinc-500';

                  const isInternal = t.url.startsWith('#');
                  return (
                    <a
                      key={t.id}
                      href={t.url}
                      target={isInternal ? undefined : '_blank'}
                      rel={isInternal ? undefined : 'noreferrer'}
                      className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 hover:bg-white/[0.03] transition-colors group"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 min-w-0">
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className="font-display text-[11px] font-bold uppercase tracking-wider min-w-[66px]"
                            style={{ color: gameColor }}
                          >
                            {gameBadge}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                            <span>{statusLabel}</span>
                          </span>
                        </div>
                        <div className="text-sm sm:text-[15px] font-bold truncate group-hover:text-[#f59e0b] transition-colors">
                          {t.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>
                        <bdi dir="ltr" className="font-display text-xs">
                          {(t.dates || 'TBA').replace(/—|→/g, '–')}
                        </bdi>
                        <div className="flex items-center gap-1.5 min-w-[90px] justify-end">
                          {t.prize && <span className="font-display font-bold text-[#f59e0b]">{t.prize}</span>}
                          {isInternal ? (
                            <ArrowIcon className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:text-[#f59e0b] transition-colors" />
                          ) : (
                            <ExternalLink className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 transition-opacity" />
                          )}
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs py-4" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'جاري تحميل جدول البطولات...' : 'Loading tournaments schedule...'}
              </div>
            )}
          </div>
        </section>

        {/* 4. Compact Tabbed Updates & Leaks (Zero Long Scroll) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 p-1 rounded-full" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <button
                type="button"
                onClick={() => setHomeNewsTab('patches')}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  homeNewsTab === 'patches' ? 'bg-[#f59e0b] text-[#0b0e14]' : ''
                }`}
                style={homeNewsTab !== 'patches' ? { color: 'var(--text-secondary)' } : undefined}
              >
                <History className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'آخر التحديثات' : 'Patch Notes'}</span>
              </button>
              <button
                type="button"
                onClick={() => setHomeNewsTab('leaks')}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  homeNewsTab === 'leaks' ? 'bg-[#f59e0b] text-[#0b0e14]' : ''
                }`}
                style={homeNewsTab !== 'leaks' ? { color: 'var(--text-secondary)' } : undefined}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'التسريبات القادمة' : 'Upcoming Leaks'}</span>
              </button>
            </div>

            <a
              href={homeNewsTab === 'patches' ? '#/wild-rift/all' : '#/leaks'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(homeNewsTab === 'patches' ? 'wild-rift' : 'leaks');
              }}
              className="min-h-[44px] inline-flex items-center text-xs font-extrabold text-[#38bdf8] hover:underline cursor-pointer"
            >
              {lang === 'ar' ? 'عرض الكل ←' : 'View All →'}
            </a>
          </div>

          {homeNewsTab === 'patches' ? (
            <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {PATCH_TIMELINE.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate('wild-rift')}
                  className="w-full px-5 py-3.5 text-start flex flex-wrap items-center justify-between gap-2 cursor-pointer hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-extrabold text-[#38bdf8] shrink-0">{p.patch}</span>
                    <span className="text-sm font-bold truncate">{lang === 'ar' ? p.headlineAr : p.headlineEn}</span>
                  </div>
                  <span className="text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>{p.date}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {LEAKS_DATA.slice(0, 3).map((lk) => (
                <button
                  key={lk.id}
                  onClick={() => onNavigate('leaks')}
                  className="w-full px-5 py-3.5 text-start flex flex-wrap items-center justify-between gap-2 cursor-pointer hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="text-xs font-extrabold uppercase shrink-0"
                      style={{
                        color:
                          lk.game.toLowerCase().includes('lol') || lk.game.toLowerCase().includes('league')
                            ? getGameColors('lol-pc', theme).accent
                            : lk.game.toLowerCase().includes('val')
                              ? getGameColors('valorant', theme).accent
                              : getGameColors('wild-rift', theme).accent,
                      }}
                    >
                      {lk.game}
                    </span>
                    <span className="text-sm font-bold truncate">{lang === 'ar' ? lk.titleAr : lk.titleEn}</span>
                  </div>
                  <span className="text-xs shrink-0" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? lk.etaAr : lk.etaEn}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Match Detail Modal on Home */}
      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl p-6 space-y-5 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                  style={{
                    backgroundColor: selectedMatch.game === 'valorant' ? 'rgba(255,70,85,0.15)' : 'rgba(200,170,110,0.15)',
                    color: selectedMatch.game === 'valorant' ? getGameColors('valorant', theme).accent : getGameColors('lol-pc', theme).accent,
                  }}
                >
                  {selectedMatch.game === 'valorant' ? 'VALORANT' : 'LoL Esports'}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    selectedMatch.status === 'live'
                      ? 'bg-red-500 text-white'
                      : selectedMatch.status === 'upcoming'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-white/10'
                  }`}
                >
                  {selectedMatch.timeLabel}
                </span>
              </div>
              <button onClick={() => setSelectedMatch(null)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center space-y-1">
              <div className="text-xs font-extrabold text-[#f59e0b]">{selectedMatch.event}</div>
              {selectedMatch.roundInfo && (
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {selectedMatch.roundInfo}
                </div>
              )}
              {selectedMatch.mapInfo && (
                <div className="text-xs font-bold text-[#f59e0b]">{selectedMatch.mapInfo}</div>
              )}
            </div>

            <div
              className="p-5 rounded-2xl flex items-center justify-between gap-4"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                {selectedMatch.team1Logo ? (
                  <img loading="lazy" decoding="async" src={selectedMatch.team1Logo} alt={selectedMatch.team1} className="w-12 h-12 rounded-xl object-contain" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-black text-sm">
                    {selectedMatch.team1.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="font-black text-sm sm:text-base truncate w-full">{selectedMatch.team1}</span>
              </div>

              <div className="text-center shrink-0 px-2">
                {selectedMatch.score1 !== undefined && selectedMatch.score2 !== undefined ? (
                  <div className="font-display font-black text-2xl sm:text-3xl tracking-wider">
                    {selectedMatch.score1} <span className="text-zinc-500">:</span> {selectedMatch.score2}
                  </div>
                ) : (
                  <div className="font-display font-black text-lg text-[#f59e0b]">VS</div>
                )}
              </div>

              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                {selectedMatch.team2Logo ? (
                  <img loading="lazy" decoding="async" src={selectedMatch.team2Logo} alt={selectedMatch.team2} className="w-12 h-12 rounded-xl object-contain" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-black text-sm">
                    {selectedMatch.team2.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="font-black text-sm sm:text-base truncate w-full">{selectedMatch.team2}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={selectedMatch.url}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors hover:opacity-90"
                style={{ backgroundColor: '#f59e0b', color: '#0b0e14' }}
              >
                <ExternalLink className="w-4 h-4" />
                <span>{lang === 'ar' ? 'صفحة المباراة الرسمية' : 'Official Match Page'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
