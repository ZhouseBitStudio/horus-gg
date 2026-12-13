import React, { useEffect, useMemo, useState } from 'react';
import { SortDropdown } from './SortDropdown';
import { BrandMark, type BrandMarkName } from './GameBrandIcon';
import { valorantRosterFor, valorantRosterMissing, valorantTeamHistoric, type ValorantRosterPlayer } from '../data/valorantData';
import { teamAccent } from '../data/teamAccents';
import { accentGradient, useTeamAccent } from '../data/crestAccent';
import { crestUrlForTeam } from '../data/teamCrests';
import { historicLolTeam, hasNoCurrentSide } from '../data/historicTeams';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Heart,
  Radio,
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

// Worlds is one tournament series: use a centered crop of its official event
// emblem so the year-specific wordmark never becomes the tournament title.
const WORLDS_EVENT_MARK_URL = 'https://cdn.sanity.io/images/dsfx7636/news_live/5acc6d8e824f7ca76b4b9cf1f4b5e3b064916d1f-1920x1080.jpg?w=640&fit=crop&auto=format&q=80';

const WorldsTournamentMark: React.FC<{ size: number }> = ({ size }) => (
  <span
    className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl"
    style={{ width: size, height: size, backgroundColor: '#10151d', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)' }}
  >
    <img src={WORLDS_EVENT_MARK_URL} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-cover object-center" />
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
const TeamMark: React.FC<{ logo?: string; name: string; size?: number }> = ({ logo, name, size = 32 }) => {
  const [failed, setFailed] = React.useState(false);
  const resolvedLogo = logo || crestUrlForTeam(name);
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
        backgroundColor: '#e7e7ea',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.45)',
      }}
    >
      {showLogo ? (
        <img
          loading="lazy"
          decoding="async"
          src={resolvedLogo}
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
// A fixture within the next day counts down instead of only stating a clock, and
// a completed match with no recorded score says so rather than reading as a draw
// of nothing. Both are derived from the feed, never invented.
const countdownLabel = (startsAt: string | undefined, lang: 'ar' | 'en') => {
  if (!startsAt) return '';
  const ms = new Date(startsAt).getTime() - Date.now();
  if (!Number.isFinite(ms) || ms <= 0 || ms > 24 * 3600 * 1000) return '';
  const totalMin = Math.round(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (lang === 'ar') {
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
  const localized = stripYearFromTitle(lang === 'ar' ? tournament.nameAr : tournament.nameEn);
  if (lang !== 'ar') return localized;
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
  `#/player?game=${encodeURIComponent(game)}&team=${encodeURIComponent(team)}&name=${encodeURIComponent(name)}`;

const PlayerCard: React.FC<{ name: string; role?: string; image?: string; lang: 'ar' | 'en'; accent?: string; crest?: string; href?: string }> = ({ name, image, accent, crest, href }) => {
  const tone = accent || teamAccent(name);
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
      className="group relative rounded-2xl overflow-hidden block"
      style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}
    >
      {/* The card is the team's colour, edge to edge. Nothing is laid over the
          photo: no fade, no vignette, no shadow across the face. */}
      <div
        className="relative aspect-[4/5] overflow-hidden"
        style={{ backgroundColor: tone, backgroundImage: accentGradient(tone) }}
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
          <InitialsFace initials={initials} crest={crest} />
        )}
        {/* The name band is drawn over the bottom of the card, so the portrait runs
            down behind it: the neck continues past the frame and the jersey is under
            the band, never a cut line in mid-air. Still solid, still readable. */}
        <div className="absolute inset-x-0 bottom-0 h-[17%] flex items-center px-3" style={{ backgroundColor: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="font-black text-sm truncate w-full" style={{ color: 'var(--text-primary)' }}>
            {name}
          </div>
        </div>
      </div>
    </a>
  );
};


const RosterCard: React.FC<{ player: ValorantRosterPlayer; lang: 'ar' | 'en'; accent?: string; crest?: string; href?: string }> = ({ player, accent, crest, href }) => {
  const tone = accent || '#101826';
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
    <a href={href || undefined} className="group relative rounded-2xl overflow-hidden block" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)' }}>
      <div
        className="relative aspect-[4/5] overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: tone, backgroundImage: accentGradient(tone) }}
      >
        {player.photo ? (
          <img src={player.photo} alt={player.player} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" />
        ) : (
          <InitialsFace initials={initials} crest={crest} />
        )}
        <div className="absolute inset-x-0 bottom-0 h-[17%] flex items-center px-3" style={{ backgroundColor: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="font-black text-sm truncate w-full" style={{ color: 'var(--text-primary)' }}>{player.player}</div>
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

function tournamentChampionLabel(tournament: TournamentRecord, teamName: string, lang: 'ar' | 'en'): string {
  const record = tournament.championTitleCounts?.find((entry) =>
    normalizeTeamTitleName(entry.team) === normalizeTeamTitleName(teamName),
  );
  const label = lang === 'ar' ? record?.labelAr || tournament.nameAr : record?.labelEn || tournament.nameEn;
  if (lang !== 'ar') return stripYearFromTitle(label);
  const arabicLabel = stripYearFromTitle(label).replace(/\s*\([^)]*[A-Za-z][^)]*\)/g, '').trim();
  return /[\u0600-\u06FF]/.test(arabicLabel) ? arabicLabel : stripYearFromTitle(label);
}

// The roster as the player feed knows it, which is the only place a portrait can
// come from. Falls back to the curated roster names when the feed has none.
const TeamRosterPanel: React.FC<{
  name: string;
  game: string;
  lang: 'ar' | 'en';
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
            <RosterCard key={`${player.player}-${idx}`} player={player} lang={lang} accent={accent} crest={crestUrlForTeam(name)} href={playerHash(player.player, name, 'valorant')} />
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
          {player.mvp && <Award className="w-3.5 h-3.5 shrink-0 text-[#38bdf8]" aria-label="Finals MVP" />}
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
      <div className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-[#38bdf8]">
        <Users className="w-4 h-4" />
        <span>
          {lang === 'ar' ? 'تشكيلة الفريق الفائز' : 'Winning roster'}
          {tournament.coach ? ` · ${lang === 'ar' ? 'المدرب' : 'Coach'}: ${tournament.coach}` : ''}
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
      const rawHash = window.location.hash;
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
        const slug = parts[2] ? safeDecodeSegment(parts[2]) : '';
        if (!slug) {
          if (activeProfileRef.current) {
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
      // Per-team title summaries are not tournaments: they live on the team page.
      if (t.teamAchievement) return false;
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
              'radial-gradient(120% 140% at 85% 0%, rgba(245,158,11,0.20) 0%, rgba(245,158,11,0.06) 42%, rgba(0,0,0,0) 72%), var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
          }}
        >
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            {teamProfileLogo ? (
              <img loading="lazy" decoding="async"
                src={teamProfileLogo}
                alt={activeProfile.name}
                className="w-[76px] h-[76px] sm:w-28 sm:h-28 rounded-2xl object-contain shrink-0 p-2"
                style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.62) 100%)', boxShadow: '0 14px 34px -14px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(255,255,255,0.12)' }}
              />
            ) : (
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl flex items-center justify-center font-display font-black text-2xl sm:text-3xl shrink-0"
                style={{ backgroundColor: 'rgba(245,158,11,0.14)', color: '#f5b942', boxShadow: 'inset 0 0 0 1px rgba(245,158,11,0.28)' }}
              >
                {activeProfile.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="min-w-0 text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight break-words [overflow-wrap:anywhere]">
                  {activeProfile.name}
                </h1>
                {activeProfile.verified && <BadgeCheck className="w-5 h-5 text-[#f59e0b]" />}
                {(() => {
                  const historic = valorantTeamHistoric(activeProfile.name, gameFilter) || (gameFilter === 'lol-pc' ? historicLolTeam(activeProfile.name) : null);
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
                {activeProfile.kind !== 'creator' && teamTitleCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold" style={{ backgroundColor: 'rgba(245,158,11,0.14)', color: 'var(--brand-gold)' }}>
                    {lang === 'ar' ? `${teamTitleCount} لقبًا موثقًا` : `${teamTitleCount} recorded titles`}
                  </span>
                )}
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
          style={{ borderColor: 'var(--border-subtle)', scrollbarWidth: 'none' }}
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
            ...(teamMeta.hasRoster || primaryRoster.length > 0 || Boolean(valorantRosterFor(activeProfile.name))
              ? [['players', lang === 'ar' ? 'اللاعبين' : 'Players']]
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
          {/* A team with no linked channel gets no tile: nothing where there is no data. */}
          {activeProfile.platforms.length > 0 && (
          <div className="rounded-2xl p-4 space-y-1.5"
            style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))', borderTop: '2px solid rgba(245,158,11,0.5)' }}>
            <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'المنصات الرسمية' : 'Official Channels'}
            </div>
            <div className="font-black text-base">{activeProfile.platforms.length}</div>
          </div>
          )}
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
              {lang === 'ar' ? 'ألقاب موثقة في هذه اللعبة' : 'Verified titles in this game'}
            </div>
            <div className="font-display font-black text-lg tabular-nums">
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
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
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
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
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
                  <Trophy className="absolute -top-3 -end-3 w-20 h-20 pointer-events-none" style={{ color: '#f59e0b', opacity: 0.12 }} />
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex min-h-7 items-center rounded-full px-2.5 text-[11px] font-black tabular-nums" style={{ color: 'var(--brand-gold)', backgroundColor: 'rgba(245,158,11,0.12)' }}>
                      {t.year}
                    </span>
                    {tournamentTitleCountForTeam(t, activeProfile.name) > 1 && (
                      <span className="shrink-0 text-[11px] font-bold text-amber-300">
                        {lang === 'ar'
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
                      {lang === 'ar' ? 'مصدر البطولة ↗' : 'Tournament source ↗'}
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
              ? lang === 'ar'
                ? 'صناع المحتوى'
                : 'Content Creators'
              : mainTab === 'teams'
                ? lang === 'ar'
                  ? 'الفرق والمنظمات'
                  : 'Esports Teams'
                : mainTab === 'matches'
                  ? lang === 'ar'
                    ? 'المباريات'
                    : 'Matches'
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

        const matchingEditions = filteredTournaments.filter((t) => t.game === activeGame);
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
                    {lang === 'ar'
                      ? `بطولات ${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'}`
                      : `${activeGame === 'lol-pc' ? 'LoL PC' : activeGame === 'valorant' ? 'VALORANT' : 'Wild Rift'} Tournaments`}
                  </span>
                  <span>{gameTournaments.length}</span>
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
                        className="group relative flex min-h-[208px] min-w-0 flex-col overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5"
                        style={{
                          background: isSelected
                            ? `linear-gradient(145deg, ${gameColor}22, var(--bg-surface) 62%)`
                            : 'linear-gradient(145deg, var(--bg-elevated), var(--bg-surface) 72%)',
                          border: `1px solid ${isSelected ? `${gameColor}88` : 'var(--border-subtle)'}`,
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 14px 30px -24px rgba(0,0,0,0.85)',
                        }}
                      >
                        <span aria-hidden className="absolute inset-x-8 top-0 h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${gameColor}, transparent)` }} />
                        <div className="flex items-start justify-between gap-3">
                          <button type="button" onClick={() => selectTournament(t.id)} aria-pressed={isSelected} className="flex min-w-0 flex-1 items-center gap-3 text-start cursor-pointer rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                            {isWorldsSeries ? (
                              <WorldsTournamentMark size={48} />
                            ) : (
                              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl p-2" style={{ backgroundColor: `${gameColor}18`, boxShadow: `inset 0 0 0 1px ${gameColor}44` }}>
                                <BrandMark brand={tournamentBrand} className="h-full w-full" />
                              </span>
                            )}
                            <span className="min-w-0">
                              <span className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                                <span>{t.scope === 'global' ? (lang === 'ar' ? 'عالمية' : 'Global') : t.scope === 'mena' ? 'MENA' : (lang === 'ar' ? 'إقليمية' : 'Regional')}</span>
                                <span aria-hidden="true">·</span>
                                <span>{lang === 'ar' ? `${series.editions.length} نسخة` : `${series.editions.length} editions`}</span>
                              </span>
                              <span dir={lang === 'ar' ? 'rtl' : 'ltr'} className="block min-h-[3rem] line-clamp-2 font-display text-base sm:text-lg font-extrabold leading-6 break-words [overflow-wrap:anywhere]">{tournamentTitleForLanguage(t, lang)}</span>
                            </span>
                          </button>
                          {onToggleSave && (
                            <button
                              type="button"
                              aria-label={lang === 'ar' ? (isFav ? 'إزالة البطولة من المفضلة' : 'إضافة البطولة للمفضلة') : (isFav ? 'Remove tournament from favorites' : 'Add tournament to favorites')}
                              aria-pressed={isFav}
                              onClick={(e) => {
                                e.stopPropagation();
                                const savedEditions = series.editions.filter((edition) => savedIds.includes(edition.id));
                                if (savedEditions.length > 0) savedEditions.forEach((edition) => onToggleSave(edition.id));
                                else onToggleSave(t.id);
                              }}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-muted)] cursor-pointer"
                              style={{ color: isFav ? '#ef4444' : 'var(--text-secondary)' }}
                            >
                              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          )}
                        </div>
                        <div className="mt-auto flex min-w-0 items-center gap-3 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
                          <button type="button" onClick={() => openTeamOrCreator(t.winner, crestUrlForTeam(t.winner) || t.winnerLogo)} aria-label={lang === 'ar' ? `افتح صفحة الفريق ${t.winner}` : `Open ${t.winner} team page`} className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                            <TeamMark logo={crestUrlForTeam(t.winner) || t.winnerLogo} name={t.winner} size={36} />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'آخر بطل' : 'Latest champion'}</div>
                            <div className="truncate text-sm font-bold">{t.winner}</div>
                          </div>
                          {t.score && <bdi dir="ltr" className="shrink-0 rounded-lg px-2 py-1 font-mono-code text-xs font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>{t.score}</bdi>}
                          <span className="shrink-0 rounded-full px-2 py-1 text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                            {lang === 'ar' ? `${series.editions.length} نسخة` : `${series.editions.length} editions`}
                          </span>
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
                      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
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
                              {activeTournamentIsWorlds ? 'Worlds' : activeTournament.scope === 'global' ? (lang === 'ar' ? 'بطولة عالمية' : 'Global tournament') : activeTournament.scope === 'mena' ? 'MENA' : (lang === 'ar' ? 'بطولة إقليمية' : 'Regional tournament')}
                            </div>
                            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang === 'ar' ? `${activeSeriesEditions.length} نسخة مسجلة` : `${activeSeriesEditions.length} recorded editions`}
                            </div>
                          </div>
                        </div>
                        <h2 dir={lang === 'ar' ? 'rtl' : 'ltr'} className="break-words text-xl sm:text-2xl font-black leading-snug [overflow-wrap:anywhere]">
                          {tournamentTitleForLanguage(activeTournament, lang)}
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
                        onClick={() => openTeamOrCreator(activeTournament.winner, crestUrlForTeam(activeTournament.winner) || activeTournament.winnerLogo)}
                        className="px-4 py-2 rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
                      >
                        {lang === 'ar' ? 'صفحة الفريق ←' : 'Team Profile →'}
                      </button>
                    </div>
                  </div>

                  {/* One competition page owns its edition archive. Year and champion
                      stay together; the winner crest opens that team's profile. */}
                  <section className="space-y-3 rounded-2xl border p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                          {lang === 'ar' ? 'سجل الأبطال عبر السنوات' : 'Champions Through the Years'}
                        </h3>
                        <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar' ? 'اضغط على السنة لعرض تفاصيل نسختها، أو على شعار البطل لفتح صفحة الفريق.' : 'Select a year for that edition, or its champion crest to open the team profile.'}
                        </p>
                      </div>
                      <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}>
                        {lang === 'ar' ? `${activeSeriesEditions.length} نسخة` : `${activeSeriesEditions.length} editions`}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                      {activeSeriesEditions.map((ed, idx) => {
                        const isCurrent = ed.id === activeTournament.id;
                        return (
                          <div key={ed.id} className="flex min-w-0 items-center gap-3 rounded-xl border p-3" style={{ backgroundColor: isCurrent ? 'var(--bg-elevated)' : 'var(--bg-muted)', borderColor: isCurrent ? gameColor : 'var(--border-subtle)' }}>
                            <button type="button" onClick={() => selectTournament(ed.id)} aria-current={isCurrent ? 'true' : undefined} className="flex min-w-0 flex-1 items-center gap-3 text-start cursor-pointer rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                              <bdi dir="ltr" className="inline-flex h-10 min-w-12 shrink-0 items-center justify-center rounded-lg px-2 font-display font-bold text-sm tabular-nums" style={{ color: gameColor, backgroundColor: 'var(--bg-surface)' }}>{ed.year}</bdi>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs sm:text-sm font-extrabold">{ed.winner}</span>
                                {ed.runnerUp && <span className="mt-0.5 block truncate text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? `الوصيف: ${ed.runnerUp}` : `Runner-up: ${ed.runnerUp}`}</span>}
                              </span>
                            </button>
                            <button type="button" onClick={() => openTeamOrCreator(ed.winner, crestUrlForTeam(ed.winner) || ed.winnerLogo)} aria-label={lang === 'ar' ? `افتح صفحة الفريق ${ed.winner}` : `Open ${ed.winner} team page`} title={lang === 'ar' ? `صفحة ${ed.winner}` : `${ed.winner} team page`} className="shrink-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ outlineColor: gameColor }}>
                              <TeamMark logo={crestUrlForTeam(ed.winner) || ed.winnerLogo} name={ed.winner} size={40} />
                            </button>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              {ed.score && <bdi dir="ltr" className="font-display text-xs font-bold text-emerald-400">{ed.score}</bdi>}
                              {idx === 0 && <span className="rounded-full px-2 py-0.5 bg-emerald-500/15 text-emerald-400 text-[9px] font-semibold">{lang === 'ar' ? 'الأحدث' : 'Latest'}</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Edition story and verified highlights stay with the archive. */}
                  <section className="space-y-2 rounded-2xl border p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
                    <h3 className="text-sm sm:text-base font-extrabold" style={{ color: gameColor }}>
                      {lang === 'ar' ? `نبذة عن نسخة ${activeTournament.year}` : `About the ${activeTournament.year} edition`}
                    </h3>
                    <p className="text-xs sm:text-sm leading-7" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? activeTournament.notesAr : activeTournament.notesEn}
                    </p>
                    {(activeTournament.finalDate || activeTournament.windowStart || activeTournament.location) && (
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                        {activeTournament.finalDate && <span className="rounded-full px-2.5 py-1" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>{lang === 'ar' ? 'النهائي' : 'Final'} · <bdi dir="ltr">{activeTournament.finalDate}</bdi></span>}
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
                        {lang === 'ar' ? 'المباريات والنتائج داخل البطولة:' : 'Matches & Scoreboard:'}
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
                              <span className={`min-w-0 text-xs leading-4 line-clamp-2 ${m.winnerIndex === 1 ? 'text-[#f59e0b]' : ''}`}>{m.team1}</span>
                              {m.score1 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score1}</span>
                              )}
                            </div>
                            <div className="min-w-[72px] sm:min-w-[92px] max-w-[112px] px-1 text-center">
                              <div className="text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? 'ضد' : 'vs'}
                              </div>
                              <div className="text-[10px] leading-tight line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                                {lang === 'ar' ? m.stageAr : m.stageEn} • <bdi dir="ltr">{m.date}{m.timeCairo ? ` ${m.timeCairo}` : ''}</bdi>
                              </div>
                            </div>
                            <div className="flex items-center justify-between gap-1.5 min-w-0">
                              {m.score2 !== undefined && (
                                <span className="font-display font-bold text-sm tabular-nums shrink-0">{m.score2}</span>
                              )}
                              <span className={`min-w-0 text-xs leading-4 line-clamp-2 ${m.winnerIndex === 2 ? 'text-[#f59e0b]' : ''}`}>{m.team2}</span>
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

                <TournamentRosterPanel tournament={activeTournament} gameColor={gameColor} lang={lang} />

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
              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {gameTeams.map((team) => {
                  // Curated crest first, then the same feed crest the team page uses,
                  // and initials only when neither source has one. The order matters:
                  // the feed still serves stale or wrong squares for some teams.
                  const crest = crestUrlForTeam(team.name) || team.avatarUrl;
                  return (
                  <div
                    key={team.id}
                    className="group relative h-full min-h-[224px] overflow-hidden rounded-2xl p-4 sm:p-5 flex flex-col gap-3 transition-transform duration-300 hover:-translate-y-0.5"
                    style={{
                      background: 'linear-gradient(158deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.012) 58%, rgba(245,158,11,0.055) 100%)',
                      border: '1px solid var(--border-subtle)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 14px 32px -24px rgba(0,0,0,0.9)',
                    }}
                  >
                    {/* One gold hairline instead of a frame, so the tile reads as a
                        surface rather than a box. */}
                    <span
                      aria-hidden
                      className="absolute inset-x-8 top-0 h-[2px] rounded-full"
                      style={{ background: 'linear-gradient(90deg, rgba(245,158,11,0) 0%, rgba(245,158,11,0.7) 50%, rgba(245,158,11,0) 100%)' }}
                    />
                    <button
                      type="button"
                      onClick={() => openTeamOrCreator(team.name, crest)}
                      className="flex flex-col items-start gap-3 text-start cursor-pointer min-w-0"
                    >
                      {/* A crest can be white or near-white, which vanishes on the light
                          theme. Every crest sits on the same dark plate, so a white mark
                          reads on both surfaces the way a sponsor wall does. */}
                      <div
                        className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center p-2"
                        style={{
                          background: 'linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.62) 100%)',
                          boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)',
                        }}
                      >
                        <span
                          aria-hidden
                          className="absolute inset-0 rounded-full blur-lg opacity-70"
                          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.3) 0%, rgba(245,158,11,0) 70%)' }}
                        />
                        {crest ? (
                          <img
                            src={crest}
                            alt={team.name}
                            loading="lazy"
                            className="relative w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.06]"
                          />
                        ) : (
                          <span className="relative font-display font-black text-lg" style={{ color: 'var(--brand-gold)' }}>
                            {team.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-[13px] sm:text-sm leading-5 line-clamp-2 min-h-10 min-w-0 transition-colors group-hover:text-[#f5b942]">
                            {team.name}
                          </span>
                          {team.verified && <BadgeCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-blue)' }} />}
                          {(valorantTeamHistoric(team.name, gameFilter) || historicLolTeam(team.name)) && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                              {lang === 'ar' ? 'تاريخي' : 'Historic'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] sm:text-[12px] leading-4 line-clamp-2 min-h-8" style={{ color: 'var(--text-secondary)' }}>
                          {[countryLabel(team.country, lang), lang === 'ar' ? team.roleBadgeAr : team.roleBadgeEn].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                    </button>
                    {team.platforms.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-auto">
                        {team.platforms.map((p, idx) => (
                          <a
                            key={idx}
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${team.name} — ${p.platform}`}
                            className="w-8 h-8 rounded-lg inline-flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-white/5 transition"
                            style={{ border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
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
        // Liveness is a fact about the whole match feed, not about the tab you
        // happen to be on. When nothing is live in this game but something is
        // live elsewhere, say where it is instead of reading as "nothing live".
        const liveElsewhere = matchCenter.live.filter(
          (m) => m.game !== gameFilter && isRealFixture(m)
        );
        const GAME_TITLE: Record<string, string> = { 'lol-pc': 'LoL PC', 'wild-rift': 'Wild Rift', valorant: 'VALORANT' };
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
                {m.status === 'upcoming' ? (
                  <span dir={lang === 'ar' ? 'rtl' : 'ltr'} className="font-bold text-[10px] sm:text-xs" style={{ color: 'var(--text-secondary)' }}>{lang === 'ar' ? 'ضد' : 'VS'}</span>
                ) : seriesScore(m) ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">
                    {seriesScore(m)!.a} <span style={{ color: 'var(--text-secondary)' }}>–</span> {seriesScore(m)!.b}
                  </span>
                ) : m.status === 'completed' ? (
                  <span className="text-[10px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'النتيجة مش مسجلة' : 'No score recorded'}
                  </span>
                ) : m.status === 'live' ? (
                  <span className="font-display font-bold text-[13px] sm:text-sm tabular-nums whitespace-nowrap">0 <span style={{ color: 'var(--text-secondary)' }}>–</span> 0</span>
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
              {m.status === 'upcoming' && countdownLabel(m.startsAt, lang) && (
                <span className="shrink-0 font-bold" style={{ color: 'var(--brand-gold)' }}>
                  {countdownLabel(m.startsAt, lang)}
                </span>
              )}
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
                    ? liveElsewhere.length > 0
                      ? lang === 'ar'
                        ? `مفيش ماتشات شغالة في ${GAME_TITLE[gameFilter]} — في ${liveElsewhere.length} مباشر في ${GAME_TITLE[liveElsewhere[0].game] || ''}`
                        : `Nothing live in ${GAME_TITLE[gameFilter]} — ${liveElsewhere.length} live in ${GAME_TITLE[liveElsewhere[0].game] || ''}`
                      : lang === 'ar'
                      ? 'مفيش ماتشات شغالة دلوقتي'
                      : 'No matches are live right now.'
                    : lang === 'ar'
                    ? 'لا توجد مباريات هنا.'
                    : 'No matches here.'}
                </div>
              )}
            </div>

            {matchSubTab === 'live' && liveList.some((match) => match.source === 'grid') && (
              <div className="flex justify-end pt-1">
                <a
                  href="https://grid.gg/riot-open-access/"
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  aria-label="Esports data powered by GRID"
                  className="inline-flex items-center gap-1 opacity-40 hover:opacity-70 transition-opacity"
                >
                  <img src={GRID_MARK} alt="GRID" className="h-2.5 w-auto" loading="lazy" />
                  <span className="text-[9px] leading-none">Esports data powered by GRID</span>
                </a>
              </div>
            )}

            {livePreview && (
              <div className="pt-1">
                <div className="eyebrow-label pb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  {liveList.length === 0
                    ? liveElsewhere.length > 0
                      ? lang === 'ar'
                        ? `مفيش ماتشات شغالة في ${GAME_TITLE[gameFilter]} — في ${liveElsewhere.length} مباشر في ${GAME_TITLE[liveElsewhere[0].game] || ''}. أقرب المباريات:`
                        : `Nothing live in ${GAME_TITLE[gameFilter]} — ${liveElsewhere.length} live in ${GAME_TITLE[liveElsewhere[0].game] || ''}. Next up:`
                      : lang === 'ar'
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
                          <span className="text-sm font-extrabold">{lang === 'ar' ? 'المواجهات المباشرة' : 'Head to head'}</span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-[12px]">
                          <span className="truncate max-w-[40%] text-end">{selectedMatch.team1}</span>
                          <span className="font-display font-black text-lg tabular-nums">{winsA}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>–</span>
                          <span className="font-display font-black text-lg tabular-nums">{winsB}</span>
                          <span className="truncate max-w-[40%] text-start">{selectedMatch.team2}</span>
                        </div>
                        <div className="text-center text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                          {lang === 'ar'
                            ? `${meetings.length} مواجهة سابقة بين الفريقين`
                            : `${meetings.length} previous ${meetings.length === 1 ? 'meeting' : 'meetings'}`}
                        </div>
                        <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                          {meetings.slice(0, 3).map((m) => (
                            <div key={m.id} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                              <bdi dir="auto" className="truncate">{m.event}</bdi>
                              <bdi dir="ltr" className="shrink-0 tabular-nums">{dateOnlyLabel(m.timeLabel)}</bdi>
                            </div>
                          ))}
                        </div>
                      </div>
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
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-semibold text-[15px] truncate group-hover:underline">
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
                  <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                    {creator.handle} • {countryLabel(creator.country, lang)}
                  </div>
                  <p className="text-xs leading-4 line-clamp-2 min-h-8 overflow-hidden" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? creator.specialtyAr : creator.specialtyEn}
                  </p>
                </div>
              </a>

              <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-end gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  {creator.platforms.map((p, idx) => (
                    <a
                      key={`${creator.id}-${p.platform}-${idx}`}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={p.label || `${creator.name} on ${p.platform}`}
                      title={p.label || p.platform}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border hover:bg-white/5 transition-colors"
                      style={{ borderColor: 'var(--border-subtle)', ...getPlatformButtonStyle(p.platform) }}
                    >
                      {getPlatformIcon(p.platform)}
                    </a>
                  ))}
                </div>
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
