import React, { useEffect, useMemo, useState } from 'react';
import { SortDropdown } from './SortDropdown';
import { valorantRosterFor, valorantRosterMissing, valorantTeamHistoric, type ValorantRosterPlayer } from '../data/valorantData';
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
import { TOURNAMENT_API_MAP } from '../data/tournamentApiMap';
import { TournamentLiveDetail } from './TournamentLiveDetail';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTwitchStreamInfo,
  fetchEsportsMatchCenter,
} from '../services/riotApi';
import type { CreatorProfile, Lang, StreamPlatform } from '../types';

// A crest on its own is unreadable on this page: a dark logo sinks into the
// backdrop and a light one glares. Every crest sits on the same light tile, so
// both read, and every team gets one size and one radius.
const TeamMark: React.FC<{ logo?: string; name: string; size?: number }> = ({ logo, name, size = 32 }) => {
  const [failed, setFailed] = React.useState(false);
  const initials = (name || '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  const showLogo = Boolean(logo) && !failed;
  return (
    <span
      className="shrink-0 inline-flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size / 4),
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: '#e7e7ea',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.45)',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          src={logo}
          alt={name}
          className="w-full h-full object-contain"
          // A pure white crest would vanish on a light tile, so every logo keeps
          // a thin dark contour; a black crest keeps the light tile behind it.
          style={{ filter: 'drop-shadow(0 0 1px rgba(0,0,0,0.55)) drop-shadow(0 1px 1px rgba(0,0,0,0.35))' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-black leading-none" style={{ color: '#3f3f46', fontSize: Math.round(size * 0.32) }}>
          {initials || '?'}
        </span>
      )}
    </span>
  );
};

interface CreatorsHubViewProps {
  mode?: 'esports' | 'streamers';
  initialTab?: 'tournaments' | 'teams' | 'matches';
  initialMatchSubTab?: 'live' | 'upcoming' | 'results';
  lang: Lang;
  creators: CreatorProfile[];
  searchQuery?: string;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  liveKickMap?: Record<string, LiveTwitchStreamInfo>;
  liveYoutubeMap?: Record<string, LiveTwitchStreamInfo>;
  lastSyncedAt?: string;
  onManualSync?: () => void;
  onAddCreator?: (creator: CreatorProfile) => void;
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onGameChange?: (game: 'wild-rift' | 'lol-pc' | 'valorant') => void;
}

interface ActiveTeamProfile {
  id?: string;
  // 'creator' marks a streamer/creator profile so copy never calls them a team.
  kind?: 'team' | 'creator';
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

function getTournamentSeriesPrefix(id: string): string {
  return id.replace(/-\d{4}(-[a-z]+)?$/i, '');
}

// Country flags are regional-indicator pairs that Windows Chrome does not draw,
// so they show as boxes or bare letters. Decorative emoji (trophy, globe) go too,
// so every row reads as plain country text.
const plainCountry = (value?: string) =>
  (value || '')
    .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

// English names for the Arabic country strings held in the data. Arabic mode keeps
// the data text untouched; English mode reads this map and falls back to the plain text.
const COUNTRY_EN: Record<string, string> = {
  'مصر': 'Egypt',
  'مصر / العالم العربي': 'Egypt / Arab World',
  'العالم العربي': 'Arab World',
  'عالمي': 'Global',
  'الإمارات / MENA': 'UAE / MENA',
  'السعودية': 'Saudi Arabia',
  'السعودية / MENA': 'Saudi Arabia / MENA',
  'هولندا': 'Netherlands',
  'هولندا / أمريكا': 'Netherlands / USA',
  'الولايات المتحدة': 'United States',
  'المملكة المتحدة': 'United Kingdom',
  'بريطانيا': 'Britain',
  'فرنسا': 'France',
  'ألمانيا': 'Germany',
  'إسبانيا': 'Spain',
  'إيطاليا': 'Italy',
  'السويد': 'Sweden',
  'بولندا': 'Poland',
  'سلوفينيا': 'Slovenia',
  'البرازيل': 'Brazil',
  'كندا': 'Canada',
  'الصين': 'China',
  'الصين / هونغ كونغ': 'China / Hong Kong',
  'كوريا الجنوبية': 'South Korea',
  'سنغافورة': 'Singapore',
};

const countryLabel = (value: string | undefined, lang: Lang) => {
  const plain = plainCountry(value);
  if (!plain) return '';
  if (lang === 'ar') return plain;
  return COUNTRY_EN[plain] || plain;
};

// Kick channel slugs live in the platform URL: https://kick.com/<slug>.
const kickSlugOf = (url?: string) => url?.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const twitchSlugOf = (url?: string) => url?.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const youtubeHandleOf = (url?: string) => (url?.includes('@') ? url.split('@')[1]?.split(/[/?#]/)[0]?.toLowerCase() : undefined);


// Tournament titles carry the edition year for routing and data, but the visible
// heading reads as the competition alone: the World Championship, MSI, LCK.
const stripYearFromTitle = (value: string) =>
  value
    .replace(/\(?\b(?:19|20)\d{2}\b\)?/g, '')
    .replace(/\(\s*Season\s*\)/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[–-]\s*$/, '')
    .trim();


// Team page results board: the last documented League of Legends series for this
// team, straight from the stored id map behind /api/team-profile. Renders nothing
// when the team has no verified data, so no empty or guessed rows reach the page.
const TeamResultsPanel: React.FC<{ name: string; lang: 'ar' | 'en' }> = ({ name, lang }) => {
  const [data, setData] = useState<{
    logo?: string;
    results: Array<{ date: string; tournament: string; opponent: string; score: string; win: boolean }>;
    next?: { date: string; tournament: string; opponent: string };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    // Profile names can carry a qualifier ("T1 (SK Telecom T1)"), so try the name
    // as given, then the leading token, and keep whichever returns verified rows.
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (alive && json?.ok && ((json.results || []).length > 0 || json.next)) {
            setData(json);
            setLoading(false);
            return;
          }
        } catch {
          /* try the next candidate */
        }
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [name]);

  if (loading) return null;
  if (!data || (data.results.length === 0 && !data.next)) return null;

  return (
    <div className="riot-panel p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
          {lang === 'ar' ? 'آخر النتائج' : 'Recent results'}
        </div>
        {data.next && (
          <div className="text-[11px] font-bold" style={{ color: 'var(--brand-gold)' }}>
            {lang === 'ar' ? 'القادم: ' : 'Next: '}
            <bdi dir="ltr">{data.next.date}</bdi> · {data.next.opponent}
          </div>
        )}
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {data.results.map((r, i) => (
          <div key={`${r.date}-${r.opponent}-${i}`} className="py-2 flex items-center gap-3">
            <span className="text-[11px] tabular-nums shrink-0 w-[76px]" style={{ color: 'var(--text-secondary)' }}>
              <bdi dir="ltr">{r.date}</bdi>
            </span>
            <span className="text-xs flex-1 min-w-0 truncate" style={{ color: 'var(--text-secondary)' }}>
              {r.tournament}
            </span>
            <span className="text-xs font-bold shrink-0 min-w-[110px] text-end">
              <bdi dir="ltr">{r.opponent}</bdi>
            </span>
            <span
              className="text-xs font-black tabular-nums shrink-0 min-w-[44px] text-center"
              style={{ color: r.win ? '#22c55e' : '#ef4444' }}
            >
              <bdi dir="ltr">{r.score}</bdi>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// One read of the team profile for the things the page frame needs: whether the
// Matches and Players tabs have anything to show, and the team's own crest.
function useTeamProfileMeta(name?: string): { hasHistory: boolean; hasRoster: boolean; logo?: string } {
  const [meta, setMeta] = useState<{ hasHistory: boolean; hasRoster: boolean; logo?: string }>({
    hasHistory: false,
    hasRoster: false,
  });
  useEffect(() => {
    if (!name) {
      setMeta({ hasHistory: false, hasRoster: false });
      return;
    }
    let alive = true;
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (!json?.ok) continue;
          if (alive) {
            setMeta({
              hasHistory: (json.results || []).length > 0 || Boolean(json.next),
              hasRoster: (json.roster || []).length > 0,
              logo: json.logo,
            });
          }
          return;
        } catch {
          /* try the next candidate */
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [name]);
  return meta;
}

// Role names as the site says them; GRID sends the LoL role keys.
// A team's page lives at #/esports/teams/<game>/profile/<slug>. The display name
// rides along in the query so a team outside the curated list still opens with its
// real name instead of a de-slugged approximation.
const teamProfileHash = (name: string, game: 'valorant' | 'lol-pc' | 'wild-rift'): string => {
  const clean = (name || '').trim();
  if (!clean) return '#/esports/teams';
  return `#/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

const ROLE_LABEL: Record<string, { ar: string; en: string }> = {
  top: { ar: 'توب', en: 'Top' },
  jungle: { ar: 'جانجل', en: 'Jungle' },
  mid: { ar: 'ميد', en: 'Mid' },
  bottom: { ar: 'بوت', en: 'Bot' },
  support: { ar: 'سبورت', en: 'Support' },
};

// One player card: portrait first, initials on the same footprint when the feed
// has no photo of that player, so the row never collapses or shows a stranger.
const PlayerCard: React.FC<{ name: string; role?: string; image?: string; lang: 'ar' | 'en' }> = ({ name, role, image, lang }) => {
  const [failed, setFailed] = useState(false);
  const show = Boolean(image) && !failed;
  const initials =
    (name || '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .slice(0, 2)
      .toUpperCase() || '?';
  const roleLabel = role ? ROLE_LABEL[role]?.[lang] || role : '';
  return (
    <div
      className="group relative rounded-2xl overflow-hidden"
      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgba(245,158,11,0.18) 0%, rgba(0,0,0,0) 72%)' }}
      >
        {show ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center font-black text-3xl" style={{ color: 'var(--text-secondary)', opacity: 0.45 }}>
            {initials}
          </div>
        )}
        {roleLabel && (
          <span
            className="absolute top-2 end-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: 'var(--brand-gold)' }}
          >
            {roleLabel}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.75))' }} />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="font-black text-sm truncate" style={{ color: '#fff' }}>
            {name}
          </div>
        </div>
      </div>
    </div>
  );
};


const STREAM_STYLE: Record<string, { color: string; label: string; url: (handle: string) => string }> = {
  kick: { color: '#53FC18', label: 'Kick', url: (h) => `https://kick.com/${h}` },
  twitch: { color: '#9146FF', label: 'Twitch', url: (h) => `https://www.twitch.tv/${h}` },
  youtube: { color: '#FF0033', label: 'YouTube', url: (h) => `https://www.youtube.com/${h.startsWith('@') ? h : `@${h}`}` },
  facebook: { color: '#1877F2', label: 'Facebook', url: (h) => `https://www.facebook.com/${h}` },
};

const RosterCard: React.FC<{ player: ValorantRosterPlayer; lang: 'ar' | 'en' }> = ({ player, lang }) => {
  const style = STREAM_STYLE[(player.stream?.platform || '').toLowerCase()];
  const handle = player.stream?.handle || '';
  const accent = style?.color || 'var(--brand-gold)';
  const initials = player.player.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase() || '?';
  return (
    <div className="group relative rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
      <div className="relative aspect-[4/5] overflow-hidden flex items-center justify-center" style={{ background: `linear-gradient(180deg, ${accent}22 0%, rgba(0,0,0,0) 70%)` }}>
        {player.photo ? (
          <img src={player.photo} alt={player.player} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-top" />
        ) : (
          <span className="font-black text-3xl" style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>{initials}</span>
        )}
        {style && (
          <span className="absolute top-2 end-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider" style={{ backgroundColor: 'rgba(0,0,0,0.72)', color: accent }}>
            {style.label}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.78))' }} />
        <div className="absolute inset-x-0 bottom-0 p-3 space-y-1">
          <div className="font-black text-sm truncate" style={{ color: '#fff' }}>{player.player}</div>
          {style && handle ? (
            <a href={style.url(handle)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold hover:underline" style={{ color: accent }}>{handle}</a>
          ) : (
            <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'من غير قناة مسجلة' : 'No stream recorded'}</div>
          )}

        </div>
      </div>
    </div>
  );
};

const REGION_NAME: Record<string, { ar: string; en: string }> = {
  emea: { ar: 'أوروبا والشرق الأوسط', en: 'EMEA' },
  mena: { ar: 'الشرق الأوسط وشمال أفريقيا', en: 'MENA' },
  korea: { ar: 'كوريا', en: 'Korea' },
  china: { ar: 'الصين', en: 'China' },
};

// The roster as the player feed knows it, which is the only place a portrait can
// come from. Falls back to the curated roster names when the feed has none.
const TeamRosterPanel: React.FC<{
  name: string;
  game: string;
  lang: 'ar' | 'en';
  fallback: Array<{ ign: string; role?: string; realName?: string; country?: string; mvp?: boolean }>;
}> = ({ name, game, lang, fallback }) => {
  // VALORANT rosters come from the pulled file: the only source that also carries
  // each player's region, stream platform and the page the name came from. A team
  // the source could not cover shows no roster section rather than an empty one.
  if (game === 'valorant') {
    if (valorantRosterMissing(name)) return null;
    const pulled = valorantRosterFor(name);
    if (!pulled || (pulled.players || []).length === 0) return null;
    const region = pulled.region ? REGION_NAME[pulled.region] : undefined;
    const caption = [region ? (lang === 'ar' ? region.ar : region.en) : '', pulled.pulledOn || ''].filter(Boolean).join(' · ');
    return (
      <section data-team-tab="players" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
          </h2>
          <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{caption}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {pulled.players.map((player, idx) => (
            <RosterCard key={`${player.player}-${idx}`} player={player} lang={lang} />
          ))}
        </div>
        {pulled.incomplete && (
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'المصدر بيسرد الأسماء دي بس، ومش بيفصل الأساسيين عن الجهاز الفني.'
              : 'The source lists these names only; it does not separate starters from staff.'}
          </p>
        )}
      </section>
    );
  }
  const [roster, setRoster] = useState<Array<{ name: string; role?: string; image?: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (alive && json?.ok && (json.roster || []).length > 0) {
            setRoster(json.roster);
            setLoading(false);
            return;
          }
        } catch {
          /* try the next candidate */
        }
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [name]);

  if (loading) return null;

  const list =
    roster.length > 0
      ? roster
      : fallback.map((p) => ({ name: p.ign, role: p.role, image: undefined as string | undefined }));

  return (
    <section data-team-tab="players" className="space-y-4">
      <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
        <Users className="w-4 h-4" />
        <span>{lang === 'ar' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
      </h2>
      {list.length === 0 ? (
        <div className="riot-panel p-5">
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'مفيش تشكيلة مسجلة للفريق ده لحد دلوقتي.' : 'No roster recorded for this team yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {list.map((player, idx) => (
            <PlayerCard key={`${player.name}-${idx}`} name={player.name} role={player.role} image={player.image} lang={lang} />
          ))}
        </div>
      )}
    </section>
  );
};

export const CreatorsHubView: React.FC<CreatorsHubViewProps> = ({
  mode = 'esports',
  initialTab,
  initialMatchSubTab,
  lang,
  creators,
  searchQuery = '',
  liveTwitchMap = {},
  liveKickMap = {},
  liveYoutubeMap = {},
  savedIds = [],
  onToggleSave,
  onGameChange,
}) => {
  const [mainTab, setMainTab] = useState<'tournaments' | 'teams' | 'matches' | 'creators'>(() => {
    if (mode === 'streamers') return 'creators';
    if (initialTab) return initialTab;
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[1] === 'matches') return 'matches';
    if (parts[1] === 'teams') return 'teams';
    return 'tournaments';
  });

  React.useEffect(() => {
    if (mode === 'streamers') {
      setMainTab('creators');
    } else if (mainTab === 'creators') {
      setMainTab('tournaments');
    }
  }, [mode, mainTab]);
  const [matchSubTab, setMatchSubTab] = useState<'live' | 'upcoming' | 'results'>(initialMatchSubTab ?? 'live');
  const [liveOnly, setLiveOnly] = useState(false);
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

  React.useEffect(() => {
    const syncGameFromHash = () => {
      const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      const hashGame = mode === 'streamers' ? parts[1] : parts[2];
      if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
        setGameFilter(hashGame);
        setStreamersShowAll(false);
      }
    };
    window.addEventListener('hashchange', syncGameFromHash);
    return () => window.removeEventListener('hashchange', syncGameFromHash);
  }, [mode]);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'global' | 'mena' | 'regional'>('all');
  const [localEsportsSearch, setLocalEsportsSearch] = useState('');
  const [tournamentSort, setTournamentSort] = useState<'newest' | 'oldest' | 'teams' | 'az'>('newest');
  const [streamerSort, setStreamerSort] = useState<'az' | 'featured' | 'live'>('az');
  const [showPastEditions, setShowPastEditions] = useState(false);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0] === 'esports' && parts[1] === 'tournaments' && parts[3] && parts[3] !== 'profile') {
      const found = TOURNAMENTS_DATA.find((t) => t.id === parts[3]);
      if (found) return found.id;
    }
    // No tournament in the route: the list stands alone, nothing is preselected.
    return '';
  });
  const [activeProfile, setActiveProfile] = useState<ActiveTeamProfile | null>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    let slug = '';
    if (mode === 'streamers' && parts[0] === 'streamers' && parts[2]) {
      slug = decodeURIComponent(parts[2]);
    } else if (mode === 'esports' && parts[0] === 'esports' && parts[3] === 'profile' && parts[4]) {
      slug = decodeURIComponent(parts[4]);
    }
    if (!slug) return null;
    const found = creators.find((c) => c.id.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase());
    if (!found) {
      // A team that is not in the curated list still gets a page: the name comes
      // from the link, and the crest, roster and history come from the API. Only
      // the curated text is missing, and the page already handles an empty bio.
      const rawHash = window.location.hash;
      const nameParam = rawHash.includes('?n=') ? decodeURIComponent(rawHash.split('?n=')[1] || '') : '';
      const displayName = (nameParam || slug.replace(/-/g, ' ')).trim();
      if (!displayName) return null;
      const routeGame = parts[2] === 'lol-pc' || parts[2] === 'valorant' || parts[2] === 'wild-rift' ? parts[2] : 'valorant';
      return {
        id: slug,
        kind: 'team',
        name: displayName,
        nameAr: displayName,
        bioAr: '',
        bioEn: '',
        games: [routeGame],
        platforms: [],
        tournaments: [],
      };
    }
    const relatedTournaments = TOURNAMENTS_DATA.filter(
      (t) =>
        t.winner.toLowerCase().includes(found.name.toLowerCase()) ||
        t.participatingTeams.some((pt) => pt.toLowerCase().includes(found.name.toLowerCase()))
    );
    return {
      id: found.id,
      kind: found.kind === 'team' ? 'team' : 'creator',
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
    };
  });
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);
  // The team page is split into four tabs; the sections stay mounted and one is
  // shown at a time, so switching tabs never re-fetches or re-lays-out the page.
  const [teamTab, setTeamTab] = useState<'overview' | 'matches' | 'tournaments' | 'players'>('overview');
  const teamMeta = useTeamProfileMeta(activeProfile?.name);
  const tournamentDetailRef = React.useRef<HTMLDivElement | null>(null);
  const scrollBeforeProfileRef = React.useRef<number>(0);

  const selectTournament = (id: string) => {
    setSelectedTournamentId(id);
    const t = TOURNAMENTS_DATA.find((item) => item.id === id);
    const targetGame = t?.game || gameFilter;
    const nextHash = `#/esports/tournaments/${targetGame}/${id}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        tournamentDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };
  const [selectedMatch, setSelectedMatch] = useState<EsportsMatchEntry | null>(null);
  const [matchCenter, setMatchCenter] = useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });

  React.useEffect(() => {
    let mounted = true;
    fetchEsportsMatchCenter().then((data) => {
      if (mounted) {
        setMatchCenter(data);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // A query typed on one list should not silently filter the next one. A leftover
  // search made a list that had matches look empty until the box was cleared.
  React.useEffect(() => {
    setLocalEsportsSearch('');
  }, [mode, mainTab, gameFilter]);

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
            kind: found.kind === 'team' ? 'team' : 'creator',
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
        const hashGame = parts[2];
        if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
          setGameFilter(hashGame);
        }
        if (parts[1] === 'matches') setMainTab('matches');
        else if (parts[1] === 'teams') setMainTab('teams');
        else if (parts[1] === 'tournaments') setMainTab('tournaments');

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
              kind: found.kind === 'team' ? 'team' : 'creator',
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

  // He follows MENA, Europe, Korea and China, so those come first in the list
  // defaults. Nothing is hidden; the rest simply sits below them.
  const regionRank = (value: string) => {
    const text = value || '';
    if (/مصر|السعودية|الإمارات|قطر|الكويت|البحرين|عمان|الأردن|المغرب|تونس|الجزائر|العراق|لبنان|mena|egypt|saudi|uae|qatar|kuwait|bahrain|oman|jordan|morocco|tunisia|algeria|iraq|lebanon/i.test(text)) return 0;
    if (/كوريا|korea/i.test(text)) return 1;
    if (/الصين|china/i.test(text)) return 2;
    if (/المملكة المتحدة|إسبانيا|فرنسا|ألمانيا|السويد|الدنمارك|بولندا|تركيا|روسيا|أوروبا|united kingdom|spain|france|germany|sweden|denmark|poland|turkey|russia|europe|portugal|italy|finland|norway|netherlands|belgium/i.test(text)) return 3;
    return 9;
  };
  const scopeRank = (scope: string) => {
    if (/mena/i.test(scope)) return 0;
    if (/world/i.test(scope)) return 1;
    if (/major/i.test(scope)) return 2;
    return 3;
  };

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
      if (tournamentSort === 'newest' || tournamentSort === 'oldest') {
        const rA = scopeRank(a.scope) * 10 + regionRank(`${a.location} ${a.nameEn}`);
        const rB = scopeRank(b.scope) * 10 + regionRank(`${b.location} ${b.nameEn}`);
        if (rA !== rB) return rA - rB;
      }
      if (tournamentSort === 'az') return a.nameEn.localeCompare(b.nameEn);
      if (tournamentSort === 'teams') return (b.teamsCount || b.participatingTeams.length) - (a.teamsCount || a.participatingTeams.length);
      const yA = parseInt(a.year, 10) || 2024;
      const yB = parseInt(b.year, 10) || 2024;
      return tournamentSort === 'oldest' ? yA - yB : yB - yA;
    });
  }, [gameFilter, scopeFilter, q, tournamentSort, savedIds]);

  // A creator counts as live when any platform we list for them reports a live
  // stream, using the same maps the cards already use.
  const isCreatorLive = React.useCallback(
    (c: CreatorProfile) => {
      const tw = c.platforms.find((p) => p.platform === 'Twitch');
      const kick = c.platforms.find((p) => p.platform === 'Kick');
      const yt = c.platforms.find((p) => p.platform === 'YouTube');
      const twSlug = twitchSlugOf(tw?.url);
      const kickSlug = kickSlugOf(kick?.url);
      const ytHandle = youtubeHandleOf(yt?.url);
      return Boolean(
        (twSlug && liveTwitchMap[twSlug]) ||
          (kickSlug && liveKickMap[kickSlug]) ||
          (ytHandle && liveYoutubeMap[ytHandle])
      );
    },
    [liveTwitchMap, liveKickMap, liveYoutubeMap]
  );

  // The live count follows the selected game tab, so the toggle reads the same
  // scope the grid shows.
  const liveInScope = useMemo(() => {
    const scope = creators.filter(
      (c) => c.kind !== 'team' && ((mode === 'streamers' && streamersShowAll) || c.games.includes(gameFilter))
    );
    return scope.filter(isCreatorLive).length;
  }, [creators, mode, streamersShowAll, gameFilter, isCreatorLive]);

  const filteredCreators = useMemo(() => {
    const list = creators.filter((c) => {
      if (c.kind === 'team') return false;
      const matchGame = (mode === 'streamers' && streamersShowAll) || c.games.includes(gameFilter);
      if (!matchGame) return false;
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
  }, [creators, gameFilter, streamersShowAll, mode, q, streamerSort, liveTwitchMap, savedIds]);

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
      const rA = regionRank(a.country);
      const rB = regionRank(b.country);
      if (rA !== rB) return rA - rB;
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
      // Open the profile on the game the visitor is already looking at. A VALORANT
      // team card used to land on its LoL roster because that was listed first.
      const targetGame = matchedCreator.games.includes(gameFilter) ? gameFilter : matchedCreator.games[0] || gameFilter;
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
        kind: matchedCreator.kind === 'team' ? 'team' : 'creator',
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
      kind: 'team',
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
    // Only the trophies this team actually lifted. A team does not care who else
    // won what, so a participation never reaches this page.
    const teamKey = activeProfile.name.toLowerCase().split(' (')[0].trim();
    const teamWins = activeProfile.tournaments.filter((t) => (t.winner || '').toLowerCase().includes(teamKey));
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 sm:space-y-12">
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
            {copiedProfileLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-[#f59e0b]" />}
            <span>{copiedProfileLink ? (lang === 'ar' ? 'تم نسخ الرابط!' : 'Link Copied!') : (lang === 'ar' ? 'مشاركة البروفايل' : 'Share Profile')}</span>
          </button>
        </div>

        {/* Team / Creator Hero Banner */}
        <section
          className="relative overflow-hidden rounded-3xl p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{
            background:
              'radial-gradient(120% 140% at 85% 0%, rgba(245,158,11,0.16) 0%, rgba(245,158,11,0.04) 42%, rgba(0,0,0,0) 72%), linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0))',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div className="flex items-center gap-5">
            {activeProfile.avatarUrl || teamMeta.logo ? (
              <img loading="lazy" decoding="async"
                src={activeProfile.avatarUrl || teamMeta.logo}
                alt={activeProfile.name}
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl object-contain shrink-0 p-2"
                style={{ backgroundColor: '#f4f4f5', boxShadow: '0 14px 34px -14px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(0,0,0,0.08)' }}
              />
            ) : (
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center font-display font-black text-2xl sm:text-3xl shrink-0"
                style={{ backgroundColor: 'rgba(245,158,11,0.14)', color: '#f5b942', boxShadow: 'inset 0 0 0 1px rgba(245,158,11,0.28)' }}
              >
                {activeProfile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.05]">
                  {activeProfile.name}
                </h1>
                {activeProfile.verified && <BadgeCheck className="w-5 h-5 text-[#f59e0b]" />}
                {(() => {
                  const historic = valorantTeamHistoric(activeProfile.name);
                  if (!historic) return null;
                  return (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                      {lang === 'ar'
                        ? `فريق تاريخي${historic.disbandedOn ? ` · انحل ${historic.disbandedOn}` : ''}`
                        : `Historic team${historic.disbandedOn ? ` · disbanded ${historic.disbandedOn}` : ''}`}
                    </span>
                  );
                })()}
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeProfile.handle ? `${activeProfile.handle} • ` : ''}
                {countryLabel(activeProfile.country, lang)}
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
            {(() => {
              const kick = activeProfile.platforms.find((p) => p.platform === 'Kick');
              const tw = activeProfile.platforms.find((p) => p.platform === 'Twitch');
              const yt = activeProfile.platforms.find((p) => p.platform === 'YouTube');
              const kickLive = liveKickMap[kickSlugOf(kick?.url) || ''];
              const twLive = liveTwitchMap[twitchSlugOf(tw?.url) || ''];
              const ytLive = liveYoutubeMap[youtubeHandleOf(yt?.url) || ''];
              const live = twLive ?? kickLive ?? ytLive;
              if (!live) return null;
              return (
                <span className="px-4 py-3 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span>{lang === 'ar' ? 'مباشر الآن' : 'LIVE NOW'}</span>
                  {live.viewerCount > 0 && (
                    <bdi dir="ltr" className="font-display">• {live.viewerCount.toLocaleString()}</bdi>
                  )}
                </span>
              );
            })()}
          </div>
        </section>

        {/* Tabs. One rule hides every panel that is not the active tab, so each
            section keeps its own layout when it is the one showing. */}
        <style>{`[data-team-tab]:not([data-team-tab="${teamTab}"]){display:none}`}</style>
        <nav
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
          aria-label={lang === 'ar' ? 'اقسام صفحة الفريق' : 'Team sections'}
        >
          {([
            ['overview', lang === 'ar' ? 'نظرة عامة' : 'Overview'],
            ...(teamMeta.hasHistory ? [['matches', lang === 'ar' ? 'الماتشات' : 'Matches']] : []),
            ...(activeProfile.kind === 'creator'
              ? activeProfile.tournaments.length > 0
                ? [['tournaments', lang === 'ar' ? 'البطولات' : 'Tournaments']]
                : []
              : teamWins.length > 0
              ? [['tournaments', lang === 'ar' ? 'البطولات' : 'Tournaments']]
              : []),
            ...(teamMeta.hasRoster || primaryRoster.length > 0
              ? [['players', lang === 'ar' ? 'اللاعيبة' : 'Players']]
              : []),
          ] as Array<[typeof teamTab, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTeamTab(key)}
              aria-selected={teamTab === key}
              className="relative shrink-0 px-3 sm:px-5 py-3.5 text-[13px] sm:text-sm font-extrabold cursor-pointer transition-colors"
              style={{ color: teamTab === key ? 'var(--brand-gold)' : 'var(--text-secondary)' }}
            >
              {label}
              {teamTab === key && (
                <span
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full"
                  style={{ backgroundColor: 'var(--brand-gold)' }}
                />
              )}
            </button>
          ))}
        </nav>

        {teamMeta.hasHistory && (
          <div data-team-tab="matches">
            <TeamResultsPanel name={activeProfile.name} lang={lang === 'ar' ? 'ar' : 'en'} />
          </div>
        )}

        {/* About */}
        <section data-team-tab="overview" className="space-y-2">
          <h2 className="text-base font-extrabold text-[#f59e0b]">
            {lang === 'ar'
              ? activeProfile.kind === 'creator'
                ? 'نبذة عن صانع المحتوى'
                : 'نبذة عن الفريق'
              : 'About'}
          </h2>
          <p className="text-sm leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? activeProfile.bioAr : activeProfile.bioEn}
          </p>
        </section>

        {/* Roster */}
        <TeamRosterPanel
          name={activeProfile.name}
          game={gameFilter}
          lang={lang === 'ar' ? 'ar' : 'en'}
          fallback={primaryRoster}
        />

        {/* Profile Quick Stats & Highlights (Prevents empty space on creator profiles) */}
        <section
          data-team-tab="overview"
          className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${activeProfile.kind === 'creator' ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}
        >
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الألعاب' : 'Games'}
            </div>
            <div className="font-black text-base">{activeProfile.games.map((g) => (g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'VALORANT')).join(' • ')}</div>
          </div>
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'المنصات الرسمية' : 'Official Channels'}
            </div>
            <div className="font-black text-base">{activeProfile.platforms.length}</div>
          </div>
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الدولة / الإقليم' : 'Region'}
            </div>
            <div className="font-black text-base">{countryLabel(activeProfile.country, lang) || 'Global'}</div>
          </div>
          {activeProfile.kind !== 'creator' && (
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الألقاب' : 'Titles'}
            </div>
            {/* A team with no recorded win gets a neutral dash, not a zero that
                reads like a missing number. */}
            <div className="font-display font-black text-lg tabular-nums">
              {teamWins.length > 0 ? teamWins.length : '—'}
            </div>
          </div>
          )}
        </section>

        {/* Tournaments History */}
        {activeProfile.kind === 'creator' && activeProfile.tournaments.length > 0 ? (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'البطولات والإنجازات' : 'Tournaments & Achievements'}</span>
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeProfile.tournaments.map((t) => (
                <div key={t.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-base">{stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}</div>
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
        ) : activeProfile.kind === 'creator' ? (
          <section data-team-tab="tournaments" className="riot-panel p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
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
                href={
                  activeProfile.platforms.find((p) => p.platform === 'YouTube')?.url ||
                  `https://www.youtube.com/results?search_query=${encodeURIComponent(activeProfile.name)}`
                }
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                <Play className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? `قناة يوتيوب (${activeProfile.name})` : `${activeProfile.name} YouTube`}</span>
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
                <Copy className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span>{lang === 'ar' ? 'نسخ رابط الصفحة' : 'Copy Page URL'}</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Trophy cabinet: only what this team won, nothing else. */}
        {activeProfile.kind !== 'creator' && teamWins.length > 0 && (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'خزانة الألقاب' : 'Trophy Cabinet'}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teamWins.map((t) => (
                <div
                  key={t.id}
                  className="relative overflow-hidden rounded-2xl p-4"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(245,158,11,0.20) 0%, rgba(245,158,11,0.03) 58%, rgba(0,0,0,0) 100%), var(--bg-surface)',
                    border: '1px solid rgba(245,158,11,0.32)',
                  }}
                >
                  <Trophy className="absolute -top-3 -end-3 w-20 h-20 pointer-events-none" style={{ color: '#f59e0b', opacity: 0.12 }} />
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black tracking-[0.18em]" style={{ color: 'var(--brand-gold)' }}>
                      {t.year}
                    </span>
                    <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(245,158,11,0.55), transparent)' }} />
                  </div>
                  <div className="font-extrabold text-[15px] leading-tight mt-2 relative">
                    {stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}
                  </div>
                  <div className="text-[11px] font-bold mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'اللقب' : 'Title'}
                  </div>
                </div>
              ))}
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
          <h1 className="text-[28px] sm:text-[40px] font-bold">
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى'
                : 'Content Creators'
              : mainTab === 'teams'
                ? lang === 'ar'
                  ? 'الفرق والمنظمات'
                  : 'Esports Teams'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'مباريات اليوم'
                    : "Today's Matches"
                  : lang === 'ar'
                    ? 'البطولات'
                    : 'Tournaments'}
          </h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى على YouTube و Twitch و Kick مفصولين حسب كل لعبة.'
                : 'YouTube, Twitch, and Kick creators separated by game.'
              : mainTab === 'teams'
                ? lang === 'ar'
                  ? 'دليل الفرق والمنظمات الاحترافية حسب اللعبة.'
                  : 'Directory of professional esports teams and organizations.'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'المباريات المباشرة والقادمة والنتائج السابقة لكل لعبة.'
                    : 'Live, upcoming, and past matches per game.'
                  : lang === 'ar'
                    ? 'البطولات العالمية والإقليمية مع سجل الإصدارات والنتائج الموثقة.'
                    : 'Global and regional tournaments with verified edition timelines.'}
          </p>
        </div>

        {/* Main Switcher (Esports only: Tournaments vs Teams vs Matches — No combined counter!) */}
        {mode === 'esports' && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl border self-start" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <a
              href={`#/esports/tournaments/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('tournaments');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'tournaments' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'tournaments' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'البطولات' : 'Tournaments'}</span>
            </a>
            <a
              href={`#/esports/teams/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('teams');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'teams' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'teams' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Users className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الفرق' : 'Teams'}</span>
            </a>
            <a
              href={`#/esports/matches/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('matches');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'matches' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'matches' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Radio className={`w-4 h-4 ${matchCenter.live.filter((m) => m.game === gameFilter).length > 0 ? 'text-red-500' : ''}`} />
              <span>
                {lang === 'ar' ? 'المباريات' : 'Matches'}
                {matchCenter.live.filter((m) => m.game === gameFilter).length > 0
                  ? ` (${matchCenter.live.filter((m) => m.game === gameFilter).length} LIVE)`
                  : ''}
              </span>
            </a>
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
                  ? 'ابحث عن بطولة، أو فريق، أو لاعب...'
                  : 'Search tournament, team, or player (e.g. Anubis, Faker, T1)...'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'ابحث عن مباراة، فريق، أو بطولة...'
                    : 'Search match, team, or tournament...'
                  : mainTab === 'teams'
                    ? lang === 'ar'
                      ? 'ابحث عن فريق أو منظمة...'
                      : 'Search team or organization...'
                    : lang === 'ar'
                      ? 'ابحث عن صانع بث بالاسم أو اليوزر أو الدولة...'
                      : 'Search streamer by name, handle, or country...'
            }
            className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>

        {mainTab !== 'matches' && mainTab !== 'teams' && (
          <div className="flex items-center gap-2 shrink-0">
            {mainTab === 'tournaments' ? (
              <SortDropdown
                value={tournamentSort}
                onChange={setTournamentSort}
                label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={gameFilter === 'lol-pc' ? '#c8aa6e' : gameFilter === 'valorant' ? '#ff4655' : '#38bdf8'}
                options={[
                  { value: 'newest', label: lang === 'ar' ? 'الأحدث' : 'Newest' },
                  { value: 'oldest', label: lang === 'ar' ? 'الأقدم' : 'Oldest' },
                  { value: 'teams', label: lang === 'ar' ? 'الأكثر فرقاً' : 'Most Teams' },
                  { value: 'az', label: lang === 'ar' ? 'أ - ي' : 'A - Z' },
                ]}
              />
            ) : (
              <SortDropdown
                value={streamerSort}
                onChange={setStreamerSort}
                label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={gameFilter === 'lol-pc' ? '#c8aa6e' : gameFilter === 'valorant' ? '#ff4655' : '#38bdf8'}
                options={[
                  { value: 'az', label: lang === 'ar' ? 'أ - ي' : 'A - Z' },
                  { value: 'featured', label: lang === 'ar' ? 'الأشهر' : 'Popular' },
                  { value: 'live', label: lang === 'ar' ? 'مباشر' : 'LIVE' },
                ]}
              />
            )}
          </div>
        )}
      </div>

      {mode === 'streamers' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStreamersShowAll(true)}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
            style={{
              backgroundColor: streamersShowAll ? '#f59e0b' : 'var(--bg-surface)',
              color: streamersShowAll ? '#0b0e14' : 'var(--text-primary)',
            }}
          >
            {lang === 'ar' ? 'الكل' : 'All'}
          </button>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'أو اختر لعبة محددة:' : 'or pick a game:'}
          </span>
          <button
            type="button"
            onClick={() => setLiveOnly((v) => !v)}
            aria-pressed={liveOnly}
            className="ms-auto px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{
              backgroundColor: liveOnly ? '#dc2626' : 'var(--bg-surface)',
              color: liveOnly ? '#ffffff' : 'var(--text-primary)',
              border: liveOnly ? '1px solid #dc2626' : '1px solid var(--border-subtle)',
            }}
          >
            <span className={`w-2 h-2 rounded-full ${liveOnly ? 'bg-white' : 'bg-red-500'}`} />
            <span>{lang === 'ar' ? 'لايف الآن' : 'Live now'}</span>
            <bdi dir="ltr" className="font-display">{liveInScope}</bdi>
          </button>
        </div>
      )}

      {/* Game selector: compact text tabs, same language as the tournament strips */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        {(
          [
            {
              id: 'lol-pc' as const,
              title: 'LoL PC',
              liveMatches: matchCenter.live.filter((m) => m.game === 'lol-pc').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'lol-pc').length,
            },
            {
              id: 'wild-rift' as const,
              title: 'Wild Rift',
              liveMatches: 0,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'wild-rift').length,
            },
            {
              id: 'valorant' as const,
              title: 'VALORANT',
              liveMatches: matchCenter.live.filter((m) => m.game === 'valorant').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'valorant').length,
            },
          ] as const
        ).map((g) => {
          const active = !(mode === 'streamers' && streamersShowAll) && gameFilter === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                userPickedGameRef.current = true;
                setStreamersShowAll(false);
                setGameFilter(g.id);
              }}
              className="pb-1.5 flex items-baseline gap-2 cursor-pointer border-b-2 transition-colors"
              style={{
                borderColor: active ? 'var(--text-primary)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">{g.title}</span>
              {mode === 'esports' && g.liveMatches > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>
          );
        })}
      </div>

      {/* Scope / Platform Sub-Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        {mainTab === 'tournaments' && (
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
        )}
      </div>

      {/* TOURNAMENTS: CLEAN 3-GAME SEPARATED GOOGLE-SPORTS DASHBOARD */}
      {mainTab === 'tournaments' && (() => {
        const activeGame: 'lol-pc' | 'valorant' | 'wild-rift' = gameFilter;
        const gameColor =
          activeGame === 'lol-pc' ? '#c8aa6e' : activeGame === 'valorant' ? '#ff4655' : '#38bdf8';

        const gameTournaments = filteredTournaments.filter((t) => t.game === activeGame);
        // The list stands on its own now: a tournament's detail only appears when
        // its own route is open, never as a side panel that bloats the list.
        const activeTournament = gameTournaments.find((t) => t.id === selectedTournamentId) || null;

        const editionMatches = activeTournament?.matches || [];

        return (
          <div className="space-y-6">
            {/* Tournaments List + Edition Detail Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Clean Game Tournaments List */}
              <div className={activeTournament ? 'hidden' : 'lg:col-span-12 riot-panel overflow-hidden'}>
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

                <div
                  className={`${activeTournament ? 'max-h-[340px] lg:max-h-[640px] overflow-y-auto' : ''} divide-y`}
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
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
                            <div className="font-extrabold text-sm break-words">
                              {stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}
                            </div>
                            <div className="text-[11px] break-words" style={{ color: 'var(--text-secondary)' }}>
                              {t.winner}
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
                <div ref={tournamentDetailRef} className="lg:col-span-12 riot-panel p-6 sm:p-8 space-y-6 scroll-mt-24 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => {
                        setSelectedTournamentId('');
                        window.location.hash = `#/esports/tournaments/${activeGame}`;
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                    >
                      {lang === 'ar' ? '→ كل البطولات' : '← All tournaments'}
                    </button>
                    {(() => {
                      const today = new Date().toISOString().slice(0, 10);
                      const start = activeTournament.windowStart || '';
                      const end = activeTournament.windowEnd || '';
                      const state: 'live' | 'soon' | 'done' =
                        start && end && today >= start && today <= end ? 'live' : start > today ? 'soon' : 'done';
                      const label =
                        state === 'live'
                          ? lang === 'ar'
                            ? 'جارية الآن'
                            : 'Running now'
                          : state === 'soon'
                          ? lang === 'ar'
                            ? 'لم تبدأ بعد'
                            : 'Upcoming'
                          : lang === 'ar'
                          ? 'انتهت'
                          : 'Finished';
                      const color = state === 'live' ? '#22c55e' : state === 'soon' ? '#f59e0b' : 'var(--text-secondary)';
                      return (
                        <span
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold"
                          style={{ backgroundColor: 'var(--bg-muted)', color }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                  {(() => {
                    const compSlug = (t: TournamentRecord) => (t.editionKey || '').split('/').pop() || '';
                    // Every previous edition whose result is documented, from the first one on:
                    // an edition with no recorded champion is left out, not shown blank.
                    const documented = (t: TournamentRecord) => {
                      const winner = (t.winner || '').trim();
                      return winner !== '' && !/^(tbd|tba|unknown|—|-)$/i.test(winner);
                    };
                    const family = filteredTournaments
                      .filter(
                        (t) =>
                          t.game === activeTournament.game &&
                          compSlug(t) !== '' &&
                          compSlug(t) === compSlug(activeTournament) &&
                          t.id !== activeTournament.id &&
                          documented(t)
                      )
                      .sort((a, b) => Number(b.year) - Number(a.year));
                    if (family.length === 0) return null;
                    return (
                      <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
                        <button
                          onClick={() => setShowPastEditions((v) => !v)}
                          aria-expanded={showPastEditions}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: showPastEditions ? 'var(--gold)' : 'var(--bg-muted)',
                            color: showPastEditions ? '#090b0f' : 'var(--text-primary)',
                          }}
                        >
                          {lang === 'ar' ? 'البطولات السابقة' : 'Previous editions'}
                          <span className="opacity-70">{family.length}</span>
                        </button>
                        {showPastEditions && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {family.map((ed) => (
                              <button
                                key={ed.id}
                                onClick={() => {
                                  setShowPastEditions(false);
                                  selectTournament(ed.id);
                                }}
                                className="w-full text-start px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors hover:brightness-110"
                                style={{ backgroundColor: 'var(--bg-muted)' }}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span className="font-black text-xs shrink-0" style={{ color: gameColor }}>
                                    {ed.year}
                                  </span>
                                  <span className="text-xs font-bold truncate">
                                    {stripYearFromTitle(lang === 'ar' ? ed.nameAr : ed.nameEn)}
                                  </span>
                                </span>
                                <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                                  {ed.winner}
                                  {ed.score ? ` · ${ed.score}` : ''}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => openTeamOrCreator(activeTournament.winner, activeTournament.winnerLogo)}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        {activeTournament.winnerLogo ? (
                          <img loading="lazy" decoding="async"
                            src={activeTournament.winnerLogo}
                            alt={activeTournament.winner}
                            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#38bdf8]/50"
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
                            {activeTournament.location}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black leading-snug">
                          {stripYearFromTitle(lang === 'ar' ? activeTournament.nameAr : activeTournament.nameEn)}
                        </h2>
                        <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#38bdf8]">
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
                        className="px-4 py-2 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صفحة الفريق ←' : 'Team Profile →'}
                      </button>
                    </div>
                  </div>

                  {/* What is this tournament? Kept last on the page: the competition,
                      its state and its results come first. */}
                  <div className="space-y-1.5 order-last">
                    <div className="text-xs font-extrabold" style={{ color: gameColor }}>
                      {lang === 'ar' ? 'ما هي هذه البطولة؟' : 'About this Tournament'}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? activeTournament.notesAr : activeTournament.notesEn}
                    </p>
                  </div>

                  {/* Live enrichment from the free esports APIs (Riot Esports / VLR.gg) */}
                  <TournamentLiveDetail
                    descriptor={TOURNAMENT_API_MAP[activeTournament.id]}
                    lang={lang}
                    gameColor={gameColor}
                    curatedPrizePool={activeTournament.prizePool}
                    curatedTeamCount={activeTournament.teamsCount || activeTournament.participatingTeams.length}
                  />

                  {/* Matches Inside This Tournament (Football-App Style) */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: gameColor }}>
                      <Trophy className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'ar' ? 'المباريات والنتائج داخل البطولة:' : 'Matches & Scoreboard:'}
                      </span>
                    </div>

                    {editionMatches.length > 0 ? (
                      <div className="divide-y border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        {editionMatches.map((m) => (
                          <div
                            key={m.id}
                            className="py-2.5 min-h-[44px] grid grid-cols-[1fr_auto_1fr] items-center gap-3"
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <span className={`font-semibold text-xs break-words ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}>{m.team1}</span>
                              {m.score1 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score1}</span>
                              )}
                            </div>
                            <div className="shrink-0 min-w-[92px] text-center px-1">
                              <div className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? 'ضد' : 'vs'}
                              </div>
                              <div className="text-[10px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? m.stageAr : m.stageEn} • <bdi dir="ltr">{m.date}{m.timeCairo ? ` ${m.timeCairo}` : ''}</bdi>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              {m.score2 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score2}</span>
                              )}
                              <span className={`font-semibold text-xs break-words ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}>{m.team2}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : activeTournament.runnerUp ? (
                      <div
                        className="px-4 py-3 rounded-xl border flex items-center justify-between gap-3"
                        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex-1 text-end font-semibold text-xs sm:text-sm break-words" style={{ color: 'var(--brand-gold)' }}>
                          {activeTournament.winner}
                        </div>
                        <div className="shrink-0 px-3 text-center">
                          <bdi dir="ltr" className="font-display font-semibold text-base text-emerald-400">
                            {activeTournament.score || 'WIN'}
                          </bdi>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'النهائي' : 'Finals'}
                          </div>
                        </div>
                        <div className="flex-1 text-start font-semibold text-xs sm:text-sm break-words" style={{ color: 'var(--text-secondary)' }}>
                          {activeTournament.runnerUp}
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <span>
                          {lang === 'ar'
                            ? 'النتائج الكاملة للمباريات غير متاحة بعد لهذه النسخة.'
                            : 'Full match results are not available yet for this edition.'}
                        </span>
                        {activeTournament.lastVerified && (
                          <bdi dir="ltr" className="font-display text-[11px]">
                            Verified: {activeTournament.lastVerified}
                          </bdi>
                        )}
                      </div>
                    )}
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
                  <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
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
                          {player.country && <span className="text-base">{countryLabel(player.country, lang)}</span>}
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm flex items-center gap-1.5 break-words">
                              <span>{player.ign}</span>
                              {player.mvp && (
                                <span title="Finals MVP" className="text-[#38bdf8] inline-flex items-center">
                                  <Award className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] break-words" style={{ color: 'var(--text-secondary)' }}>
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
                    <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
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
                        <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
                          <Calendar className="w-4 h-4" />
                          <span>{lang === 'ar' ? 'تاريخ البطولة عبر السنوات' : 'Tournament History Across Years'}</span>
                        </div>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar' ? `الأحدث: ${latestEdition.year}` : `Latest: ${latestEdition.year}`}
                        </span>
                      </div>
                      <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        {seriesEditions.map((ed, idx) => {
                          const isCurrent = ed.id === activeTournament.id;
                          return (
                            <button
                              key={ed.id}
                              type="button"
                              onClick={() => selectTournament(ed.id)}
                              className="w-full px-4 py-3 min-h-[48px] text-start flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-white/5"
                              style={{
                                backgroundColor: isCurrent ? 'var(--bg-elevated)' : 'transparent',
                              }}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <bdi dir="ltr" className="font-display font-semibold text-sm" style={{ color: 'var(--accent-blue)' }}>{ed.year}</bdi>
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-semibold break-words">
                                    {ed.winner}
                                    {ed.runnerUp ? <span style={{ color: 'var(--text-secondary)' }}>{` ${lang === 'ar' ? 'ضد' : 'vs'} ${ed.runnerUp}`}</span> : ''}
                                  </div>
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                    {ed.location} {ed.windowStart ? `• ` : ''}{ed.windowStart ? <bdi dir="ltr">{ed.windowStart} – {ed.windowEnd || ''}</bdi> : null}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {ed.score && (
                                  <bdi dir="ltr" className="font-display font-semibold text-sm text-emerald-400">
                                    {ed.score}
                                  </bdi>
                                )}
                                {idx === 0 && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                                    {lang === 'ar' ? 'الأحدث' : 'Latest'}
                                  </span>
                                )}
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
          </div>
        );
      })()}

      {/* DEDICATED TEAMS DIRECTORY (/esports/teams) */}
      {mainTab === 'teams' && (() => {
        const gameTeams = filteredTeams.filter((tm) => tm.games.includes(gameFilter));
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <span>
                  {lang === 'ar'
                    ? `فرق ${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} (${gameTeams.length})`
                    : `${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} Teams (${gameTeams.length})`}
                </span>
              </h2>
            </div>
            {gameTeams.length > 0 ? (
              <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {gameTeams.map((team) => (
                  <div
                    key={team.id}
                    className="px-4 py-3.5 min-h-[56px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => openTeamOrCreator(team.name, team.avatarUrl)}
                      className="flex items-center gap-3.5 text-start cursor-pointer group min-w-0 flex-1"
                    >
                      {team.avatarUrl ? (
                        <img
                          src={team.avatarUrl}
                          alt={team.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center font-display font-semibold text-sm shrink-0" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--brand-gold)' }}>
                          {team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm group-hover:underline break-words">
                            {team.name}
                          </span>
                          {team.verified && <BadgeCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                          {valorantTeamHistoric(team.name) && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                              {lang === 'ar' ? 'تاريخي' : 'Historic'}
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] break-words" style={{ color: 'var(--text-secondary)' }}>
                          {countryLabel(team.country, lang)} • {lang === 'ar' ? team.roleBadgeAr : team.roleBadgeEn}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {team.platforms.map((p, idx) => (
                        <a
                          key={idx}
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${team.name} — ${p.platform}`}
                          className="px-3 py-1.5 min-h-[36px] rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-white/5 transition-colors"
                          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          {getPlatformIcon(p.platform)}
                          <span>{p.platform}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="riot-panel p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'لا توجد فرق مطابقة للبحث.' : 'No teams match your filter.'}
              </div>
            )}
          </div>
        );
      })()}

      {/* LIVE, UPCOMING & PAST RESULTS MATCH CENTER (FREE API) */}
      {mainTab === 'matches' && (() => {
        // Bracket slots without two real teams are not fixtures yet.
        const PLACEHOLDER_TEAM = /^(tbd|tba|tbc|-+|\?+)$/i;
        const isRealFixture = (m: EsportsMatchEntry) =>
          Boolean(m.team1 && m.team2) &&
          !PLACEHOLDER_TEAM.test(m.team1.trim()) &&
          !PLACEHOLDER_TEAM.test(m.team2.trim());
        const filterList = (list: EsportsMatchEntry[]) =>
          list.filter((m) => {
            if (!isRealFixture(m)) return false;
            if (m.game !== gameFilter) return false;
            if (!q) return true;
            return (
              m.team1.toLowerCase().includes(q) ||
              m.team2.toLowerCase().includes(q) ||
              m.event.toLowerCase().includes(q)
            );
          });

        // He follows MENA, Europe, Korea and China. Everything else stays on the
        // page, it just sits below those instead of being what he sees first.
        const OUR_REGION = /lec|emea|europe|vct emea|lck|korea|seoul|lpl|china|shanghai|chengdu|mena|middle east|resilience|gulf|saudi|egypt|arab|worlds|msi|masters|champions|first stand/i;
        const isOurRegion = (m: EsportsMatchEntry) => OUR_REGION.test(m.event || '');
        const ourRegionFirst = (a: EsportsMatchEntry, b: EsportsMatchEntry) =>
          Number(!isOurRegion(a)) - Number(!isOurRegion(b));

        const liveList = filterList(matchCenter.live);
        const upList = filterList(matchCenter.upcoming);
        const resList = filterList(matchCenter.results);
        const activeList = matchSubTab === 'live' ? liveList : matchSubTab === 'upcoming' ? upList : resList;

        // Only top up the live tab when something is actually live. With nothing
        // live, a block of upcoming matches under a Live tab reads as a broken
        // live state, so the tab shows an honest empty state instead.
        // The live tab never reads as a dead tab. With nothing live it carries a
        // short note and the next fixtures, so the tab still has something in it.
        const livePreview = matchSubTab === 'live' && upList.length > 0 && (liveList.length === 0 || liveList.length < 4);
        const upcomingPreview = livePreview
          ? [...upList].sort(ourRegionFirst).slice(0, liveList.length === 0 ? 6 : 8)
          : [];

        const renderRow = (m: EsportsMatchEntry) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMatch(m)}
            className="w-full py-2.5 text-start cursor-pointer hover:opacity-80 transition-opacity"
          >
            {/* Each side is one unit: crest and name sit a fixed 8px apart and the
                pair hugs the score, so a short name and a long name start at the
                same distance from the crest and the row stays symmetric. */}
            <div className="grid items-center gap-x-2 justify-center" style={{ gridTemplateColumns: '1fr auto 1fr' }}>
              <a
                href={teamProfileHash(m.team1, m.game)}
                className="flex items-center justify-end gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-end ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}
                >
                  {m.team1}
                </bdi>
                <TeamMark logo={m.team1Logo} name={m.team1} />
              </a>
              <div className="shrink-0 px-2 sm:px-3 text-center">
                {m.score1 !== undefined && m.score2 !== undefined ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">
                    {m.score1} <span style={{ color: 'var(--text-secondary)' }}>–</span> {m.score2}
                  </span>
                ) : (
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'ضد' : 'vs'}
                  </span>
                )}
              </div>
              <a
                href={teamProfileHash(m.team2, m.game)}
                className="flex items-center justify-start gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <TeamMark logo={m.team2Logo} name={m.team2} />
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-start ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}
                >
                  {m.team2}
                </bdi>
              </a>
            </div>
            <div className="flex flex-wrap items-baseline justify-center gap-x-2 mt-1 text-[10px] text-center" style={{ color: 'var(--text-secondary)' }}>
              {m.status === 'live' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              <bdi dir="auto" className="break-words">{m.event}</bdi>
              <bdi dir="ltr" className="shrink-0 tabular-nums">{m.timeLabel}</bdi>
            </div>
          </button>
        );

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              {[
                { id: 'live' as const, ar: 'مباشر', en: 'Live', dot: liveList.length > 0 },
                { id: 'upcoming' as const, ar: 'القادمة', en: 'Upcoming', dot: false },
                { id: 'results' as const, ar: 'النتائج', en: 'Results', dot: false },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMatchSubTab(t.id)}
                  className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] flex items-center gap-2 cursor-pointer border-b-2 transition-colors"
                  style={{
                    borderColor: matchSubTab === t.id ? 'var(--text-primary)' : 'transparent',
                    color: matchSubTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {t.dot && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  <span>{lang === 'ar' ? t.ar : t.en}</span>
                </button>
              ))}
            </div>

            {matchSubTab === 'live' && liveList.length > 0 && (
              <div className="flex items-center gap-2 pb-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#22c55e' }} />
              </div>
            )}

            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeList.filter(isOurRegion).map(renderRow)}
              {activeList.some((m) => !isOurRegion(m)) && activeList.some(isOurRegion) && (
                <div className="eyebrow-label pt-3 pb-1" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'مناطق تانية' : 'Other regions'}
                </div>
              )}
              {activeList.filter((m) => !isOurRegion(m)).map(renderRow)}
              {activeList.length === 0 && !livePreview && (
                <div className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  {matchSubTab === 'live'
                    ? lang === 'ar'
                      ? 'مفيش ماتشات شغالة دلوقتي'
                      : 'No matches are live right now.'
                    : lang === 'ar'
                    ? 'لا توجد مباريات هنا.'
                    : 'No matches here.'}
                </div>
              )}
            </div>

            {livePreview && (
              <div className="pt-1">
                <div className="eyebrow-label pb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {liveList.length === 0
                    ? lang === 'ar'
                      ? 'مفيش ماتشات شغالة دلوقتي — أقرب المباريات'
                      : 'Nothing is live right now. Next up:'
                    : lang === 'ar'
                    ? 'القادمة'
                    : 'Upcoming'}
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {upcomingPreview.map(renderRow)}
                </div>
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
                          backgroundColor:
                            selectedMatch.game === 'valorant'
                              ? 'rgba(255,70,85,0.15)'
                              : selectedMatch.game === 'wild-rift'
                                ? 'rgba(56,189,248,0.15)'
                                : 'rgba(200,170,110,0.15)',
                          color:
                            selectedMatch.game === 'valorant'
                              ? '#ff4655'
                              : selectedMatch.game === 'wild-rift'
                                ? '#38bdf8'
                                : '#c8aa6e',
                        }}
                      >
                        {selectedMatch.game === 'valorant'
                          ? 'VALORANT'
                          : selectedMatch.game === 'wild-rift'
                            ? 'Wild Rift'
                            : 'LoL Esports'}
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
                      <div className="text-xs font-bold text-[#0ac8b9]">{selectedMatch.mapInfo}</div>
                    )}
                  </div>

                  <div
                    className="p-5 rounded-2xl flex items-center justify-between gap-4"
                    style={{ backgroundColor: 'var(--bg-muted)' }}
                  >
                    <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                      <a
                        href={teamProfileHash(selectedMatch.team1, selectedMatch.game)}
                        className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                      >
                        <TeamMark logo={selectedMatch.team1Logo} name={selectedMatch.team1} size={48} />
                        <span className="font-black text-sm sm:text-base break-words w-full">{selectedMatch.team1}</span>
                      </a>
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
                      <a
                        href={teamProfileHash(selectedMatch.team2, selectedMatch.game)}
                        className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                      >
                        <TeamMark logo={selectedMatch.team2Logo} name={selectedMatch.team2} size={48} />
                        <span className="font-black text-sm sm:text-base break-words w-full">{selectedMatch.team2}</span>
                      </a>
                    </div>
                  </div>

                  {/* GRID series carry no external match page. A button that only
                      reloads this same list is worse than no button at all. */}
                  {/^https?:\/\//i.test(selectedMatch.url || '') && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={selectedMatch.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 rounded-full border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:border-[#38bdf8] transition-colors"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{lang === 'ar' ? 'صفحة المباراة الرسمية' : 'Official Match Page'}</span>
                      </a>
                    </div>
                  )}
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
          const kickPlatform = creator.platforms.find((p) => p.platform === 'Kick');
          const youtubePlatform = creator.platforms.find((p) => p.platform === 'YouTube');
          const twitchLogin = twitchSlugOf(twitchPlatform?.url);
          const kickLogin = kickSlugOf(kickPlatform?.url);
          const youtubeHandle = youtubeHandleOf(youtubePlatform?.url);
          const liveStream =
            (twitchLogin ? liveTwitchMap[twitchLogin] : undefined) ??
            (kickLogin ? liveKickMap[kickLogin] : undefined) ??
            (youtubeHandle ? liveYoutubeMap[youtubeHandle] : undefined);

          const isFavCreator = savedIds.includes(creator.id);
          const creatorGame = creator.games[0] || gameFilter;
          const profileHref = `#/streamers/${creatorGame}/${encodeURIComponent(creator.id)}`;
          return (
            <div
              key={creator.id}
              className="cv-auto riot-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative"
            >
              <a
                href={profileHref}
                onClick={(e) => {
                  e.preventDefault();
                  openTeamOrCreator(creator.name, creator.avatarUrl);
                }}
                className="flex items-center gap-3.5 text-start cursor-pointer group min-w-0 flex-1"
              >
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.name}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center font-display font-semibold text-base shrink-0 border"
                    style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--brand-gold)' }}
                  >
                    {creator.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-[15px] break-words group-hover:underline">
                      {creator.name}
                    </span>
                    {creator.verified && <BadgeCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                    {liveStream && (
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-semibold inline-flex items-center gap-1">
                        <span>LIVE</span>
                        {liveStream.viewerCount > 0 && (
                          <bdi dir="ltr" className="font-display">• {liveStream.viewerCount.toLocaleString()}</bdi>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                    {creator.handle} • {countryLabel(creator.country, lang)}
                  </div>
                  <p className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? creator.specialtyAr : creator.specialtyEn}
                  </p>
                </div>
              </a>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-1.5">
                  {creator.platforms.map((p, idx) => (
                    <span key={idx} className="inline-flex items-center" title={p.platform}>
                      {getPlatformIcon(p.platform)}
                    </span>
                  ))}
                </div>
                <a
                  href={profileHref}
                  onClick={(e) => {
                    e.preventDefault();
                    openTeamOrCreator(creator.name, creator.avatarUrl);
                  }}
                  className="px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/5 transition-colors"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-blue)' }}
                >
                  <span>{lang === 'ar' ? 'فتح القناة ←' : 'Open Profile →'}</span>
                </a>
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={() => onToggleSave(creator.id)}
                    aria-label={
                      isFavCreator
                        ? lang === 'ar' ? `إزالة ${creator.name} من المفضلة` : `Remove ${creator.name} from favorites`
                        : lang === 'ar' ? `إضافة ${creator.name} للمفضلة` : `Add ${creator.name} to favorites`
                    }
                    aria-pressed={isFavCreator}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFavCreator ? 'text-[#f59e0b] fill-[#f59e0b]' : 'text-slate-400'}`} />
                  </button>
                )}
              </div>
            </div>
          );
        };

        const creatorSections = (
          [
            {
              key: 'wild-rift' as const,
              titleAr: 'صناع محتوى Wild Rift',
              titleEn: 'Wild Rift Content Creators',
              color: '#38bdf8',
              items: filteredCreators.filter((c) => c.games.includes('wild-rift') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'lol-pc' as const,
              titleAr: 'صناع محتوى LoL PC',
              titleEn: 'League of Legends PC Creators',
              color: '#c8aa6e',
              items: filteredCreators.filter((c) => c.games.includes('lol-pc') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'valorant' as const,
              titleAr: 'صناع محتوى Valorant',
              titleEn: 'VALORANT Creators',
              color: '#ff4655',
              items: filteredCreators.filter((c) => c.games.includes('valorant') && (!liveOnly || isCreatorLive(c))),
            },
          ]
        ).filter((sec) => (mode === 'streamers' && streamersShowAll ? sec.items.length > 0 : sec.key === gameFilter && sec.items.length > 0));

        return (
          <div className="space-y-8">
            {creatorSections.map((sec) => (
              <section key={sec.key} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
import { SortDropdown } from './SortDropdown';
import { valorantRosterFor, valorantRosterMissing, valorantTeamHistoric, type ValorantRosterPlayer } from '../data/valorantData';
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
import { TOURNAMENT_API_MAP } from '../data/tournamentApiMap';
import { TournamentLiveDetail } from './TournamentLiveDetail';
import {
  type EsportsMatchCenterData,
  type EsportsMatchEntry,
  type LiveTwitchStreamInfo,
  fetchEsportsMatchCenter,
} from '../services/riotApi';
import type { CreatorProfile, Lang, StreamPlatform } from '../types';

// A crest on its own is unreadable on this page: a dark logo sinks into the
// backdrop and a light one glares. Every crest sits on the same light tile, so
// both read, and every team gets one size and one radius.
const TeamMark: React.FC<{ logo?: string; name: string; size?: number }> = ({ logo, name, size = 32 }) => {
  const [failed, setFailed] = React.useState(false);
  const initials = (name || '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  const showLogo = Boolean(logo) && !failed;
  return (
    <span
      className="shrink-0 inline-flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size / 4),
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: '#e7e7ea',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.45)',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          src={logo}
          alt={name}
          className="w-full h-full object-contain"
          // A pure white crest would vanish on a light tile, so every logo keeps
          // a thin dark contour; a black crest keeps the light tile behind it.
          style={{ filter: 'drop-shadow(0 0 1px rgba(0,0,0,0.55)) drop-shadow(0 1px 1px rgba(0,0,0,0.35))' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-black leading-none" style={{ color: '#3f3f46', fontSize: Math.round(size * 0.32) }}>
          {initials || '?'}
        </span>
      )}
    </span>
  );
};

interface CreatorsHubViewProps {
  mode?: 'esports' | 'streamers';
  initialTab?: 'tournaments' | 'teams' | 'matches';
  initialMatchSubTab?: 'live' | 'upcoming' | 'results';
  lang: Lang;
  creators: CreatorProfile[];
  searchQuery?: string;
  liveTwitchMap?: Record<string, LiveTwitchStreamInfo>;
  liveKickMap?: Record<string, LiveTwitchStreamInfo>;
  liveYoutubeMap?: Record<string, LiveTwitchStreamInfo>;
  lastSyncedAt?: string;
  onManualSync?: () => void;
  onAddCreator?: (creator: CreatorProfile) => void;
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onGameChange?: (game: 'wild-rift' | 'lol-pc' | 'valorant') => void;
}

interface ActiveTeamProfile {
  id?: string;
  // 'creator' marks a streamer/creator profile so copy never calls them a team.
  kind?: 'team' | 'creator';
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

function getTournamentSeriesPrefix(id: string): string {
  return id.replace(/-\d{4}(-[a-z]+)?$/i, '');
}

// Country flags are regional-indicator pairs that Windows Chrome does not draw,
// so they show as boxes or bare letters. Decorative emoji (trophy, globe) go too,
// so every row reads as plain country text.
const plainCountry = (value?: string) =>
  (value || '')
    .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

// English names for the Arabic country strings held in the data. Arabic mode keeps
// the data text untouched; English mode reads this map and falls back to the plain text.
const COUNTRY_EN: Record<string, string> = {
  'مصر': 'Egypt',
  'مصر / العالم العربي': 'Egypt / Arab World',
  'العالم العربي': 'Arab World',
  'عالمي': 'Global',
  'الإمارات / MENA': 'UAE / MENA',
  'السعودية': 'Saudi Arabia',
  'السعودية / MENA': 'Saudi Arabia / MENA',
  'هولندا': 'Netherlands',
  'هولندا / أمريكا': 'Netherlands / USA',
  'الولايات المتحدة': 'United States',
  'المملكة المتحدة': 'United Kingdom',
  'بريطانيا': 'Britain',
  'فرنسا': 'France',
  'ألمانيا': 'Germany',
  'إسبانيا': 'Spain',
  'إيطاليا': 'Italy',
  'السويد': 'Sweden',
  'بولندا': 'Poland',
  'سلوفينيا': 'Slovenia',
  'البرازيل': 'Brazil',
  'كندا': 'Canada',
  'الصين': 'China',
  'الصين / هونغ كونغ': 'China / Hong Kong',
  'كوريا الجنوبية': 'South Korea',
  'سنغافورة': 'Singapore',
};

const countryLabel = (value: string | undefined, lang: Lang) => {
  const plain = plainCountry(value);
  if (!plain) return '';
  if (lang === 'ar') return plain;
  return COUNTRY_EN[plain] || plain;
};

// Kick channel slugs live in the platform URL: https://kick.com/<slug>.
const kickSlugOf = (url?: string) => url?.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const twitchSlugOf = (url?: string) => url?.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const youtubeHandleOf = (url?: string) => (url?.includes('@') ? url.split('@')[1]?.split(/[/?#]/)[0]?.toLowerCase() : undefined);


// Tournament titles carry the edition year for routing and data, but the visible
// heading reads as the competition alone: the World Championship, MSI, LCK.
const stripYearFromTitle = (value: string) =>
  value
    .replace(/\(?\b(?:19|20)\d{2}\b\)?/g, '')
    .replace(/\(\s*Season\s*\)/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[–-]\s*$/, '')
    .trim();


// Team page results board: the last documented League of Legends series for this
// team, straight from the stored id map behind /api/team-profile. Renders nothing
// when the team has no verified data, so no empty or guessed rows reach the page.
const TeamResultsPanel: React.FC<{ name: string; lang: 'ar' | 'en' }> = ({ name, lang }) => {
  const [data, setData] = useState<{
    logo?: string;
    results: Array<{ date: string; tournament: string; opponent: string; score: string; win: boolean }>;
    next?: { date: string; tournament: string; opponent: string };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    // Profile names can carry a qualifier ("T1 (SK Telecom T1)"), so try the name
    // as given, then the leading token, and keep whichever returns verified rows.
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (alive && json?.ok && ((json.results || []).length > 0 || json.next)) {
            setData(json);
            setLoading(false);
            return;
          }
        } catch {
          /* try the next candidate */
        }
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [name]);

  if (loading) return null;
  if (!data || (data.results.length === 0 && !data.next)) return null;

  return (
    <div className="riot-panel p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
          {lang === 'ar' ? 'آخر النتائج' : 'Recent results'}
        </div>
        {data.next && (
          <div className="text-[11px] font-bold" style={{ color: 'var(--brand-gold)' }}>
            {lang === 'ar' ? 'القادم: ' : 'Next: '}
            <bdi dir="ltr">{data.next.date}</bdi> · {data.next.opponent}
          </div>
        )}
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {data.results.map((r, i) => (
          <div key={`${r.date}-${r.opponent}-${i}`} className="py-2 flex items-center gap-3">
            <span className="text-[11px] tabular-nums shrink-0 w-[76px]" style={{ color: 'var(--text-secondary)' }}>
              <bdi dir="ltr">{r.date}</bdi>
            </span>
            <span className="text-xs flex-1 min-w-0 truncate" style={{ color: 'var(--text-secondary)' }}>
              {r.tournament}
            </span>
            <span className="text-xs font-bold shrink-0 min-w-[110px] text-end">
              <bdi dir="ltr">{r.opponent}</bdi>
            </span>
            <span
              className="text-xs font-black tabular-nums shrink-0 min-w-[44px] text-center"
              style={{ color: r.win ? '#22c55e' : '#ef4444' }}
            >
              <bdi dir="ltr">{r.score}</bdi>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// One read of the team profile for the things the page frame needs: whether the
// Matches and Players tabs have anything to show, and the team's own crest.
function useTeamProfileMeta(name?: string): { hasHistory: boolean; hasRoster: boolean; logo?: string } {
  const [meta, setMeta] = useState<{ hasHistory: boolean; hasRoster: boolean; logo?: string }>({
    hasHistory: false,
    hasRoster: false,
  });
  useEffect(() => {
    if (!name) {
      setMeta({ hasHistory: false, hasRoster: false });
      return;
    }
    let alive = true;
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (!json?.ok) continue;
          if (alive) {
            setMeta({
              hasHistory: (json.results || []).length > 0 || Boolean(json.next),
              hasRoster: (json.roster || []).length > 0,
              logo: json.logo,
            });
          }
          return;
        } catch {
          /* try the next candidate */
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [name]);
  return meta;
}

// Role names as the site says them; GRID sends the LoL role keys.
// A team's page lives at #/esports/teams/<game>/profile/<slug>. The display name
// rides along in the query so a team outside the curated list still opens with its
// real name instead of a de-slugged approximation.
const teamProfileHash = (name: string, game: 'valorant' | 'lol-pc' | 'wild-rift'): string => {
  const clean = (name || '').trim();
  if (!clean) return '#/esports/teams';
  return `#/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

const ROLE_LABEL: Record<string, { ar: string; en: string }> = {
  top: { ar: 'توب', en: 'Top' },
  jungle: { ar: 'جانجل', en: 'Jungle' },
  mid: { ar: 'ميد', en: 'Mid' },
  bottom: { ar: 'بوت', en: 'Bot' },
  support: { ar: 'سبورت', en: 'Support' },
};

// One player card: portrait first, initials on the same footprint when the feed
// has no photo of that player, so the row never collapses or shows a stranger.
const PlayerCard: React.FC<{ name: string; role?: string; image?: string; lang: 'ar' | 'en' }> = ({ name, role, image, lang }) => {
  const [failed, setFailed] = useState(false);
  const show = Boolean(image) && !failed;
  const initials =
    (name || '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .slice(0, 2)
      .toUpperCase() || '?';
  const roleLabel = role ? ROLE_LABEL[role]?.[lang] || role : '';
  return (
    <div
      className="group relative rounded-2xl overflow-hidden"
      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{ background: 'linear-gradient(180deg, rgba(245,158,11,0.18) 0%, rgba(0,0,0,0) 72%)' }}
      >
        {show ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center font-black text-3xl" style={{ color: 'var(--text-secondary)', opacity: 0.45 }}>
            {initials}
          </div>
        )}
        {roleLabel && (
          <span
            className="absolute top-2 end-2 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider"
            style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: 'var(--brand-gold)' }}
          >
            {roleLabel}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.75))' }} />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="font-black text-sm truncate" style={{ color: '#fff' }}>
            {name}
          </div>
        </div>
      </div>
    </div>
  );
};


const RosterCard: React.FC<{ player: ValorantRosterPlayer; lang: 'ar' | 'en' }> = ({ player }) => {
  // The card carries the portrait and the name, nothing else: no platform badge,
  // no handle, no source line. Attribution lives on the privacy page instead.
  const initials =
    player.player
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .split(' ')
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || '?';
  return (
    <div className="group relative rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
      <div
        className="relative aspect-[4/5] overflow-hidden flex items-center justify-center"
        style={{ background: 'linear-gradient(180deg, rgba(245,158,11,0.16) 0%, rgba(0,0,0,0) 70%)' }}
      >
        {player.photo ? (
          <img src={player.photo} alt={player.player} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <span className="font-black text-3xl" style={{ color: 'var(--text-secondary)', opacity: 0.45 }}>{initials}</span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.75))' }} />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="font-black text-sm truncate" style={{ color: '#fff' }}>{player.player}</div>
        </div>
      </div>
    </div>
  );
};

const REGION_NAME: Record<string, { ar: string; en: string }> = {
  emea: { ar: 'أوروبا والشرق الأوسط', en: 'EMEA' },
  mena: { ar: 'الشرق الأوسط وشمال أفريقيا', en: 'MENA' },
  korea: { ar: 'كوريا', en: 'Korea' },
  china: { ar: 'الصين', en: 'China' },
};

// The roster as the player feed knows it, which is the only place a portrait can
// come from. Falls back to the curated roster names when the feed has none.
const TeamRosterPanel: React.FC<{
  name: string;
  game: string;
  lang: 'ar' | 'en';
  fallback: Array<{ ign: string; role?: string; realName?: string; country?: string; mvp?: boolean }>;
}> = ({ name, game, lang, fallback }) => {
  // VALORANT rosters come from the pulled file: the only source that also carries
  // each player's region, stream platform and the page the name came from. A team
  // the source could not cover shows no roster section rather than an empty one.
  if (game === 'valorant') {
    if (valorantRosterMissing(name)) return null;
    const pulled = valorantRosterFor(name);
    if (!pulled || (pulled.players || []).length === 0) return null;
    const region = pulled.region ? REGION_NAME[pulled.region] : undefined;
    const caption = [region ? (lang === 'ar' ? region.ar : region.en) : '', pulled.pulledOn || ''].filter(Boolean).join(' · ');
    return (
      <section data-team-tab="players" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{lang === 'ar' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
          </h2>
          <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{caption}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {pulled.players.map((player, idx) => (
            <RosterCard key={`${player.player}-${idx}`} player={player} lang={lang} />
          ))}
        </div>
        {pulled.incomplete && (
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'المصدر بيسرد الأسماء دي بس، ومش بيفصل الأساسيين عن الجهاز الفني.'
              : 'The source lists these names only; it does not separate starters from staff.'}
          </p>
        )}
      </section>
    );
  }
  const [roster, setRoster] = useState<Array<{ name: string; role?: string; image?: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const candidates = [name, name.split(/[(|]/)[0].trim()].filter((v, i, a) => v && a.indexOf(v) === i);
    (async () => {
      for (const candidate of candidates) {
        try {
          const res = await fetch(`/api/team-profile?name=${encodeURIComponent(candidate)}`);
          if (!res.ok) continue;
          const json = await res.json();
          if (alive && json?.ok && (json.roster || []).length > 0) {
            setRoster(json.roster);
            setLoading(false);
            return;
          }
        } catch {
          /* try the next candidate */
        }
      }
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [name]);

  if (loading) return null;

  const list =
    roster.length > 0
      ? roster
      : fallback.map((p) => ({ name: p.ign, role: p.role, image: undefined as string | undefined }));

  return (
    <section data-team-tab="players" className="space-y-4">
      <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
        <Users className="w-4 h-4" />
        <span>{lang === 'ar' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
      </h2>
      {list.length === 0 ? (
        <div className="riot-panel p-5">
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'مفيش تشكيلة مسجلة للفريق ده لحد دلوقتي.' : 'No roster recorded for this team yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {list.map((player, idx) => (
            <PlayerCard key={`${player.name}-${idx}`} name={player.name} role={player.role} image={player.image} lang={lang} />
          ))}
        </div>
      )}
    </section>
  );
};

export const CreatorsHubView: React.FC<CreatorsHubViewProps> = ({
  mode = 'esports',
  initialTab,
  initialMatchSubTab,
  lang,
  creators,
  searchQuery = '',
  liveTwitchMap = {},
  liveKickMap = {},
  liveYoutubeMap = {},
  savedIds = [],
  onToggleSave,
  onGameChange,
}) => {
  const [mainTab, setMainTab] = useState<'tournaments' | 'teams' | 'matches' | 'creators'>(() => {
    if (mode === 'streamers') return 'creators';
    if (initialTab) return initialTab;
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[1] === 'matches') return 'matches';
    if (parts[1] === 'teams') return 'teams';
    return 'tournaments';
  });

  React.useEffect(() => {
    if (mode === 'streamers') {
      setMainTab('creators');
    } else if (mainTab === 'creators') {
      setMainTab('tournaments');
    }
  }, [mode, mainTab]);
  const [matchSubTab, setMatchSubTab] = useState<'live' | 'upcoming' | 'results'>(initialMatchSubTab ?? 'live');
  const [liveOnly, setLiveOnly] = useState(false);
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

  React.useEffect(() => {
    const syncGameFromHash = () => {
      const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      const hashGame = mode === 'streamers' ? parts[1] : parts[2];
      if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
        setGameFilter(hashGame);
        setStreamersShowAll(false);
      }
    };
    window.addEventListener('hashchange', syncGameFromHash);
    return () => window.removeEventListener('hashchange', syncGameFromHash);
  }, [mode]);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'global' | 'mena' | 'regional'>('all');
  const [localEsportsSearch, setLocalEsportsSearch] = useState('');
  const [tournamentSort, setTournamentSort] = useState<'newest' | 'oldest' | 'teams' | 'az'>('newest');
  const [streamerSort, setStreamerSort] = useState<'az' | 'featured' | 'live'>('az');
  const [showPastEditions, setShowPastEditions] = useState(false);
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0] === 'esports' && parts[1] === 'tournaments' && parts[3] && parts[3] !== 'profile') {
      const found = TOURNAMENTS_DATA.find((t) => t.id === parts[3]);
      if (found) return found.id;
    }
    // No tournament in the route: the list stands alone, nothing is preselected.
    return '';
  });
  const [activeProfile, setActiveProfile] = useState<ActiveTeamProfile | null>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    let slug = '';
    if (mode === 'streamers' && parts[0] === 'streamers' && parts[2]) {
      slug = decodeURIComponent(parts[2]);
    } else if (mode === 'esports' && parts[0] === 'esports' && parts[3] === 'profile' && parts[4]) {
      slug = decodeURIComponent(parts[4]);
    }
    if (!slug) return null;
    const found = creators.find((c) => c.id.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase());
    if (!found) {
      // A team that is not in the curated list still gets a page: the name comes
      // from the link, and the crest, roster and history come from the API. Only
      // the curated text is missing, and the page already handles an empty bio.
      const rawHash = window.location.hash;
      const nameParam = rawHash.includes('?n=') ? decodeURIComponent(rawHash.split('?n=')[1] || '') : '';
      const displayName = (nameParam || slug.replace(/-/g, ' ')).trim();
      if (!displayName) return null;
      const routeGame = parts[2] === 'lol-pc' || parts[2] === 'valorant' || parts[2] === 'wild-rift' ? parts[2] : 'valorant';
      return {
        id: slug,
        kind: 'team',
        name: displayName,
        nameAr: displayName,
        bioAr: '',
        bioEn: '',
        games: [routeGame],
        platforms: [],
        tournaments: [],
      };
    }
    const relatedTournaments = TOURNAMENTS_DATA.filter(
      (t) =>
        t.winner.toLowerCase().includes(found.name.toLowerCase()) ||
        t.participatingTeams.some((pt) => pt.toLowerCase().includes(found.name.toLowerCase()))
    );
    return {
      id: found.id,
      kind: found.kind === 'team' ? 'team' : 'creator',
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
    };
  });
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);
  // The team page is split into four tabs; the sections stay mounted and one is
  // shown at a time, so switching tabs never re-fetches or re-lays-out the page.
  const [teamTab, setTeamTab] = useState<'overview' | 'matches' | 'tournaments' | 'players'>('overview');
  const teamMeta = useTeamProfileMeta(activeProfile?.name);
  const tournamentDetailRef = React.useRef<HTMLDivElement | null>(null);
  const scrollBeforeProfileRef = React.useRef<number>(0);

  const selectTournament = (id: string) => {
    setSelectedTournamentId(id);
    const t = TOURNAMENTS_DATA.find((item) => item.id === id);
    const targetGame = t?.game || gameFilter;
    const nextHash = `#/esports/tournaments/${targetGame}/${id}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        tournamentDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };
  const [selectedMatch, setSelectedMatch] = useState<EsportsMatchEntry | null>(null);
  const [matchCenter, setMatchCenter] = useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });

  React.useEffect(() => {
    let mounted = true;
    fetchEsportsMatchCenter().then((data) => {
      if (mounted) {
        setMatchCenter(data);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // A query typed on one list should not silently filter the next one. A leftover
  // search made a list that had matches look empty until the box was cleared.
  React.useEffect(() => {
    setLocalEsportsSearch('');
  }, [mode, mainTab, gameFilter]);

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
            kind: found.kind === 'team' ? 'team' : 'creator',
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
        const hashGame = parts[2];
        if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
          setGameFilter(hashGame);
        }
        if (parts[1] === 'matches') setMainTab('matches');
        else if (parts[1] === 'teams') setMainTab('teams');
        else if (parts[1] === 'tournaments') setMainTab('tournaments');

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
              kind: found.kind === 'team' ? 'team' : 'creator',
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

  // He follows MENA, Europe, Korea and China, so those come first in the list
  // defaults. Nothing is hidden; the rest simply sits below them.
  const regionRank = (value: string) => {
    const text = value || '';
    if (/مصر|السعودية|الإمارات|قطر|الكويت|البحرين|عمان|الأردن|المغرب|تونس|الجزائر|العراق|لبنان|mena|egypt|saudi|uae|qatar|kuwait|bahrain|oman|jordan|morocco|tunisia|algeria|iraq|lebanon/i.test(text)) return 0;
    if (/كوريا|korea/i.test(text)) return 1;
    if (/الصين|china/i.test(text)) return 2;
    if (/المملكة المتحدة|إسبانيا|فرنسا|ألمانيا|السويد|الدنمارك|بولندا|تركيا|روسيا|أوروبا|united kingdom|spain|france|germany|sweden|denmark|poland|turkey|russia|europe|portugal|italy|finland|norway|netherlands|belgium/i.test(text)) return 3;
    return 9;
  };
  const scopeRank = (scope: string) => {
    if (/mena/i.test(scope)) return 0;
    if (/world/i.test(scope)) return 1;
    if (/major/i.test(scope)) return 2;
    return 3;
  };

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
      if (tournamentSort === 'newest' || tournamentSort === 'oldest') {
        const rA = scopeRank(a.scope) * 10 + regionRank(`${a.location} ${a.nameEn}`);
        const rB = scopeRank(b.scope) * 10 + regionRank(`${b.location} ${b.nameEn}`);
        if (rA !== rB) return rA - rB;
      }
      if (tournamentSort === 'az') return a.nameEn.localeCompare(b.nameEn);
      if (tournamentSort === 'teams') return (b.teamsCount || b.participatingTeams.length) - (a.teamsCount || a.participatingTeams.length);
      const yA = parseInt(a.year, 10) || 2024;
      const yB = parseInt(b.year, 10) || 2024;
      return tournamentSort === 'oldest' ? yA - yB : yB - yA;
    });
  }, [gameFilter, scopeFilter, q, tournamentSort, savedIds]);

  // A creator counts as live when any platform we list for them reports a live
  // stream, using the same maps the cards already use.
  const isCreatorLive = React.useCallback(
    (c: CreatorProfile) => {
      const tw = c.platforms.find((p) => p.platform === 'Twitch');
      const kick = c.platforms.find((p) => p.platform === 'Kick');
      const yt = c.platforms.find((p) => p.platform === 'YouTube');
      const twSlug = twitchSlugOf(tw?.url);
      const kickSlug = kickSlugOf(kick?.url);
      const ytHandle = youtubeHandleOf(yt?.url);
      return Boolean(
        (twSlug && liveTwitchMap[twSlug]) ||
          (kickSlug && liveKickMap[kickSlug]) ||
          (ytHandle && liveYoutubeMap[ytHandle])
      );
    },
    [liveTwitchMap, liveKickMap, liveYoutubeMap]
  );

  // The live count follows the selected game tab, so the toggle reads the same
  // scope the grid shows.
  const liveInScope = useMemo(() => {
    const scope = creators.filter(
      (c) => c.kind !== 'team' && ((mode === 'streamers' && streamersShowAll) || c.games.includes(gameFilter))
    );
    return scope.filter(isCreatorLive).length;
  }, [creators, mode, streamersShowAll, gameFilter, isCreatorLive]);

  const filteredCreators = useMemo(() => {
    const list = creators.filter((c) => {
      if (c.kind === 'team') return false;
      const matchGame = (mode === 'streamers' && streamersShowAll) || c.games.includes(gameFilter);
      if (!matchGame) return false;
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
  }, [creators, gameFilter, streamersShowAll, mode, q, streamerSort, liveTwitchMap, savedIds]);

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
      const rA = regionRank(a.country);
      const rB = regionRank(b.country);
      if (rA !== rB) return rA - rB;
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
      // Open the profile on the game the visitor is already looking at. A VALORANT
      // team card used to land on its LoL roster because that was listed first.
      const targetGame = matchedCreator.games.includes(gameFilter) ? gameFilter : matchedCreator.games[0] || gameFilter;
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
        kind: matchedCreator.kind === 'team' ? 'team' : 'creator',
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
      kind: 'team',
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
    // Only the trophies this team actually lifted. A team does not care who else
    // won what, so a participation never reaches this page.
    const teamKey = activeProfile.name.toLowerCase().split(' (')[0].trim();
    const teamWins = activeProfile.tournaments.filter((t) => (t.winner || '').toLowerCase().includes(teamKey));
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10 sm:space-y-12">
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
            {copiedProfileLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-[#f59e0b]" />}
            <span>{copiedProfileLink ? (lang === 'ar' ? 'تم نسخ الرابط!' : 'Link Copied!') : (lang === 'ar' ? 'مشاركة البروفايل' : 'Share Profile')}</span>
          </button>
        </div>

        {/* Team / Creator Hero Banner */}
        <section
          className="relative overflow-hidden rounded-3xl p-6 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6"
          style={{
            background:
              'radial-gradient(120% 140% at 85% 0%, rgba(245,158,11,0.16) 0%, rgba(245,158,11,0.04) 42%, rgba(0,0,0,0) 72%), linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0))',
            border: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          <div className="flex items-center gap-5">
            {activeProfile.avatarUrl || teamMeta.logo ? (
              <img loading="lazy" decoding="async"
                src={activeProfile.avatarUrl || teamMeta.logo}
                alt={activeProfile.name}
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl object-contain shrink-0 p-2"
                style={{ backgroundColor: '#f4f4f5', boxShadow: '0 14px 34px -14px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(0,0,0,0.08)' }}
              />
            ) : (
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center font-display font-black text-2xl sm:text-3xl shrink-0"
                style={{ backgroundColor: 'rgba(245,158,11,0.14)', color: '#f5b942', boxShadow: 'inset 0 0 0 1px rgba(245,158,11,0.28)' }}
              >
                {activeProfile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.05]">
                  {activeProfile.name}
                </h1>
                {activeProfile.verified && <BadgeCheck className="w-5 h-5 text-[#f59e0b]" />}
                {(() => {
                  const historic = valorantTeamHistoric(activeProfile.name);
                  if (!historic) return null;
                  return (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                      {lang === 'ar'
                        ? `فريق تاريخي${historic.disbandedOn ? ` · انحل ${historic.disbandedOn}` : ''}`
                        : `Historic team${historic.disbandedOn ? ` · disbanded ${historic.disbandedOn}` : ''}`}
                    </span>
                  );
                })()}
              </div>
              <div className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                {activeProfile.handle ? `${activeProfile.handle} • ` : ''}
                {countryLabel(activeProfile.country, lang)}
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
            {(() => {
              const kick = activeProfile.platforms.find((p) => p.platform === 'Kick');
              const tw = activeProfile.platforms.find((p) => p.platform === 'Twitch');
              const yt = activeProfile.platforms.find((p) => p.platform === 'YouTube');
              const kickLive = liveKickMap[kickSlugOf(kick?.url) || ''];
              const twLive = liveTwitchMap[twitchSlugOf(tw?.url) || ''];
              const ytLive = liveYoutubeMap[youtubeHandleOf(yt?.url) || ''];
              const live = twLive ?? kickLive ?? ytLive;
              if (!live) return null;
              return (
                <span className="px-4 py-3 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  <span>{lang === 'ar' ? 'مباشر الآن' : 'LIVE NOW'}</span>
                  {live.viewerCount > 0 && (
                    <bdi dir="ltr" className="font-display">• {live.viewerCount.toLocaleString()}</bdi>
                  )}
                </span>
              );
            })()}
          </div>
        </section>

        {/* Tabs. One rule hides every panel that is not the active tab, so each
            section keeps its own layout when it is the one showing. */}
        <style>{`[data-team-tab]:not([data-team-tab="${teamTab}"]){display:none}`}</style>
        <nav
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
          aria-label={lang === 'ar' ? 'اقسام صفحة الفريق' : 'Team sections'}
        >
          {([
            ['overview', lang === 'ar' ? 'نظرة عامة' : 'Overview'],
            ...(teamMeta.hasHistory ? [['matches', lang === 'ar' ? 'الماتشات' : 'Matches']] : []),
            ...(activeProfile.kind === 'creator'
              ? activeProfile.tournaments.length > 0
                ? [['tournaments', lang === 'ar' ? 'البطولات' : 'Tournaments']]
                : []
              : teamWins.length > 0
              ? [['tournaments', lang === 'ar' ? 'البطولات' : 'Tournaments']]
              : []),
            ...(teamMeta.hasRoster || primaryRoster.length > 0
              ? [['players', lang === 'ar' ? 'اللاعيبة' : 'Players']]
              : []),
          ] as Array<[typeof teamTab, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTeamTab(key)}
              aria-selected={teamTab === key}
              className="relative shrink-0 px-3 sm:px-5 py-3.5 text-[13px] sm:text-sm font-extrabold cursor-pointer transition-colors"
              style={{ color: teamTab === key ? 'var(--brand-gold)' : 'var(--text-secondary)' }}
            >
              {label}
              {teamTab === key && (
                <span
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full"
                  style={{ backgroundColor: 'var(--brand-gold)' }}
                />
              )}
            </button>
          ))}
        </nav>

        {teamMeta.hasHistory && (
          <div data-team-tab="matches">
            <TeamResultsPanel name={activeProfile.name} lang={lang === 'ar' ? 'ar' : 'en'} />
          </div>
        )}

        {/* About */}
        <section data-team-tab="overview" className="space-y-2">
          <h2 className="text-base font-extrabold text-[#f59e0b]">
            {lang === 'ar'
              ? activeProfile.kind === 'creator'
                ? 'نبذة عن صانع المحتوى'
                : 'نبذة عن الفريق'
              : 'About'}
          </h2>
          <p className="text-sm leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? activeProfile.bioAr : activeProfile.bioEn}
          </p>
        </section>

        {/* Roster */}
        <TeamRosterPanel
          name={activeProfile.name}
          game={gameFilter}
          lang={lang === 'ar' ? 'ar' : 'en'}
          fallback={primaryRoster}
        />

        {/* Profile Quick Stats & Highlights (Prevents empty space on creator profiles) */}
        <section
          data-team-tab="overview"
          className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${activeProfile.kind === 'creator' ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}
        >
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الألعاب' : 'Games'}
            </div>
            <div className="font-black text-base">{activeProfile.games.map((g) => (g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'VALORANT')).join(' • ')}</div>
          </div>
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'المنصات الرسمية' : 'Official Channels'}
            </div>
            <div className="font-black text-base">{activeProfile.platforms.length}</div>
          </div>
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الدولة / الإقليم' : 'Region'}
            </div>
            <div className="font-black text-base">{countryLabel(activeProfile.country, lang) || 'Global'}</div>
          </div>
          {activeProfile.kind !== 'creator' && (
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'الألقاب' : 'Titles'}
            </div>
            {/* A team with no recorded win gets a neutral dash, not a zero that
                reads like a missing number. */}
            <div className="font-display font-black text-lg tabular-nums">
              {teamWins.length > 0 ? teamWins.length : '—'}
            </div>
          </div>
          )}
        </section>

        {/* Tournaments History */}
        {activeProfile.kind === 'creator' && activeProfile.tournaments.length > 0 ? (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'البطولات والإنجازات' : 'Tournaments & Achievements'}</span>
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeProfile.tournaments.map((t) => (
                <div key={t.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-base">{stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}</div>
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
        ) : activeProfile.kind === 'creator' ? (
          <section data-team-tab="tournaments" className="riot-panel p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-[#f59e0b] flex items-center gap-2">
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
                href={
                  activeProfile.platforms.find((p) => p.platform === 'YouTube')?.url ||
                  `https://www.youtube.com/results?search_query=${encodeURIComponent(activeProfile.name)}`
                }
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center gap-2"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                <Play className="w-3.5 h-3.5 text-red-400" />
                <span>{lang === 'ar' ? `قناة يوتيوب (${activeProfile.name})` : `${activeProfile.name} YouTube`}</span>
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
                <Copy className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span>{lang === 'ar' ? 'نسخ رابط الصفحة' : 'Copy Page URL'}</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Trophy cabinet: only what this team won, nothing else. */}
        {activeProfile.kind !== 'creator' && teamWins.length > 0 && (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'خزانة الألقاب' : 'Trophy Cabinet'}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {teamWins.map((t) => (
                <div
                  key={t.id}
                  className="relative overflow-hidden rounded-2xl p-4"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(245,158,11,0.20) 0%, rgba(245,158,11,0.03) 58%, rgba(0,0,0,0) 100%), var(--bg-surface)',
                    border: '1px solid rgba(245,158,11,0.32)',
                  }}
                >
                  <Trophy className="absolute -top-3 -end-3 w-20 h-20 pointer-events-none" style={{ color: '#f59e0b', opacity: 0.12 }} />
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black tracking-[0.18em]" style={{ color: 'var(--brand-gold)' }}>
                      {t.year}
                    </span>
                    <span className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(245,158,11,0.55), transparent)' }} />
                  </div>
                  <div className="font-extrabold text-[15px] leading-tight mt-2 relative">
                    {stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}
                  </div>
                  <div className="text-[11px] font-bold mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'اللقب' : 'Title'}
                  </div>
                </div>
              ))}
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
          <h1 className="text-[28px] sm:text-[40px] font-bold">
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى'
                : 'Content Creators'
              : mainTab === 'teams'
                ? lang === 'ar'
                  ? 'الفرق والمنظمات'
                  : 'Esports Teams'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'مباريات اليوم'
                    : "Today's Matches"
                  : lang === 'ar'
                    ? 'البطولات'
                    : 'Tournaments'}
          </h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'streamers'
              ? lang === 'ar'
                ? 'صناع المحتوى على YouTube و Twitch و Kick مفصولين حسب كل لعبة.'
                : 'YouTube, Twitch, and Kick creators separated by game.'
              : mainTab === 'teams'
                ? lang === 'ar'
                  ? 'دليل الفرق والمنظمات الاحترافية حسب اللعبة.'
                  : 'Directory of professional esports teams and organizations.'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'المباريات المباشرة والقادمة والنتائج السابقة لكل لعبة.'
                    : 'Live, upcoming, and past matches per game.'
                  : lang === 'ar'
                    ? 'البطولات العالمية والإقليمية مع سجل الإصدارات والنتائج الموثقة.'
                    : 'Global and regional tournaments with verified edition timelines.'}
          </p>
        </div>

        {/* Main Switcher (Esports only: Tournaments vs Teams vs Matches — No combined counter!) */}
        {mode === 'esports' && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl border self-start" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <a
              href={`#/esports/tournaments/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('tournaments');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'tournaments' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'tournaments' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Trophy className="w-4 h-4" />
              <span>{lang === 'ar' ? 'البطولات' : 'Tournaments'}</span>
            </a>
            <a
              href={`#/esports/teams/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('teams');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'teams' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'teams' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Users className="w-4 h-4" />
              <span>{lang === 'ar' ? 'الفرق' : 'Teams'}</span>
            </a>
            <a
              href={`#/esports/matches/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('matches');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors"
              style={{
                backgroundColor: mainTab === 'matches' ? 'var(--bg-elevated)' : 'transparent',
                color: mainTab === 'matches' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <Radio className={`w-4 h-4 ${matchCenter.live.filter((m) => m.game === gameFilter).length > 0 ? 'text-red-500' : ''}`} />
              <span>
                {lang === 'ar' ? 'المباريات' : 'Matches'}
                {matchCenter.live.filter((m) => m.game === gameFilter).length > 0
                  ? ` (${matchCenter.live.filter((m) => m.game === gameFilter).length} LIVE)`
                  : ''}
              </span>
            </a>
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
                  ? 'ابحث عن بطولة، أو فريق، أو لاعب...'
                  : 'Search tournament, team, or player (e.g. Anubis, Faker, T1)...'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'ابحث عن مباراة، فريق، أو بطولة...'
                    : 'Search match, team, or tournament...'
                  : mainTab === 'teams'
                    ? lang === 'ar'
                      ? 'ابحث عن فريق أو منظمة...'
                      : 'Search team or organization...'
                    : lang === 'ar'
                      ? 'ابحث عن صانع بث بالاسم أو اليوزر أو الدولة...'
                      : 'Search streamer by name, handle, or country...'
            }
            className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>

        {mainTab !== 'matches' && mainTab !== 'teams' && (
          <div className="flex items-center gap-2 shrink-0">
            {mainTab === 'tournaments' ? (
              <SortDropdown
                value={tournamentSort}
                onChange={setTournamentSort}
                label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={gameFilter === 'lol-pc' ? '#c8aa6e' : gameFilter === 'valorant' ? '#ff4655' : '#38bdf8'}
                options={[
                  { value: 'newest', label: lang === 'ar' ? 'الأحدث' : 'Newest' },
                  { value: 'oldest', label: lang === 'ar' ? 'الأقدم' : 'Oldest' },
                  { value: 'teams', label: lang === 'ar' ? 'الأكثر فرقاً' : 'Most Teams' },
                  { value: 'az', label: lang === 'ar' ? 'أ - ي' : 'A - Z' },
                ]}
              />
            ) : (
              <SortDropdown
                value={streamerSort}
                onChange={setStreamerSort}
                label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={gameFilter === 'lol-pc' ? '#c8aa6e' : gameFilter === 'valorant' ? '#ff4655' : '#38bdf8'}
                options={[
                  { value: 'az', label: lang === 'ar' ? 'أ - ي' : 'A - Z' },
                  { value: 'featured', label: lang === 'ar' ? 'الأشهر' : 'Popular' },
                  { value: 'live', label: lang === 'ar' ? 'مباشر' : 'LIVE' },
                ]}
              />
            )}
          </div>
        )}
      </div>

      {mode === 'streamers' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStreamersShowAll(true)}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
            style={{
              backgroundColor: streamersShowAll ? '#f59e0b' : 'var(--bg-surface)',
              color: streamersShowAll ? '#0b0e14' : 'var(--text-primary)',
            }}
          >
            {lang === 'ar' ? 'الكل' : 'All'}
          </button>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'أو اختر لعبة محددة:' : 'or pick a game:'}
          </span>
          <button
            type="button"
            onClick={() => setLiveOnly((v) => !v)}
            aria-pressed={liveOnly}
            className="ms-auto px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{
              backgroundColor: liveOnly ? '#dc2626' : 'var(--bg-surface)',
              color: liveOnly ? '#ffffff' : 'var(--text-primary)',
              border: liveOnly ? '1px solid #dc2626' : '1px solid var(--border-subtle)',
            }}
          >
            <span className={`w-2 h-2 rounded-full ${liveOnly ? 'bg-white' : 'bg-red-500'}`} />
            <span>{lang === 'ar' ? 'لايف الآن' : 'Live now'}</span>
            <bdi dir="ltr" className="font-display">{liveInScope}</bdi>
          </button>
        </div>
      )}

      {/* Game selector: compact text tabs, same language as the tournament strips */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        {(
          [
            {
              id: 'lol-pc' as const,
              title: 'LoL PC',
              liveMatches: matchCenter.live.filter((m) => m.game === 'lol-pc').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'lol-pc').length,
            },
            {
              id: 'wild-rift' as const,
              title: 'Wild Rift',
              liveMatches: 0,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'wild-rift').length,
            },
            {
              id: 'valorant' as const,
              title: 'VALORANT',
              liveMatches: matchCenter.live.filter((m) => m.game === 'valorant').length,
              totalTourneys: TOURNAMENTS_DATA.filter((t) => t.game === 'valorant').length,
            },
          ] as const
        ).map((g) => {
          const active = !(mode === 'streamers' && streamersShowAll) && gameFilter === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                userPickedGameRef.current = true;
                setStreamersShowAll(false);
                setGameFilter(g.id);
              }}
              className="pb-1.5 flex items-baseline gap-2 cursor-pointer border-b-2 transition-colors"
              style={{
                borderColor: active ? 'var(--text-primary)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">{g.title}</span>
              {mode === 'esports' && g.liveMatches > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
            </button>
          );
        })}
      </div>

      {/* Scope / Platform Sub-Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">

        {mainTab === 'tournaments' && (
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
        )}
      </div>

      {/* TOURNAMENTS: CLEAN 3-GAME SEPARATED GOOGLE-SPORTS DASHBOARD */}
      {mainTab === 'tournaments' && (() => {
        const activeGame: 'lol-pc' | 'valorant' | 'wild-rift' = gameFilter;
        const gameColor =
          activeGame === 'lol-pc' ? '#c8aa6e' : activeGame === 'valorant' ? '#ff4655' : '#38bdf8';

        const gameTournaments = filteredTournaments.filter((t) => t.game === activeGame);
        // The list stands on its own now: a tournament's detail only appears when
        // its own route is open, never as a side panel that bloats the list.
        const activeTournament = gameTournaments.find((t) => t.id === selectedTournamentId) || null;

        const editionMatches = activeTournament?.matches || [];

        return (
          <div className="space-y-6">
            {/* Tournaments List + Edition Detail Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Clean Game Tournaments List */}
              <div className={activeTournament ? 'hidden' : 'lg:col-span-12 riot-panel overflow-hidden'}>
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

                <div
                  className={`${activeTournament ? 'max-h-[340px] lg:max-h-[640px] overflow-y-auto' : ''} divide-y`}
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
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
                            <div className="font-extrabold text-sm break-words">
                              {stripYearFromTitle(lang === 'ar' ? t.nameAr : t.nameEn)}
                            </div>
                            <div className="text-[11px] break-words" style={{ color: 'var(--text-secondary)' }}>
                              {t.winner}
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
                <div ref={tournamentDetailRef} className="lg:col-span-12 riot-panel p-6 sm:p-8 space-y-6 scroll-mt-24 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={() => {
                        setSelectedTournamentId('');
                        window.location.hash = `#/esports/tournaments/${activeGame}`;
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                    >
                      {lang === 'ar' ? '→ كل البطولات' : '← All tournaments'}
                    </button>
                    {(() => {
                      const today = new Date().toISOString().slice(0, 10);
                      const start = activeTournament.windowStart || '';
                      const end = activeTournament.windowEnd || '';
                      const state: 'live' | 'soon' | 'done' =
                        start && end && today >= start && today <= end ? 'live' : start > today ? 'soon' : 'done';
                      const label =
                        state === 'live'
                          ? lang === 'ar'
                            ? 'جارية الآن'
                            : 'Running now'
                          : state === 'soon'
                          ? lang === 'ar'
                            ? 'لم تبدأ بعد'
                            : 'Upcoming'
                          : lang === 'ar'
                          ? 'انتهت'
                          : 'Finished';
                      const color = state === 'live' ? '#22c55e' : state === 'soon' ? '#f59e0b' : 'var(--text-secondary)';
                      return (
                        <span
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold"
                          style={{ backgroundColor: 'var(--bg-muted)', color }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                  {(() => {
                    const compSlug = (t: TournamentRecord) => (t.editionKey || '').split('/').pop() || '';
                    // Every previous edition whose result is documented, from the first one on:
                    // an edition with no recorded champion is left out, not shown blank.
                    const documented = (t: TournamentRecord) => {
                      const winner = (t.winner || '').trim();
                      return winner !== '' && !/^(tbd|tba|unknown|—|-)$/i.test(winner);
                    };
                    const family = filteredTournaments
                      .filter(
                        (t) =>
                          t.game === activeTournament.game &&
                          compSlug(t) !== '' &&
                          compSlug(t) === compSlug(activeTournament) &&
                          t.id !== activeTournament.id &&
                          documented(t)
                      )
                      .sort((a, b) => Number(b.year) - Number(a.year));
                    if (family.length === 0) return null;
                    return (
                      <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
                        <button
                          onClick={() => setShowPastEditions((v) => !v)}
                          aria-expanded={showPastEditions}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: showPastEditions ? 'var(--gold)' : 'var(--bg-muted)',
                            color: showPastEditions ? '#090b0f' : 'var(--text-primary)',
                          }}
                        >
                          {lang === 'ar' ? 'البطولات السابقة' : 'Previous editions'}
                          <span className="opacity-70">{family.length}</span>
                        </button>
                        {showPastEditions && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {family.map((ed) => (
                              <button
                                key={ed.id}
                                onClick={() => {
                                  setShowPastEditions(false);
                                  selectTournament(ed.id);
                                }}
                                className="w-full text-start px-3 py-2.5 rounded-lg flex items-center justify-between gap-3 cursor-pointer transition-colors hover:brightness-110"
                                style={{ backgroundColor: 'var(--bg-muted)' }}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span className="font-black text-xs shrink-0" style={{ color: gameColor }}>
                                    {ed.year}
                                  </span>
                                  <span className="text-xs font-bold truncate">
                                    {stripYearFromTitle(lang === 'ar' ? ed.nameAr : ed.nameEn)}
                                  </span>
                                </span>
                                <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                                  {ed.winner}
                                  {ed.score ? ` · ${ed.score}` : ''}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => openTeamOrCreator(activeTournament.winner, activeTournament.winnerLogo)}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        {activeTournament.winnerLogo ? (
                          <img loading="lazy" decoding="async"
                            src={activeTournament.winnerLogo}
                            alt={activeTournament.winner}
                            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#38bdf8]/50"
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
                            {activeTournament.location}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black leading-snug">
                          {stripYearFromTitle(lang === 'ar' ? activeTournament.nameAr : activeTournament.nameEn)}
                        </h2>
                        <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#38bdf8]">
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
                        className="px-4 py-2 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صفحة الفريق ←' : 'Team Profile →'}
                      </button>
                    </div>
                  </div>

                  {/* What is this tournament? Kept last on the page: the competition,
                      its state and its results come first. */}
                  <div className="space-y-1.5 order-last">
                    <div className="text-xs font-extrabold" style={{ color: gameColor }}>
                      {lang === 'ar' ? 'ما هي هذه البطولة؟' : 'About this Tournament'}
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? activeTournament.notesAr : activeTournament.notesEn}
                    </p>
                  </div>

                  {/* Live enrichment from the free esports APIs (Riot Esports / VLR.gg) */}
                  <TournamentLiveDetail
                    descriptor={TOURNAMENT_API_MAP[activeTournament.id]}
                    lang={lang}
                    gameColor={gameColor}
                    curatedPrizePool={activeTournament.prizePool}
                    curatedTeamCount={activeTournament.teamsCount || activeTournament.participatingTeams.length}
                  />

                  {/* Matches Inside This Tournament (Football-App Style) */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: gameColor }}>
                      <Trophy className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'ar' ? 'المباريات والنتائج داخل البطولة:' : 'Matches & Scoreboard:'}
                      </span>
                    </div>

                    {editionMatches.length > 0 ? (
                      <div className="divide-y border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        {editionMatches.map((m) => (
                          <div
                            key={m.id}
                            className="py-2.5 min-h-[44px] grid grid-cols-[1fr_auto_1fr] items-center gap-3"
                          >
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              <span className={`font-semibold text-xs break-words ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}>{m.team1}</span>
                              {m.score1 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score1}</span>
                              )}
                            </div>
                            <div className="shrink-0 min-w-[92px] text-center px-1">
                              <div className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? 'ضد' : 'vs'}
                              </div>
                              <div className="text-[10px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? m.stageAr : m.stageEn} • <bdi dir="ltr">{m.date}{m.timeCairo ? ` ${m.timeCairo}` : ''}</bdi>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 min-w-0">
                              {m.score2 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score2}</span>
                              )}
                              <span className={`font-semibold text-xs break-words ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}>{m.team2}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : activeTournament.runnerUp ? (
                      <div
                        className="px-4 py-3 rounded-xl border flex items-center justify-between gap-3"
                        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="flex-1 text-end font-semibold text-xs sm:text-sm break-words" style={{ color: 'var(--brand-gold)' }}>
                          {activeTournament.winner}
                        </div>
                        <div className="shrink-0 px-3 text-center">
                          <bdi dir="ltr" className="font-display font-semibold text-base text-emerald-400">
                            {activeTournament.score || 'WIN'}
                          </bdi>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? 'النهائي' : 'Finals'}
                          </div>
                        </div>
                        <div className="flex-1 text-start font-semibold text-xs sm:text-sm break-words" style={{ color: 'var(--text-secondary)' }}>
                          {activeTournament.runnerUp}
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <span>
                          {lang === 'ar'
                            ? 'النتائج الكاملة للمباريات غير متاحة بعد لهذه النسخة.'
                            : 'Full match results are not available yet for this edition.'}
                        </span>
                        {activeTournament.lastVerified && (
                          <bdi dir="ltr" className="font-display text-[11px]">
                            Verified: {activeTournament.lastVerified}
                          </bdi>
                        )}
                      </div>
                    )}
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
                  <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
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
                          {player.country && <span className="text-base">{countryLabel(player.country, lang)}</span>}
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm flex items-center gap-1.5 break-words">
                              <span>{player.ign}</span>
                              {player.mvp && (
                                <span title="Finals MVP" className="text-[#38bdf8] inline-flex items-center">
                                  <Award className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] break-words" style={{ color: 'var(--text-secondary)' }}>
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
                    <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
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
                        <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
                          <Calendar className="w-4 h-4" />
                          <span>{lang === 'ar' ? 'تاريخ البطولة عبر السنوات' : 'Tournament History Across Years'}</span>
                        </div>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar' ? `الأحدث: ${latestEdition.year}` : `Latest: ${latestEdition.year}`}
                        </span>
                      </div>
                      <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                        {seriesEditions.map((ed, idx) => {
                          const isCurrent = ed.id === activeTournament.id;
                          return (
                            <button
                              key={ed.id}
                              type="button"
                              onClick={() => selectTournament(ed.id)}
                              className="w-full px-4 py-3 min-h-[48px] text-start flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-colors hover:bg-white/5"
                              style={{
                                backgroundColor: isCurrent ? 'var(--bg-elevated)' : 'transparent',
                              }}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <bdi dir="ltr" className="font-display font-semibold text-sm" style={{ color: 'var(--accent-blue)' }}>{ed.year}</bdi>
                                <div className="min-w-0">
                                  <div className="text-xs sm:text-sm font-semibold break-words">
                                    {ed.winner}
                                    {ed.runnerUp ? <span style={{ color: 'var(--text-secondary)' }}>{` ${lang === 'ar' ? 'ضد' : 'vs'} ${ed.runnerUp}`}</span> : ''}
                                  </div>
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                    {ed.location} {ed.windowStart ? `• ` : ''}{ed.windowStart ? <bdi dir="ltr">{ed.windowStart} – {ed.windowEnd || ''}</bdi> : null}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {ed.score && (
                                  <bdi dir="ltr" className="font-display font-semibold text-sm text-emerald-400">
                                    {ed.score}
                                  </bdi>
                                )}
                                {idx === 0 && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-semibold">
                                    {lang === 'ar' ? 'الأحدث' : 'Latest'}
                                  </span>
                                )}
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
          </div>
        );
      })()}

      {/* DEDICATED TEAMS DIRECTORY (/esports/teams) */}
      {mainTab === 'teams' && (() => {
        const gameTeams = filteredTeams.filter((tm) => tm.games.includes(gameFilter));
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <Users className="w-5 h-5" style={{ color: 'var(--brand-gold)' }} />
                <span>
                  {lang === 'ar'
                    ? `فرق ${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} (${gameTeams.length})`
                    : `${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} Teams (${gameTeams.length})`}
                </span>
              </h2>
            </div>
            {gameTeams.length > 0 ? (
              <div className="riot-panel divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {gameTeams.map((team) => (
                  <div
                    key={team.id}
                    className="px-4 py-3.5 min-h-[56px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => openTeamOrCreator(team.name, team.avatarUrl)}
                      className="flex items-center gap-3.5 text-start cursor-pointer group min-w-0 flex-1"
                    >
                      {team.avatarUrl ? (
                        <img
                          src={team.avatarUrl}
                          alt={team.name}
                          loading="lazy"
                          className="w-10 h-10 rounded-lg object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center font-display font-semibold text-sm shrink-0" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--brand-gold)' }}>
                          {team.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-sm group-hover:underline break-words">
                            {team.name}
                          </span>
                          {team.verified && <BadgeCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                          {valorantTeamHistoric(team.name) && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                              {lang === 'ar' ? 'تاريخي' : 'Historic'}
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] break-words" style={{ color: 'var(--text-secondary)' }}>
                          {countryLabel(team.country, lang)} • {lang === 'ar' ? team.roleBadgeAr : team.roleBadgeEn}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {team.platforms.map((p, idx) => (
                        <a
                          key={idx}
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${team.name} — ${p.platform}`}
                          className="px-3 py-1.5 min-h-[36px] rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-white/5 transition-colors"
                          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                        >
                          {getPlatformIcon(p.platform)}
                          <span>{p.platform}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="riot-panel p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'لا توجد فرق مطابقة للبحث.' : 'No teams match your filter.'}
              </div>
            )}
          </div>
        );
      })()}

      {/* LIVE, UPCOMING & PAST RESULTS MATCH CENTER (FREE API) */}
      {mainTab === 'matches' && (() => {
        // Bracket slots without two real teams are not fixtures yet.
        const PLACEHOLDER_TEAM = /^(tbd|tba|tbc|-+|\?+)$/i;
        const isRealFixture = (m: EsportsMatchEntry) =>
          Boolean(m.team1 && m.team2) &&
          !PLACEHOLDER_TEAM.test(m.team1.trim()) &&
          !PLACEHOLDER_TEAM.test(m.team2.trim());
        const filterList = (list: EsportsMatchEntry[]) =>
          list.filter((m) => {
            if (!isRealFixture(m)) return false;
            if (m.game !== gameFilter) return false;
            if (!q) return true;
            return (
              m.team1.toLowerCase().includes(q) ||
              m.team2.toLowerCase().includes(q) ||
              m.event.toLowerCase().includes(q)
            );
          });

        // He follows MENA, Europe, Korea and China. Everything else stays on the
        // page, it just sits below those instead of being what he sees first.
        const OUR_REGION = /lec|emea|europe|vct emea|lck|korea|seoul|lpl|china|shanghai|chengdu|mena|middle east|resilience|gulf|saudi|egypt|arab|worlds|msi|masters|champions|first stand/i;
        const isOurRegion = (m: EsportsMatchEntry) => OUR_REGION.test(m.event || '');
        const ourRegionFirst = (a: EsportsMatchEntry, b: EsportsMatchEntry) =>
          Number(!isOurRegion(a)) - Number(!isOurRegion(b));

        const liveList = filterList(matchCenter.live);
        const upList = filterList(matchCenter.upcoming);
        const resList = filterList(matchCenter.results);
        const activeList = matchSubTab === 'live' ? liveList : matchSubTab === 'upcoming' ? upList : resList;

        // Only top up the live tab when something is actually live. With nothing
        // live, a block of upcoming matches under a Live tab reads as a broken
        // live state, so the tab shows an honest empty state instead.
        // The live tab never reads as a dead tab. With nothing live it carries a
        // short note and the next fixtures, so the tab still has something in it.
        const livePreview = matchSubTab === 'live' && upList.length > 0 && (liveList.length === 0 || liveList.length < 4);
        const upcomingPreview = livePreview
          ? [...upList].sort(ourRegionFirst).slice(0, liveList.length === 0 ? 6 : 8)
          : [];

        const renderRow = (m: EsportsMatchEntry) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMatch(m)}
            className="w-full py-2.5 text-start cursor-pointer hover:opacity-80 transition-opacity"
          >
            {/* Each side is one unit: crest and name sit a fixed 8px apart and the
                pair hugs the score, so a short name and a long name start at the
                same distance from the crest and the row stays symmetric. */}
            <div className="grid items-center gap-x-2 justify-center" style={{ gridTemplateColumns: '1fr auto 1fr' }}>
              <a
                href={teamProfileHash(m.team1, m.game)}
                className="flex items-center justify-end gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-end ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}
                >
                  {m.team1}
                </bdi>
                <TeamMark logo={m.team1Logo} name={m.team1} />
              </a>
              <div className="shrink-0 px-2 sm:px-3 text-center">
                {m.score1 !== undefined && m.score2 !== undefined ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">
                    {m.score1} <span style={{ color: 'var(--text-secondary)' }}>–</span> {m.score2}
                  </span>
                ) : (
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'ضد' : 'vs'}
                  </span>
                )}
              </div>
              <a
                href={teamProfileHash(m.team2, m.game)}
                className="flex items-center justify-start gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <TeamMark logo={m.team2Logo} name={m.team2} />
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-start ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}
                >
                  {m.team2}
                </bdi>
              </a>
            </div>
            <div className="flex flex-wrap items-baseline justify-center gap-x-2 mt-1 text-[10px] text-center" style={{ color: 'var(--text-secondary)' }}>
              {m.status === 'live' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              <bdi dir="auto" className="break-words">{m.event}</bdi>
              <bdi dir="ltr" className="shrink-0 tabular-nums">{m.timeLabel}</bdi>
            </div>
          </button>
        );

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              {[
                { id: 'live' as const, ar: 'مباشر', en: 'Live', dot: liveList.length > 0 },
                { id: 'upcoming' as const, ar: 'القادمة', en: 'Upcoming', dot: false },
                { id: 'results' as const, ar: 'النتائج', en: 'Results', dot: false },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMatchSubTab(t.id)}
                  className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] flex items-center gap-2 cursor-pointer border-b-2 transition-colors"
                  style={{
                    borderColor: matchSubTab === t.id ? 'var(--text-primary)' : 'transparent',
                    color: matchSubTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {t.dot && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  <span>{lang === 'ar' ? t.ar : t.en}</span>
                </button>
              ))}
            </div>

            {matchSubTab === 'live' && liveList.length > 0 && (
              <div className="flex items-center gap-2 pb-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#22c55e' }} />
              </div>
            )}

            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeList.filter(isOurRegion).map(renderRow)}
              {activeList.some((m) => !isOurRegion(m)) && activeList.some(isOurRegion) && (
                <div className="eyebrow-label pt-3 pb-1" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'مناطق تانية' : 'Other regions'}
                </div>
              )}
              {activeList.filter((m) => !isOurRegion(m)).map(renderRow)}
              {activeList.length === 0 && !livePreview && (
                <div className="py-10 text-center text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                  {matchSubTab === 'live'
                    ? lang === 'ar'
                      ? 'مفيش ماتشات شغالة دلوقتي'
                      : 'No matches are live right now.'
                    : lang === 'ar'
                    ? 'لا توجد مباريات هنا.'
                    : 'No matches here.'}
                </div>
              )}
            </div>

            {livePreview && (
              <div className="pt-1">
                <div className="eyebrow-label pb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {liveList.length === 0
                    ? lang === 'ar'
                      ? 'مفيش ماتشات شغالة دلوقتي — أقرب المباريات'
                      : 'Nothing is live right now. Next up:'
                    : lang === 'ar'
                    ? 'القادمة'
                    : 'Upcoming'}
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {upcomingPreview.map(renderRow)}
                </div>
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
                          backgroundColor:
                            selectedMatch.game === 'valorant'
                              ? 'rgba(255,70,85,0.15)'
                              : selectedMatch.game === 'wild-rift'
                                ? 'rgba(56,189,248,0.15)'
                                : 'rgba(200,170,110,0.15)',
                          color:
                            selectedMatch.game === 'valorant'
                              ? '#ff4655'
                              : selectedMatch.game === 'wild-rift'
                                ? '#38bdf8'
                                : '#c8aa6e',
                        }}
                      >
                        {selectedMatch.game === 'valorant'
                          ? 'VALORANT'
                          : selectedMatch.game === 'wild-rift'
                            ? 'Wild Rift'
                            : 'LoL Esports'}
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
                      <div className="text-xs font-bold text-[#0ac8b9]">{selectedMatch.mapInfo}</div>
                    )}
                  </div>

                  <div
                    className="p-5 rounded-2xl flex items-center justify-between gap-4"
                    style={{ backgroundColor: 'var(--bg-muted)' }}
                  >
                    <div className="flex-1 flex flex-col items-center text-center gap-2 min-w-0">
                      <a
                        href={teamProfileHash(selectedMatch.team1, selectedMatch.game)}
                        className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                      >
                        <TeamMark logo={selectedMatch.team1Logo} name={selectedMatch.team1} size={48} />
                        <span className="font-black text-sm sm:text-base break-words w-full">{selectedMatch.team1}</span>
                      </a>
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
                      <a
                        href={teamProfileHash(selectedMatch.team2, selectedMatch.game)}
                        className="flex flex-col items-center gap-2 min-w-0 transition-opacity hover:opacity-85"
                      >
                        <TeamMark logo={selectedMatch.team2Logo} name={selectedMatch.team2} size={48} />
                        <span className="font-black text-sm sm:text-base break-words w-full">{selectedMatch.team2}</span>
                      </a>
                    </div>
                  </div>

                  {/* GRID series carry no external match page. A button that only
                      reloads this same list is worse than no button at all. */}
                  {/^https?:\/\//i.test(selectedMatch.url || '') && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={selectedMatch.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 rounded-full border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:border-[#38bdf8] transition-colors"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{lang === 'ar' ? 'صفحة المباراة الرسمية' : 'Official Match Page'}</span>
                      </a>
                    </div>
                  )}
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
          const kickPlatform = creator.platforms.find((p) => p.platform === 'Kick');
          const youtubePlatform = creator.platforms.find((p) => p.platform === 'YouTube');
          const twitchLogin = twitchSlugOf(twitchPlatform?.url);
          const kickLogin = kickSlugOf(kickPlatform?.url);
          const youtubeHandle = youtubeHandleOf(youtubePlatform?.url);
          const liveStream =
            (twitchLogin ? liveTwitchMap[twitchLogin] : undefined) ??
            (kickLogin ? liveKickMap[kickLogin] : undefined) ??
            (youtubeHandle ? liveYoutubeMap[youtubeHandle] : undefined);

          const isFavCreator = savedIds.includes(creator.id);
          const creatorGame = creator.games[0] || gameFilter;
          const profileHref = `#/streamers/${creatorGame}/${encodeURIComponent(creator.id)}`;
          return (
            <div
              key={creator.id}
              className="cv-auto riot-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative"
            >
              <a
                href={profileHref}
                onClick={(e) => {
                  e.preventDefault();
                  openTeamOrCreator(creator.name, creator.avatarUrl);
                }}
                className="flex items-center gap-3.5 text-start cursor-pointer group min-w-0 flex-1"
              >
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.name}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center font-display font-semibold text-base shrink-0 border"
                    style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--brand-gold)' }}
                  >
                    {creator.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-[15px] break-words group-hover:underline">
                      {creator.name}
                    </span>
                    {creator.verified && <BadgeCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                    {liveStream && (
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-semibold inline-flex items-center gap-1">
                        <span>LIVE</span>
                        {liveStream.viewerCount > 0 && (
                          <bdi dir="ltr" className="font-display">• {liveStream.viewerCount.toLocaleString()}</bdi>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                    {creator.handle} • {countryLabel(creator.country, lang)}
                  </div>
                  <p className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? creator.specialtyAr : creator.specialtyEn}
                  </p>
                </div>
              </a>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center gap-1.5">
                  {creator.platforms.map((p, idx) => (
                    <span key={idx} className="inline-flex items-center" title={p.platform}>
                      {getPlatformIcon(p.platform)}
                    </span>
                  ))}
                </div>
                <a
                  href={profileHref}
                  onClick={(e) => {
                    e.preventDefault();
                    openTeamOrCreator(creator.name, creator.avatarUrl);
                  }}
                  className="px-3.5 py-2 min-h-[40px] rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/5 transition-colors"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-blue)' }}
                >
                  <span>{lang === 'ar' ? 'فتح القناة ←' : 'Open Profile →'}</span>
                </a>
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={() => onToggleSave(creator.id)}
                    aria-label={
                      isFavCreator
                        ? lang === 'ar' ? `إزالة ${creator.name} من المفضلة` : `Remove ${creator.name} from favorites`
                        : lang === 'ar' ? `إضافة ${creator.name} للمفضلة` : `Add ${creator.name} to favorites`
                    }
                    aria-pressed={isFavCreator}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFavCreator ? 'text-[#f59e0b] fill-[#f59e0b]' : 'text-slate-400'}`} />
                  </button>
                )}
              </div>
            </div>
          );
        };

        const creatorSections = (
          [
            {
              key: 'wild-rift' as const,
              titleAr: 'صناع محتوى Wild Rift',
              titleEn: 'Wild Rift Content Creators',
              color: '#38bdf8',
              items: filteredCreators.filter((c) => c.games.includes('wild-rift') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'lol-pc' as const,
              titleAr: 'صناع محتوى LoL PC',
              titleEn: 'League of Legends PC Creators',
              color: '#c8aa6e',
              items: filteredCreators.filter((c) => c.games.includes('lol-pc') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'valorant' as const,
              titleAr: 'صناع محتوى Valorant',
              titleEn: 'VALORANT Creators',
              color: '#ff4655',
              items: filteredCreators.filter((c) => c.games.includes('valorant') && (!liveOnly || isCreatorLive(c))),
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

                <div className="flex flex-col gap-3">
                  {sec.items.map(renderCreatorCard)}
                </div>
              </section>
            ))}

            {creatorSections.length === 0 && (
              <div className="riot-card p-8 text-center space-y-2">
                <div className="text-sm font-extrabold flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <span>
                    {liveOnly
                      ? lang === 'ar'
                        ? 'مفيش حد لايف دلوقتي في اللعبة دي.'
                        : 'Nobody is live in this game right now.'
                      : lang === 'ar'
                        ? 'لا يوجد صناع محتوى مطابقون للبحث الحالي.'
                        : 'No creators match your current filter.'}
                  </span>
                </div>
                {liveOnly && (
                  <button
                    type="button"
                    onClick={() => setLiveOnly(false)}
                    className="text-xs font-bold underline cursor-pointer"
                    style={{ color: 'var(--brand-gold)' }}
                  >
                    {lang === 'ar' ? 'عرض كل صناع المحتوى' : 'Show all creators'}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
};

// build trigger: rebuild after the team board commit
