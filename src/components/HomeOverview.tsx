import React, { useMemo } from 'react';
import {
  ArrowUpLeft,
  ArrowUpRight,
  BadgeCheck,
  Crosshair,
  ExternalLink,
  Gamepad2,
  GitBranch,
  Globe2,
  Heart,
  History,
  Package,
  Radio,
  Search,
  Swords,
  Trophy,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { getItemIcon } from '../data/cdn';
import { LEAKS_DATA } from '../data/leaksData';
import { PATCH_TIMELINE, getWildRiftOfficialImage } from '../data/patchHistoryData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
  getDDragonSplash,
} from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';

interface HomeOverviewProps {
  lang: Lang;
  liveVersion: string;
  totalChampionsCount: number;
  totalAgentsCount: number;
  creators: CreatorProfile[];
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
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
    if (homeTourneyTab === 'past') {
      return liveTournaments.filter((t) => t.status === 'completed').slice(0, 3);
    }
    const ongoingOrUpcoming = liveTournaments.filter((t) => t.status === 'ongoing' || t.status === 'upcoming');
    return (ongoingOrUpcoming.length > 0 ? ongoingOrUpcoming : liveTournaments).slice(0, 3);
  }, [liveTournaments, homeTourneyTab]);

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
    <div className="pb-12 space-y-10 sm:space-y-12">
      {/* 1. Grand Cinematic Varus Hero */}
      <section className="relative min-h-[440px] sm:min-h-[510px] flex items-end overflow-hidden">
        <img
          src={getDDragonSplash('Varus', 0)}
          alt="Varus — HORUS GG"
          className="absolute inset-0 w-full h-full object-cover object-[70%_20%] sm:object-[65%_20%]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,10,15,0.2) 0%, rgba(9,10,15,0.68) 65%, var(--bg-base) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              lang === 'ar'
                ? 'linear-gradient(270deg, rgba(9,10,15,0.94) 0%, rgba(9,10,15,0.58) 48%, transparent 100%)'
                : 'linear-gradient(90deg, rgba(9,10,15,0.94) 0%, rgba(9,10,15,0.58) 48%, transparent 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
          <div className="space-y-3 max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-black text-white leading-[1.2] tracking-tight">
              {lang === 'ar'
                ? 'منصتك الاحترافية لأبطال وأدوات وبطولات Riot'
                : 'Pro Esports Hub for Champions, Items & Leagues'}
            </h1>
            <p className="text-slate-200 text-sm sm:text-lg leading-relaxed">
              {lang === 'ar'
                ? 'دليلك السريع لأبطال، أدوات، وبيلدات وايلد ريفت وLoL PC وفالورانت.'
                : 'Your fast hub for Wild Rift, LoL PC, and Valorant builds, items, and tournaments.'}
            </p>
          </div>

          {/* Clean Borderless Search */}
          {onSearchChange && (
            <div className="max-w-lg space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={
                    lang === 'ar'
                      ? 'ابحث عن بطل، أداة، صانع بث، أو بطولة...'
                      : 'Search champion, item, streamer, or tournament...'
                  }
                  className="w-full py-3.5 ps-11 pe-4 rounded-2xl bg-black/60 backdrop-blur-md text-white placeholder:text-slate-300 text-sm sm:text-base outline-none focus:ring-2 focus:ring-[#f59e0b]/60 transition-all"
                />
              </div>

              {q && (quickMatches.creators.length > 0 || quickMatches.tournaments.length > 0) && (
                <div className="p-3 rounded-2xl bg-black/80 backdrop-blur-md flex flex-wrap gap-2">
                  {quickMatches.creators.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => onNavigate('streamers')}
                      className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#f59e0b]/20 text-[#fbbf24]"
                    >
                      <Tv className="w-3 h-3" />
                      <span>{c.name}</span>
                    </button>
                  ))}
                  {quickMatches.tournaments.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onNavigate('esports')}
                      className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-[#a78bfa]/20 text-[#c4b5fd]"
                    >
                      <Trophy className="w-3 h-3" />
                      <span>{lang === 'ar' ? t.nameAr : t.nameEn}</span>
                    </button>
                  ))}
                  <button
                    onClick={() => onNavigate('items')}
                    className="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-white/10 text-white"
                  >
                    <Package className="w-3 h-3" />
                    <span>{lang === 'ar' ? `الأدوات: "${searchQuery}"` : `Items: "${searchQuery}"`}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Clean Primary Action Pills */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onNavigate('wild-rift')}
              className="px-6 py-3 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#090a0f] font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer transition-colors shadow-lg shadow-amber-500/20"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>{lang === 'ar' ? 'وايلد ريفت' : 'Wild Rift'}</span>
            </button>
            <button
              onClick={() => onNavigate('lol-pc')}
              className="px-6 py-3 rounded-full bg-[#8b5cf6] hover:bg-[#a78bfa] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer transition-colors shadow-lg shadow-violet-500/20"
            >
              <Swords className="w-4 h-4" />
              <span>{lang === 'ar' ? 'لول بي سي' : 'LoL PC'}</span>
            </button>
            <button
              onClick={() => onNavigate('valorant')}
              className="px-6 py-3 rounded-full bg-[#ff4655] hover:bg-[#ff5e6b] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer transition-colors shadow-lg shadow-red-500/20"
            >
              <Crosshair className="w-4 h-4" />
              <span>{lang === 'ar' ? 'فالورانت' : 'Valorant'}</span>
            </button>
            <button
              onClick={() => onNavigate('matches')}
              className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-extrabold text-sm sm:text-base flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Radio className="w-4 h-4 text-red-400" />
              <span>{lang === 'ar' ? 'مباريات اليوم' : "Today's Matches"}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-12 sm:space-y-14">
        {/* 2. Choose Your Game (First Section!) */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black">
              {lang === 'ar' ? 'اختر لعبتك' : 'Choose Your Game'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                id: 'wild-rift' as NavSection,
                titleAr: 'وايلد ريفت',
                titleEn: 'Wild Rift',
                subAr: 'الأبطال، البيلدات، والأدوات',
                subEn: 'Champions, Builds & Items',
                img: getWildRiftOfficialImage('LeeSin') || getDDragonSplash('LeeSin', 0),
                accent: '#f59e0b',
                tag: 'MOBILE MOBA',
              },
              {
                id: 'lol-pc' as NavSection,
                titleAr: 'ليج أوف ليجيندز PC',
                titleEn: 'League of Legends',
                subAr: `${totalChampionsCount || '169+'} بطل بالمهارات، القصص، والتجهيزات`,
                subEn: `${totalChampionsCount || '169+'} Champions, Lore & Builds`,
                img: getDDragonSplash('Ahri', 0),
                accent: '#a78bfa',
                tag: 'PC MOBA',
              },
              {
                id: 'valorant' as NavSection,
                titleAr: 'فالورانت',
                titleEn: 'VALORANT',
                subAr: `${totalAgentsCount || '26+'} عميل بالقدرات، نقاط الإطلاق، ومؤشرات التصويب`,
                subEn: `${totalAgentsCount || '26+'} Agents, Lineups & Crosshairs`,
                img: 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png',
                accent: '#ff4655',
                tag: 'TACTICAL FPS',
              },
            ].map((g) => (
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
                className="group relative min-h-[280px] rounded-3xl overflow-hidden text-start cursor-pointer transition-transform duration-300 hover:-translate-y-1"
                style={{ backgroundColor: '#0f141e' }}
              >
                <img
                  src={g.img}
                  alt={g.titleEn}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-75 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06080d] via-[#06080d]/55 to-transparent" />
                <div className="relative z-10 h-full p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase bg-black/60 backdrop-blur-md"
                      style={{ color: g.accent }}
                    >
                      {g.tag}
                    </span>
                    <ArrowIcon className="w-5 h-5 text-white/75 group-hover:text-white transition-colors" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-2xl font-black text-white">{lang === 'ar' ? g.titleAr : g.titleEn}</h3>
                      <p className="text-xs sm:text-sm text-slate-200 mt-1">{lang === 'ar' ? g.subAr : g.subEn}</p>
                    </div>
                    {/* Game-Specific Clean Inline Links (Not Pill Buttons) */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2.5 border-t border-white/15 text-xs font-bold text-slate-200">
                      {(g.id === 'wild-rift' || g.id === 'lol-pc') && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.location.hash = `#/items/${g.id}`;
                            }}
                            className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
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
                        className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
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
                        className="hover:text-[#f59e0b] hover:underline cursor-pointer transition-colors"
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

        {/* 2.5. Prominent Featured Teams (Below the 3 Games!) */}
        {teamsList.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Users className="w-5 h-5 text-[#f59e0b]" />
                <span>{lang === 'ar' ? 'أبرز الفرق' : 'Featured Teams'}</span>
              </h2>
              <button
                onClick={() => onNavigate('esports')}
                className="text-xs sm:text-sm font-extrabold text-[#f59e0b] hover:underline cursor-pointer shrink-0"
              >
                {lang === 'ar' ? 'كل الفرق ←' : 'All Teams →'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {teamsList.map((tm) => {
                const mainGame = tm.games[0];
                const gColor = mainGame === 'valorant' ? '#ff4655' : mainGame === 'wild-rift' ? '#f59e0b' : '#a78bfa';
                const gLabel = mainGame === 'valorant' ? 'VALORANT' : mainGame === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
                return (
                  <button
                    key={tm.id}
                    onClick={() => onNavigate('esports')}
                    className="riot-card p-4 flex flex-col items-center text-center gap-2.5 cursor-pointer transition-transform hover:-translate-y-1"
                  >
                    {tm.avatarUrl ? (
                      <img src={tm.avatarUrl} alt={tm.name} className="w-12 h-12 rounded-2xl object-cover shadow-md" />
                    ) : (
                      <span
                        className="w-12 h-12 rounded-2xl text-sm font-black flex items-center justify-center"
                        style={{ backgroundColor: `${gColor}22`, color: gColor }}
                      >
                        {tm.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 w-full space-y-1">
                      <div className="flex items-center justify-center gap-1 font-extrabold text-sm truncate">
                        <span className="truncate">{tm.name}</span>
                        {tm.verified && <BadgeCheck className="w-4 h-4 text-[#f59e0b] shrink-0" />}
                      </div>
                      <div className="text-[11px] font-bold" style={{ color: gColor }}>
                        {gLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Two Distinct Feature Pillars (Items & Creators) */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <button
            onClick={() => onNavigate('items')}
            className="riot-card p-6 text-start cursor-pointer flex flex-col justify-between gap-5 relative overflow-hidden"
            style={{
              backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.14), transparent 55%)',
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#f59e0b]">
                  <GitBranch className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'الأدوات' : 'Items'}</span>
                </span>
                <ArrowIcon className="w-5 h-5 text-[#f59e0b]" />
              </div>
              <h3 className="text-lg sm:text-xl font-black">
                {lang === 'ar' ? 'الأدوات الأساسية والأحذية والترقيات' : 'All Basic, Completed & Boot Items'}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'كل أدوات Wild Rift و LoL PC بصفحات مخصصة، الخصائص، ومكونات كل أداة.'
                  : 'Every Wild Rift & LoL PC item with dedicated pages, stats, and component trees.'}
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {['3031', '3078', '3089', '3026', '3153', '3071'].map((id) => (
                <img
                  key={id}
                  src={getItemIcon(id, liveVersion)!}
                  alt=""
                  loading="lazy"
                  className="w-10 h-10 rounded-xl shadow-md"
                />
              ))}
            </div>
          </button>

          <button
            onClick={() => onNavigate('streamers')}
            className="riot-card p-6 text-start cursor-pointer flex flex-col justify-between gap-5 relative overflow-hidden"
            style={{
              backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(167, 139, 250, 0.16), transparent 55%)',
            }}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#a78bfa]">
                  <Tv className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'صناع المحتوى' : 'Creators'}</span>
                </span>
                <ArrowIcon className="w-5 h-5 text-[#a78bfa]" />
              </div>
              <h3 className="text-lg sm:text-xl font-black">
                {lang === 'ar' ? 'أشهر الستريمرز وقنواتهم الرسمية' : 'Top Streamers & Official Channels'}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'اكتشف صناع محتوى LoL PC و Wild Rift و Valorant مع المفضلة والترتيب الأبجدي.'
                  : 'Explore LoL PC, Wild Rift & Valorant creators with favorites and A-Z sorting.'}
              </p>
            </div>

            <div className="flex items-center -space-x-2.5 rtl:space-x-reverse">
              {featuredStreamers.map((c) =>
                c.avatarUrl ? (
                  <img
                    key={c.id}
                    src={c.avatarUrl}
                    alt={c.name}
                    loading="lazy"
                    className="w-10 h-10 rounded-full object-cover shadow-md"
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
                <h2 className="text-lg sm:text-xl font-black">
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
                        <span style={{ color: m.game === 'valorant' ? '#ff4655' : '#a78bfa' }}>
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
                        <span className={`font-black text-xs sm:text-sm truncate ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}>
                          {m.team1}
                        </span>
                        {m.team1Logo ? (
                          <img src={m.team1Logo} alt={m.team1} className="w-7 h-7 rounded-lg object-contain shrink-0" />
                        ) : (
                          <span className="w-7 h-7 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                            {m.team1.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="shrink-0 min-w-[70px] text-center font-display font-black text-base sm:text-lg tracking-wider">
                        {m.score1 !== undefined && m.score2 !== undefined ? (
                          <span>
                            {m.score1} <span className="text-zinc-500">-</span> {m.score2}
                          </span>
                        ) : (
                          <span className="text-xs font-extrabold text-[#f59e0b]">VS</span>
                        )}
                      </div>

                      <div className="flex-1 flex items-center justify-start gap-2.5 min-w-0 text-start">
                        {m.team2Logo ? (
                          <img src={m.team2Logo} alt={m.team2} className="w-7 h-7 rounded-lg object-contain shrink-0" />
                        ) : (
                          <span className="w-7 h-7 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                            {m.team2.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <span className={`font-black text-xs sm:text-sm truncate ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}>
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
                <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[#f59e0b]" />
                  <span>{lang === 'ar' ? 'البطولات العالمية (القادمة والسابقة)' : 'Global Tournaments (Upcoming & Past)'}</span>
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar'
                    ? 'جدول البطولات الكبرى في LoL PC و Valorant و Wild Rift'
                    : 'Major championships schedule across LoL PC, Valorant, and Wild Rift'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 rounded-full" style={{ backgroundColor: 'var(--bg-surface)' }}>
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('upcoming')}
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer transition-colors ${
                      homeTourneyTab === 'upcoming' ? 'bg-[#f59e0b] text-[#090a0f]' : ''
                    }`}
                    style={homeTourneyTab !== 'upcoming' ? { color: 'var(--text-secondary)' } : undefined}
                  >
                    {lang === 'ar' ? 'القادمة والجارية' : 'Upcoming'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHomeTourneyTab('past')}
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold cursor-pointer transition-colors ${
                      homeTourneyTab === 'past' ? 'bg-[#f59e0b] text-[#090a0f]' : ''
                    }`}
                    style={homeTourneyTab !== 'past' ? { color: 'var(--text-secondary)' } : undefined}
                  >
                    {lang === 'ar' ? 'السابقة' : 'Past'}
                  </button>
                </div>
                <button
                  onClick={() => onNavigate('esports')}
                  className="text-xs font-extrabold text-[#f59e0b] hover:underline cursor-pointer hidden sm:inline"
                >
                  {lang === 'ar' ? 'كل البطولات ←' : 'All →'}
                </button>
              </div>
            </div>

            {homeDisplayedTournaments.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {homeDisplayedTournaments.map((t) => {
                  const gameBadge =
                    t.game === 'lol-pc' ? 'LoL PC' : t.game === 'wild-rift' ? 'Wild Rift' : 'VALORANT';
                  const gameColor =
                    t.game === 'lol-pc' ? '#a78bfa' : t.game === 'wild-rift' ? '#f59e0b' : '#ff4655';
                  const statusLabel =
                    t.status === 'ongoing'
                      ? lang === 'ar'
                        ? 'جارية الآن'
                        : 'Ongoing'
                      : t.status === 'upcoming'
                        ? lang === 'ar'
                          ? 'قادمة'
                          : 'Upcoming'
                        : lang === 'ar'
                          ? 'انتهت'
                          : 'Past';
                  const statusCls =
                    t.status === 'ongoing'
                      ? 'bg-red-500/20 text-red-400'
                      : t.status === 'upcoming'
                        ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-zinc-500/15 text-zinc-400';

                  return (
                    <a
                      key={t.id}
                      href={t.url}
                      target="_blank"
                      rel="noreferrer"
                      className="riot-card p-4 flex flex-col justify-between gap-3 transition-all group hover:-translate-y-0.5 relative overflow-hidden"
                      style={{ borderInlineStart: `3px solid ${gameColor}` }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-black"
                            style={{ backgroundColor: `${gameColor}20`, color: gameColor }}
                          >
                            {gameBadge}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${statusCls}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="text-sm sm:text-base font-black line-clamp-2 group-hover:text-[#f59e0b] transition-colors">
                          {t.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs pt-2" style={{ color: 'var(--text-secondary)' }}>
                        <span className="truncate">{t.dates || 'TBA'}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {t.prize && <span className="text-[#f59e0b] font-extrabold">{t.prize}</span>}
                          <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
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

        {/* 2.5. Prominent Featured Teams (Below the 3 Games!) */}
        {teamsList.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <Users className="w-5 h-5 text-[#f59e0b]" />
                <span>{lang === 'ar' ? 'أبرز الفرق' : 'Featured Teams'}</span>
              </h2>
              <button
                onClick={() => onNavigate('esports')}
                className="text-xs sm:text-sm font-extrabold text-[#f59e0b] hover:underline cursor-pointer shrink-0"
              >
                {lang === 'ar' ? 'كل الفرق ←' : 'All Teams →'}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {teamsList.map((tm) => {
                const mainGame = tm.games[0];
                const gColor = mainGame === 'valorant' ? '#ff4655' : mainGame === 'wild-rift' ? '#f59e0b' : '#a78bfa';
                const gLabel = mainGame === 'valorant' ? 'VALORANT' : mainGame === 'wild-rift' ? 'Wild Rift' : 'LoL PC';
                return (
                  <button
                    key={tm.id}
                    onClick={() => onNavigate('esports')}
                    className="riot-card p-4 flex flex-col items-center text-center gap-2.5 cursor-pointer transition-transform hover:-translate-y-1"
                  >
                    {tm.avatarUrl ? (
                      <img src={tm.avatarUrl} alt={tm.name} className="w-12 h-12 rounded-2xl object-cover shadow-md" />
                    ) : (
                      <span
                        className="w-12 h-12 rounded-2xl text-sm font-black flex items-center justify-center"
                        style={{ backgroundColor: `${gColor}22`, color: gColor }}
                      >
                        {tm.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0 w-full space-y-1">
                      <div className="flex items-center justify-center gap-1 font-extrabold text-sm truncate">
                        <span className="truncate">{tm.name}</span>
                        {tm.verified && <BadgeCheck className="w-4 h-4 text-[#f59e0b] shrink-0" />}
                      </div>
                      <div className="text-[11px] font-bold" style={{ color: gColor }}>
                        {gLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Compact Tabbed Updates & Leaks (Zero Long Scroll) */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 p-1 rounded-full" style={{ backgroundColor: 'var(--bg-surface)' }}>
              <button
                type="button"
                onClick={() => setHomeNewsTab('patches')}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  homeNewsTab === 'patches' ? 'bg-[#a78bfa] text-[#090a0f]' : ''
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
                  homeNewsTab === 'leaks' ? 'bg-[#f59e0b] text-[#090a0f]' : ''
                }`}
                style={homeNewsTab !== 'leaks' ? { color: 'var(--text-secondary)' } : undefined}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'التسريبات القادمة' : 'Upcoming Leaks'}</span>
              </button>
            </div>

            <button
              onClick={() => onNavigate(homeNewsTab === 'patches' ? 'wild-rift' : 'leaks')}
              className="text-xs font-extrabold text-[#f59e0b] hover:underline cursor-pointer"
            >
              {lang === 'ar' ? 'عرض الكل ←' : 'View All →'}
            </button>
          </div>

          {homeNewsTab === 'patches' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PATCH_TIMELINE.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate('wild-rift')}
                  className="riot-card p-4 text-start space-y-1.5 cursor-pointer hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-[#a78bfa]">{p.patch}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{p.date}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold line-clamp-2">{lang === 'ar' ? p.headlineAr : p.headlineEn}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {LEAKS_DATA.slice(0, 3).map((lk) => (
                <button
                  key={lk.id}
                  onClick={() => onNavigate('leaks')}
                  className="riot-card p-4 text-start space-y-1.5 cursor-pointer hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-extrabold text-[#f59e0b] uppercase">{lk.game}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? lk.etaAr : lk.etaEn}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold line-clamp-2">{lang === 'ar' ? lk.titleAr : lk.titleEn}</div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 5. Red Support Us Button */}
        <section className="flex justify-center pt-2">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('horus-open-support'))}
            className="px-7 py-3 rounded-full bg-red-600 hover:bg-red-700 text-white text-sm font-extrabold flex items-center gap-2 cursor-pointer shadow-lg shadow-red-600/25 transition-all"
          >
            <Heart className="w-4 h-4 fill-current" />
            <span>{lang === 'ar' ? 'دعم وتطوير المنصة' : 'Support HORUS GG'}</span>
          </button>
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
                    color: selectedMatch.game === 'valorant' ? '#ff4655' : '#c8aa6e',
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
              <div className="text-xs font-extrabold text-[#c8aa6e]">{selectedMatch.event}</div>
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
                  <img src={selectedMatch.team1Logo} alt={selectedMatch.team1} className="w-12 h-12 rounded-xl object-contain" />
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
                  <div className="font-display font-black text-lg text-[#c8aa6e]">VS</div>
                )}
              </div>

              <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                {selectedMatch.team2Logo ? (
                  <img src={selectedMatch.team2Logo} alt={selectedMatch.team2} className="w-12 h-12 rounded-xl object-contain" />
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
                style={{ backgroundColor: '#f59e0b', color: '#090a0f' }}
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
