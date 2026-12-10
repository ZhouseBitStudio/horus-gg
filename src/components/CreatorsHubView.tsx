import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Heart,
  Play,
  Radio,
  Search,
  Share2,
  Trophy,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { TOURNAMENTS_DATA, type TournamentRecord } from '../data/tournamentsData';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTournamentFeedItem,
  type LiveTwitchStreamInfo,
  fetchEsportsMatchCenter,
  fetchLiveTournamentsFeed,
} from '../services/riotApi';
import type { CreatorProfile, Lang, StreamPlatform } from '../types';

interface CreatorsHubViewProps {
  mode?: 'esports' | 'streamers';
  initialTab?: 'tournaments' | 'matches';
  lang: Lang;
  creators: CreatorProfile[];
  searchQuery?: string;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  lastSyncedAt?: string;
  onManualSync?: () => void;
  onAddCreator?: (creator: CreatorProfile) => void;
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onGameChange?: (game: 'wild-rift' | 'lol-pc' | 'valorant') => void;
}

interface ActiveTeamProfile {
  id?: string;
  name: string;
  nameAr: string;
  handle?: string;
  country?: string;
  avatarUrl?: string;
  bioAr: string;
  bioEn: string;
  verified?: boolean;
  games: ('wild-rift' | 'lol-pc' | 'valorant')[];
  platforms: { platform: StreamPlatform; url: string; label: string }[];
  tournaments: TournamentRecord[];
}

function cleanTournamentTitle(raw: string): string {
  const parts = raw.split(/\s*[—–-]\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 2 && parts[1].toLowerCase().includes(parts[0].toLowerCase())) {
    return parts[1];
  }
  return raw;
}

function formatTournamentDates(raw: string, lang: Lang): string {
  if (!raw) return lang === 'ar' ? 'يُحدد لاحقاً' : 'TBA';
  const isoMatches = raw.match(/\d{4}-\d{2}-\d{2}/g);
  if (isoMatches && isoMatches.length >= 1) {
    const fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const parsed = isoMatches
      .map((d) => new Date(`${d}T00:00:00Z`))
      .filter((d) => !Number.isNaN(d.getTime()))
      .sort((a, b) => a.getTime() - b.getTime());
    if (parsed.length === 1) return fmt.format(parsed[0]);
    if (parsed.length >= 2) return `${fmt.format(parsed[0])} – ${fmt.format(parsed[parsed.length - 1])}`;
  }
  return raw.replace(/—/g, '–').replace(/→/g, '–');
}

function getTournamentSeriesPrefix(id: string): string {
  return id.replace(/-\d{4}(-[a-z]+)?$/i, '');
}

export const CreatorsHubView: React.FC<CreatorsHubViewProps> = ({
  mode = 'esports',
  initialTab,
  lang,
  creators,
  searchQuery = '',
  liveTwitchMap = {},
  savedIds = [],
  onToggleSave,
  onGameChange,
}) => {
  const [mainTab, setMainTab] = useState<'tournaments' | 'matches' | 'creators'>(() => {
    if (mode === 'streamers') return 'creators';
    if (initialTab) return initialTab;
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[1] === 'matches') return 'matches';
    return 'tournaments';
  });

  React.useEffect(() => {
    if (mode === 'streamers') {
      setMainTab('creators');
    } else if (mainTab === 'creators') {
      setMainTab('tournaments');
    }
  }, [mode, mainTab]);
  const [matchSubTab, setMatchSubTab] = useState<'live' | 'upcoming' | 'results'>('live');
  const [streamersShowAll, setStreamersShowAll] = useState<boolean>(() => {
    if (mode !== 'streamers') return false;
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[1] === 'all') return true;
    try {
      return localStorage.getItem('horus_streamers_all') === '1';
    } catch {
      return false;
    }
  });
  const [gameFilter, setGameFilter] = useState<'wild-rift' | 'lol-pc' | 'valorant'>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const hashGame = mode === 'streamers' ? parts[1] : parts[2];
    if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
      return hashGame;
    }
    try {
      const saved = localStorage.getItem(`horus_game_${mode}`);
      if (saved === 'wild-rift' || saved === 'lol-pc' || saved === 'valorant') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'lol-pc';
  });
  const userPickedGameRef = React.useRef(false);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'global' | 'mena' | 'regional'>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | StreamPlatform>('all');
  const [localEsportsSearch, setLocalEsportsSearch] = useState('');
  const [tournamentSort, setTournamentSort] = useState<'newest' | 'oldest' | 'teams' | 'az'>('newest');
  const [streamerSort, setStreamerSort] = useState<'az' | 'featured' | 'live'>('az');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(TOURNAMENTS_DATA[0]?.id || '');
  const [activeProfile, setActiveProfile] = useState<ActiveTeamProfile | null>(null);
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);
  const tournamentDetailRef = React.useRef<HTMLDivElement | null>(null);
  const scrollBeforeProfileRef = React.useRef<number>(0);

  const selectTournament = (id: string) => {
    setSelectedTournamentId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        tournamentDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };
  const [selectedMatch, setSelectedMatch] = useState<EsportsMatchEntry | null>(null);
  const [matchCenter, setMatchCenter] = useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });
  const [liveTournamentsFeed, setLiveTournamentsFeed] = useState<LiveTournamentFeedItem[]>([]);
  const [liveTournamentsLoading, setLiveTournamentsLoading] = useState<boolean>(true);
  const [tourneyFeedTab, setTourneyFeedTab] = useState<'all' | 'ongoing' | 'upcoming' | 'completed'>('all');

  React.useEffect(() => {
    let mounted = true;
    fetchEsportsMatchCenter().then((data) => {
      if (mounted) {
        setMatchCenter(data);
        if (data.live.length === 0 && data.upcoming.length > 0) {
          setMatchSubTab('upcoming');
        }
      }
    });
    fetchLiveTournamentsFeed()
      .then((items) => {
        if (mounted) {
          setLiveTournamentsFeed(items);
        }
      })
      .finally(() => {
        if (mounted) {
          setLiveTournamentsLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredLiveTournaments = useMemo(() => {
    const q = localEsportsSearch.trim().toLowerCase();
    return liveTournamentsFeed.filter((item) => {
      if (item.game !== gameFilter) return false;
      if (tourneyFeedTab !== 'all' && item.status !== tourneyFeedTab) return false;
      if (q && !item.title.toLowerCase().includes(q) && !(item.dates || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [liveTournamentsFeed, gameFilter, tourneyFeedTab, localEsportsSearch]);

  React.useEffect(() => {
    onGameChange?.(gameFilter);
    try {
      localStorage.setItem(`horus_game_${mode}`, gameFilter);
      if (mode === 'streamers') {
        localStorage.setItem('horus_streamers_all', streamersShowAll ? '1' : '0');
      }
    } catch {
      // ignore
    }
    if (!activeProfile) {
      const nextHash =
        mode === 'streamers'
          ? `#/streamers/${streamersShowAll ? 'all' : gameFilter}`
          : `#/esports/${mainTab}/${gameFilter}`;
      if (window.location.hash !== nextHash) {
        const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
        // Only normalize when not already pointing to a deep profile/tournament link
        if (parts.length <= 3) {
          window.history.replaceState(null, '', nextHash);
        }
      }
    } else {
      document.title = `${activeProfile.name} | HORUS GG`;
    }
  }, [mainTab, activeProfile, mode, gameFilter, streamersShowAll, onGameChange]);

  // Sync profile / tournament from URL hash on mount & Back/Forward
  React.useEffect(() => {
    const syncDeepHash = () => {
      const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      if (mode === 'streamers' && parts[0] === 'streamers') {
        const slug = parts[2] ? decodeURIComponent(parts[2]) : '';
        if (!slug) {
          if (activeProfile) {
            setActiveProfile(null);
            requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current }));
          }
          return;
        }
        const found = creators.find((c) => c.id.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase());
        if (found) {
          const relatedTournaments = TOURNAMENTS_DATA.filter(
            (t) =>
              t.winner.toLowerCase().includes(found.name.toLowerCase()) ||
              t.participatingTeams.some((pt) => pt.toLowerCase().includes(found.name.toLowerCase()))
          );
          setActiveProfile({
            id: found.id,
            name: found.name,
            nameAr: found.nameAr,
            handle: found.handle,
            country: found.country,
            avatarUrl: found.avatarUrl,
            bioAr: found.specialtyAr,
            bioEn: found.specialtyEn,
            verified: found.verified,
            games: found.games,
            platforms: found.platforms,
            tournaments: relatedTournaments,
          });
        }
      } else if (mode === 'esports' && parts[0] === 'esports') {
        if (parts[3] === 'profile' && parts[4]) {
          const slug = decodeURIComponent(parts[4]);
          const found = creators.find((c) => c.id.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase());
          if (found) {
            const relatedTournaments = TOURNAMENTS_DATA.filter(
              (t) =>
                t.winner.toLowerCase().includes(found.name.toLowerCase()) ||
                t.participatingTeams.some((pt) => pt.toLowerCase().includes(found.name.toLowerCase()))
            );
            setActiveProfile({
              id: found.id,
              name: found.name,
              nameAr: found.nameAr,
              handle: found.handle,
              country: found.country,
              avatarUrl: found.avatarUrl,
              bioAr: found.specialtyAr,
              bioEn: found.specialtyEn,
              verified: found.verified,
              games: found.games,
              platforms: found.platforms,
              tournaments: relatedTournaments,
            });
          }
        } else {
          if (activeProfile) {
            setActiveProfile(null);
            requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current }));
          }
          if (parts[3] && TOURNAMENTS_DATA.some((t) => t.id === parts[3])) {
            setSelectedTournamentId(parts[3]);
          }
        }
      }
    };
    syncDeepHash();
    window.addEventListener('popstate', syncDeepHash);
    window.addEventListener('hashchange', syncDeepHash);
    return () => {
      window.removeEventListener('popstate', syncDeepHash);
      window.removeEventListener('hashchange', syncDeepHash);
    };
  }, [mode, creators]);

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const q = (localEsportsSearch || searchQuery).trim().toLowerCase();

  const filteredTournaments = useMemo(() => {
    const list = TOURNAMENTS_DATA.filter((t) => {
      const matchGame = t.game === gameFilter;
      const matchScope = scopeFilter === 'all' || t.scope === scopeFilter;
      if (!matchGame || !matchScope) return false;
      if (!q) return true;
      return (
        t.nameAr.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.winner.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.participatingTeams.some((pt) => pt.toLowerCase().includes(q)) ||
        t.roster.some((r) => r.ign.toLowerCase().includes(q) || r.realName?.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) => {
      const favA = savedIds.includes(a.id);
      const favB = savedIds.includes(b.id);
      if (favA !== favB) return Number(favB) - Number(favA);
      if (tournamentSort === 'az') return a.nameEn.localeCompare(b.nameEn);
      if (tournamentSort === 'teams') return (b.teamsCount || b.participatingTeams.length) - (a.teamsCount || a.participatingTeams.length);
      const yA = parseInt(a.year, 10) || 2024;
      const yB = parseInt(b.year, 10) || 2024;
      return tournamentSort === 'oldest' ? yA - yB : yB - yA;
    });
  }, [gameFilter, scopeFilter, q, tournamentSort, savedIds]);

  const filteredCreators = useMemo(() => {
    const list = creators.filter((c) => {
      if (c.kind === 'team') return false;
      const matchGame = (mode === 'streamers' && streamersShowAll) || c.games.includes(gameFilter);
      const matchPlat =
        platformFilter === 'all' || c.platforms.some((p) => p.platform === platformFilter);
      if (!matchGame || !matchPlat) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.specialtyAr.toLowerCase().includes(q) ||
        c.specialtyEn.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const favA = savedIds.includes(a.id);
      const favB = savedIds.includes(b.id);
      if (favA !== favB) return Number(favB) - Number(favA);
      if (streamerSort === 'az') return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      if (streamerSort === 'live') {
        const logA = a.platforms.find((p) => p.platform === 'Twitch')?.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
        const logB = b.platforms.find((p) => p.platform === 'Twitch')?.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
        const liveA = logA && liveTwitchMap[logA] ? liveTwitchMap[logA].viewerCount + 1 : 0;
        const liveB = logB && liveTwitchMap[logB] ? liveTwitchMap[logB].viewerCount + 1 : 0;
        if (liveA !== liveB) return liveB - liveA;
      }
      if (streamerSort === 'featured') {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }, [creators, gameFilter, streamersShowAll, mode, platformFilter, q, streamerSort, liveTwitchMap, savedIds]);

  const filteredTeams = useMemo(() => {
    const list = creators.filter((c) => {
      if (c.kind !== 'team') return false;
      if (!c.games.includes(gameFilter)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.specialtyAr.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const favA = savedIds.includes(a.id);
      const favB = savedIds.includes(b.id);
      if (favA !== favB) return Number(favB) - Number(favA);
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }, [creators, gameFilter, q, savedIds]);

  const openTeamOrCreator = (teamName: string, fallbackLogo?: string) => {
    const clean = teamName.toLowerCase().trim();
    const matchedCreator =
      creators.find(
        (c) =>
          c.name.toLowerCase() === clean ||
          c.nameAr.toLowerCase() === clean
      ) ??
      creators.find(
        (c) =>
          clean.includes(c.name.toLowerCase()) ||
          c.name.toLowerCase().includes(clean) ||
          clean.includes(c.nameAr.toLowerCase()) ||
          (clean.includes('nigma') && c.name.toLowerCase().includes('nigma')) ||
          (clean.includes('anubis') && c.name.toLowerCase().includes('anubis')) ||
          (clean.includes('geekay') && c.name.toLowerCase().includes('geekay')) ||
          (clean.includes('falcons') && c.name.toLowerCase().includes('falcons')) ||
          (clean.includes('twisted') && c.name.toLowerCase().includes('twisted'))
      );

    const relatedTournaments = TOURNAMENTS_DATA.filter(
      (t) =>
        t.winner.toLowerCase().includes(clean) ||
        clean.includes(t.winner.toLowerCase().split(' (')[0]) ||
        t.participatingTeams.some((pt) => pt.toLowerCase().includes(clean.split(' (')[0]))
    );

    scrollBeforeProfileRef.current = window.scrollY;
    if (matchedCreator) {
      const targetGame = matchedCreator.games[0] || gameFilter;
      const profileHash =
        mode === 'streamers'
          ? `#/streamers/${targetGame}/${encodeURIComponent(matchedCreator.id)}`
          : `#/esports/${mainTab}/${targetGame}/profile/${encodeURIComponent(matchedCreator.id)}`;
      if (window.location.hash !== profileHash) {
        window.location.hash = profileHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveProfile({
        id: matchedCreator.id,
        name: matchedCreator.name,
        nameAr: matchedCreator.nameAr,
        handle: matchedCreator.handle,
        country: matchedCreator.country,
        avatarUrl: matchedCreator.avatarUrl || fallbackLogo,
        bioAr: matchedCreator.specialtyAr,
        bioEn: matchedCreator.specialtyEn,
        verified: matchedCreator.verified,
        games: matchedCreator.games,
        platforms: matchedCreator.platforms,
        tournaments: relatedTournaments,
      });
      return;
    }

    const firstT = relatedTournaments[0];
    const slug = encodeURIComponent(teamName.toLowerCase().replace(/\s+/g, '-'));
    const fallbackHash = `#/esports/${mainTab}/${firstT?.game || gameFilter}/profile/${slug}`;
    if (window.location.hash !== fallbackHash) {
      window.location.hash = fallbackHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveProfile({
      id: slug,
      name: teamName,
      nameAr: teamName,
      country: firstT?.location || 'Esports',
      avatarUrl: fallbackLogo || firstT?.winnerLogo,
      bioAr:
        firstT?.notesAr ||
        `فريق ${teamName} المحترف المشارك في البطولات العالمية والإقليمية.`,
      bioEn:
        firstT?.notesEn ||
        `Professional esports team ${teamName} competing in global and regional tournaments.`,
      verified: true,
      games: firstT ? [firstT.game] : ['lol-pc'],
      platforms: [
        {
          platform: 'YouTube',
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${teamName} esports`)}`,
          label: 'YouTube Highlights',
        },
      ],
      tournaments: relatedTournaments,
    });
  };

  const getPlatformIcon = (platformOrLabel: string) => {
    const p = platformOrLabel.toLowerCase();
    if (p.includes('youtube')) {
      return (
        <span className="w-4 h-4 rounded-full bg-red-500/20 text-red-400 inline-flex items-center justify-center shrink-0">
          <Play className="w-2.5 h-2.5 fill-current" />
        </span>
      );
    }
    if (p.includes('twitch')) {
      return (
        <span className="w-4 h-4 rounded-full bg-purple-500/20 text-purple-400 inline-flex items-center justify-center shrink-0">
          <Tv className="w-2.5 h-2.5" />
        </span>
      );
    }
    if (p.includes('kick')) {
      return (
        <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 inline-flex items-center justify-center shrink-0">
          <Radio className="w-2.5 h-2.5" />
        </span>
      );
    }
    return (
      <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-400 inline-flex items-center justify-center shrink-0">
        <Globe2 className="w-2.5 h-2.5" />
      </span>
    );
  };

  const getPlatformButtonStyle = (platform: StreamPlatform): React.CSSProperties => {
    switch (platform) {
      case 'YouTube':
        return { backgroundColor: 'rgba(239, 68, 68, 0.16)', color: '#f87171' };
      case 'Twitch':
        return { backgroundColor: 'rgba(168, 85, 247, 0.18)', color: '#d8b4fe' };
      case 'Kick':
        return { backgroundColor: 'rgba(34, 197, 94, 0.16)', color: '#4ade80' };
      case 'Facebook':
        return { backgroundColor: 'rgba(59, 130, 246, 0.18)', color: '#93c5fd' };
      default:
        return { backgroundColor: 'rgba(59, 130, 246, 0.16)', color: '#60a5fa' };
    }
  };

  // FULL TEAM / CREATOR PROFILE PAGE
  if (activeProfile) {
    const primaryRoster = activeProfile.tournaments[0]?.roster || [];
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Back + Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveProfile(null);
              const baseHash =
                mode === 'streamers'
                  ? `#/streamers/${streamersShowAll ? 'all' : gameFilter}`
                  : `#/esports/${mainTab}/${gameFilter}`;
              window.location.hash = baseHash;
              requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current }));
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-full text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <BackIcon className="w-4 h-4" />
            <span>{mode === 'streamers' ? (lang === 'ar' ? 'العودة لصناع المحتوى' : 'Back to Creators') : (lang === 'ar' ? 'العودة للبطولات والفرق' : 'Back to Esports')}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                setCopiedProfileLink(true);
                setTimeout(() => setCopiedProfileLink(false), 1800);
              } catch {
                // ignore
              }
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-full text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            {copiedProfileLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-[#3b82f6]" />}
            <span>{copiedProfileLink ? (lang === 'ar' ? 'تم نسخ الرابط!' : 'Link Copied!') : (lang === 'ar' ? 'مشاركة البروفايل' : 'Share Profile')}</span>
          </button>
        </div>

        {/* Team / Creator Hero Banner */}
        <section className="riot-panel p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {activeProfile.avatarUrl ? (
              <img
                src={activeProfile.avatarUrl}
                alt={activeProfile.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#3b82f6]/30 to-[#8b5cf6]/30 flex items-center justify-center font-display font-black text-2xl text-white shrink-0">
                {activeProfile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-4xl font-black">
                  {activeProfile.name}
                </h1>
                {activeProfile.verified && <BadgeCheck className="w-5 h-5 text-[#3b82f6]" />}
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeProfile.handle ? `${activeProfile.handle} • ` : ''}
                {activeProfile.country}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeProfile.games.map((g) => (
                  <span
                    key={g}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                    style={{ backgroundColor: 'var(--bg-muted)' }}
                  >
                    {g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'Valorant'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Direct Channels */}
          <div className="flex flex-wrap gap-2.5">
            {activeProfile.platforms.map((p, idx) => (
              <a
                key={idx}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all hover:brightness-110 hover:-translate-y-0.5 shadow-sm"
                style={getPlatformButtonStyle(p.platform)}
              >
                {getPlatformIcon(p.platform)}
                <span>{p.label}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            ))}
          </div>
        </section>

        {/* About */}
        <section className="space-y-2">
          <h2 className="text-base font-extrabold text-[#c8aa6e]">
            {lang === 'ar' ? 'نبذة عن الفريق / صانع المحتوى' : 'About'}
          </h2>
          <p className="text-sm leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? activeProfile.bioAr : activeProfile.bioEn}
          </p>
        </section>

        {/* Roster */}
        {primaryRoster.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-extrabold text-[#3b82f6] flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تشكيلة اللاعبين (Roster)' : 'Team Roster'}</span>
            </h2>
            <div className="flex flex-wrap gap-3">
              {primaryRoster.map((player, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3 rounded-2xl flex items-center gap-3"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  {player.country && <span className="text-lg">{player.country}</span>}
                  <div>
                    <div className="font-extrabold text-sm flex items-center gap-1.5">
                      <span>{player.ign}</span>
                      {player.mvp && <Award className="w-4 h-4 text-amber-400" />}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {player.role}{player.realName ? ` • ${player.realName}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Profile Quick Stats & Highlights (Prevents empty space on creator profiles) */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="riot-panel p-4 space-y-1">
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الألعاب' : 'Games'}
            </div>
            <div className="font-black text-base">{activeProfile.games.map((g) => (g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'VALORANT')).join(' • ')}</div>
          </div>
          <div className="riot-panel p-4 space-y-1">
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'المنصات الرسمية' : 'Official Channels'}
            </div>
            <div className="font-black text-base">{activeProfile.platforms.length}</div>
          </div>
          <div className="riot-panel p-4 space-y-1">
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الدولة / الإقليم' : 'Region'}
            </div>
            <div className="font-black text-base">{activeProfile.country || 'Global'}</div>
          </div>
          <div className="riot-panel p-4 space-y-1">
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'مشاركات البطولات' : 'Tournaments'}
            </div>
            <div className="font-black text-base">{activeProfile.tournaments.length}</div>
          </div>
        </section>

        {/* Tournaments History */}
        {activeProfile.tournaments.length > 0 ? (
          <section className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'البطولات والإنجازات' : 'Tournaments & Achievements'}</span>
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeProfile.tournaments.map((t) => (
                <div key={t.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-base">{lang === 'ar' ? t.nameAr : t.nameEn}</div>
                    <span className="text-xs font-bold text-amber-400">
                      {lang === 'ar' ? `البطل: ${t.winner}` : `Winner: ${t.winner}`} • {t.year}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? t.notesAr : t.notesEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="riot-panel p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-[#3b82f6] flex items-center gap-2">
              <Tv className="w-4 h-4" />
              <span>{lang === 'ar' ? 'محتوى القناة والروابط السريعة' : 'Channel Highlights & Quick Links'}</span>
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? `تابع أحدث مقاطع البث المباشر والشروحات الخاصة بـ ${activeProfile.name} على المنصات المرتبطة أو ابحث عن أحدث مقاطعه على يوتيوب.`
                : `Follow ${activeProfile.name}'s latest streams, guides, and gameplay highlights across linked platforms.`}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(activeProfile.name)}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                <Play className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? `أحدث فيديوهات ${activeProfile.name}` : `Latest ${activeProfile.name} Videos`}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setCopiedProfileLink(true);
                    setTimeout(() => setCopiedProfileLink(false), 1800);
                  } catch {
                    // ignore
                  }
                }}
                className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                <Copy className="w-3.5 h-3.5 text-[#3b82f6]" />
                <span>{lang === 'ar' ? 'نسخ رابط الصفحة' : 'Copy Page URL'}</span>
              </button>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-4xl font-black">
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى'
                : 'Content Creators'
              : lang === 'ar'
              ? 'البطولات والفرق'
              : 'Tournaments & Teams'}
          </h1>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى على YouTube و Twitch و Kick مفصولين حسب كل لعبة.'
                : 'YouTube, Twitch, and Kick creators separated by game.'
              : lang === 'ar'
              ? 'البطولات العالمية والعربية، نتائج المباريات المباشرة، والفرق الرسمية.'
              : 'Global and regional tournaments, live match scores, and official teams.'}
          </p>
        </div>

        {/* Main Switcher (Esports only: Tournaments vs Matches) */}
        {mode === 'esports' && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full self-start" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <button
              onClick={() => setMainTab('tournaments')}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all ${
                mainTab === 'tournaments' ? 'bg-[#c8aa6e] text-[#010a13]' : ''
              }`}
              style={mainTab !== 'tournaments' ? { color: 'var(--text-secondary)' } : undefined}
            >
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? `البطولات والفرق (${TOURNAMENTS_DATA.length})` : `Tournaments (${TOURNAMENTS_DATA.length})`}</span>
            </button>
            <button
              onClick={() => setMainTab('matches')}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-all ${
                mainTab === 'matches' ? 'bg-[#c8aa6e] text-[#010a13]' : ''
              }`}
              style={mainTab !== 'matches' ? { color: 'var(--text-secondary)' } : undefined}
            >
              <Radio className={`w-4 h-4 ${matchCenter.live.length > 0 && mainTab !== 'matches' ? 'text-red-400 animate-pulse' : ''}`} />
              <span>
                {lang === 'ar'
                  ? `المباريات والنتائج${matchCenter.live.length > 0 ? ` (${matchCenter.live.length} لايف)` : ''}`
                  : `Matches & Results${matchCenter.live.length > 0 ? ` (${matchCenter.live.length} LIVE)` : ''}`}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Dedicated Search + Sort Bar for Tournaments, Teams & Streamers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-xl">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={localEsportsSearch}
            onChange={(e) => setLocalEsportsSearch(e.target.value)}
            placeholder={
              mainTab === 'tournaments'
                ? lang === 'ar'
                  ? 'ابحث عن بطولة، فريق، أو لاعب (مثل Anubis أو Faker أو T1)...'
                  : 'Search tournament, team, or player (e.g. Anubis, Faker, T1)...'
                : lang === 'ar'
                ? 'ابحث عن صانع بث بالاسم أو اليوزر أو الدولة...'
                : 'Search streamer by name, handle, or country...'
            }
            className="w-full py-2.5 ps-10 pe-4 rounded-full text-xs sm:text-sm outline-none"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <span className="text-xs sm:text-sm font-bold shrink-0" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'ترتيب:' : 'Sort:'}
          </span>
          {mainTab === 'tournaments' ? (
            <select
              value={tournamentSort}
              onChange={(e) => setTournamentSort(e.target.value as typeof tournamentSort)}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold outline-none cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="newest">{lang === 'ar' ? 'الأحدث (2026 ← 2021)' : 'Newest First'}</option>
              <option value="oldest">{lang === 'ar' ? 'الأقدم' : 'Oldest First'}</option>
              <option value="teams">{lang === 'ar' ? 'الأكثر فرقاً' : 'Most Teams'}</option>
              <option value="az">{lang === 'ar' ? 'الاسم (A - Z)' : 'Name (A - Z)'}</option>
            </select>
          ) : (
            <select
              value={streamerSort}
              onChange={(e) => setStreamerSort(e.target.value as typeof streamerSort)}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold outline-none cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              <option value="az">{lang === 'ar' ? 'الاسم (أ - ي / A - Z)' : 'Name (A - Z)'}</option>
              <option value="featured">{lang === 'ar' ? 'الأشهر أولاً' : 'Featured First'}</option>
              <option value="live">{lang === 'ar' ? 'البث المباشر (LIVE) أولاً' : 'LIVE First'}</option>
            </select>
          )}
        </div>
      </div>

      {mode === 'streamers' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStreamersShowAll(true)}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
            style={{
              backgroundColor: streamersShowAll ? '#3b82f6' : 'var(--bg-surface)',
              color: streamersShowAll ? '#ffffff' : 'var(--text-primary)',
            }}
          >
            {lang === 'ar' ? 'الكل' : 'All'}
          </button>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'أو اختر لعبة محددة:' : 'or pick a game:'}
          </span>
        </div>
      )}

      {/* Prominent 3 Separated Game Portals (LoL PC | Wild Rift | VALORANT) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(
          [
            {
              id: 'lol-pc' as const,
              title: 'LoL PC',
              color: '#c8aa6e',
              liveMatches: matchCenter.live.filter((m) => m.game === 'lol-pc').length,
              ongoingEvents: liveTournamentsFeed.filter((t) => t.game === 'lol-pc' && t.status === 'ongoing').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'lol-pc').length,
            },
            {
              id: 'wild-rift' as const,
              title: 'Wild Rift',
              color: '#3b82f6',
              liveMatches: 0,
              ongoingEvents: liveTournamentsFeed.filter((t) => t.game === 'wild-rift' && t.status === 'ongoing').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'wild-rift').length,
            },
            {
              id: 'valorant' as const,
              title: 'VALORANT',
              color: '#ff4655',
              liveMatches: matchCenter.live.filter((m) => m.game === 'valorant').length,
              ongoingEvents: liveTournamentsFeed.filter((t) => t.game === 'valorant' && t.status === 'ongoing').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'valorant').length,
            },
          ] as const
        ).map((g) => {
          const active = !(mode === 'streamers' && streamersShowAll) && gameFilter === g.id;
          const liveCount = g.liveMatches;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                userPickedGameRef.current = true;
                setStreamersShowAll(false);
                setGameFilter(g.id);
              }}
              className="riot-panel p-4 text-start cursor-pointer transition-all flex items-center justify-between gap-3"
              style={{
                borderColor: active ? g.color : 'var(--border-subtle)',
                backgroundColor: active ? `${g.color}14` : 'var(--bg-surface)',
              }}
            >
              <div className="space-y-0.5">
                <div className="text-base sm:text-lg font-black uppercase tracking-wide" style={{ color: g.color }}>
                  {g.title}
                </div>
                <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  {mode === 'streamers'
                    ? lang === 'ar'
                      ? `${creators.filter((c) => c.kind !== 'team' && c.games.includes(g.id)).length} صانع بث`
                      : `${creators.filter((c) => c.kind !== 'team' && c.games.includes(g.id)).length} Creators`
                    : lang === 'ar'
                    ? `${g.totalTourneys} بطولة ودوري`
                    : `${g.totalTourneys} Leagues`}
                </div>
              </div>

              {mode === 'esports' && liveCount > 0 ? (
                <span className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-black flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span>LIVE ({liveCount})</span>
                </span>
              ) : (
                <span
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0"
                  style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                >
                  {active ? (lang === 'ar' ? 'محددة' : 'Selected') : (lang === 'ar' ? 'اختر' : 'Select')}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scope / Platform Sub-Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        {mainTab === 'tournaments' ? (
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', ar: 'كل البطولات', en: 'All Scopes' },
              { id: 'global', ar: 'بطولات العالم', en: 'Worlds' },
              { id: 'mena', ar: 'بطولات المينا', en: 'MENA' },
              { id: 'regional', ar: 'دوريات كبرى', en: 'Major' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setScopeFilter(s.id as typeof scopeFilter)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: scopeFilter === s.id ? 'var(--gold)' : 'var(--bg-muted)',
                  color: scopeFilter === s.id ? '#090b0f' : 'var(--text-secondary)',
                }}
              >
                {lang === 'ar' ? s.ar : s.en}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {(['YouTube', 'Twitch', 'Kick', 'Facebook', 'all'] as const).map((p) => {
              const active = platformFilter === p;
              const activeBg = p === 'YouTube' ? '#ef4444' : p === 'Twitch' ? '#9146ff' : 'var(--gold)';
              const activeText = p === 'YouTube' || p === 'Twitch' ? '#ffffff' : '#010a13';
              return (
                <button
                  key={p}
                  onClick={() => setPlatformFilter(p)}
                  className="px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                  style={{
                    backgroundColor: active ? activeBg : 'var(--bg-muted)',
                    color: active ? activeText : 'var(--text-secondary)',
                  }}
                >
                  {p !== 'all' && getPlatformIcon(p)}
                  <span>{p === 'all' ? (lang === 'ar' ? 'كل المنصات' : 'All Platforms') : p}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* TOURNAMENTS: CLEAN 3-GAME SEPARATED GOOGLE-SPORTS DASHBOARD */}
      {mainTab === 'tournaments' && (() => {
        const activeGame: 'lol-pc' | 'valorant' | 'wild-rift' = gameFilter;
        const gameColor =
          activeGame === 'lol-pc' ? '#a78bfa' : activeGame === 'valorant' ? '#ff4655' : '#3b82f6';

        const gameTournaments = filteredTournaments.filter((t) => t.game === activeGame);
        const activeTournament =
          gameTournaments.find((t) => t.id === selectedTournamentId) ||
          gameTournaments[0] ||
          null;

        const gameLiveTournaments = filteredLiveTournaments.filter((item) => item.game === activeGame);
        const gameLiveMatches = matchCenter.live.filter((m) => m.game === activeGame);
        const gameTeams = filteredTeams.filter((tm) => tm.games.includes(activeGame));

        // Match live/upcoming/past matches to the selected tournament by league/name keywords
        const tournamentMatches: EsportsMatchEntry[] = activeTournament
          ? (() => {
              const titleWords = `${activeTournament.nameEn} ${activeTournament.id}`
                .toLowerCase()
                .split(/[\s\-_]+/)
                .filter((w) => w.length >= 3 && !['2024', '2025', '2026', 'cup', 'the', 'lol'].includes(w));
              const pool = [...matchCenter.live, ...matchCenter.upcoming, ...matchCenter.results].filter(
                (m) => m.game === activeGame
              );
              return pool
                .filter((m) => {
                  const ev = m.event.toLowerCase();
                  return titleWords.some((w) => ev.includes(w));
                })
                .slice(0, 6);
            })()
          : [];

        return (
          <div className="space-y-6">
            {/* 1. Separated Live & Upcoming Strip (Strictly for activeGame) */}
            <div className="riot-panel p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${gameLiveMatches.length > 0 ? 'bg-red-500 animate-pulse' : ''}`}
                    style={gameLiveMatches.length === 0 ? { backgroundColor: gameColor } : undefined}
                  />
                  <h2 className="text-base sm:text-lg font-black">
                    {lang === 'ar'
                      ? `المباشر والقادم الآن — ${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'}`
                      : `Live & Upcoming — ${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'}`}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', labelAr: 'الكل', labelEn: 'All' },
                      { id: 'ongoing', labelAr: 'جارية الآن', labelEn: 'Ongoing' },
                      { id: 'upcoming', labelAr: 'القادمة', labelEn: 'Upcoming' },
                      { id: 'completed', labelAr: 'السابقة', labelEn: 'Past' },
                    ] as const
                  ).map((tab) => {
                    const active = tourneyFeedTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setTourneyFeedTab(tab.id)}
                        className="px-3 py-1 rounded-full text-xs font-extrabold transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? gameColor : 'var(--bg-muted)',
                          color: active ? '#ffffff' : 'var(--text-secondary)',
                        }}
                      >
                        {lang === 'ar' ? tab.labelAr : tab.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Matches in Football Scoreboard style */}
              {gameLiveMatches.length > 0 && (
                <div className="space-y-2">
                  {gameLiveMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMatch(m)}
                      className="w-full px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer hover:border-[#c8aa6e]/60 transition-all"
                      style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                    >
                      <div className="flex-1 flex items-center justify-end gap-2 min-w-0 text-end">
                        <span className="font-black text-xs sm:text-sm truncate">{m.team1}</span>
                        {m.team1Logo && <img src={m.team1Logo} alt={m.team1} className="w-6 h-6 rounded-lg object-contain shrink-0" />}
                      </div>
                      <div className="shrink-0 min-w-[96px] flex flex-col items-center">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-600 text-white">LIVE</span>
                        <span className="font-display font-black text-base tracking-wider">
                          {m.score1 ?? 0} - {m.score2 ?? 0}
                        </span>
                        <span className="text-[10px] truncate max-w-[110px]" style={{ color: 'var(--text-secondary)' }}>
                          {m.event}
                        </span>
                      </div>
                      <div className="flex-1 flex items-center justify-start gap-2 min-w-0 text-start">
                        {m.team2Logo && <img src={m.team2Logo} alt={m.team2} className="w-6 h-6 rounded-lg object-contain shrink-0" />}
                        <span className="font-black text-xs sm:text-sm truncate">{m.team2}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Compact Upcoming/Past Schedule List */}
              {liveTournamentsLoading ? (
                <div className="h-14 rounded-xl animate-pulse" style={{ backgroundColor: 'var(--bg-muted)' }} />
              ) : gameLiveTournaments.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {gameLiveTournaments.slice(0, 6).map((item) => {
                    const statusLabel =
                      item.status === 'ongoing'
                        ? lang === 'ar' ? 'جارية الآن' : 'Ongoing'
                        : item.status === 'upcoming'
                        ? lang === 'ar' ? 'قادمة' : 'Upcoming'
                        : lang === 'ar' ? 'انتهت' : 'Past';
                    const statusCls =
                      item.status === 'ongoing'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : item.status === 'upcoming'
                        ? 'bg-sky-500/15 text-sky-400'
                        : 'bg-zinc-500/15 text-zinc-400';

                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2.5 transition-colors hover:opacity-90"
                        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${statusCls}`}>{statusLabel}</span>
                            <span className="text-[10px] truncate" style={{ color: 'var(--text-secondary)' }}>
                              {formatTournamentDates(item.dates || '', lang)}
                            </span>
                          </div>
                          <div className="text-xs font-extrabold truncate">{cleanTournamentTitle(item.title)}</div>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs py-2" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'لا توجد بطولات في هذا التصنيف حالياً.' : 'No tournaments in this status right now.'}
                </div>
              )}
            </div>

            {/* 2. Google-Sports Style Tournaments List + Match Drilldown */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Clean Game Tournaments List */}
              <div className="lg:col-span-5 riot-panel overflow-hidden">
                <div
                  className="px-4 py-3 border-b text-xs font-extrabold flex items-center justify-between"
                  style={{ borderColor: 'var(--border-subtle)', color: gameColor }}
                >
                  <span>
                    {lang === 'ar'
                      ? `بطولات ${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'}`
                      : `${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'} Tournaments`}
                  </span>
                  <span>{gameTournaments.length}</span>
                </div>

                <div className="max-h-[340px] lg:max-h-[640px] overflow-y-auto divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {gameTournaments.map((t) => {
                    const isSelected = activeTournament?.id === t.id;
                    const isFav = savedIds.includes(t.id);
                    return (
                      <div
                        key={t.id}
                        onClick={() => selectTournament(t.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            selectTournament(t.id);
                          }
                        }}
                        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start cursor-pointer transition-colors"
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-muted)' : 'transparent',
                          borderInlineStart: isSelected ? `3px solid ${gameColor}` : '3px solid transparent',
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {t.winnerLogo ? (
                            <img
                              src={t.winnerLogo}
                              alt={t.winner}
                              loading="lazy"
                              decoding="async"
                              className="w-10 h-10 rounded-xl object-cover shrink-0"
                            />
                          ) : (
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-black text-xs shrink-0"
                              style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}
                            >
                              {t.winner.slice(0, 3).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm truncate">
                              {lang === 'ar' ? t.nameAr : t.nameEn}
                            </div>
                            <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                              {t.winner} • {t.year}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className="px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                            style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}
                          >
                            {t.scope === 'global'
                              ? lang === 'ar' ? 'عالم' : 'World'
                              : t.scope === 'mena'
                              ? lang === 'ar' ? 'مينا' : 'MENA'
                              : lang === 'ar' ? 'دوري' : 'League'}
                          </span>
                          {onToggleSave && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSave(t.id);
                              }}
                              title={lang === 'ar' ? 'تثبيت في المفضلة' : 'Favorite'}
                              className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isFav ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Selected Tournament Explanation + Matches Inside It (Football Style) */}
              {activeTournament && (
                <div ref={tournamentDetailRef} className="lg:col-span-7 riot-panel p-6 sm:p-8 space-y-6 lg:sticky lg:top-24 scroll-mt-24">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => openTeamOrCreator(activeTournament.winner, activeTournament.winnerLogo)}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        {activeTournament.winnerLogo ? (
                          <img
                            src={activeTournament.winnerLogo}
                            alt={activeTournament.winner}
                            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#c8aa6e]/50"
                          />
                        ) : (
                          <div
                            className="w-16 h-16 rounded-2xl flex items-center justify-center font-display font-black text-lg"
                            style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}
                          >
                            {activeTournament.winner.slice(0, 3).toUpperCase()}
                          </div>
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <span className="font-bold uppercase" style={{ color: gameColor }}>
                            {activeTournament.game === 'lol-pc' ? 'LoL PC' : activeTournament.game === 'valorant' ? 'Valorant' : 'Wild Rift'}
                          </span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Globe2 className="w-3.5 h-3.5" />
                            {activeTournament.location} ({activeTournament.year})
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black leading-snug">
                          {lang === 'ar' ? activeTournament.nameAr : activeTournament.nameEn}
                        </h2>
                        <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#c8aa6e]">
                          <Trophy className="w-4 h-4" />
                          <span>
                            {lang === 'ar' ? `البطل: ${activeTournament.winner}` : `Champion: ${activeTournament.winner}`}
                            {activeTournament.score ? ` (${activeTournament.score})` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {activeTournament.officialSourceUrl && (
                        <a
                          href={activeTournament.officialSourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3.5 py-2 rounded-full border text-xs font-bold inline-flex items-center gap-1.5"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          <span>{activeTournament.sourceLabel || 'Source'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => openTeamOrCreator(activeTournament.winner, activeTournament.winnerLogo)}
                        className="px-4 py-2 rounded-full bg-[#c8aa6e] hover:bg-[#d8bc82] text-[#090b0f] text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صفحة الفريق ←' : 'Team Profile →'}
                      </button>
                    </div>
                  </div>

                  {/* What is this tournament? */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-extrabold" style={{ color: gameColor }}>
                      {lang === 'ar' ? 'ما هي هذه البطولة؟' : 'About this Tournament'}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? activeTournament.notesAr : activeTournament.notesEn}
                    </p>
                  </div>

                  {/* Matches Inside This Tournament (Football-App Style) */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: gameColor }}>
                      <Trophy className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'ar' ? 'المباريات والنتائج داخل البطولة:' : 'Matches & Scoreboard:'}
                      </span>
                    </div>

                    {tournamentMatches.length > 0 ? (
                      <div className="space-y-2">
                        {tournamentMatches.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedMatch(m)}
                            className="w-full px-4 py-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer hover:border-[#c8aa6e]/60 transition-all"
                            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                          >
                            <div className="flex-1 flex items-center justify-end gap-2 min-w-0 text-end">
                              <span className="font-bold text-xs truncate">{m.team1}</span>
                              {m.team1Logo && <img src={m.team1Logo} alt={m.team1} className="w-5 h-5 rounded object-contain shrink-0" />}
                            </div>
                            <div className="shrink-0 min-w-[78px] text-center">
                              <span className="font-display font-black text-sm">
                                {m.score1 !== undefined && m.score2 !== undefined ? `${m.score1} - ${m.score2}` : 'VS'}
                              </span>
                              <div className="text-[9px]" style={{ color: m.status === 'live' ? '#ef4444' : 'var(--text-secondary)' }}>
                                {m.timeLabel}
                              </div>
                            </div>
                            <div className="flex-1 flex items-center justify-start gap-2 min-w-0 text-start">
                              {m.team2Logo && <img src={m.team2Logo} alt={m.team2} className="w-5 h-5 rounded object-contain shrink-0" />}
                              <span className="font-bold text-xs truncate">{m.team2}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : activeTournament.runnerUp ? (
                      <div
                        className="px-4 py-3 rounded-xl border flex items-center justify-between gap-3"
                        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex-1 text-end font-black text-xs sm:text-sm text-[#c8aa6e] truncate">
                          {activeTournament.winner}
                        </div>
                        <div className="shrink-0 px-3 text-center">
                          <div className="font-display font-black text-base text-emerald-400">
                            {activeTournament.score || 'WIN'}
                          </div>
                          <div className="text-[9px]" style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'النهائي' : 'Finals'}
                          </div>
                        </div>
                        <div className="flex-1 text-start font-bold text-xs sm:text-sm truncate" style={{ color: 'var(--text-secondary)' }}>
                          {activeTournament.runnerUp}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  {/* Key Tournament Numbers */}
                  {(activeTournament.prizePool || activeTournament.teamsCount) && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {activeTournament.prizePool && (
                        <div className="px-3.5 py-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'مجموع الجوائز' : 'Prize Pool'}
                          </div>
                          <div className="text-xs font-black text-amber-400 mt-0.5">{activeTournament.prizePool}</div>
                        </div>
                      )}
                      {(activeTournament.teamsCount || activeTournament.participatingTeams.length > 0) && (
                        <div className="px-3.5 py-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'الفرق المشاركة' : 'Teams'}
                          </div>
                          <div className="text-xs font-black mt-0.5">
                            {activeTournament.teamsCount || activeTournament.participatingTeams.length}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                {/* Roster Grid */}
                <div className="space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#c8aa6e]">
                    <Users className="w-4 h-4" />
                    <span>
                      {lang === 'ar' ? 'التشكيلة الفائزة (Roster)' : 'Winning Roster'}
                      {activeTournament.coach ? ` • Coach: ${activeTournament.coach}` : ''}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeTournament.roster.map((player, idx) => (
                      <div
                        key={idx}
                        className="px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2"
                        style={{ backgroundColor: 'var(--bg-muted)' }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {player.country && <span className="text-base">{player.country}</span>}
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm flex items-center gap-1.5 truncate">
                              <span>{player.ign}</span>
                              {player.mvp && (
                                <span title="Finals MVP" className="text-[#c8aa6e] inline-flex items-center">
                                  <Award className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                              {player.realName || player.role}
                            </div>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--text-secondary)' }}>
                          {player.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Official Broadcast Channels */}
                {activeTournament.broadcastChannels && activeTournament.broadcastChannels.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#c8aa6e]">
                      <Tv className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'القنوات الناقلة للبطولة (البث الرسمي):' : 'Official Broadcast Channels:'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeTournament.broadcastChannels.map((ch, idx) => (
                        <a
                          key={idx}
                          href={ch.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity"
                          style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                        >
                          {getPlatformIcon(ch.label)}
                          <span>{ch.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tournament History Across Years */}
                {(() => {
                  const seriesPrefix = getTournamentSeriesPrefix(activeTournament.id);
                  const seriesEditions = TOURNAMENTS_DATA.filter(
                    (item) =>
                      getTournamentSeriesPrefix(item.id) === seriesPrefix ||
                      (item.game === activeTournament.game && item.scope === activeTournament.scope && item.id !== activeTournament.id && seriesPrefix.length < 4)
                  ).sort((a, b) => (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0));

                  if (seriesEditions.length <= 1) return null;
                  const latestEdition = seriesEditions[0];
                  return (
                    <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#3b82f6]">
                          <Calendar className="w-4 h-4" />
                          <span>{lang === 'ar' ? 'تاريخ البطولة عبر السنوات' : 'Tournament History Across Years'}</span>
                        </div>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar' ? `الأحدث: ${latestEdition.year}` : `Latest: ${latestEdition.year}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {seriesEditions.map((ed, idx) => {
                          const isCurrent = ed.id === activeTournament.id;
                          return (
                            <button
                              key={ed.id}
                              type="button"
                              onClick={() => selectTournament(ed.id)}
                              className="px-3.5 py-2.5 min-h-[48px] rounded-xl border text-start flex items-center justify-between gap-2 cursor-pointer transition-colors"
                              style={{
                                backgroundColor: isCurrent ? 'rgba(59, 130, 246, 0.14)' : 'var(--bg-muted)',
                                borderColor: isCurrent ? '#3b82f6' : 'var(--border-subtle)',
                              }}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display font-black text-xs text-[#3b82f6]">{ed.year}</span>
                                  {idx === 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-extrabold">
                                      {lang === 'ar' ? 'الأحدث' : 'Latest'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs font-bold truncate">{ed.winner}</div>
                              </div>
                              <div className="text-[10px] shrink-0 text-end" style={{ color: 'var(--text-secondary)' }}>
                                {ed.score || ed.location}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Participating Teams */}
                <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'الفرق المشاركة (اضغط لعرض الفريق):' : 'Participating Teams:'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeTournament.participatingTeams.map((team, i) => (
                      <button
                        key={i}
                        onClick={() => openTeamOrCreator(team)}
                        className="px-3 py-1 rounded-full text-xs font-bold cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                      >
                        {team}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dedicated Esports Teams & Official Orgs Section (Strictly for activeGame) */}
          {gameTeams.length > 0 && (
            <div className="space-y-4 pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-black flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#c8aa6e]" />
                  <span>{lang === 'ar' ? `فرق ومنظمات اللعبة (${gameTeams.length})` : `Esports Teams (${gameTeams.length})`}</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {gameTeams.map((team) => {
                  const isTeamFav = savedIds.includes(team.id);
                  return (
                  <div
                    key={team.id}
                    className="cv-auto riot-card p-5 flex flex-col justify-between gap-4 relative"
                  >
                    {onToggleSave && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSave(team.id);
                        }}
                        title={lang === 'ar' ? 'تثبيت في المفضلة' : 'Favorite'}
                        className="absolute top-3.5 end-3.5 p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <Heart className={`w-4 h-4 ${isTeamFav ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />
                      </button>
                    )}
                    <button
                      onClick={() => openTeamOrCreator(team.name, team.avatarUrl)}
                      className="flex items-start gap-3.5 text-start cursor-pointer group pe-7"
                    >
                      {team.avatarUrl ? (
                        <img
                          src={team.avatarUrl}
                          alt={team.name}
                          loading="lazy"
                          className="w-12 h-12 rounded-2xl object-cover shrink-0 ring-2 ring-[#c8aa6e]/30 group-hover:ring-[#c8aa6e] transition-all"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-[#c8aa6e]/15 flex items-center justify-center font-display font-extrabold text-sm text-[#c8aa6e] shrink-0">
                          {team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-black text-sm sm:text-base group-hover:text-[#c8aa6e] transition-colors truncate">
                            {team.name}
                          </span>
                          {team.verified && <BadgeCheck className="w-4 h-4 text-[#3b82f6] shrink-0" />}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                          {team.country} • {lang === 'ar' ? team.roleBadgeAr : team.roleBadgeEn}
                        </div>
                        <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar' ? team.specialtyAr : team.specialtyEn}
                        </p>
                      </div>
                    </button>

                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      {team.platforms.map((p, idx) => (
                        <a
                          key={idx}
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity"
                          style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                        >
                          {getPlatformIcon(p.platform)}
                          <span>{p.label}</span>
                          <ExternalLink className="w-3 h-3 opacity-60" />
                        </a>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}
          </div>
        );
      })()}

      {/* LIVE, UPCOMING & PAST RESULTS MATCH CENTER (FREE API) */}
      {mainTab === 'matches' && (() => {
        const filterList = (list: EsportsMatchEntry[]) =>
          list.filter((m) => {
            if (m.game !== gameFilter) return false;
            if (!q) return true;
            return (
              m.team1.toLowerCase().includes(q) ||
              m.team2.toLowerCase().includes(q) ||
              m.event.toLowerCase().includes(q)
            );
          });

        const liveList = filterList(matchCenter.live);
        const upList = filterList(matchCenter.upcoming);
        const resList = filterList(matchCenter.results);
        const activeList = matchSubTab === 'live' ? liveList : matchSubTab === 'upcoming' ? upList : resList;

        return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'live' as const, ar: `مباشر الآن (${liveList.length})`, en: `LIVE Now (${liveList.length})`, dot: liveList.length > 0 },
                { id: 'upcoming' as const, ar: `القادمة (${upList.length})`, en: `Upcoming (${upList.length})`, dot: false },
                { id: 'results' as const, ar: `النتائج السابقة (${resList.length})`, en: `Past Results (${resList.length})`, dot: false },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMatchSubTab(t.id)}
                  className="px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: matchSubTab === t.id ? 'var(--gold)' : 'var(--bg-surface)',
                    color: matchSubTab === t.id ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {t.dot && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                  <span>{lang === 'ar' ? t.ar : t.en}</span>
                </button>
              ))}
            </div>

            {activeList.length === 0 ? (
              <div className="riot-panel p-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                {matchSubTab === 'live'
                  ? lang === 'ar'
                    ? 'لا توجد مباريات مباشرة حالياً — تفقد المباريات القادمة أو النتائج السابقة.'
                    : 'No live matches right now — check Upcoming or Past Results.'
                  : lang === 'ar'
                  ? 'لا توجد مباريات مطابقة للبحث.'
                  : 'No matches match your filter.'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {activeList.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMatch(m)}
                    className="riot-card w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-[#c8aa6e]/60 transition-all"
                  >
                    {/* Team 1 */}
                    <div className="flex-1 flex items-center justify-end gap-2.5 min-w-0 text-end">
                      <span className={`font-black text-xs sm:text-sm truncate ${m.winnerIndex === 1 ? 'text-[#c8aa6e]' : ''}`}>
                        {m.team1}
                      </span>
                      {m.team1Logo ? (
                        <img src={m.team1Logo} alt={m.team1} className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-contain shrink-0" />
                      ) : (
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                          {m.team1.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    {/* Center Scoreboard Box */}
                    <div className="shrink-0 min-w-[104px] sm:min-w-[140px] flex flex-col items-center gap-0.5 px-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                          m.status === 'live'
                            ? 'bg-red-600 text-white'
                            : m.status === 'upcoming'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-white/10'
                        }`}
                      >
                        {m.timeLabel}
                      </span>
                      <div className="font-display font-black text-base sm:text-xl tracking-wider">
                        {m.score1 !== undefined && m.score2 !== undefined ? (
                          <span>
                            <span className={m.winnerIndex === 1 ? 'text-emerald-400' : ''}>{m.score1}</span>
                            <span className="text-zinc-500 mx-1">-</span>
                            <span className={m.winnerIndex === 2 ? 'text-emerald-400' : ''}>{m.score2}</span>
                          </span>
                        ) : (
                          <span className="text-xs font-extrabold text-[#c8aa6e]">VS</span>
                        )}
                      </div>
                      <span className="text-[10px] truncate max-w-[130px]" style={{ color: 'var(--text-secondary)' }}>
                        {m.event}
                      </span>
                    </div>

                    {/* Team 2 */}
                    <div className="flex-1 flex items-center justify-start gap-2.5 min-w-0 text-start">
                      {m.team2Logo ? (
                        <img src={m.team2Logo} alt={m.team2} className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-contain shrink-0" />
                      ) : (
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 text-[10px] font-black flex items-center justify-center shrink-0">
                          {m.team2.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span className={`font-black text-xs sm:text-sm truncate ${m.winnerIndex === 2 ? 'text-[#c8aa6e]' : ''}`}>
                        {m.team2}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Match Detail Modal (1v1 / Team vs Team + Live Stream) */}
            {selectedMatch && (
              <div
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setSelectedMatch(null)}
              >
                <div
                  className="w-full max-w-lg rounded-2xl p-6 space-y-5 shadow-2xl border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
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
                      <div className="text-xs font-bold text-[#0ac8b9]">{selectedMatch.mapInfo}</div>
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
                      className="w-full py-2.5 px-4 rounded-full border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:border-[#c8aa6e] transition-colors"
                      style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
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
      })()}

      {/* STREAMERS GRID — Separated cleanly by Game + Upcoming Tournaments Strip */}
      {mainTab === 'creators' && (() => {
        const renderCreatorCard = (creator: CreatorProfile) => {
          const twitchPlatform = creator.platforms.find((p) => p.platform === 'Twitch');
          const twitchLogin = twitchPlatform?.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
          const liveStream = twitchLogin ? liveTwitchMap[twitchLogin] : undefined;

          const isFavCreator = savedIds.includes(creator.id);
          return (
            <div
              key={creator.id}
              className="cv-auto riot-card p-5 flex flex-col justify-between gap-4 relative"
            >
              {onToggleSave && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(creator.id);
                  }}
                  title={lang === 'ar' ? 'تثبيت في المفضلة' : 'Favorite'}
                  className="absolute top-3.5 end-3.5 p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${isFavCreator ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />
                </button>
              )}
              <button
                onClick={() => openTeamOrCreator(creator.name, creator.avatarUrl)}
                className="flex flex-col gap-3 text-start cursor-pointer group pe-7"
              >
                <div className="flex items-center gap-3.5">
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creator.name}
                      loading="lazy"
                      decoding="async"
                      className="w-13 h-13 rounded-full object-cover shrink-0 ring-1 ring-white/15 group-hover:ring-[#c8aa6e] transition-all"
                    />
                  ) : (
                    <div
                      className="w-13 h-13 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 border"
                      style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--gold)' }}
                    >
                      {creator.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-[15px] truncate group-hover:text-[#c8aa6e] transition-colors">
                        {creator.name}
                      </span>
                      {creator.verified && <BadgeCheck className="w-4 h-4 text-[#c8aa6e] shrink-0" />}
                      {liveStream && (
                        <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold inline-flex items-center gap-1">
                          <span>LIVE</span>
                          <span>• {liveStream.viewerCount.toLocaleString()}</span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                      {creator.handle} • {creator.country}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {creator.games.map((g) => (
                        <span
                          key={g}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                          style={{
                            backgroundColor: 'var(--bg-muted)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'Valorant'}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? creator.specialtyAr : creator.specialtyEn}
                </p>
              </button>

              <button
                type="button"
                onClick={() => openTeamOrCreator(creator.name, creator.avatarUrl)}
                className="flex items-center justify-between gap-2 pt-3 border-t text-xs font-extrabold cursor-pointer transition-colors hover:text-[#3b82f6]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                <div className="flex items-center gap-1.5">
                  {creator.platforms.map((p, idx) => (
                    <span key={idx} className="inline-flex items-center">
                      {getPlatformIcon(p.platform)}
                    </span>
                  ))}
                  <span className="ms-1">
                    {creator.platforms.map((p) => p.platform).join(' • ')}
                  </span>
                </div>
                <span className="text-[#3b82f6]">
                  {lang === 'ar' ? 'فتح القناة ←' : 'Open Profile →'}
                </span>
              </button>
            </div>
          );
        };

        const creatorSections = (
          [
            {
              key: 'wild-rift' as const,
              titleAr: 'صناع محتوى Wild Rift',
              titleEn: 'Wild Rift Content Creators',
              color: '#3b82f6',
              items: filteredCreators.filter((c) => c.games.includes('wild-rift')),
            },
            {
              key: 'lol-pc' as const,
              titleAr: 'صناع محتوى LoL PC',
              titleEn: 'League of Legends PC Creators',
              color: '#c8aa6e',
              items: filteredCreators.filter((c) => c.games.includes('lol-pc')),
            },
            {
              key: 'valorant' as const,
              titleAr: 'صناع محتوى Valorant',
              titleEn: 'VALORANT Creators',
              color: '#ff4655',
              items: filteredCreators.filter((c) => c.games.includes('valorant')),
            },
          ]
        ).filter((sec) => (mode === 'streamers' && streamersShowAll ? sec.items.length > 0 : sec.key === gameFilter && sec.items.length > 0));

        return (
          <div className="space-y-8">
            {creatorSections.map((sec) => (
              <section key={sec.key} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sec.color }} />
                    <span>{lang === 'ar' ? sec.titleAr : sec.titleEn}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[11px] font-extrabold"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                    >
                      {sec.items.length}
                    </span>
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {sec.items.map(renderCreatorCard)}
                </div>
              </section>
            ))}

            {creatorSections.length === 0 && (
              <div className="riot-card p-8 text-center text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'لا يوجد صناع محتوى مطابقون للبحث الحالي.' : 'No creators match your current filter.'}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};
