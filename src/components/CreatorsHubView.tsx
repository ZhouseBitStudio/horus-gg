import { getBrowserUnlockGuide, subscribeToFavoriteLivePush, unsubscribeFromLivePush } from '../utils/pushClient';
import { getRouteParts, getRouteQueryParam, navigateRoute } from '../utils/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { SortDropdown } from './SortDropdown';
import { BrandMark, type BrandMarkName } from './GameBrandIcon';
import {
  HorusMatchesIcon,
  HorusTeamsIcon,
  HorusTournamentsIcon,
} from './HorusNavIcons';
import { t3 } from '../utils/i18n';
import { valorantRosterFor, valorantRosterMissing, valorantTeamHistoric, type ValorantRosterPlayer } from '../data/valorantData';
import { useTeamAccent } from '../data/crestAccent';
import { crestUrlForTeam } from '../data/teamCrests';
import { historicLolTeam, hasNoCurrentSide } from '../data/historicTeams';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Bell,
  BellOff,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Heart,
  Search,
  Share2,
  Trophy,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { seriesScore } from '../utils/matchState';
import { GRID_MARK } from './gridMark';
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
import { matchesSearch } from '../utils/searchMatch';

// Worlds is one tournament series: use a centered crop of its official event
// emblem so the year-specific wordmark never becomes the tournament title.
const WORLDS_EVENT_MARK_URL = 'https://cdn.sanity.io/images/dsfx7636/news_live/5acc6d8e824f7ca76b4b9cf1f4b5e3b064916d1f-1920x1080.jpg?w=640&fit=crop&auto=format&q=80';

const WorldsTournamentMark: React.FC<{ size: number }> = ({ size }) => (
  <span
    className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg p-1"
    style={{ width: size, height: size, backgroundColor: '#ffffff', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)' }}
  >
    <img src={WORLDS_EVENT_MARK_URL} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-contain object-center" />
  </span>
);

function safeDecodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// A crest on its own is unreadable on this page: a dark logo sinks into the
// backdrop and a light one glares. Every crest sits on the same light tile, so
// both read, and every team gets one size and one radius.
const TeamMark: React.FC<{ logo?: string; name: string; size?: number; decorative?: boolean }> = ({ logo, name, size = 32, decorative = false }) => {
  const [failed, setFailed] = React.useState(false);
  const resolvedLogo = logo || crestUrlForTeam(name);
  React.useEffect(() => {
    setFailed(false);
  }, [resolvedLogo]);
  const initials = (name || '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
  const showLogo = Boolean(resolvedLogo) && !failed;
  return (
    <span
      className="shrink-0 inline-flex items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size / 4),
        padding: Math.max(3, Math.round(size * 0.1)),
        backgroundColor: 'rgba(100, 116, 139, 0.34)',
        boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.14)',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          src={resolvedLogo}
          alt={decorative ? '' : name}
          className="w-full h-full object-contain"
          // A pure white crest would vanish on a light tile, so every logo keeps
          // a thin dark contour; a black crest keeps the light tile behind it.
          style={{ filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.35))' }}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-black leading-none" style={{ color: '#0f172a', fontSize: Math.round(size * 0.32) }}>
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
  notifyCreatorIds?: string[];
  onSetNotifyCreator?: (id: string, enable: boolean) => void;
  onGameChange?: (game: 'all' | 'wild-rift' | 'lol-pc' | 'valorant') => void;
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

function getTournamentSeriesKey(tournament: TournamentRecord): string {
  const idPrefix = tournament.id.replace(/-\d{4}(?:-[a-z0-9]+)?$/i, '');
  return `${tournament.game}:${tournament.seriesKey || idPrefix}`;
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
  'أوروبا': 'Europe',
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
  if (lang !== 'en') return plain;
  return COUNTRY_EN[plain] || plain;
};

// Kick channel slugs live in the platform URL: https://kick.com/<slug>.
const kickSlugOf = (url?: string) => url?.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const twitchSlugOf = (url?: string) => url?.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
const youtubeHandleOf = (url?: string) => (url?.includes('@') ? url.split('@')[1]?.split(/[/?#]/)[0]?.toLowerCase() : undefined);


// Tournament titles carry the edition year for routing and data, but the visible
// heading reads as the competition alone: the World Championship, MSI, LCK.
// A fixture within the next day counts down instead of only stating a clock, and
// a completed match with no recorded score says so rather than reading as a draw
// of nothing. Both are derived from the feed, never invented.
const countdownLabel = (startsAt: string | undefined, lang: 'ar' | 'en' | 'eg') => {
  if (!startsAt) return '';
  const ms = new Date(startsAt).getTime() - Date.now();
  if (!Number.isFinite(ms) || ms <= 0 || ms > 24 * 3600 * 1000) return '';
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (lang !== 'en') {
    if (h > 0) return `بعد ${h} س ${m ? `${m} د` : ''}`.trim();
    return `بعد ${m} د`;
  }
  if (h > 0) return `in ${h}h${m ? ` ${m}m` : ''}`;
  return `in ${m}m`;
};

// A past meeting is a date, not a kickoff: the feed's completed rows carry a
// midnight clock that was never a real start time, so the clock is not shown.
const dateOnlyLabel = (value: string) => {
  const parts = String(value || '').split(', ');
  return parts.length >= 3 ? `${parts[0]}, ${parts[1]}` : parts[0] || '';
};

export const stripYearFromTitle = (value: string) =>
  value
    // The year only. Taking the brackets with it left titles reading
    // "(Arabian League" with nothing closing them.
    .replace(/\s*\b(?:19|20)\d{2}\b\s*/g, ' ')
    .replace(/\(\s*Season\s*\)/gi, '')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[–-]\s*$/, '')
    // A conjunction whose second half was a year ("Cup 2021 و2022") is left
    // dangling once the years go, so the title reads as cut off. Drop it.
    .replace(/\s+و\s*$/, '')
    .replace(/\s+(?:and|&)\s*$/i, '')
    .trim()
    // Whatever the input shape, never render a bracket that opens and does not
    // close: the visible title is worse than the extra character.
    .replace(/\(([^()]*)$/, '$1')
    .replace(/\)([^()]*)\)/g, '$1)');

function tournamentTitleForLanguage(tournament: TournamentRecord, lang: Lang): string {
  const localized = stripYearFromTitle(lang !== 'en' ? tournament.nameAr : tournament.nameEn);
  if (lang === 'en') return localized;
  // Arabic card titles should not break an optional English alias onto a second
  // line. Keep the Arabic title as one writing system; use English only when the
  // record has no Arabic wording at all.
  const arabicTitle = localized
    .replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return /[\u0600-\u06FF]/.test(arabicTitle) ? arabicTitle : stripYearFromTitle(tournament.nameEn);
}


// Team page results board: the last documented League of Legends series for this
// team, straight from the stored id map behind /api/team-profile. Renders nothing
// when the team has no verified data, so no empty or guessed rows reach the page.
const TeamResultsPanel: React.FC<{ name: string; lang: 'ar' | 'en' | 'eg' }> = ({ name, lang }) => {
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
          {lang !== 'en' ? 'آخر النتائج' : 'Recent results'}
        </div>
        {data.next && (
          <div className="text-[11px] font-bold" style={{ color: 'var(--brand-gold)' }}>
            {lang !== 'en' ? 'القادم: ' : 'Next: '}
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
  if (!clean) return '/esports/teams';
  return `/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

// A player with no usable photo still gets a designed card: the initials large and
// confident in white on the team's own colour, with the team crest held quietly
// behind them. Not a grey placeholder: the tone belongs to the card.
const InitialsFace: React.FC<{ initials: string; crest?: string }> = ({ initials, crest }) => (
  <div className="absolute inset-x-0 top-0 bottom-[17%] flex items-center justify-center overflow-hidden">
    {crest && (
      <img
        src={crest}
        alt=""
        aria-hidden
        className="absolute w-[42%] h-[42%] object-contain pointer-events-none select-none"
        style={{ opacity: 0.08, filter: 'brightness(0) invert(1)' }}
      />
    )}
    <span
      className="relative font-black leading-none"
      style={{ color: '#ffffff', fontSize: '3.4rem', letterSpacing: '-0.03em', textShadow: '0 2px 16px rgba(0,0,0,0.25)' }}
    >
      {initials}
    </span>
  </div>
);

// One player card: portrait first, initials on the same footprint when the feed
// has no photo of that player, so the row never collapses or shows a stranger.
// A player's name on a roster opens their page. The page is built from the roster
// data we already hold, so the link needs the team and the game alongside the name.
const playerHash = (name: string, team: string, game: string) =>
  `/player?game=${encodeURIComponent(game)}&team=${encodeURIComponent(team)}&name=${encodeURIComponent(name)}`;

const PlayerCard: React.FC<{ name: string; role?: string; image?: string; lang: 'ar' | 'en' | 'eg'; accent?: string; crest?: string; href?: string }> = ({ name, image, crest, href }) => {
  const [failed, setFailed] = useState(false);
  const show = Boolean(image) && !failed;
  const initials =
    (name || '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .slice(0, 2)
      .toUpperCase() || '?';
  return (
    <a
      href={href || undefined}
      className="group relative rounded-xl overflow-hidden block transition-colors border hover:border-[var(--brand-gold)]/50"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{ backgroundColor: 'var(--bg-muted)' }}
      >
        {show ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
            onError={() => setFailed(true)}
          />
        ) : (
          <InitialsFace initials={initials} crest={crest} />
        )}
        <div
          className="absolute inset-x-0 bottom-0 pt-8 pb-2.5 px-3"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(9,12,17,0.88) 70%, rgba(9,12,17,0.96) 100%)',
          }}
        >
          <div className="font-black text-sm truncate text-white group-hover:text-[var(--brand-gold)] transition-colors">
            {name}
          </div>
        </div>
      </div>
    </a>
  );
};


const RosterCard: React.FC<{ player: ValorantRosterPlayer; lang: 'ar' | 'en' | 'eg'; accent?: string; crest?: string; href?: string }> = ({ player, crest, href }) => {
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
    <a
      href={href || undefined}
      className="group relative rounded-xl overflow-hidden block transition-colors border hover:border-[var(--brand-gold)]/50"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
    >
      <div
        className="relative aspect-[4/5] overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-muted)' }}
      >
        {player.photo ? (
          <img
            src={player.photo}
            alt={player.player}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <InitialsFace initials={initials} crest={crest} />
        )}
        <div
          className="absolute inset-x-0 bottom-0 pt-8 pb-2.5 px-3"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(9,12,17,0.88) 70%, rgba(9,12,17,0.96) 100%)',
          }}
        >
          <div className="font-black text-sm truncate text-white group-hover:text-[var(--brand-gold)] transition-colors">
            {player.player}
          </div>
        </div>
      </div>
    </a>
  );
};

const REGION_NAME: Record<string, { ar: string; en: string }> = {
  emea: { ar: 'أوروبا والشرق الأوسط', en: 'EMEA' },
  mena: { ar: 'الشرق الأوسط وشمال أفريقيا', en: 'MENA' },
  korea: { ar: 'كوريا', en: 'Korea' },
  china: { ar: 'الصين', en: 'China' },
};

const TEAM_TITLE_ALIASES: Record<string, string> = {
  'sk telecom t1': 't1',
  'skt t1': 't1',
  'gen g': 'gen g esports',
  'geng': 'gen g esports',
  'samsung galaxy': 'gen g esports',
  'samsung white': 'gen g esports',
  'damwon gaming': 'dplus kia',
  'dwg kia': 'dplus kia',
  'edg': 'edward gaming',
  'edward gaming (edg)': 'edward gaming',
  'blg': 'bilibili gaming',
  'bilibili gaming (blg)': 'bilibili gaming',
  'geekay': 'geekay esports',
  'nigma galaxy': 'nigma galaxy mena',
  'kiwoom drx': 'drx',
};

function normalizeTeamTitleName(value: string): string {
  const normalized = value
    .toLocaleLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
  return TEAM_TITLE_ALIASES[normalized] || normalized;
}

function tournamentHasTeamChampion(winner: string, teamName: string): boolean {
  const target = normalizeTeamTitleName(teamName);
  return winner
    .split(/\s*(?:\/|&|\+|;|\band\b)\s*/i)
    .some((champion) => normalizeTeamTitleName(champion) === target);
}

function tournamentTitleCountForTeam(tournament: TournamentRecord, teamName: string): number {
  if (tournament.championTitleCounts) {
    return tournament.championTitleCounts.find((entry) =>
      normalizeTeamTitleName(entry.team) === normalizeTeamTitleName(teamName),
    )?.count || 0;
  }
  return tournamentHasTeamChampion(tournament.winner || '', teamName) ? tournament.titleCount || 1 : 0;
}

function tournamentChampionLabel(tournament: TournamentRecord, teamName: string, lang: 'ar' | 'en' | 'eg'): string {
  const record = tournament.championTitleCounts?.find((entry) =>
    normalizeTeamTitleName(entry.team) === normalizeTeamTitleName(teamName),
  );
  const label = lang !== 'en' ? record?.labelAr || tournament.nameAr : record?.labelEn || tournament.nameEn;
  if (lang === 'en') return stripYearFromTitle(label);
  const arabicLabel = stripYearFromTitle(label).replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').trim();
  return /[\u0600-\u06FF]/.test(arabicLabel) ? arabicLabel : stripYearFromTitle(label);
}

// The roster as the player feed knows it, which is the only place a portrait can
// come from. Falls back to the curated roster names when the feed has none.
const TeamRosterPanel: React.FC<{
  name: string;
  game: string;
  lang: 'ar' | 'en' | 'eg';
  fallback: Array<{ ign: string; role?: string; realName?: string; country?: string; mvp?: boolean }>;
}> = ({ name, game, lang, fallback }) => {
  // The card colour is read from the team's own crest and lifted to a bold version
  // of it, so no team depends on a hand-kept colour list.
  const accent = useTeamAccent(name, crestUrlForTeam(name));
  const [roster, setRoster] = useState<Array<{ name: string; role?: string; image?: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (game === 'valorant') {
      setLoading(false);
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
  }, [game, name]);

  // VALORANT rosters come from the pulled file: the only source that also carries
  // each player's region, stream platform and the page the name came from. A team
  // the source could not cover shows no roster section rather than an empty one.
  if (game === 'valorant') {
    if (valorantRosterMissing(name)) return null;
    const pulled = valorantRosterFor(name);
    if (!pulled || (pulled.players || []).length === 0) return null;
    const region = pulled.region ? REGION_NAME[pulled.region] : undefined;
    const caption = [region ? (lang !== 'en' ? region.ar : region.en) : '', pulled.pulledOn || ''].filter(Boolean).join(' · ');
    return (
      <section data-team-tab="players" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-extrabold text-[var(--amber-text)] flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{lang !== 'en' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
          </h2>
          <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{caption}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {pulled.players.map((player, idx) => (
            <RosterCard key={`${player.player}-${idx}`} player={player} lang={lang} accent={accent} crest={crestUrlForTeam(name)} href={playerHash(player.player, name, 'valorant')} />
          ))}
        </div>
        {pulled.incomplete && (
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'المصدر بيسرد الأسماء دي بس، ومش بيفصل الأساسيين عن الجهاز الفني.'
              : 'The source lists these names only; it does not separate starters from staff.'}
          </p>
        )}
      </section>
    );
  }
  if (loading) return null;

  // A team with no current side shows nothing where a roster would be, even when a
  // feed still serves a stale five for it.
  if (hasNoCurrentSide(name)) return null;

  const list =
    roster.length > 0
      ? roster
      : fallback.map((p) => ({ name: p.ign, role: p.role, image: undefined as string | undefined }));

  return (
    <section data-team-tab="players" className="space-y-4">
      <h2 className="text-base font-extrabold text-[var(--amber-text)] flex items-center gap-2">
        <Users className="w-4 h-4" />
        <span>{lang !== 'en' ? 'تشكيلة اللاعبين' : 'Team Roster'}</span>
      </h2>
      {list.length === 0 ? (
        <div className="riot-panel p-5">
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'مفيش تشكيلة مسجلة للفريق ده لحد دلوقتي.' : 'No roster recorded for this team yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {list.map((player, idx) => (
            <PlayerCard key={`${player.name}-${idx}`} name={player.name} role={player.role} image={player.image} lang={lang} accent={accent} crest={crestUrlForTeam(name)} href={playerHash(player.name, name, game)} />
          ))}
        </div>
      )}
    </section>
  );
};

const normalizePlayerName = (name: string) =>
  name.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

const TournamentRosterEntry: React.FC<{
  player: TournamentRecord['roster'][number];
  photo?: string;
  gameColor: string;
  lang: Lang;
}> = ({ player, photo, gameColor, lang }) => {
  const [failed, setFailed] = useState(false);
  const initials = player.ign.trim().slice(0, 2).toUpperCase() || '?';
  return (
    <div className="flex items-center gap-3 min-w-0 rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-muted)' }}>
      <div className="w-14 h-[68px] shrink-0 rounded-lg overflow-hidden flex items-center justify-center font-black" style={{ background: `linear-gradient(145deg, ${gameColor}, var(--bg-elevated))`, color: '#fff' }}>
        {photo && !failed ? (
          <img src={photo} alt={player.ign} loading="lazy" decoding="async" className="w-full h-full object-cover object-top" onError={() => setFailed(true)} />
        ) : initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-extrabold text-sm flex items-center gap-1.5 break-words">
          <span>{player.ign}</span>
          {player.mvp && <Award className="w-3.5 h-3.5 shrink-0 text-[var(--brand-gold)]" aria-label="Finals MVP" />}
        </div>
        <div className="text-[11px] break-words" style={{ color: 'var(--text-secondary)' }}>{player.realName || player.role}</div>
        <div className="text-[10px] font-bold mt-1" style={{ color: gameColor }}>{player.role}</div>
      </div>
      {player.country && <span className="text-base shrink-0">{countryLabel(player.country, lang)}</span>}
    </div>
  );
};

const TournamentRosterPanel: React.FC<{ tournament: TournamentRecord; gameColor: string; lang: Lang }> = ({ tournament, gameColor, lang }) => {
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (tournament.roster.length === 0) return;
    let active = true;
    const addPhoto = (map: Record<string, string>, name: string, photo?: string | null) => {
      const key = normalizePlayerName(name);
      if (key && photo && /^https:\/\//i.test(photo)) map[key] = photo;
    };

    if (tournament.game === 'valorant') {
      const team = valorantRosterFor(tournament.winner);
      const map: Record<string, string> = {};
      for (const player of team?.players || []) addPhoto(map, player.player, player.photo);
      setPhotos(map);
      return () => { active = false; };
    }

    fetch(`/api/team-profile?name=${encodeURIComponent(tournament.winner)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!active || !data?.ok) return;
        const map: Record<string, string> = {};
        for (const player of data.roster || []) addPhoto(map, String(player.name || ''), player.image);
        setPhotos(map);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [tournament.game, tournament.id, tournament.roster.length, tournament.winner]);

  if (tournament.roster.length === 0) return null;
  return (
    <section className="space-y-3">
      <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[var(--brand-gold)]">
        <Users className="w-4 h-4" />
        <span>
          {lang !== 'en' ? 'تشكيلة الفريق الفائز' : 'Winning roster'}
          {tournament.coach ? ` · ${lang !== 'en' ? 'المدرب' : 'Coach'}: ${tournament.coach}` : ''}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {tournament.roster.map((player) => (
          <TournamentRosterEntry
            key={`${tournament.id}-${player.ign}`}
            player={player}
            photo={photos[normalizePlayerName(player.ign)]}
            gameColor={gameColor}
            lang={lang}
          />
        ))}
      </div>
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
  notifyCreatorIds = [],
  onSetNotifyCreator,
  onGameChange,
}) => {
  const [mainTab, setMainTab] = useState<'tournaments' | 'teams' | 'matches' | 'creators'>(() => {
    if (mode === 'streamers') return 'creators';
    if (initialTab) return initialTab;
    const parts = getRouteParts();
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
  const [notifyPromptCreator, setNotifyPromptCreator] = useState<CreatorProfile | null>(null);
  const [notifyFeedback, setNotifyFeedback] = useState<string | null>(null);
  const [notifyFeedbackClosing, setNotifyFeedbackClosing] = useState(false);

  React.useEffect(() => {
    if (!notifyFeedback) return;
    setNotifyFeedbackClosing(false);
    const closeTimer = setTimeout(() => setNotifyFeedbackClosing(true), 1750);
    const clearTimer = setTimeout(() => {
      setNotifyFeedback(null);
      setNotifyFeedbackClosing(false);
    }, 2000);
    return () => {
      clearTimeout(closeTimer);
      clearTimeout(clearTimer);
    };
  }, [notifyFeedback]);
  const [showDeniedPopup, setShowDeniedPopup] = useState(false);

  React.useEffect(() => {
    if (typeof navigator === 'undefined' || !('permissions' in navigator)) return;
    let permStatus: PermissionStatus | null = null;
    let mounted = true;
    navigator.permissions.query({ name: 'notifications' as PermissionName }).then((status) => {
      if (!mounted) return;
      permStatus = status;
      status.onchange = async () => {
        if (!mounted) return;
        if (status.state === 'granted') {
          setShowDeniedPopup(false);
          setNotifyFeedback(null);
          const targetIds = notifyCreatorIds.length > 0 ? notifyCreatorIds : savedIds;
    const res = await subscribeToFavoriteLivePush(targetIds);
          if (res.ok) {
            try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
            setNotifyEnabled(true);
          }
        } else if (status.state === 'denied') {
          setNotifyEnabled(false);
        }
      };
    }).catch(() => {});
    return () => {
      mounted = false;
      if (permStatus) permStatus.onchange = null;
    };
  }, [notifyCreatorIds, savedIds]);
  const [notifyEnabled, setNotifyEnabled] = useState<boolean>(() => {
    try {
      return (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        localStorage.getItem('horus_live_notify_enabled') === '1'
      );
    } catch {
      return false;
    }
  });

  
  const toggleLiveNotifications = async () => {
    setNotifyFeedback(null);
    if (notifyEnabled) {
      try { localStorage.setItem('horus_live_notify_enabled', '0'); } catch {}
      await unsubscribeFromLivePush();
      setNotifyEnabled(false);
      return;
    }
    const targetIds = notifyCreatorIds.length > 0 ? notifyCreatorIds : savedIds;
    setNotifyEnabled(true);
    const res = await subscribeToFavoriteLivePush(targetIds);
    if (res.ok) {
      try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
      setNotifyEnabled(true);
      if (res.messageAr || res.messageEn) {
        // Success toast suppressed
      }
    } else {
      if (res.reason === 'denied') { setShowDeniedPopup(true); } else { setNotifyFeedback(lang !== 'en' ? (res.messageAr || 'تعذر تفعيل الإشعارات') : (res.messageEn || 'Could not enable notifications')); }
    }
  };
  const [streamersShowAll, setStreamersShowAll] = useState<boolean>(() => {
    const parts = getRouteParts();
    const hashGame = mode === 'streamers' ? parts[1] : parts[2];
    if (hashGame === 'all') return true;
    if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
      return false;
    }
    try {
      return sessionStorage.getItem(`horus_session_all_${mode}`) !== '0';
    } catch {
      return true;
    }
  });
  const [gameFilter, setGameFilter] = useState<'wild-rift' | 'lol-pc' | 'valorant'>(() => {
    const parts = getRouteParts();
    const hashGame = mode === 'streamers' ? parts[1] : parts[2];
    if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
      return hashGame;
    }
    try {
      const saved = sessionStorage.getItem(`horus_session_game_${mode}`);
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
      const parts = getRouteParts();
      const hashGame = mode === 'streamers' ? parts[1] : parts[2];
      if (hashGame === 'all') {
        setStreamersShowAll(true);
      } else if (hashGame === 'wild-rift' || hashGame === 'lol-pc' || hashGame === 'valorant') {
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
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(() => {
    const parts = getRouteParts();
    if (parts[0] === 'esports' && parts[1] === 'tournaments' && parts[3] && parts[3] !== 'profile') {
      const found = TOURNAMENTS_DATA.find((t) => t.id === parts[3]);
      if (found) return found.id;
    }
    // No tournament in the route: the list stands alone, nothing is preselected.
    return '';
  });
  const [activeProfile, setActiveProfile] = useState<ActiveTeamProfile | null>(() => {
    const parts = getRouteParts();
    let slug = '';
    if (mode === 'streamers' && parts[0] === 'streamers' && parts[2]) {
      slug = safeDecodeSegment(parts[2]);
    } else if (mode === 'esports' && parts[0] === 'esports' && parts[3] === 'profile' && parts[4]) {
      slug = safeDecodeSegment(parts[4]);
    }
    if (!slug) return null;
    const found = creators.find((c) => c.id.toLowerCase() === slug.toLowerCase() || c.name.toLowerCase() === slug.toLowerCase());
    if (!found) {
      // A team that is not in the curated list still gets a page: the name comes
      // from the link, and the crest, roster and history come from the API. Only
      // the curated text is missing, and the page already handles an empty bio.
      const rawHash = getRouteQueryParam('n') ? `?n=${encodeURIComponent(getRouteQueryParam('n'))}` : '';
      const nameParam = rawHash.includes('?n=') ? safeDecodeSegment(rawHash.split('?n=')[1] || '') : '';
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
  const activeProfileRef = React.useRef(activeProfile);
  React.useEffect(() => {
    activeProfileRef.current = activeProfile;
  }, [activeProfile]);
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
    const nextHash = `/esports/tournaments/${targetGame}/${id}`;
    if (window.location.pathname !== nextHash) {
      navigateRoute(nextHash);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        tournamentDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };
  const [selectedMatch, setSelectedMatch] = useState<EsportsMatchEntry | null>(null);
  React.useEffect(() => {
    if (!selectedMatch) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMatch(null);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedMatch]);
  const [matchCenter, setMatchCenter] = useState<EsportsMatchCenterData>({ live: [], upcoming: [], results: [] });
  // Opening مباريات on an empty "live" tab looked like a blank page even
  // though results existed. Pick the first tab that actually has matches,
  // once, unless the route asked for a specific tab.
  const autoPickedMatchTab = React.useRef(false);
  React.useEffect(() => {
    if (initialMatchSubTab || autoPickedMatchTab.current) return;
    const has = (list: EsportsMatchEntry[]) => list.some((m) => m.team1 && m.team2);
    if (!has(matchCenter.live)) {
      if (has(matchCenter.upcoming)) {
        autoPickedMatchTab.current = true;
        setMatchSubTab('upcoming');
      } else if (has(matchCenter.results)) {
        autoPickedMatchTab.current = true;
        setMatchSubTab('results');
      }
    }
  }, [matchCenter, initialMatchSubTab]);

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
    onGameChange?.(streamersShowAll ? 'all' : gameFilter);
    try {
      sessionStorage.setItem(`horus_session_game_${mode}`, gameFilter);
      sessionStorage.setItem(`horus_session_all_${mode}`, streamersShowAll ? '1' : '0');
    } catch {
      // ignore
    }
    if (!activeProfile) {
      const nextHash =
        mode === 'streamers'
          ? `/streamers/${streamersShowAll ? 'all' : gameFilter}`
          : `/esports/${mainTab}/${streamersShowAll ? 'all' : gameFilter}`;
      if (window.location.pathname !== nextHash) {
        const parts = getRouteParts();
        // Only normalize when not already pointing to a deep profile/tournament link
        if (parts.length <= 3) {
          window.history.replaceState(null, '', nextHash);
        }
      }
    } else {
      document.title = `${activeProfile.name} | SOBEK GG`;
    }
  }, [mainTab, activeProfile, mode, gameFilter, streamersShowAll, onGameChange]);

  // Sync profile / tournament from URL hash on mount & Back/Forward
  React.useEffect(() => {
    const syncDeepHash = () => {
      const parts = getRouteParts();
      if (mode === 'streamers' && parts[0] === 'streamers') {
        const slug = parts[2] ? safeDecodeSegment(parts[2]) : '';
        if (!slug) {
          if (activeProfileRef.current) {
            setActiveProfile(null);
            requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current, behavior: 'instant' as ScrollBehavior }));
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
          const slug = safeDecodeSegment(parts[4]);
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
          if (activeProfileRef.current) {
            setActiveProfile(null);
            requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current, behavior: 'instant' as ScrollBehavior }));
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

  const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;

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
      // Per-team title summaries are not tournaments: they live on the team page.
      if (t.teamAchievement) return false;
      const matchGame = streamersShowAll || t.game === gameFilter;
      const matchScope = scopeFilter === 'all' || t.scope === scopeFilter;
      if (!matchGame || !matchScope) return false;
      if (!q) return true;
      return (
        matchesSearch(t.nameAr || '', q) ||
        matchesSearch(t.nameEn || '', q) ||
        matchesSearch(t.winner || '', q) ||
        matchesSearch(t.location || '', q) ||
        t.participatingTeams.some((pt) => matchesSearch(pt, q)) ||
        t.roster.some((r) => matchesSearch(r.ign || '', q) || matchesSearch(r.realName || '', q))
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
  }, [streamersShowAll, gameFilter, scopeFilter, q, tournamentSort, savedIds]);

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
        matchesSearch(c.name, q) ||
        matchesSearch(c.nameAr || '', q) ||
        matchesSearch(c.handle, q) ||
        matchesSearch(c.country, q) ||
        matchesSearch(c.specialtyAr || '', q) ||
        matchesSearch(c.specialtyEn || '', q)
      );
    });
    return [...list].sort((a, b) => {
      const favA = savedIds.includes(a.id);
      const favB = savedIds.includes(b.id);
      if (favA !== favB) return Number(favB) - Number(favA);
      if (streamerSort === 'az') return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      if (streamerSort === 'live') {
        const liveScore = (c: CreatorProfile) => {
          const twSlug = twitchSlugOf(c.platforms.find((p) => p.platform === 'Twitch')?.url);
          const kickSlug = kickSlugOf(c.platforms.find((p) => p.platform === 'Kick')?.url);
          const ytHandle = youtubeHandleOf(c.platforms.find((p) => p.platform === 'YouTube')?.url);
          const twScore = twSlug && liveTwitchMap[twSlug] ? liveTwitchMap[twSlug].viewerCount + 1 : 0;
          const kickScore = kickSlug && liveKickMap[kickSlug] ? liveKickMap[kickSlug].viewerCount + 1 : 0;
          const ytScore = ytHandle && liveYoutubeMap[ytHandle] ? liveYoutubeMap[ytHandle].viewerCount + 1 : 0;
          return twScore + kickScore + ytScore;
        };
        const liveA = liveScore(a);
        const liveB = liveScore(b);
        if (liveA !== liveB) return liveB - liveA;
      }
      if (streamerSort === 'featured') {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }, [creators, gameFilter, streamersShowAll, mode, q, streamerSort, liveTwitchMap, liveKickMap, liveYoutubeMap, savedIds]);

  const filteredTeams = useMemo(() => {
    const list = creators.filter((c) => {
      if (c.kind !== 'team') return false;
      if (!c.games.includes(gameFilter)) return false;
      if (!q) return true;
      return (
        matchesSearch(c.name, q) ||
        matchesSearch(c.nameAr || '', q) ||
        matchesSearch(c.handle, q) ||
        matchesSearch(c.country, q) ||
        matchesSearch(c.specialtyAr || '', q) ||
        matchesSearch(c.specialtyEn || '', q)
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
          ? `/streamers/${targetGame}/${encodeURIComponent(matchedCreator.id)}`
          : `/esports/${mainTab}/${targetGame}/profile/${encodeURIComponent(matchedCreator.id)}`;
      if (window.location.pathname !== profileHash) {
        navigateRoute(profileHash);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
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
    const fallbackHash = `/esports/${mainTab}/${firstT?.game || gameFilter}/profile/${slug}`;
    if (window.location.pathname !== fallbackHash) {
      navigateRoute(fallbackHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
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
    const brand: BrandMarkName = p.includes('youtube')
      ? 'youtube'
      : p.includes('facebook')
      ? 'facebook'
      : p.includes('twitch')
      ? 'twitch'
      : p.includes('kick')
      ? 'kick'
      : p.includes('tiktok')
      ? 'tiktok'
      : 'website';
    return <BrandMark brand={brand} className="w-4 h-4 shrink-0" />;
  };

  const PLATFORM_LIVE_META: Record<string, { color: string; bg: string; text: string }> = {
    Twitch: { color: '#9146ff', bg: '#9146ff', text: '#ffffff' },
    Kick: { color: '#53fc18', bg: '#53fc18', text: '#091105' },
    YouTube: { color: '#ff0033', bg: '#dc2626', text: '#ffffff' },
    Facebook: { color: '#1877f2', bg: '#1877f2', text: '#ffffff' },
  };

  const getCreatorLivePlatforms = (platforms: { platform: StreamPlatform; url: string }[]) => {
    const tw = platforms.find((p) => p.platform === 'Twitch');
    const kick = platforms.find((p) => p.platform === 'Kick');
    const yt = platforms.find((p) => p.platform === 'YouTube');
    const twLive = tw ? liveTwitchMap[twitchSlugOf(tw.url) || ''] : undefined;
    const kickLive = kick ? liveKickMap[kickSlugOf(kick.url) || ''] : undefined;
    const ytLive = yt ? liveYoutubeMap[youtubeHandleOf(yt.url) || ''] : undefined;
    const activeSet = new Set<StreamPlatform>();
    const activeList: Array<{ platform: StreamPlatform; info: LiveTwitchStreamInfo; color: string; bg: string; text: string }> = [];
    if (twLive) {
      activeSet.add('Twitch');
      activeList.push({ platform: 'Twitch', info: twLive, ...PLATFORM_LIVE_META.Twitch });
    }
    if (kickLive) {
      activeSet.add('Kick');
      activeList.push({ platform: 'Kick', info: kickLive, ...PLATFORM_LIVE_META.Kick });
    }
    if (ytLive) {
      activeSet.add('YouTube');
      activeList.push({ platform: 'YouTube', info: ytLive, ...PLATFORM_LIVE_META.YouTube });
    }
    return { activeSet, activeList };
  };

  const getPlatformButtonStyle = (platform: StreamPlatform, isLive = false, dimWhenOtherLive = false): React.CSSProperties => {
    const meta = PLATFORM_LIVE_META[platform];
    if (isLive && meta) {
      return {
        backgroundColor: `${meta.color}33`,
        color: meta.color,
        borderColor: meta.color,
        boxShadow: `0 0 14px ${meta.color}70, inset 0 0 8px ${meta.color}26`,
      };
    }
    const base: React.CSSProperties =
      platform === 'YouTube'
        ? { backgroundColor: 'rgba(239, 68, 68, 0.16)', color: '#f87171' }
        : platform === 'Twitch'
        ? { backgroundColor: 'rgba(168, 85, 247, 0.18)', color: '#d8b4fe' }
        : platform === 'Kick'
        ? { backgroundColor: 'rgba(34, 197, 94, 0.16)', color: '#4ade80' }
        : platform === 'Facebook'
        ? { backgroundColor: 'rgba(59, 130, 246, 0.18)', color: '#93c5fd' }
        : { backgroundColor: 'rgba(59, 130, 246, 0.16)', color: '#60a5fa' };
    return dimWhenOtherLive ? { ...base, opacity: 0.45 } : base;
  };

  // FULL TEAM / CREATOR PROFILE PAGE
  if (activeProfile) {
    const primaryRoster = activeProfile.tournaments[0]?.roster || [];
    // Only the trophies this team actually lifted. A team does not care who else
    // won what, so a participation never reaches this page.
    // The cabinet comes from the tournament records themselves, not from this
    // team's participation rows: a side that won an event has a trophy even when
    // no participation row was ever recorded for it, and the row list is exactly
    // what he did not want to see here.
    const teamWins = activeProfile.name
      ? TOURNAMENTS_DATA.filter(
          (t) => t.game === gameFilter && tournamentTitleCountForTeam(t, activeProfile.name) > 0,
        )
      : [];
    const teamTitleCount = teamWins.reduce((total, tournament) => total + tournamentTitleCountForTeam(tournament, activeProfile.name), 0);
    const teamProfileLogo =
      activeProfile.kind === 'creator'
        ? activeProfile.avatarUrl
        : crestUrlForTeam(activeProfile.name) || teamMeta.logo || activeProfile.avatarUrl;
    return (
      <div className="page-wrap pt-12 sm:pt-16 pb-2 sm:pb-3 space-y-10 sm:space-y-12">
        {/* Back + Share Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveProfile(null);
              const baseHash =
                mode === 'streamers'
                  ? `/streamers/${streamersShowAll ? 'all' : gameFilter}`
                  : `/esports/${mainTab}/${gameFilter}`;
              navigateRoute(baseHash);
              requestAnimationFrame(() => window.scrollTo({ top: scrollBeforeProfileRef.current, behavior: 'instant' as ScrollBehavior }));
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-full text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <BackIcon className="w-4 h-4" />
            <span>{mode === 'streamers' ? (lang !== 'en' ? 'العودة لصناع المحتوى' : 'Back to Creators') : (lang !== 'en' ? 'العودة للبطولات والفرق' : 'Back to Esports')}</span>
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
            {copiedProfileLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-[var(--amber-text)]" />}
            <span>{copiedProfileLink ? (lang !== 'en' ? 'تم نسخ الرابط!' : 'Link Copied!') : (lang !== 'en' ? 'مشاركة البروفايل' : 'Share Profile')}</span>
          </button>
        </div>

        {/* Team / Creator Hero Banner */}
        <section
          className="relative overflow-hidden rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 border"
          style={{
            background:
              'linear-gradient(135deg, rgba(245,158,11,0.06) 0%, rgba(0,0,0,0) 55%), var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex min-w-0 items-center gap-4">
            {teamProfileLogo ? (
              <img loading="lazy" decoding="async"
                src={teamProfileLogo}
                alt={activeProfile.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-contain shrink-0 p-1.5 border"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
              />
            ) : (
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center font-display font-black text-xl sm:text-2xl shrink-0 border"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--brand-gold)', borderColor: 'var(--border-subtle)' }}
              >
                {activeProfile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="min-w-0 text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight break-words [overflow-wrap:anywhere]">
                  {activeProfile.name}
                </h1>
                {activeProfile.verified && <BadgeCheck className="w-5 h-5 text-[var(--amber-text)]" />}
                {(() => {
                  const historic = valorantTeamHistoric(activeProfile.name, gameFilter) || (gameFilter === 'lol-pc' ? historicLolTeam(activeProfile.name) : null);
                  if (!historic) return null;
                  return (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                      {lang !== 'en'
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
                {activeProfile.kind !== 'creator' && teamTitleCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold" style={{ backgroundColor: 'rgba(245,158,11,0.14)', color: 'var(--brand-gold)' }}>
                    {lang !== 'en' ? `${teamTitleCount} لقبًا موثقًا` : `${teamTitleCount} recorded titles`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Direct Channels */}
          {(() => {
            const { activeSet, activeList } = getCreatorLivePlatforms(activeProfile.platforms);
            const hasAnyLive = activeList.length > 0;
            return (
              <div className="space-y-3">
                {activeList.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {activeList.map((entry) => (
                      <span
                        key={entry.platform}
                        className="px-3 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5"
                        style={{ backgroundColor: entry.bg, color: entry.text, boxShadow: `0 0 12px ${entry.color}66` }}
                      >
                        <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ backgroundColor: entry.text }} />
                        <span>{lang !== 'en' ? `مباشر على ${entry.platform}` : `LIVE on ${entry.platform}`}</span>
                        {entry.info.viewerCount > 0 && (
                          <bdi dir="ltr" className="font-display">• {entry.info.viewerCount.toLocaleString()}</bdi>
                        )}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {activeProfile.platforms.map((p, idx) => {
                    const isPlatformLive = activeSet.has(p.platform);
                    const shortLabel =
                      lang !== 'en'
                        ? p.platform === 'YouTube'
                          ? 'يوتيوب'
                          : p.platform === 'Twitch'
                          ? 'تويتش'
                          : p.platform === 'Kick'
                          ? 'كيك'
                          : p.platform === 'TikTok'
                          ? 'تيك توك'
                          : p.platform === 'Facebook'
                          ? 'فيسبوك'
                          : p.platform
                        : p.platform;
                    return (
                      <a
                        key={idx}
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="relative h-10 px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-all hover:brightness-110 shadow-sm border border-transparent whitespace-nowrap"
                        style={getPlatformButtonStyle(p.platform, isPlatformLive, hasAnyLive && !isPlatformLive)}
                      >
                        {getPlatformIcon(p.platform)}
                        <span>{shortLabel}</span>
                        {isPlatformLive && (
                          <span
                            className="w-2 h-2 rounded-full animate-pulse shrink-0"
                            style={{ backgroundColor: PLATFORM_LIVE_META[p.platform]?.color || '#ef4444' }}
                          />
                        )}
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </section>

        {/* Tabs. One rule hides every panel that is not the active tab, so each
            section keeps its own layout when it is the one showing. */}
        <style>{`[data-team-tab]:not([data-team-tab="${teamTab}"]){display:none}`}</style>
        <nav
          role="tablist"
          className="flex items-center gap-1 sm:gap-2 overflow-x-auto border-b"
          style={{ borderColor: 'var(--border-subtle)', scrollbarWidth: 'none' }}
          aria-label={lang !== 'en' ? (activeProfile.kind === 'creator' ? 'أقسام صفحة صانع المحتوى' : 'أقسام صفحة الفريق') : activeProfile.kind === 'creator' ? 'Creator sections' : 'Team sections'}
        >
          {([
            ['overview', lang !== 'en' ? 'نظرة عامة' : 'Overview'],
            ...(teamMeta.hasHistory ? [['matches', lang !== 'en' ? 'الماتشات' : 'Matches']] : []),
            ...(activeProfile.kind === 'creator'
              ? activeProfile.tournaments.length > 0
                ? [['tournaments', lang !== 'en' ? 'البطولات' : 'Tournaments']]
                : []
              : teamWins.length > 0
              ? [['tournaments', lang !== 'en' ? 'البطولات' : 'Tournaments']]
              : []),
            ...(teamMeta.hasRoster || primaryRoster.length > 0 || Boolean(valorantRosterFor(activeProfile.name))
              ? [['players', lang !== 'en' ? 'اللاعبين' : 'Players']]
              : []),
          ] as Array<[typeof teamTab, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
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
            <TeamResultsPanel name={activeProfile.name} lang={lang !== 'en' ? 'ar' : 'en'} />
          </div>
        )}

        {/* About */}
        <section data-team-tab="overview" className="space-y-2">
          <h2 className="text-base font-extrabold text-[var(--amber-text)]">
            {lang !== 'en'
              ? activeProfile.kind === 'creator'
                ? 'نبذة عن صانع المحتوى'
                : 'نبذة عن الفريق'
              : 'About'}
          </h2>
          <p className="text-sm leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? activeProfile.bioAr : activeProfile.bioEn}
          </p>
        </section>

        {/* Roster */}
        <TeamRosterPanel
          name={activeProfile.name}
          game={gameFilter}
          lang={lang !== 'en' ? 'ar' : 'en'}
          fallback={primaryRoster}
        />

        {/* Profile Quick Stats & Highlights (Prevents empty space on creator profiles) */}
        <section
          data-team-tab="overview"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
        >
          <div className="rounded-xl p-3.5 space-y-1 border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'الألعاب' : 'Games'}
            </div>
            <div className="font-black text-sm sm:text-base">{activeProfile.games.map((g) => (g === 'wild-rift' ? 'Wild Rift' : g === 'lol-pc' ? 'LoL PC' : 'VALORANT')).join(' • ')}</div>
          </div>
          {/* A team with no linked channel gets no tile: nothing where there is no data. */}
          {activeProfile.platforms.length > 0 && (
          <div className="rounded-xl p-3.5 space-y-1 border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'المنصات الرسمية' : 'Official Channels'}
            </div>
            <div className="font-black text-sm sm:text-base tabular-nums">{activeProfile.platforms.length}</div>
          </div>
          )}
          <div className="rounded-xl p-3.5 space-y-1 border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'الدولة / الإقليم' : 'Region'}
            </div>
            <div className="font-black text-sm sm:text-base">{countryLabel(activeProfile.country, lang) || (lang !== 'en' ? 'عالمي' : 'Global')}</div>
          </div>
          {activeProfile.kind !== 'creator' && (
          <div className="rounded-xl p-3.5 space-y-1 border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'ألقاب موثقة في هذه اللعبة' : 'Verified titles in this game'}
            </div>
            <div className="font-display font-black text-base sm:text-lg tabular-nums text-[var(--brand-gold)]">
              {teamTitleCount}
            </div>
          </div>
          )}
        </section>

        {/* Tournaments History */}
        {activeProfile.kind === 'creator' && activeProfile.tournaments.length > 0 ? (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang !== 'en' ? 'البطولات والإنجازات' : 'Tournaments & Achievements'}</span>
            </h2>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeProfile.tournaments.map((t) => (
                <div key={t.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-base">{stripYearFromTitle(lang !== 'en' ? t.nameAr : t.nameEn)}</div>
                    <span className="text-xs font-bold text-amber-400">
                      {lang !== 'en' ? `البطل: ${t.winner}` : `Winner: ${t.winner}`} • {t.year}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? t.notesAr : t.notesEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : activeProfile.kind === 'creator' ? (
          <section data-team-tab="tournaments" className="riot-panel p-5 sm:p-6 space-y-3">
            <h2 className="text-base font-extrabold text-[var(--amber-text)] flex items-center gap-2">
              <Tv className="w-4 h-4" />
              <span>{lang !== 'en' ? 'محتوى القناة والروابط السريعة' : 'Channel Highlights & Quick Links'}</span>
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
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
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{lang !== 'en' ? `قناة يوتيوب (${activeProfile.name})` : `${activeProfile.name} YouTube`}</span>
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
                <Copy className="w-3.5 h-3.5 text-[var(--amber-text)]" />
                <span>{lang !== 'en' ? 'نسخ رابط الصفحة' : 'Copy Page URL'}</span>
              </button>
            </div>
          </section>
        ) : null}

        {/* Trophy cabinet: only what this team won, nothing else. */}
        {activeProfile.kind !== 'creator' && teamWins.length > 0 && (
          <section data-team-tab="tournaments" className="space-y-4">
            <h2 className="text-base font-extrabold text-amber-400 flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>{lang !== 'en' ? 'خزانة الألقاب' : 'Trophy Cabinet'}</span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'العدد مبني على البطولات المسجلة والمتحقق منها في الموقع، ومش معناه إن سجل الفريق التاريخي كامل.'
                : 'Count reflects verified tournaments currently recorded on the site; it is not a complete career total.'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {teamWins.map((t) => (
                <div
                  key={t.id}
                  className="relative min-w-0 min-h-36 overflow-hidden rounded-2xl p-4 sm:p-5"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(245,158,11,0.20) 0%, rgba(245,158,11,0.03) 58%, rgba(0,0,0,0) 100%), var(--bg-surface)',
                    border: '1px solid rgba(245,158,11,0.32)',
                  }}
                >
                  <Trophy className="absolute -top-3 -end-3 w-20 h-20 pointer-events-none" style={{ color: 'var(--amber-text)', opacity: 0.12 }} />
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-black tabular-nums" style={{ color: 'var(--brand-gold)', backgroundColor: 'rgba(245,158,11,0.12)' }}>
                      {t.year}
                    </span>
                    {tournamentTitleCountForTeam(t, activeProfile.name) > 1 && (
                      <span className="shrink-0 text-[11px] font-bold text-amber-300">
                        {lang !== 'en'
                          ? `${tournamentTitleCountForTeam(t, activeProfile.name)} ألقاب`
                          : `${tournamentTitleCountForTeam(t, activeProfile.name)} titles`}
                      </span>
                    )}
                  </div>
                  <div dir="auto" className="relative mt-3 font-extrabold text-[15px] leading-6 break-normal [overflow-wrap:break-word]">
                    {tournamentChampionLabel(t, activeProfile.name, lang)}
                  </div>
                  {t.titleYears && (
                    <div dir="auto" className="relative mt-2 text-xs leading-6 break-normal [overflow-wrap:break-word]" style={{ color: 'var(--text-secondary)' }}>
                      {t.titleYears.join(' · ')}
                    </div>
                  )}
                  {t.officialSourceUrl && (
                    <a
                      href={t.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex mt-3 text-[11px] font-bold text-sky-400 hover:text-sky-300"
                    >
                      {lang !== 'en' ? 'مصدر البطولة' : 'Tournament source'}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="page-wrap py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="space-y-1.5">
          <h1 className="text-[28px] sm:text-[40px] font-bold">
            {mode === 'streamers'
              ? lang !== 'en'
                ? 'صناع المحتوى'
                : 'Content Creators'
              : mainTab === 'teams'
                ? lang !== 'en'
                  ? 'الفرق والمنظمات'
                  : 'Esports Teams'
                : mainTab === 'matches'
                  ? lang !== 'en'
                    ? 'المباريات'
                    : 'Matches'
                  : lang !== 'en'
                    ? 'البطولات'
                    : 'Tournaments'}
          </h1>
          <p className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'streamers'
              ? lang !== 'en'
                ? ''
                : ''
              : mainTab === 'teams'
                ? lang !== 'en'
                  ? 'دليل الفرق والمنظمات الاحترافية حسب اللعبة.'
                  : 'Directory of professional esports teams and organizations.'
                : mainTab === 'matches'
                  ? lang !== 'en'
                    ? 'المباريات المباشرة والقادمة والنتائج السابقة لكل لعبة.'
                    : 'Live, upcoming, and past matches per game.'
                  : lang !== 'en'
                    ? 'البطولات العالمية والإقليمية مع سجل الإصدارات والنتائج الموثقة.'
                    : 'Global and regional tournaments with verified edition timelines.'}
          </p>
        </div>

        {/* Main Switcher (Esports only: Tournaments vs Teams vs Matches — No combined counter!) */}
        {mode === 'esports' && (
          <div className="flex flex-wrap items-center gap-4 border-b self-start" style={{ borderColor: 'var(--border-subtle)' }}>
            <a
              href={`/esports/tournaments/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('tournaments');
              }}
              className="pb-2 min-h-[40px] text-xs font-extrabold flex items-center gap-2 cursor-pointer border-b-2 transition-colors hover:text-[var(--text-primary)]"
              style={{
                borderColor: mainTab === 'tournaments' ? 'var(--brand-gold)' : 'transparent',
                color: mainTab === 'tournaments' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <HorusTournamentsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'البطولات' : 'Tournaments'}</span>
            </a>
            <a
              href={`/esports/teams/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('teams');
              }}
              className="pb-2 min-h-[40px] text-xs font-extrabold flex items-center gap-2 cursor-pointer border-b-2 transition-colors hover:text-[var(--text-primary)]"
              style={{
                borderColor: mainTab === 'teams' ? 'var(--brand-gold)' : 'transparent',
                color: mainTab === 'teams' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <HorusTeamsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'الفرق' : 'Teams'}</span>
            </a>
            <a
              href={`/esports/matches/${gameFilter}`}
              onClick={(e) => {
                e.preventDefault();
                setMainTab('matches');
              }}
              className="pb-2 min-h-[40px] text-xs font-extrabold flex items-center gap-2 cursor-pointer border-b-2 transition-colors hover:text-[var(--text-primary)]"
              style={{
                borderColor: mainTab === 'matches' ? 'var(--brand-gold)' : 'transparent',
                color: mainTab === 'matches' ? 'var(--brand-gold)' : 'var(--text-secondary)',
              }}
            >
              <HorusMatchesIcon className={`w-4 h-4 shrink-0 ${matchCenter.live.filter((m) => m.game === gameFilter).length > 0 ? 'text-red-500' : ''}`} />
              <span>
                {lang !== 'en' ? 'المباريات' : 'Matches'}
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
            aria-label={
              mainTab === 'tournaments'
                ? lang !== 'en' ? 'ابحث عن بطولة أو فريق أو لاعب' : 'Search tournament, team, or player'
                : mainTab === 'matches'
                  ? lang !== 'en' ? 'ابحث عن مباراة أو فريق أو بطولة' : 'Search match, team, or tournament'
                  : lang !== 'en' ? 'ابحث في الفرق وصناع المحتوى' : 'Search teams and creators'
            }
            placeholder={
              mainTab === 'tournaments'
                ? lang !== 'en'
                  ? 'ابحث عن بطولة، أو فريق، أو لاعب...'
                  : 'Search tournament, team, or player (e.g. Anubis, Faker, T1)...'
                : mainTab === 'matches'
                  ? lang !== 'en'
                    ? 'ابحث عن مباراة، فريق، أو بطولة...'
                    : 'Search match, team, or tournament...'
                  : mainTab === 'teams'
                    ? lang !== 'en'
                      ? 'ابحث عن فريق أو منظمة...'
                      : 'Search team or organization...'
                    : lang !== 'en'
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
                label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={streamersShowAll ? '#a67c28' : gameFilter === 'lol-pc' ? '#8c661c' : gameFilter === 'valorant' ? '#9b1c28' : '#0284c7'}
                options={[
                  { value: 'newest', label: lang !== 'en' ? 'الأحدث' : 'Newest' },
                  { value: 'oldest', label: lang !== 'en' ? 'الأقدم' : 'Oldest' },
                  { value: 'teams', label: lang !== 'en' ? 'الأكثر فرقاً' : 'Most Teams' },
                  { value: 'az', label: lang !== 'en' ? 'أ - ي' : 'A - Z' },
                ]}
              />
            ) : (
              <SortDropdown
                value={streamerSort}
                onChange={setStreamerSort}
                label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
                accent={streamersShowAll ? '#a67c28' : gameFilter === 'lol-pc' ? '#8c661c' : gameFilter === 'valorant' ? '#9b1c28' : '#0284c7'}
                options={[
                  { value: 'az', label: lang !== 'en' ? 'أ - ي' : 'A - Z' },
                  { value: 'featured', label: lang !== 'en' ? 'الأشهر' : 'Popular' },
                  { value: 'live', label: lang !== 'en' ? 'مباشر' : 'LIVE' },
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
              backgroundColor: streamersShowAll ? 'var(--amber-text)' : 'var(--bg-surface)',
              color: streamersShowAll ? '#0b0e14' : 'var(--text-primary)',
            }}
          >
            {lang !== 'en' ? 'الكل' : 'All'}
          </button>
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'أو اختر لعبة محددة:' : 'or pick a game:'}
          </span>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLiveNotifications}
              aria-pressed={notifyEnabled}
              title={lang !== 'en' ? 'إشعار المتصفح أول ما ستريمر يطلع لايف' : 'Browser alert when a streamer goes live'}
              className="px-3.5 py-2 min-h-[40px] rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors border"
              style={{
                backgroundColor: notifyEnabled ? 'rgba(245, 158, 11, 0.16)' : 'var(--bg-surface)',
                color: notifyEnabled ? 'var(--amber-text)' : 'var(--text-secondary)',
                borderColor: notifyEnabled ? 'var(--amber-text)' : 'var(--border-subtle)',
              }}
            >
              {notifyEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{lang !== 'en' ? (notifyEnabled ? 'الإشعارات مفعلة' : 'تنبيه البث') : notifyEnabled ? 'Alerts On' : 'Live Alerts'}</span>
            </button>
            <button
            type="button"
            onClick={() => setLiveOnly((v) => !v)}
            aria-pressed={liveOnly}
            className="px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
            style={{
              backgroundColor: liveOnly ? '#dc2626' : 'var(--bg-surface)',
              color: liveOnly ? '#ffffff' : 'var(--text-primary)',
              border: liveOnly ? '1px solid #dc2626' : '1px solid var(--border-subtle)',
            }}
          >
            <span className={`w-2 h-2 rounded-full ${liveOnly ? 'bg-white' : 'bg-red-500'}`} />
            <span>{lang !== 'en' ? 'لايف الآن' : 'Live now'}</span>
            <bdi dir="ltr" className="font-display">{liveInScope}</bdi>
          </button>
          </div>
        </div>
      )}
      {notifyFeedback && (
        <div className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 transition-all duration-250 ease-out ${notifyFeedbackClosing ? '-translate-y-2 opacity-0' : 'translate-y-0 opacity-100'}`} style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.35)', color: 'var(--text-primary)' }}>
          <span>{notifyFeedback}</span>
          <button type="button" onClick={() => setNotifyFeedback(null)} className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {/* Game selector: compact text tabs, same language as the tournament strips */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => {
            userPickedGameRef.current = true;
            setStreamersShowAll(true);
          }}
          className="pb-1.5 flex items-baseline gap-2 cursor-pointer border-b-2 transition-colors"
          style={{
            borderColor: streamersShowAll ? 'var(--text-primary)' : 'transparent',
            color: streamersShowAll ? 'var(--text-primary)' : 'var(--text-secondary)',
          }}
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
            {lang !== 'en' ? 'الكل' : 'All'}
          </span>
          {mode === 'esports' && matchCenter.live.length > 0 && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
        </button>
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
          const active = !streamersShowAll && gameFilter === g.id;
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
              { id: 'mena', ar: 'بطولات MENA', en: 'MENA' },
              { id: 'regional', ar: 'دوريات كبرى', en: 'Major' },
            ].map((s) => (
              <button
                key={s.id}
                onClick={() => setScopeFilter(s.id as typeof scopeFilter)}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: scopeFilter === s.id ? 'var(--gold)' : 'var(--bg-muted)',
                  color: scopeFilter === s.id ? 'var(--on-brand)' : 'var(--text-secondary)',
                }}
              >
                {lang !== 'en' ? s.ar : s.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TOURNAMENTS: CLEAN 3-GAME SEPARATED GOOGLE-SPORTS DASHBOARD */}
      {mainTab === 'tournaments' && (() => {
        const activeGame: 'lol-pc' | 'valorant' | 'wild-rift' = gameFilter;
        const gameColor = streamersShowAll
          ? 'var(--brand-gold)'
          : activeGame === 'lol-pc' ? '#8c661c' : activeGame === 'valorant' ? '#9b1c28' : '#0284c7';

        const matchingEditions = streamersShowAll
          ? filteredTournaments
          : filteredTournaments.filter((t) => t.game === activeGame);
        const seriesByKey = new Map<string, TournamentRecord[]>();
        for (const edition of matchingEditions) {
          const key = getTournamentSeriesKey(edition);
          const group = seriesByKey.get(key) || [];
          group.push(edition);
          seriesByKey.set(key, group);
        }
        const gameTournaments = [...seriesByKey.entries()]
          .map(([key, matches]) => {
            const editions = TOURNAMENTS_DATA
              .filter((edition) => getTournamentSeriesKey(edition) === key)
              .sort((a, b) => (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0));
            return { key, editions, latest: editions[0] || matches[0] };
          })
          .sort((a, b) => {
            const favoriteA = savedIds.some((id) => a.editions.some((edition) => edition.id === id));
            const favoriteB = savedIds.some((id) => b.editions.some((edition) => edition.id === id));
            if (favoriteA !== favoriteB) return Number(favoriteB) - Number(favoriteA);
            if (tournamentSort === 'newest' || tournamentSort === 'oldest') {
              const rankA = scopeRank(a.latest.scope) * 10 + regionRank(`${a.latest.location} ${a.latest.nameEn}`);
              const rankB = scopeRank(b.latest.scope) * 10 + regionRank(`${b.latest.location} ${b.latest.nameEn}`);
              if (rankA !== rankB) return rankA - rankB;
            }
            if (tournamentSort === 'az') return a.latest.nameEn.localeCompare(b.latest.nameEn);
            if (tournamentSort === 'teams') {
              return (b.latest.teamsCount || b.latest.participatingTeams.length) - (a.latest.teamsCount || a.latest.participatingTeams.length);
            }
            const yearA = parseInt(a.latest.year, 10) || 2024;
            const yearB = parseInt(b.latest.year, 10) || 2024;
            return tournamentSort === 'oldest' ? yearA - yearB : yearB - yearA;
          });
        // The list stands on its own now: a tournament's detail only appears when
        // its own route is open, never as a side panel that bloats the list.
        const activeTournament = TOURNAMENTS_DATA.find((t) => t.game === activeGame && t.id === selectedTournamentId) || null;
        const tournamentBrand: BrandMarkName = activeGame === 'lol-pc' ? 'lol-pc' : activeGame === 'valorant' ? 'valorant' : 'wild-rift';
        const activeTournamentIsWorlds = Boolean(activeTournament && /worlds|world championship/i.test(activeTournament.nameEn));
        const activeSeriesEditions = activeTournament
          ? TOURNAMENTS_DATA.filter((item) => getTournamentSeriesKey(item) === getTournamentSeriesKey(activeTournament)).sort((a, b) => {
              const yearDiff = (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0);
              return yearDiff || (b.finalDate || b.windowEnd || '').localeCompare(a.finalDate || a.windowEnd || '');
            })
          : [];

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
                    {lang !== 'en'
                      ? `بطولات ${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'}`
                      : `${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'} Tournaments`}
                  </span>
                  <span>
                    {lang !== 'en'
                      ? gameTournaments.length === 1
                        ? 'بطولة واحدة'
                        : gameTournaments.length === 2
                          ? 'بطولتان'
                          : gameTournaments.length <= 10
                            ? `${gameTournaments.length} بطولات`
                            : `${gameTournaments.length} بطولة`
                      : `${gameTournaments.length} ${gameTournaments.length === 1 ? 'tournament' : 'tournaments'}`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 p-3 sm:gap-4 sm:p-5">
                  {gameTournaments.map((series) => {
                    const t = series.latest;
                    const isWorldsSeries = /worlds|world championship/i.test(t.nameEn);
                    const isSelected = Boolean(activeTournament && getTournamentSeriesKey(activeTournament) === series.key);
                    const isFav = series.editions.some((edition) => savedIds.includes(edition.id));
                    return (
                      <div
                        key={series.key}
                        className="group relative flex min-w-0 flex-col gap-3.5 overflow-hidden rounded-xl p-4 transition-colors hover:bg-white/[0.02]"
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                          border: `1px solid ${isSelected ? `${gameColor}88` : 'var(--border-subtle)'}`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <button type="button" onClick={() => selectTournament(t.id)} aria-pressed={isSelected} className="flex min-w-0 flex-1 items-center gap-3 text-start cursor-pointer rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                            {isWorldsSeries ? (
                              <WorldsTournamentMark size={44} />
                            ) : (
                              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg p-2" style={{ backgroundColor: `${gameColor}14`, border: `1px solid ${gameColor}33` }}>
                                <BrandMark brand={tournamentBrand} className="h-full w-full" />
                              </span>
                            )}
                            <span className="min-w-0">
                              <span className="mb-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                                <span>{t.scope === 'global' ? (lang !== 'en' ? 'عالمية' : 'Global') : t.scope === 'mena' ? 'MENA' : (lang !== 'en' ? 'إقليمية' : 'Regional')}</span>
                                <span aria-hidden="true">·</span>
                                <span>{lang !== 'en' ? `${series.editions.length} نسخة` : `${series.editions.length} editions`}</span>
                              </span>
                              <span dir={lang !== 'en' ? 'rtl' : 'ltr'} className="block line-clamp-2 font-display text-sm sm:text-[15px] font-extrabold leading-snug break-words [overflow-wrap:anywhere]">{tournamentTitleForLanguage(t, lang)}</span>
                            </span>
                          </button>
                          {onToggleSave && (
                            <button
                              type="button"
                              aria-label={lang !== 'en' ? (isFav ? 'إزالة البطولة من المفضلة' : 'إضافة البطولة للمفضلة') : (isFav ? 'Remove tournament from favorites' : 'Add tournament to favorites')}
                              aria-pressed={isFav}
                              onClick={(e) => {
                                e.stopPropagation();
                                const savedEditions = series.editions.filter((edition) => savedIds.includes(edition.id));
                                if (savedEditions.length > 0) savedEditions.forEach((edition) => onToggleSave(edition.id));
                                else onToggleSave(t.id);
                              }}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-muted)] cursor-pointer"
                              style={{ color: isFav ? '#ef4444' : 'var(--text-secondary)' }}
                            >
                              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          )}
                        </div>
                        <div className="mt-auto flex min-w-0 items-center gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                          <button type="button" onClick={() => openTeamOrCreator(t.winner, crestUrlForTeam(t.winner) || t.winnerLogo)} aria-label={lang !== 'en' ? `افتح صفحة الفريق ${t.winner}` : `Open ${t.winner} team page`} className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                            <TeamMark logo={crestUrlForTeam(t.winner) || t.winnerLogo} name={t.winner} size={30} />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'آخر بطل' : 'Latest champion'}</div>
                            <div className="text-xs sm:text-[13px] font-bold leading-snug truncate" title={t.winner}>{t.winner}</div>
                          </div>
                          {t.score && <bdi dir="ltr" className="shrink-0 rounded-md px-2 py-0.5 font-mono-code text-[11px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>{t.score}</bdi>}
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
                        navigateRoute(`/esports/tournaments/${activeGame}`);
                      }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                    >
                      {lang !== 'en' ? '→ كل البطولات' : '← All tournaments'}
                    </button>
                    {(() => {
                      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
                      const start = activeTournament.windowStart || '';
                      const end = activeTournament.windowEnd || '';
                      const state: 'live' | 'soon' | 'done' =
                        start && end && today >= start && today <= end ? 'live' : start > today ? 'soon' : 'done';
                      const label =
                        state === 'live'
                          ? lang !== 'en'
                            ? 'جارية الآن'
                            : 'Running now'
                          : state === 'soon'
                          ? lang !== 'en'
                            ? 'لم تبدأ بعد'
                            : 'Upcoming'
                          : lang !== 'en'
                          ? 'انتهت'
                          : 'Finished';
                      const color = state === 'live' ? 'var(--emerald-text)' : state === 'soon' ? 'var(--amber-text)' : 'var(--text-secondary)';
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
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => openTeamOrCreator(activeTournament.winner, crestUrlForTeam(activeTournament.winner) || activeTournament.winnerLogo)}
                        className="shrink-0 cursor-pointer hover:scale-105 transition-transform"
                      >
                        <TeamMark logo={crestUrlForTeam(activeTournament.winner) || activeTournament.winnerLogo} name={activeTournament.winner} size={64} />
                      </button>

                      <div className="min-w-0 space-y-1">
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
                        <div className="mb-3 flex items-center gap-3">
                          {activeTournamentIsWorlds ? (
                            <WorldsTournamentMark size={64} />
                          ) : (
                            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-xl p-3" style={{ backgroundColor: `${gameColor}18`, boxShadow: `inset 0 0 0 1px ${gameColor}44` }}>
                              <BrandMark brand={tournamentBrand} className="h-full w-full" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: gameColor }}>
                              {activeTournamentIsWorlds ? 'Worlds' : activeTournament.scope === 'global' ? (lang !== 'en' ? 'بطولة عالمية' : 'Global tournament') : activeTournament.scope === 'mena' ? 'MENA' : (lang !== 'en' ? 'بطولة إقليمية' : 'Regional tournament')}
                            </div>
                            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? `${activeSeriesEditions.length} نسخة مسجلة` : `${activeSeriesEditions.length} recorded editions`}
                            </div>
                          </div>
                        </div>
                        <h2 dir={lang !== 'en' ? 'rtl' : 'ltr'} className="break-words text-xl sm:text-2xl font-black leading-snug [overflow-wrap:anywhere]">
                          {tournamentTitleForLanguage(activeTournament, lang)}
                        </h2>
                        <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[var(--brand-gold)]">
                          <Trophy className="w-4 h-4" />
                          <span>
                            {lang !== 'en' ? `البطل: ${activeTournament.winner}` : `Champion: ${activeTournament.winner}`}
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
                        onClick={() => openTeamOrCreator(activeTournament.winner, crestUrlForTeam(activeTournament.winner) || activeTournament.winnerLogo)}
                        className="px-4 py-2 rounded-full bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {lang !== 'en' ? 'صفحة الفريق ←' : 'Team Profile →'}
                      </button>
                    </div>
                  </div>

                  {/* One competition page owns its edition archive. Year and champion
                      stay together; the winner crest opens that team's profile. */}
                  <section className="space-y-3 rounded-2xl border p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                          {lang !== 'en' ? 'سجل الأبطال عبر السنوات' : 'Champions Through the Years'}
                        </h3>
                      </div>
                      <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}>
                        {lang !== 'en' ? `${activeSeriesEditions.length} نسخة` : `${activeSeriesEditions.length} editions`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                      {activeSeriesEditions.map((ed, idx) => {
                        const isCurrent = ed.id === activeTournament.id;
                        const splitMatch = `${ed.nameEn || ''} ${ed.nameAr || ''}`.match(/\b(Winter|Spring|Summer|Fall|Split\s*\d)\b/i);
                        const splitRaw = splitMatch ? splitMatch[1] : '';
                        const splitLabel =
                          lang !== 'en'
                            ? /winter/i.test(splitRaw) ? 'الشتوي' : /spring/i.test(splitRaw) ? 'الربيعي' : /summer/i.test(splitRaw) ? 'الصيفي' : /fall/i.test(splitRaw) ? 'الخريفي' : splitRaw
                            : splitRaw;
                        return (
                          <div key={ed.id} className="flex min-w-0 items-center gap-2.5 rounded-xl border p-3" style={{ backgroundColor: isCurrent ? 'var(--bg-elevated)' : 'var(--bg-muted)', borderColor: isCurrent ? gameColor : 'var(--border-subtle)' }}>
                            <button type="button" onClick={() => selectTournament(ed.id)} aria-current={isCurrent ? 'true' : undefined} className="flex min-w-0 flex-1 items-center gap-2.5 text-start cursor-pointer rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                              <span className="inline-flex flex-col items-center justify-center rounded-lg px-2 py-1 shrink-0 min-w-12" style={{ color: gameColor, backgroundColor: 'var(--bg-surface)' }}>
                                <bdi dir="ltr" className="font-display font-bold text-xs tabular-nums leading-tight">{ed.year}</bdi>
                                {splitLabel && <span className="text-[9px] font-bold opacity-80 leading-tight">{splitLabel}</span>}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span dir="ltr" className="block text-xs sm:text-[13px] font-extrabold leading-snug break-words">{ed.winner}</span>
                                {ed.runnerUp && <span className="mt-0.5 block text-[10px] leading-snug" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? `الوصيف: ${ed.runnerUp}` : `Runner-up: ${ed.runnerUp}`}</span>}
                              </span>
                            </button>
                            <button type="button" onClick={() => openTeamOrCreator(ed.winner, crestUrlForTeam(ed.winner) || ed.winnerLogo)} aria-label={lang !== 'en' ? `افتح صفحة الفريق ${ed.winner}` : `Open ${ed.winner} team page`} title={lang !== 'en' ? `صفحة ${ed.winner}` : `${ed.winner} team page`} className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                              <TeamMark logo={crestUrlForTeam(ed.winner) || ed.winnerLogo} name={ed.winner} size={32} />
                            </button>
                            {(ed.score || idx === 0) && (
                              <div className="flex shrink-0 flex-col items-end gap-1">
                                {ed.score && <bdi dir="ltr" className="font-display text-xs font-bold text-emerald-400">{ed.score}</bdi>}
                                {idx === 0 && <span className="rounded-full px-2 py-0.5 bg-emerald-500/15 text-emerald-400 text-[9px] font-semibold">{lang !== 'en' ? 'الأحدث' : 'Latest'}</span>}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Edition story and verified highlights stay with the archive. */}
                  <section className="space-y-2 rounded-2xl border p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                    <h3 className="text-sm sm:text-base font-extrabold" style={{ color: gameColor }}>
                      {lang !== 'en' ? `نبذة عن نسخة ${activeTournament.year}` : `About the ${activeTournament.year} edition`}
                    </h3>
                    <p className="text-xs sm:text-sm leading-7" style={{ color: 'var(--text-secondary)' }}>
                      {lang !== 'en' ? activeTournament.notesAr : activeTournament.notesEn}
                    </p>
                    {(activeTournament.finalDate || activeTournament.windowStart || activeTournament.location) && (
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                        {activeTournament.finalDate && <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>{lang !== 'en' ? 'النهائي' : 'Final'} · <bdi dir="ltr">{activeTournament.finalDate}</bdi></span>}
                        {activeTournament.windowStart && <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}><bdi dir="ltr">{activeTournament.windowStart}{activeTournament.windowEnd ? ` – ${activeTournament.windowEnd}` : ''}</bdi></span>}
                        {activeTournament.location && <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>{activeTournament.location}</span>}
                      </div>
                    )}
                  </section>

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
                        {lang !== 'en' ? 'المباريات والنتائج داخل البطولة:' : 'Matches & Scoreboard:'}
                      </span>
                    </div>

                    {editionMatches.length > 0 ? (
                      <div className="divide-y border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        {editionMatches.map((m) => (
                          <div
                            key={m.id}
                            className="py-2.5 min-h-[56px] grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-3"
                          >
                            <div className="flex items-center justify-between gap-1.5 min-w-0">
                              <span className={`min-w-0 text-xs leading-4 line-clamp-2 ${m.winnerIndex === 1 ? 'text-[var(--amber-text)]' : ''}`}>{m.team1}</span>
                              {m.score1 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score1}</span>
                              )}
                            </div>
                            <div className="min-w-[72px] sm:min-w-[92px] max-w-[112px] px-1 text-center">
                              <div className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'ضد' : 'vs'}
                              </div>
                              <div className="text-[10px] leading-tight line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? m.stageAr : m.stageEn} • <bdi dir="ltr">{m.date}{m.timeCairo ? ` ${m.timeCairo}` : ''}</bdi>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-1.5 min-w-0">
                              {m.score2 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score2}</span>
                              )}
                              <span className={`min-w-0 text-xs leading-4 line-clamp-2 ${m.winnerIndex === 2 ? 'text-[var(--amber-text)]' : ''}`}>{m.team2}</span>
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
                            {lang !== 'en' ? 'النهائي' : 'Finals'}
                          </div>
                        </div>
                        <div className="flex-1 text-start font-semibold text-xs sm:text-sm break-words" style={{ color: 'var(--text-secondary)' }}>
                          {activeTournament.runnerUp}
                        </div>
                      </div>
                    ) : (
                      <div className="px-4 py-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        <span>
                          {lang !== 'en'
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
                            {lang !== 'en' ? 'مجموع الجوائز' : 'Prize Pool'}
                          </div>
                          <div className="text-xs font-black text-amber-400 mt-0.5">{activeTournament.prizePool}</div>
                        </div>
                      )}
                      {(activeTournament.teamsCount || activeTournament.participatingTeams.length > 0) && (
                        <div className="px-3.5 py-2.5 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                            {lang !== 'en' ? 'الفرق المشاركة' : 'Teams'}
                          </div>
                          <div className="text-xs font-black mt-0.5">
                            {activeTournament.teamsCount || activeTournament.participatingTeams.length}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                <TournamentRosterPanel tournament={activeTournament} gameColor={gameColor} lang={lang} />

                {/* Official Broadcast Channels */}
                {activeTournament.broadcastChannels && activeTournament.broadcastChannels.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[var(--brand-gold)]">
                      <Tv className="w-4 h-4" />
                      <span>{lang !== 'en' ? 'القنوات الناقلة للبطولة (البث الرسمي):' : 'Official Broadcast Channels:'}</span>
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

                {/* Participating Teams */}
                <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'الفرق المشاركة:' : 'Participating Teams:'}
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
        const gameTeams = streamersShowAll
          ? filteredTeams
          : filteredTeams.filter((tm) => tm.games.includes(gameFilter));
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-bold flex items-center gap-2">
                <span className="shrink-0" style={{ color: 'var(--brand-gold)' }}>
                  <HorusTeamsIcon className="w-5 h-5" />
                </span>
                <span>
                  {streamersShowAll
                    ? (lang !== 'en' ? `كل الفرق (${gameTeams.length})` : `All Teams (${gameTeams.length})`)
                    : lang !== 'en'
                    ? `فرق ${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} (${gameTeams.length})`
                    : `${gameFilter === 'lol-pc' ? 'LoL PC' : gameFilter === 'valorant' ? 'VALORANT' : 'Wild Rift'} Teams (${gameTeams.length})`}
                </span>
              </h2>
            </div>
            {gameTeams.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {gameTeams.map((team) => {
                  const crest = crestUrlForTeam(team.name) || team.avatarUrl;
                  const subtitle = [countryLabel(team.country, lang), lang !== 'en' ? team.roleBadgeAr : team.roleBadgeEn].filter(Boolean).join(' · ');
                  return (
                  <div
                    key={team.id}
                    className="riot-panel group rounded-lg px-4 py-3.5 flex items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => openTeamOrCreator(team.name, crest)}
                      className="flex flex-1 items-center gap-3 text-start cursor-pointer min-w-0"
                    >
                      <div
                        className="relative w-11 h-11 rounded-lg shrink-0 flex items-center justify-center p-1.5"
                        style={{
                          backgroundColor: 'rgba(100, 116, 139, 0.34)',
                          boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.14)',
                        }}
                      >
                        {crest ? (
                          <img
                            src={crest}
                            alt={team.name}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                          />
                        ) : (
                          <span className="font-display font-black text-sm" style={{ color: '#0f172a' }}>
                            {team.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-[14px] leading-snug truncate transition-colors group-hover:text-[#f5b942]" style={{ color: 'var(--text-primary)' }}>
                            <bdi dir="ltr">{team.name}</bdi>
                          </span>
                          {team.verified && <BadgeCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                        </div>
                        {subtitle && (
                          <div className="text-[11.5px] leading-snug truncate" style={{ color: 'var(--text-secondary)' }}>
                            {subtitle}
                          </div>
                        )}
                      </div>
                    </button>
                    {team.platforms.length > 0 && (
                      <div className="flex items-center gap-1 shrink-0">
                        {team.platforms.slice(0, 3).map((p, idx) => (
                          <a
                            key={idx}
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${team.name} — ${p.platform}`}
                            className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-75 hover:opacity-100 hover:bg-white/10 transition"
                            style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)' }}
                          >
                            {getPlatformIcon(p.platform)}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="riot-panel p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? 'مفيش فرق مطابقة للبحث.' : 'No teams match your filter.'}
              </div>
            )}

            {(() => {
              const isPlaceholderTeam = (name?: string) => {
                const s = (name || '').trim().toLowerCase();
                return !s || s === 'tbd' || s === 'tba' || s === 'upcoming' || s === 'غير محدد' || s.includes('qualif');
              };
              const splitTeamNames = (raw: string) =>
                raw
                  .split(/\s*(?:\/|&)\s*/)
                  .map((s) => s.trim())
                  .filter((s) => !isPlaceholderTeam(s));

              type TeamAchievementEntry = {
                name: string;
                logo?: string;
                titles: TournamentRecord[];
                runnerUps: number;
              };
              const board = new Map<string, TeamAchievementEntry>();
              const ensure = (name: string, logo?: string) => {
                const k = name.toLowerCase();
                let entry = board.get(k);
                if (!entry) {
                  entry = { name, logo: crestUrlForTeam(name) || logo, titles: [], runnerUps: 0 };
                  board.set(k, entry);
                } else if (!entry.logo) {
                  entry.logo = crestUrlForTeam(name) || logo;
                }
                return entry;
              };

              for (const ed of TOURNAMENTS_DATA) {
                if (!streamersShowAll && ed.game !== gameFilter) continue;
                if (!isPlaceholderTeam(ed.winner)) {
                  for (const wName of splitTeamNames(ed.winner)) {
                    ensure(wName, ed.winnerLogo).titles.push(ed);
                  }
                }
                if (ed.runnerUp && !isPlaceholderTeam(ed.runnerUp)) {
                  for (const rName of splitTeamNames(ed.runnerUp)) {
                    ensure(rName).runnerUps += 1;
                  }
                }
              }

              const ranked = [...board.values()]
                .filter((e) => e.titles.length > 0 && (!q || e.name.toLowerCase().includes(q)))
                .sort((a, b) => b.titles.length - a.titles.length || b.runnerUps - a.runnerUps || a.name.localeCompare(b.name));

              if (ranked.length === 0) return null;
              const gameColor = streamersShowAll
                ? 'var(--brand-gold)'
                : gameFilter === 'lol-pc' ? '#8c661c' : gameFilter === 'valorant' ? '#9b1c28' : '#0284c7';

              return (
                <div className="riot-panel overflow-hidden mt-6">
                  <div
                    className="px-4 py-3 border-b text-xs font-extrabold flex items-center justify-between gap-2"
                    style={{ borderColor: 'var(--border-subtle)', color: gameColor }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Trophy className="w-4 h-4" />
                      <span>{lang !== 'en' ? 'إنجازات الفرق وأكثر المتوجين' : 'Team Achievements & Champions Roll'}</span>
                    </span>
                    <span>{lang !== 'en' ? `${ranked.length} فريق` : `${ranked.length} teams`}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 p-3 sm:gap-4 sm:p-5">
                    {ranked.map((team, idx) => {
                      const rankColor = idx === 0 ? 'var(--amber-text)' : idx < 3 ? 'var(--text-primary)' : 'var(--text-secondary)';
                      const sortedTitles = [...team.titles].sort((a, b) => (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0));
                      return (
                        <div
                          key={team.name}
                          className="riot-panel rounded-xl p-4 flex flex-col gap-3 transition-transform duration-150 hover:-translate-y-0.5"
                          style={{
                            borderTopColor:
                              idx === 0
                                ? 'rgba(245, 196, 81, 0.7)'
                                : idx === 1
                                  ? 'rgba(148, 163, 184, 0.55)'
                                  : idx === 2
                                    ? 'rgba(180, 120, 72, 0.55)'
                                    : undefined,
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="inline-flex h-6 min-w-[28px] shrink-0 items-center justify-center rounded-md px-1.5 text-[11px] font-black tabular-nums border"
                              style={{
                                color: rankColor,
                                borderColor: idx === 0 ? 'rgba(245,196,81,0.45)' : 'rgba(255,255,255,0.1)',
                                backgroundColor: idx === 0 ? 'rgba(245,196,81,0.12)' : 'rgba(255,255,255,0.04)',
                              }}
                            >
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => openTeamOrCreator(team.name, team.logo)}
                              className="shrink-0 rounded-lg cursor-pointer ring-1 ring-white/10 hover:ring-[var(--brand-gold)] transition-all"
                              title={team.name}
                            >
                              <TeamMark logo={team.logo} name={team.name} size={44} />
                            </button>
                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => openTeamOrCreator(team.name, team.logo)}
                                className="block w-full text-start truncate text-[15px] font-black hover:text-[var(--amber-text)] transition-colors cursor-pointer"
                                style={{ color: 'var(--text-primary)' }}
                              >
                                <bdi dir="ltr">{team.name}</bdi>
                              </button>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] font-bold">
                                <span className="inline-flex items-center gap-1" style={{ color: 'var(--amber-text)' }}>
                                  🏆 {team.titles.length} {lang !== 'en' ? (team.titles.length === 1 ? 'بطولة' : 'بطولات') : (team.titles.length === 1 ? 'Title' : 'Titles')}
                                </span>
                                {team.runnerUps > 0 && (
                                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
                                    🥈 {team.runnerUps} {lang !== 'en' ? 'وصيف' : '2nd'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-white/[0.08]">
                            {sortedTitles.slice(0, 6).map((ed) => (
                              <button
                                key={ed.id}
                                type="button"
                                onClick={() => {
                                  setMainTab('tournaments');
                                  selectTournament(ed.id);
                                }}
                                className="px-2 py-1 rounded-md text-[10.5px] font-semibold border transition-colors hover:border-[var(--brand-gold)]/60 hover:text-[#f3cf7a] cursor-pointer"
                                style={{ backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}
                              >
                                {(() => {
                                  const title = lang !== 'en' ? ed.nameAr : ed.nameEn;
                                  return ed.year && !title.includes(ed.year) ? `${title} (${ed.year})` : title;
                                })()}
                              </button>
                            ))}
                            {sortedTitles.length > 6 && (
                              <span className="px-2 py-1 text-[10.5px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                                +{sortedTitles.length - 6}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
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
            if (!streamersShowAll && m.game !== gameFilter) return false;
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

        const liveList = filterList(matchCenter.live);
        // Liveness is a fact about the whole match feed, not about the tab you
        // happen to be on. When nothing is live in this game but something is
        // live elsewhere, say where it is instead of reading as "nothing live".
        const liveElsewhere = streamersShowAll
          ? []
          : matchCenter.live.filter((m) => m.game !== gameFilter && isRealFixture(m));
        const GAME_TITLE: Record<string, string> = { 'lol-pc': 'LoL PC', 'wild-rift': 'Wild Rift', valorant: 'VALORANT' };
        const upList = filterList(matchCenter.upcoming);
        const resList = filterList(matchCenter.results);
        const activeList = matchSubTab === 'live' ? liveList : matchSubTab === 'upcoming' ? upList : resList;

        const renderRow = (m: EsportsMatchEntry) => (
          <div
            key={m.id}
            onClick={() => setSelectedMatch(m)}
            className="w-full py-2.5 text-start cursor-pointer hover:opacity-80 transition-opacity"
          >
            {/* Each side is one unit: crest and name sit a fixed 8px apart and the
                pair hugs the score, so a short name and a long name start at the
                same distance from the crest and the row stays symmetric. */}
            <div className="grid items-center gap-x-2 justify-center" style={{ gridTemplateColumns: '1fr auto 1fr' }}>
              <a
                href={teamProfileHash(m.team1, m.game)}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-end gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-end ${m.winnerIndex === 1 ? 'text-[var(--amber-text)]' : ''}`}
                >
                  {m.team1}
                </bdi>
                <TeamMark logo={m.team1Logo} name={m.team1} decorative />
              </a>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMatch(m);
                }}
                aria-label={
                  lang !== 'en'
                    ? `تفاصيل مباراة ${m.team1} ضد ${m.team2}`
                    : `Match details: ${m.team1} vs ${m.team2}`
                }
                className="shrink-0 px-2 sm:px-3 flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer"
              >
                {m.status === 'upcoming' ? (
                  <span dir={lang !== 'en' ? 'rtl' : 'ltr'} className="font-bold text-[10px] sm:text-xs" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'ضد' : 'VS'}</span>
                ) : seriesScore(m) ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">
                    {seriesScore(m)!.a} <span style={{ color: 'var(--text-secondary)' }}>–</span> {seriesScore(m)!.b}
                  </span>
                ) : m.status === 'completed' ? (
                  <span className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'النتيجة مش مسجلة' : 'No score recorded'}
                  </span>
                ) : m.status === 'live' ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">0 <span style={{ color: 'var(--text-secondary)' }}>–</span> 0</span>
                ) : (
                  <span className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'ضد' : 'vs'}
                  </span>
                )}
                {m.status === 'upcoming' && m.startsAt && Number.isFinite(Date.parse(m.startsAt)) && (
                  <>
                    <bdi dir="auto" className="text-[10px] font-semibold tabular-nums leading-tight" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(m.startsAt).toLocaleDateString(lang !== 'en' ? 'ar-EG' : 'en-US', {
                        timeZone: 'Africa/Cairo',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </bdi>
                    <bdi dir="ltr" className="text-[10px] font-bold tabular-nums leading-tight" style={{ color: 'var(--brand-gold)' }}>
                      {new Date(m.startsAt).toLocaleTimeString('en-US', {
                        timeZone: 'Africa/Cairo',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </bdi>
                  </>
                )}
              </button>
              <a
                href={teamProfileHash(m.team2, m.game)}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center justify-start gap-2 min-w-0 transition-opacity hover:opacity-85"
              >
                <TeamMark logo={m.team2Logo} name={m.team2} decorative />
                <bdi
                  dir="auto"
                  className={`text-[12px] sm:text-[13px] font-semibold leading-tight break-words text-start ${m.winnerIndex === 2 ? 'text-[var(--amber-text)]' : ''}`}
                >
                  {m.team2}
                </bdi>
              </a>
            </div>
            <div className="flex flex-wrap items-baseline justify-center gap-x-2 mt-1.5 text-[10.5px] text-center" style={{ color: 'var(--text-secondary)' }}>
              {m.status === 'live' && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
              <bdi dir="auto" className="font-semibold text-slate-200 break-words">{lang !== 'en' ? m.eventAr || m.event : m.event}</bdi>
              {m.status !== 'upcoming' && m.timeLabel && (
                <bdi dir="ltr" className="shrink-0 tabular-nums">{m.timeLabel}</bdi>
              )}
              {m.status !== 'live' && (m.startsAt || m.timeLabel) && (
                <span className="shrink-0 opacity-75">{lang !== 'en' ? '(بتوقيت القاهرة)' : '(Cairo time)'}</span>
              )}
              {m.status === 'upcoming' && countdownLabel(m.startsAt, lang) && (
                <span className="shrink-0 font-bold" style={{ color: 'var(--brand-gold)' }}>
                  {countdownLabel(m.startsAt, lang)}
                </span>
              )}
            </div>
          </div>
        );

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              {[
                { id: 'live' as const, ar: liveList.length > 0 ? `مباشر (${liveList.length})` : 'مباشر', en: liveList.length > 0 ? `Live (${liveList.length})` : 'Live', dot: liveList.length > 0 },
                { id: 'upcoming' as const, ar: upList.length > 0 ? t3(lang, `القادمة (${upList.length})`, `الجاية (${upList.length})`, `Upcoming (${upList.length})`) : t3(lang, 'القادمة', 'الجاية', 'Upcoming'), en: upList.length > 0 ? `Upcoming (${upList.length})` : 'Upcoming', dot: false },
                { id: 'results' as const, ar: resList.length > 0 ? `النتائج (${resList.length})` : 'النتائج', en: resList.length > 0 ? `Results (${resList.length})` : 'Results', dot: false },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setMatchSubTab(t.id)}
                  className="pb-2 min-h-[40px] text-xs font-bold flex items-center gap-2 cursor-pointer border-b-2 transition-colors"
                  style={{
                    borderColor: matchSubTab === t.id ? 'var(--text-primary)' : 'transparent',
                    color: matchSubTab === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {t.dot && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                  <span>{lang !== 'en' ? t.ar : t.en}</span>
                </button>
              ))}
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {activeList.filter(isOurRegion).map(renderRow)}
              {activeList.some((m) => !isOurRegion(m)) && activeList.some(isOurRegion) && (
                <div className="eyebrow-label pt-3 pb-1" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'مناطق أخرى' : 'Other regions'}
                </div>
              )}
              {activeList.filter((m) => !isOurRegion(m)).map(renderRow)}
              {activeList.length === 0 && (
                <div className="py-7 text-center text-xs sm:text-sm space-y-3" style={{ color: 'var(--text-secondary)' }}>
                  <div>
                    {matchSubTab === 'live'
                      ? liveElsewhere.length > 0
                        ? t3(
                            lang,
                            `لا توجد مباريات مباشرة في ${GAME_TITLE[gameFilter]} — يوجد ${liveElsewhere.length} في ${GAME_TITLE[liveElsewhere[0].game] || ''}`,
                            `مفيش ماتشات شغالة في ${GAME_TITLE[gameFilter]} — في ${liveElsewhere.length} مباشر في ${GAME_TITLE[liveElsewhere[0].game] || ''}`,
                            `Nothing live in ${GAME_TITLE[gameFilter]} — ${liveElsewhere.length} live in ${GAME_TITLE[liveElsewhere[0].game] || ''}`
                          )
                        : t3(lang, 'لا توجد مباريات مباشرة حالياً.', 'مفيش ماتشات شغالة دلوقتي.', 'No matches are live right now.')
                      : t3(lang, 'لا توجد مباريات في هذا القسم.', 'مفيش ماتشات هنا.', 'No matches here.')}
                  </div>
                  {(() => {
                    const alternatives = [
                      { id: 'live' as const, count: liveList.length, label: t3(lang, 'المباشر', 'المباشر', 'Live') },
                      { id: 'upcoming' as const, count: upList.length, label: t3(lang, 'القادمة', 'الجاية', 'Upcoming') },
                      { id: 'results' as const, count: resList.length, label: t3(lang, 'النتائج', 'النتائج', 'Results') },
                    ].filter((t) => t.id !== matchSubTab && t.count > 0);
                    if (alternatives.length === 0) return null;
                    return (
                      <div className="flex flex-wrap justify-center gap-2">
                        {alternatives.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setMatchSubTab(t.id)}
                            className="min-h-[36px] px-3.5 rounded-md border text-xs font-bold cursor-pointer transition-colors hover:border-[var(--brand-gold)]"
                            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                          >
                            {t.label} ({t.count})
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {(matchSubTab === 'live' || matchSubTab === 'results') && (
              <div dir="ltr" className="flex justify-start pt-1.5">
                <a
                  href="https://grid.gg/riot-open-access/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Powered by GRID"
                  className="inline-flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity"
                >
                  <img src={GRID_MARK} alt="GRID" className="h-2.5 w-auto" loading="lazy" />
                  <span className="text-[10px] leading-none">
                    {lang !== 'en' ? 'بيانات المباريات من' : 'Match data by'}
                  </span>
                </a>
              </div>
            )}

            {/* Match Detail Modal (1v1 / Team vs Team + Live Stream) */}
            {selectedMatch && (
              <div
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setSelectedMatch(null)}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={lang !== 'en' ? 'تفاصيل المباراة' : 'Match details'}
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
                              ? 'var(--game-val-text)'
                              : selectedMatch.game === 'wild-rift'
                                ? 'var(--game-wr-text)'
                                : 'var(--game-lol-text)',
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
                    <button
                      type="button"
                      onClick={() => setSelectedMatch(null)}
                      aria-label={lang !== 'en' ? 'إغلاق تفاصيل المباراة' : 'Close match details'}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="text-center space-y-1">
                    <div className="text-xs font-extrabold text-[var(--amber-text)]">{lang !== 'en' ? selectedMatch.eventAr || selectedMatch.event : selectedMatch.event}</div>
                    {(selectedMatch.roundInfo || selectedMatch.roundInfoAr) && (
                      <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? selectedMatch.roundInfoAr || selectedMatch.roundInfo : selectedMatch.roundInfo}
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
                        <div className="font-display font-black text-lg text-[var(--amber-text)]">VS</div>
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

                  {/* Head to head: the previous meetings between these two sides, from
                      the results we already hold. Renders nothing when they have
                      never met, and never counts the match you are looking at. */}
                  {(() => {
                    const norm = (n: string) => (n || '').trim().toLowerCase();
                    const a = norm(selectedMatch.team1);
                    const b = norm(selectedMatch.team2);
                    if (!a || !b) return null;
                    const meetings = matchCenter.results.filter((m) => {
                      if (m.id === selectedMatch.id) return false;
                      const t1 = norm(m.team1);
                      const t2 = norm(m.team2);
                      return (t1 === a && t2 === b) || (t1 === b && t2 === a);
                    });
                    if (meetings.length === 0) return null;
                    const winsA = meetings.filter((m) => (norm(m.team1) === a ? m.winnerIndex === 1 : m.winnerIndex === 2)).length;
                    const winsB = meetings.filter((m) => (norm(m.team1) === a ? m.winnerIndex === 2 : m.winnerIndex === 1)).length;
                    return (
                      <div className="rounded-2xl border p-4 space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                          <span className="text-sm font-extrabold">{lang !== 'en' ? 'المواجهات المباشرة' : 'Head to head'}</span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-[12px]">
                          <span className="truncate max-w-[40%] text-end">{selectedMatch.team1}</span>
                          <span className="font-display font-black text-lg tabular-nums">{winsA}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>–</span>
                          <span className="font-display font-black text-lg tabular-nums">{winsB}</span>
                          <span className="truncate max-w-[40%] text-start">{selectedMatch.team2}</span>
                        </div>
                        <div className="text-center text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en'
                            ? `${meetings.length} مواجهة سابقة بين الفريقين`
                            : `${meetings.length} previous ${meetings.length === 1 ? 'meeting' : 'meetings'}`}
                        </div>
                        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                          {meetings.slice(0, 3).map((m) => (
                            <div key={m.id} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                              <bdi dir="auto" className="truncate">{lang !== 'en' ? m.eventAr || m.event : m.event}</bdi>
                              <bdi dir="ltr" className="shrink-0 tabular-nums">{dateOnlyLabel(m.timeLabel)}</bdi>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {selectedMatch.status === 'upcoming' && selectedMatch.startsAt && (() => {
                    const startMs = Date.parse(selectedMatch.startsAt);
                    if (!Number.isFinite(startMs)) return null;
                    const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
                    const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${selectedMatch.team1} vs ${selectedMatch.team2} — ${selectedMatch.event}`)}&dates=${fmt(startMs)}/${fmt(startMs + 2 * 3600 * 1000)}&details=${encodeURIComponent(`SOBEK GG (${selectedMatch.game})`)}`;
                    return (
                      <a
                        href={calUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 rounded-full border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:border-[var(--amber-text)] transition-colors"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--brand-gold)' }}
                      >
                        <Calendar className="w-4 h-4" />
                        <span>{lang !== 'en' ? 'أضف تذكير للمباراة في التقويم' : 'Add match reminder to Calendar'}</span>
                      </a>
                    );
                  })()}

                  {/* GRID series carry no external match page. A button that only
                      reloads this same list is worse than no button at all. */}
                  {/^https?:\/\//i.test(selectedMatch.url || '') && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={selectedMatch.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 rounded-full border text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 hover:border-[#0284c7] transition-colors"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>{lang !== 'en' ? 'صفحة المباراة الرسمية' : 'Official Match Page'}</span>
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
          const { activeSet, activeList } = getCreatorLivePlatforms(creator.platforms);
          const hasAnyLive = activeList.length > 0;

          const isFavCreator = savedIds.includes(creator.id);
          const creatorGame = creator.games[0] || gameFilter;
          const profileHref = `/streamers/${creatorGame}/${encodeURIComponent(creator.id)}`;
          return (
            <div
              key={creator.id}
              className="cv-auto riot-card p-4 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 relative min-h-[132px] sm:min-h-[120px]"
            >
              <a
                href={profileHref}
                onClick={(e) => {
                  e.preventDefault();
                  openTeamOrCreator(creator.name, creator.avatarUrl);
                }}
                className="col-span-2 sm:col-span-1 flex items-center gap-3.5 text-start cursor-pointer group min-w-0"
              >
                {creator.avatarUrl ? (
                  <img
                    src={creator.avatarUrl}
                    alt={creator.name}
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 horus-icon-oct object-cover shrink-0"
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
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span className="font-semibold text-[15px] truncate group-hover:underline">
                      {creator.name}
                    </span>
                    {creator.verified && <BadgeCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                    {activeList.map((entry) => (
                      <span
                        key={entry.platform}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shrink-0"
                        style={{ backgroundColor: entry.bg, color: entry.text, boxShadow: `0 0 8px ${entry.color}66` }}
                        title={`${entry.platform} LIVE`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: entry.text }} />
                        <span>LIVE</span>
                        {entry.info.viewerCount > 0 && (
                          <bdi dir="ltr" className="font-display">• {entry.info.viewerCount.toLocaleString()}</bdi>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                    {creator.handle}{countryLabel(creator.country, lang) ? ` • ${countryLabel(creator.country, lang)}` : ''}
                  </div>
                  <p className="text-xs leading-4 line-clamp-2 min-h-8 overflow-hidden" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? creator.specialtyAr : creator.specialtyEn}
                  </p>
                </div>
              </a>

              <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-end gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  {[...creator.platforms]
                    .sort((a, b) => {
                      const order: Record<string, number> = { Twitch: 0, Kick: 1, YouTube: 2, TikTok: 3, Facebook: 4 };
                      return (order[a.platform] ?? 9) - (order[b.platform] ?? 9);
                    })
                    .map((p, idx) => {
                    const isPlatformLive = activeSet.has(p.platform);
                    return (
                      <a
                        key={`${creator.id}-${p.platform}-${idx}`}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={p.label || `${creator.name} on ${p.platform}`}
                        title={
                          isPlatformLive
                            ? `${p.platform} • LIVE NOW`
                            : p.label || p.platform
                        }
                        className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border hover:bg-white/5 transition-all"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          ...getPlatformButtonStyle(p.platform, isPlatformLive, hasAnyLive && !isPlatformLive),
                        }}
                      >
                        {getPlatformIcon(p.platform)}
                        {isPlatformLive && (
                          <span
                            className="absolute -top-1 -end-1 w-2.5 h-2.5 rounded-full ring-2 ring-[#070a10] animate-pulse"
                            style={{ backgroundColor: PLATFORM_LIVE_META[p.platform]?.color || '#ef4444' }}
                          />
                        )}
                      </a>
                    );
                  })}
                </div>
                {onSetNotifyCreator && (
                  <button
                    type="button"
                    onClick={() => onSetNotifyCreator(creator.id, !notifyCreatorIds.includes(creator.id))}
                    aria-label={
                      notifyCreatorIds.includes(creator.id)
                        ? lang !== 'en' ? `إيقاف إشعارات ${creator.name}` : `Mute ${creator.name} alerts`
                        : lang !== 'en' ? `تفعيل إشعارات ${creator.name}` : `Enable ${creator.name} alerts`
                    }
                    aria-pressed={notifyCreatorIds.includes(creator.id)}
                    className="ms-auto min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                  >
                    {notifyCreatorIds.includes(creator.id) ? (
                      <Bell className="w-4 h-4 text-[#22c55e] fill-[#22c55e]/20" />
                    ) : (
                      <BellOff className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                )}
                {onToggleSave && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleSave(creator.id);
                      // Heart only toggles favorite; bell is independent
                    }}
                    aria-label={
                      isFavCreator
                        ? lang !== 'en' ? `إزالة ${creator.name} من المفضلة` : `Remove ${creator.name} from favorites`
                        : lang !== 'en' ? `إضافة ${creator.name} للمفضلة` : `Add ${creator.name} to favorites`
                    }
                    aria-pressed={isFavCreator}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isFavCreator ? 'text-[var(--amber-text)] fill-[var(--amber-text)]' : 'text-slate-400'}`} />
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
              color: '#0284c7',
              items: filteredCreators.filter((c) => c.games.includes('wild-rift') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'lol-pc' as const,
              titleAr: 'صناع محتوى LoL PC',
              titleEn: 'League of Legends PC Creators',
              color: '#8c661c',
              items: filteredCreators.filter((c) => c.games.includes('lol-pc') && (!liveOnly || isCreatorLive(c))),
            },
            {
              key: 'valorant' as const,
              titleAr: 'صناع محتوى Valorant',
              titleEn: 'VALORANT Creators',
              color: '#9b1c28',
              items: filteredCreators.filter((c) => c.games.includes('valorant') && (!liveOnly || isCreatorLive(c))),
            },
          ]
        )
          .filter((sec) => (mode === 'streamers' && streamersShowAll ? sec.items.length > 0 : sec.key === gameFilter && sec.items.length > 0))
          .sort((a, b) => {
            if (mode === 'streamers' && streamersShowAll && streamerSort === 'live') {
              const liveA = a.items.filter(isCreatorLive).length;
              const liveB = b.items.filter(isCreatorLive).length;
              if (liveA !== liveB) return liveB - liveA;
            }
            return 0;
          });

        return (
          <div className="space-y-8">
            {creatorSections.map((sec) => (
              <section key={sec.key} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h2 className="text-base sm:text-lg font-black flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sec.color }} />
                    <span>{lang !== 'en' ? sec.titleAr : sec.titleEn}</span>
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
                      ? lang !== 'en'
                        ? 'مفيش حد لايف دلوقتي في اللعبة دي.'
                        : 'Nobody is live in this game right now.'
                      : lang !== 'en'
                        ? 'مفيش صناع محتوى مطابقين للبحث الحالي.'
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
                    {lang !== 'en' ? 'عرض كل صناع المحتوى' : 'Show all creators'}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {notifyPromptCreator && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setNotifyPromptCreator(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              {notifyPromptCreator.avatarUrl && (
                <img src={notifyPromptCreator.avatarUrl} alt={notifyPromptCreator.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold truncate">{notifyPromptCreator.name}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'تمت الإضافة للمفضلة ❤️' : 'Added to favorites ❤️'}
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? `تحب تستقبل إشعار على جهازك أول ما ${notifyPromptCreator.name} يطلع لايف؟`
                : `Do you want to receive a notification when ${notifyPromptCreator.name} goes live?`}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  const cId = notifyPromptCreator.id;
                  onSetNotifyCreator?.(cId, true);
                  const nextList = notifyCreatorIds.includes(cId) ? notifyCreatorIds : [...notifyCreatorIds, cId];
                  const res = await subscribeToFavoriteLivePush(nextList);
                  if (res.ok) {
                    try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
                    setNotifyEnabled(true);
                  }
                  if (!res.ok) { if (res.reason === 'denied') setShowDeniedPopup(true); else if (res.messageAr || res.messageEn) setNotifyFeedback(lang !== 'en' ? (res.messageAr || '') : (res.messageEn || '')); }
                  setNotifyPromptCreator(null);
                }}
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                <span>{lang !== 'en' ? 'أيوة، نبهني' : 'Yes, notify me'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetNotifyCreator?.(notifyPromptCreator.id, false);
                  setNotifyPromptCreator(null);
                }}
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold border inline-flex items-center justify-center cursor-pointer hover:bg-white/5"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                {lang !== 'en' ? 'لأ، بدون إشعار' : 'No, skip'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeniedPopup && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowDeniedPopup(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl border p-5 space-y-4 shadow-2xl"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[var(--amber-text)]" />
                <h3 className="text-sm font-black">
                  {lang !== 'en' ? 'تفعيل إشعارات المتصفح' : 'Allow Browser Notifications'}
                </h3>
              </div>
              <button type="button" onClick={() => setShowDeniedPopup(false)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {(() => {
              const guide = getBrowserUnlockGuide(lang === 'en' ? 'en' : 'ar');
              return (
                <div className="space-y-2.5">
                  <div className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-between gap-2" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--brand-gold)' }}>
                    <span>{guide.browserLabel}</span>
                    <span dir="ltr" className="font-mono text-[10px] opacity-80 truncate">{guide.siteHost}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en'
                      ? 'المتصفح عندك حافظ إن الإشعارات مقفولة للموقع ده، افتحها بالخطوات دي:'
                      : 'Your browser saved Notifications as Blocked for this site. Unlock with these steps:'}
                  </p>
                  <ol className="text-xs space-y-2 ps-4 list-decimal font-semibold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {guide.steps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>
              );
            })()}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  const targetIds = notifyCreatorIds.length > 0 ? notifyCreatorIds : savedIds;
    setNotifyEnabled(true);
    const res = await subscribeToFavoriteLivePush(targetIds);
                  if (res.ok) {
                    try { localStorage.setItem('horus_live_notify_enabled', '1'); } catch {}
                    setNotifyEnabled(true);
                    setShowDeniedPopup(false);
                  }
                }}
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-extrabold bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] cursor-pointer"
              >
                {lang !== 'en' ? 'سمحت، فعّل الآن 🔔' : 'I Allowed, Activate 🔔'}
              </button>
              <button
                type="button"
                onClick={() => setShowDeniedPopup(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold border cursor-pointer hover:bg-white/5"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                {lang !== 'en' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};