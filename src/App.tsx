import { BRAND_MARK } from './components/brandMark';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { HomeOverview } from './components/HomeOverview';
import type { SearchSuggestion } from './components/GlobalSearchView';
import { INITIAL_CREATORS } from './data/creatorsData';
import { CROSSHAIR_PRESETS, VALORANT_SETUPS, VALORANT_TRICKS } from './data/valorantData';
import {
  type DDragonChampionSummary,
  type DDragonItemInfo,
  type DDragonSummonerSpell,
  type LiveTwitchStreamInfo,
  type ValorantApiAgent,
  fetchAllItems,
  fetchAllLolChampions,
  fetchAllSummonerSpells,
  fetchAllValorantAgents,
  fetchLatestDDragonVersion,
  fetchKickLiveStreams,
  fetchYouTubeLiveStreams,
  fetchTwitchOpenLiveStreams,
} from './services/riotApi';
import type { CreatorProfile, CrosshairPreset, Lang, MobaBuild, NavSection, TrickEntry, ValorantSetup } from './types';
import { getRouteParts, navigateRoute, replaceRoute, toCleanPath } from './utils/navigation';
import { registerHorusServiceWorker, syncPushFavorites } from './utils/pushClient';
import { fetchAuthMe, fetchSiteOverrides, logoutAccount, syncUserCloudData, type AuthUser, type UserCloudData } from './utils/authClient';
import { loadCoachMemory, mergeCoachMemory, type CoachPlayerMemory } from './utils/coachMemory';

// Lazy-loaded views for high initial performance & small chunks
const ChampionsDirectoryView = lazy(() =>
  import('./components/ChampionsDirectoryView').then((m) => ({ default: m.ChampionsDirectoryView }))
);
const ValorantView = lazy(() =>
  import('./components/ValorantView').then((m) => ({ default: m.ValorantView }))
);
const LeaksView = lazy(() =>
  import('./components/LeaksView').then((m) => ({ default: m.LeaksView }))
);
const RuneterraLoreView = lazy(() =>
  import('./components/RuneterraLoreView').then((m) => ({ default: m.RuneterraLoreView }))
);
const SettingsAdminView = lazy(() =>
  import('./components/SettingsAdminView').then((m) => ({ default: m.SettingsAdminView }))
);

const GlobalSearchView = lazy(() =>
  import('./components/GlobalSearchView').then((m) => ({ default: m.GlobalSearchView }))
);

const GlossaryView = lazy(() =>
  import('./components/GlossaryView').then((m) => ({ default: m.GlossaryView }))
);

const PlayerView = lazy(() =>
  import('./components/PlayerView').then((m) => ({ default: m.PlayerView }))
);
const CreatorsHubView = lazy(() =>
  import('./components/CreatorsHubView').then((m) => ({ default: m.CreatorsHubView }))
);
const ItemsEncyclopediaTab = lazy(() =>
  import('./components/ItemsEncyclopediaTab').then((m) => ({ default: m.ItemsEncyclopediaTab }))
);
const NewsResultsView = lazy(() =>
  import('./components/NewsResultsView').then((m) => ({ default: m.NewsResultsView }))
);
const LeagueStandingsView = lazy(() =>
  import('./components/LeagueStandingsView').then((m) => ({ default: m.LeagueStandingsView }))
);
const MatchDetailView = lazy(() =>
  import('./components/MatchDetailView').then((m) => ({ default: m.MatchDetailView }))
);

function getHashParts(): string[] {
  return getRouteParts();
}

const VALID_SECTIONS: NavSection[] = [
  'home',
  'wild-rift',
  'lol-pc',
  'items',
  'valorant',
  'leaks',
  'lore',
  'glossary',
  'player',
  'esports',
  'teams',
  'matches',
  'news',
  'standings',
  'match-detail',
  'streamers',
  'search',
  'about',
  'contact',
  'privacy',
  'settings',
];

function resolveSectionFromParts(parts: string[]): NavSection {
  if (parts.length === 0) return 'home';
  // A route can carry its parameters in the hash query, as the player page does,
  // so the first segment is compared without them.
  const head0 = (parts[0] || '').split('?')[0];
  if (head0 === 'tools') return parts.length <= 1 ? 'items' : 'not-found';
  if (head0 === 'matches') return parts.length <= 2 ? 'matches' : 'not-found';
  // A match page needs both ids: /match/<tournament>/<match>.
  if (head0 === 'match') return parts.length === 3 && parts[1] && parts[2] ? 'match-detail' : 'not-found';
  if (head0 === 'glossary' || head0 === 'terms') return 'glossary';
  if (head0 === 'player') return 'player';
  // Old links called this page creators; it has always been the streamers page.
  if (head0 === 'creators') return 'streamers';
  if (head0 === 'esports' && parts[1] === 'matches') return 'matches';
  if (head0 === 'esports' && parts[1] === 'teams') return 'teams';
  // Legacy link: the leaks page used to live under /esports/leaks.
  if (head0 === 'esports' && parts[1] === 'leaks') return 'leaks';
  const first = parts[0] as NavSection;
  if (!VALID_SECTIONS.includes(first)) return 'not-found';
  // Single-page sections take no extra segments: /about/xyz is a wrong address,
  // not the about page. Glossary may carry one term slug (/glossary/<term>).
  const singlePage: NavSection[] = ['home', 'about', 'contact', 'privacy', 'settings', 'news', 'standings', 'leaks'];
  if (singlePage.includes(first) && parts.length > 1) return 'not-found';
  if (first === 'glossary' && parts.length > 2) return 'not-found';
  if (first === 'items' && parts[1] && parts[1] !== 'wild-rift' && parts[1] !== 'lol-pc') return 'not-found';
  if (first === 'match-detail') return 'not-found';
  return first;
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    const fromRoute = resolveSectionFromParts(getHashParts());
    if (fromRoute !== 'home') return fromRoute;
    // A path-based deep link whose first segment is not a section is a wrong
    // address: show the not-found view instead of pretending it is home.
    const seg = (window.location.pathname || '/').split('/').filter(Boolean)[0] || '';
    const legacy = ['tools', 'terms', 'creators', 'player', 'matches', 'glossary'];
    if (seg && !VALID_SECTIONS.includes(seg as NavSection) && !legacy.includes(seg)) return 'not-found';
    return 'home';
  });
  const [matchSubTab, setMatchSubTab] = useState<'live' | 'upcoming' | 'results' | undefined>(undefined);
  // The home stat band opens the matches section straight on one filter.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<'live' | 'upcoming' | 'results'>).detail;
      if (detail === 'live' || detail === 'upcoming' || detail === 'results') {
        setMatchSubTab(detail);
        setActiveSection('matches');
      }
    };
    window.addEventListener('horus:open-matches', onOpen as EventListener);
    return () => window.removeEventListener('horus:open-matches', onOpen as EventListener);
  }, []);
  // Whenever the visitor moves to another section, start that section from its
  // top. Without this, a click from deep down a long page (the Items card on the
  // home page, a footer link) kept the old scroll offset and dropped the visitor
  // into the middle, or the end, of the section they had just opened.
  useEffect(() => {
    void registerHorusServiceWorker();
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;
      const rawHref = anchor.getAttribute('href') || '';
      if (rawHref.startsWith('/') && !rawHref.startsWith('//')) {
        e.preventDefault();
        navigateRoute(rawHref);
      }
    };
    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, []);

  const previousSectionRef = useRef<NavSection | null>(null);
  useEffect(() => {
    const previous = previousSectionRef.current;
    previousSectionRef.current = activeSection;
    if (previous !== null && previous !== activeSection) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [activeSection]);
  const [itemsGame, setItemsGame] = useState<'wild-rift' | 'lol-pc'>(() => {
    const parts = getHashParts();
    return parts[0] === 'items' && parts[1] === 'lol-pc' ? 'lol-pc' : 'wild-rift';
  });
  const [itemSlug, setItemSlug] = useState<string | undefined>(() => {
    const parts = getHashParts();
    if (parts[0] === 'items' && parts[2]) {
      try {
        return decodeURIComponent(parts.slice(2).join('/'));
      } catch {
        return parts.slice(2).join('/');
      }
    }
    return undefined;
  });
  const [navResetNonce, setNavResetNonce] = useState(0);
  const [esportsGame, setEsportsGame] = useState<'all' | 'wild-rift' | 'lol-pc' | 'valorant'>('all');
  // Arabic only: a saved or cloud-synced 'en' preference is ignored on purpose.
  const [lang] = useState<Lang>('ar');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('rift_val_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [searchQuery, setSearchQuery] = useState(() => {
    const parts = getHashParts();
    if (parts[0] === 'search' && parts[1]) {
      try {
        return decodeURIComponent(parts.slice(1).join('/'));
      } catch {
        return parts.slice(1).join('/');
      }
    }
    return '';
  });
  const [searchSuggestions, setSearchSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [liveVersion, setLiveVersion] = useState('16.24.1');
  const [allChampions, setAllChampions] = useState<DDragonChampionSummary[]>([]);
  const [allItems, setAllItems] = useState<Record<string, DDragonItemInfo>>({});
  const [allSpells, setAllSpells] = useState<DDragonSummonerSpell[]>([]);
  const [loadingChampions, setLoadingChampions] = useState(true);
  const [allAgents, setAllAgents] = useState<ValorantApiAgent[]>([]);
  const [mobaBuilds, setMobaBuilds] = useState<MobaBuild[]>([]);
  const [proTricks, setProTricks] = useState<TrickEntry[]>([]);
  const [valorantSetups, setValorantSetups] = useState<ValorantSetup[]>([]);
  const [valorantTricks, setValorantTricks] = useState<TrickEntry[]>([]);
  const [crosshairPresets, setCrosshairPresets] = useState<CrosshairPreset[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [liveTwitchMap, setLiveTwitchMap] = useState<Record<string, LiveTwitchStreamInfo>>({});
  const [liveKickMap, setLiveKickMap] = useState<Record<string, LiveTwitchStreamInfo>>({});
  const [liveYoutubeMap, setLiveYoutubeMap] = useState<Record<string, LiveTwitchStreamInfo>>({});
  const [syncNonce, setSyncNonce] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rift_val_saved');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [notifyCreatorIds, setNotifyCreatorIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('horus_live_notify_ids');
      if (raw) return JSON.parse(raw);
      const savedRaw = localStorage.getItem('rift_val_saved');
      return savedRaw ? JSON.parse(savedRaw) : [];
    } catch {
      return [];
    }
  });

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCreators, setAdminCreators] = useState<CreatorProfile[]>([]);
  const cloudSyncReadyRef = useRef(false);

  const [cloudSyncBump, setCloudSyncBump] = useState(0);

  const readLocalCoachThreads = (): unknown[] => {
    try {
      const raw = localStorage.getItem('horus_coach_threads_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 25) : [];
    } catch {
      return [];
    }
  };

  const readLocalFabHidden = (): boolean => {
    try {
      return localStorage.getItem('horus_fab_hidden_v1') === '1';
    } catch {
      return false;
    }
  };

  const applyCloudData = (data?: UserCloudData) => {
    if (!data) return;
    if (Array.isArray(data.favorites) && data.favorites.length > 0) {
      setSavedIds((prev) => Array.from(new Set([...prev, ...data.favorites])).slice(0, 200));
    }
    if (Array.isArray(data.notifyIds) && data.notifyIds.length > 0) {
      setNotifyCreatorIds((prev) => Array.from(new Set([...prev, ...data.notifyIds])).slice(0, 200));
    }
    if (Array.isArray(data.coachThreads) && data.coachThreads.length > 0) {
      try {
        const local = readLocalCoachThreads() as Array<{ id?: string }>;
        const mergedMap = new Map<string, unknown>();
        for (const t of data.coachThreads as Array<{ id?: string }>) {
          if (t && typeof t === 'object' && typeof t.id === 'string') mergedMap.set(t.id, t);
        }
        for (const t of local) {
          if (t && typeof t === 'object' && typeof t.id === 'string' && !mergedMap.has(t.id)) {
            mergedMap.set(t.id, t);
          }
        }
        const merged = Array.from(mergedMap.values()).slice(0, 25);
        if (merged.length > 0) {
          localStorage.setItem('horus_coach_threads_v1', JSON.stringify(merged));
        }
      } catch {
        // ignore storage errors
      }
    }
    const prefs = data.prefs;
    if (prefs && typeof prefs === 'object') {
      // prefs.lang is ignored: the site is Arabic only.
      if (prefs.theme === 'dark' || prefs.theme === 'light') {
        setTheme(prefs.theme);
      }
      if (typeof prefs.fabHidden === 'boolean') {
        try {
          localStorage.setItem('horus_fab_hidden_v1', prefs.fabHidden ? '1' : '0');
          window.dispatchEvent(new Event('horus:prefs-synced'));
        } catch {
          // ignore
        }
      }
      if (typeof prefs.avatarUrl === 'string' && prefs.avatarUrl.startsWith('data:image/')) {
        try {
          localStorage.setItem('horus_user_avatar_v1', prefs.avatarUrl);
          window.dispatchEvent(new Event('horus:prefs-synced'));
        } catch {
          // ignore
        }
      }
      if (Array.isArray(prefs.customCreators) && prefs.customCreators.length > 0) {
        const remoteCreators = (prefs.customCreators as CreatorProfile[]).filter(
          (c) => c && typeof c === 'object' && typeof c.id === 'string' && typeof c.name === 'string'
        );
        if (remoteCreators.length > 0) {
          setCustomCreators((prev) => {
            const byId = new Map<string, CreatorProfile>();
            for (const c of prev) byId.set(c.id, c);
            for (const c of remoteCreators) {
              if (!byId.has(c.id)) byId.set(c.id, c);
            }
            return Array.from(byId.values()).slice(0, 50);
          });
        }
      }
      if (prefs.coachMemory && typeof prefs.coachMemory === 'object') {
        mergeCoachMemory(prefs.coachMemory as Partial<CoachPlayerMemory>);
      }
    }
  };

  useEffect(() => {
    const onSyncNeeded = () => setCloudSyncBump((n) => n + 1);
    window.addEventListener('horus:cloud-sync-needed', onSyncNeeded);
    return () => window.removeEventListener('horus:cloud-sync-needed', onSyncNeeded);
  }, []);

  const loadOverrides = () => {
    void fetchSiteOverrides().then((res) => {
      if (res.ok && Array.isArray(res.creators)) {
        setAdminCreators(res.creators as CreatorProfile[]);
      }
    });
  };

  useEffect(() => {
    let active = true;
    loadOverrides();
    void fetchAuthMe().then((res) => {
      if (!active) return;
      if (res.ok && res.user) {
        setAuthUser(res.user);
        setIsAdmin(Boolean(res.isAdmin));
        applyCloudData(res.data);
      }
      cloudSyncReadyRef.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  const [customCreators, setCustomCreators] = useState<CreatorProfile[]>(() => {
    try {
      const raw = localStorage.getItem('rift_val_custom_creators');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const buildCloudSnapshot = (): UserCloudData => ({
    favorites: savedIds,
    notifyIds: notifyCreatorIds,
    coachThreads: readLocalCoachThreads(),
    prefs: {
      lang,
      theme,
      fabHidden: readLocalFabHidden(),
      avatarUrl: (() => {
        try {
          return localStorage.getItem('horus_user_avatar_v1') || '';
        } catch {
          return '';
        }
      })(),
      customCreators: customCreators.slice(0, 50),
      coachMemory: loadCoachMemory(),
    },
  });

  useEffect(() => {
    if (!authUser || !cloudSyncReadyRef.current) return;
    const timer = window.setTimeout(() => {
      void syncUserCloudData(buildCloudSnapshot());
    }, 600);
    return () => window.clearTimeout(timer);
  }, [authUser, savedIds, notifyCreatorIds, lang, theme, customCreators, cloudSyncBump]);

  const allCreators = useMemo(() => [...adminCreators, ...customCreators, ...INITIAL_CREATORS], [adminCreators, customCreators]);

  useEffect(() => {
    const needsMobaData = activeSection === 'wild-rift' || activeSection === 'lol-pc';
    const needsValorantData = activeSection === 'valorant';
    if (!needsMobaData && !needsValorantData) return;
    let active = true;

    if (needsMobaData) {
      import('./data/buildsData').then((data) => {
        if (!active) return;
        setMobaBuilds(data.MOBA_BUILDS);
        setProTricks(data.PRO_TRICKS);
      });
    }
    // valorantData is imported statically elsewhere (coach, creators hub), so a
    // dynamic import here never split it into its own chunk; set it directly.
    setValorantSetups(VALORANT_SETUPS);
    setValorantTricks(VALORANT_TRICKS);
    setCrosshairPresets(CROSSHAIR_PRESETS);

    return () => {
      active = false;
    };
  }, [activeSection]);

  useEffect(() => {
    let active = true;
    setLoadingChampions(true);
    setLoadingAgents(true);

    const runCatalogSync = () => {
      if (!active) return;
      fetchLatestDDragonVersion().then((ver) => {
        if (!active) return;
        setLiveVersion(ver);
        fetchAllLolChampions(ver, lang).then((champs) => {
          if (!active) return;
          const sorted = [...champs].sort((a, b) => Number(b.key) - Number(a.key));
          setAllChampions(sorted);
          setLoadingChampions(false);
        });
      });

      fetchAllValorantAgents(lang).then((agents) => {
        if (!active) return;
        const sorted = [...agents].sort(
          (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
        );
        setAllAgents(sorted);
        setLoadingAgents(false);
      });
    };

    const runLiveStreamsSync = () => {
      if (!active) return;
      // Kick channels are checked the same way, so a creator live on either platform lights up.
      const kickSlugs = allCreators
        .flatMap((c) => c.platforms.filter((p) => p.platform === 'Kick').map((p) => p.url.split('kick.com/')[1]?.split(/[/?#]/)[0] || ''))
        .filter(Boolean);
      // The Twitch API route needs credentials that are not configured, so the
      // channel page is read directly as well; whichever answers lights the badge.
      const twitchLogins = allCreators
        .flatMap((c) => c.platforms.filter((p) => p.platform === 'Twitch').map((p) => p.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0] || ''))
        .filter(Boolean);
      fetchTwitchOpenLiveStreams(twitchLogins).then((map) => {
        if (!active) return;
        setLiveTwitchMap(map);
      });

      fetchKickLiveStreams(kickSlugs).then((map) => {
        if (!active) return;
        setLiveKickMap(map);
      });

      const YT_SWEEP_MS = 8 * 60 * 60 * 1000;
      const lastYtSweep = Number(localStorage.getItem('horus_yt_sweep_at') || 0);
      const ytDue = Date.now() - lastYtSweep > YT_SWEEP_MS;
      const ytHandleList = (c: { platforms: { platform: string; url: string }[] }) =>
        c.platforms
          .filter((p) => p.platform === 'YouTube' && p.url.includes('@'))
          .map((p) => p.url.split('@')[1]?.split(/[/?#]/)[0] || '')
          .filter(Boolean);
      const ytHandles = allCreators.flatMap(ytHandleList);
      const ytOfficialHandles = allCreators
        .filter((c) => !c.platforms.some((p) => p.platform === 'Twitch' || p.platform === 'Kick'))
        .flatMap(ytHandleList);

      fetchYouTubeLiveStreams(ytHandles).then((map) => {
        if (!active) return;
        setLiveYoutubeMap((prev) => ({ ...prev, ...map }));
      });
      if (ytDue) {
        fetchYouTubeLiveStreams(ytOfficialHandles, true).then((map) => {
          if (!active) return;
          localStorage.setItem('horus_yt_sweep_at', String(Date.now()));
          setLiveYoutubeMap((prev) => ({ ...prev, ...map }));
        });
      }

      setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };

    const isCatalogScreen =
      activeSection === 'lol-pc' ||
      activeSection === 'wild-rift' ||
      activeSection === 'valorant' ||
      activeSection === 'search';

    let catalogTimer: number | undefined;
    if (isCatalogScreen) {
      runCatalogSync();
    } else {
      catalogTimer = window.setTimeout(runCatalogSync, 3500);
    }

    const streamTimer = window.setTimeout(
      runLiveStreamsSync,
      activeSection === 'streamers' ? 200 : 4500
    );
    const streamInterval = window.setInterval(runLiveStreamsSync, 120000);

    return () => {
      active = false;
      if (catalogTimer !== undefined) window.clearTimeout(catalogTimer);
      window.clearTimeout(streamTimer);
      window.clearInterval(streamInterval);
    };
  }, [allCreators, lang, syncNonce]);

  type LiveToastItem = {
    id: string;
    creatorId: string;
    name: string;
    avatar?: string;
    platform: 'Twitch' | 'Kick' | 'YouTube';
    color: string;
    route: string;
    closing?: boolean;
  };
  const [liveToasts, setLiveToasts] = useState<LiveToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number[]>>(new Map());
  // Keys already seen live during this page load. Fresh on every visit, and
  // seeded silently for the first few seconds while the live feeds hydrate:
  // opening the site must never re-announce streamers who were already live.
  const notifiedLiveRef = useRef<Set<string>>(new Set());
  const liveBaselineUntilRef = useRef<number>(Date.now() + 30000);

  useEffect(() => {
    const notified = notifiedLiveRef.current;
    const newlyLive: LiveToastItem[] = [];
    const inBaselineWindow = Date.now() < liveBaselineUntilRef.current;
    const platformColor: Record<'Twitch' | 'Kick' | 'YouTube', string> = {
      Twitch: '#9146ff',
      Kick: '#53fc18',
      YouTube: '#ff0033',
    };

    for (const c of allCreators) {
      if (c.kind === 'team' || !notifyCreatorIds.includes(c.id)) continue;
      const tw = c.platforms.find((p) => p.platform === 'Twitch');
      const kick = c.platforms.find((p) => p.platform === 'Kick');
      const yt = c.platforms.find((p) => p.platform === 'YouTube' && p.url.includes('@'));
      const twSlug = tw?.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase() || '';
      const kickSlug = kick?.url.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase() || '';
      const ytHandle = yt?.url.split('@')[1]?.split(/[/?#]/)[0]?.toLowerCase() || '';

      const livePlatform: 'Twitch' | 'Kick' | 'YouTube' | null =
        twSlug && liveTwitchMap[twSlug]
          ? 'Twitch'
          : kickSlug && liveKickMap[kickSlug]
          ? 'Kick'
          : ytHandle && liveYoutubeMap[ytHandle]
          ? 'YouTube'
          : null;

      if (!livePlatform) continue;
      const key = `${c.id}:${livePlatform}`;
      if (notified.has(key)) continue;
      notified.add(key);
      if (inBaselineWindow) continue;

      const gameSlug = c.games[0] || 'lol-pc';
      newlyLive.push({
        id: `${key}:${Date.now()}`,
        creatorId: c.id,
        name: c.name,
        avatar: c.avatarUrl,
        platform: livePlatform,
        color: platformColor[livePlatform],
        route: `/streamers/${gameSlug}/${encodeURIComponent(c.id)}`,
      });
    }

    if (newlyLive.length === 0) return;

    // In-page toast only. Device notifications are sent once by the server
    // push worker when a streamer actually goes live, never by the client on load.
    const toShow = newlyLive.slice(0, 2);
    setLiveToasts((prev) => [...toShow, ...prev].slice(0, 3));

    // Two seconds on screen, then the exit animation, then removal.
    for (const item of toShow) {
      const hide = window.setTimeout(() => {
        setLiveToasts((prev) => prev.map((t) => (t.id === item.id ? { ...t, closing: true } : t)));
      }, 2000);
      const remove = window.setTimeout(() => {
        setLiveToasts((prev) => prev.filter((t) => t.id !== item.id));
        toastTimersRef.current.delete(item.id);
      }, 2380);
      toastTimersRef.current.set(item.id, [hide, remove]);
    }
  }, [allCreators, liveTwitchMap, liveKickMap, liveYoutubeMap, notifyCreatorIds]);

  const dismissLiveToast = (id: string) => {
    for (const timer of toastTimersRef.current.get(id) || []) window.clearTimeout(timer);
    setLiveToasts((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    const remove = window.setTimeout(() => {
      setLiveToasts((prev) => prev.filter((t) => t.id !== id));
      toastTimersRef.current.delete(id);
    }, 380);
    toastTimersRef.current.set(id, [remove]);
  };

  useEffect(
    () => () => {
      for (const timers of toastTimersRef.current.values()) {
        for (const timer of timers) window.clearTimeout(timer);
      }
      toastTimersRef.current.clear();
    },
    []
  );

  useEffect(() => {
    try {
      localStorage.setItem('horus_live_notify_ids', JSON.stringify(notifyCreatorIds));
    } catch {
      // ignore
    }
    void syncPushFavorites(notifyCreatorIds);
  }, [notifyCreatorIds]);

  // Item and summoner data is the heaviest payload the app pulls (item.json alone
  // is ~750KB). Only the sections that actually list items or spells need it, and
  // global search needs it only once there is a query, so it is fetched on demand
  // instead of on every first paint.
  const needsItemData =
    activeSection === 'items' ||
    activeSection === 'wild-rift' ||
    activeSection === 'lol-pc' ||
    activeSection === 'search' ||
    searchQuery.trim().length > 0;

  useEffect(() => {
    if (!needsItemData) return;
    let active = true;
    fetchLatestDDragonVersion().then((ver) => {
      if (!active) return;
      fetchAllItems(ver, lang).then((items) => {
        if (!active) return;
        setAllItems(items);
      });
      fetchAllSummonerSpells(ver, lang).then((spells) => {
        if (!active) return;
        setAllSpells(spells);
      });
    });
    return () => {
      active = false;
    };
  }, [lang, syncNonce, needsItemData]);

  // Auto-Refresh Riot Data Dragon, Valorant-API & Twitch Live every 15 minutes
  useEffect(() => {
    const id = window.setInterval(() => {
      setSyncNonce((n) => n + 1);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('horus_lang', lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('rift_val_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('rift_val_saved', JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem('rift_val_custom_creators', JSON.stringify(customCreators));
  }, [customCreators]);

  const toggleSave = (id: string) => {
    const removing = savedIds.includes(id);
    setSavedIds((prev) => (removing ? prev.filter((x) => x !== id) : [...prev, id]));
    if (removing) {
      setNotifyCreatorIds((prev) => prev.filter((x) => x !== id));
    }
  };

  const setCreatorNotifyPref = (id: string, enable: boolean) => {
    setNotifyCreatorIds((prev) => {
      if (enable) return prev.includes(id) ? prev : [...prev, id];
      return prev.filter((x) => x !== id);
    });
  };

  const handleAddCreator = (creator: CreatorProfile) => {
    setCustomCreators((prev) => [creator, ...prev]);
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredBuilds = useMemo(() => {
    return mobaBuilds.filter((b) => {
      if (showSavedOnly && !savedIds.includes(b.id)) return false;
      if (!q) return true;
      return (
        b.champion.toLowerCase().includes(q) ||
        b.titleAr.toLowerCase().includes(q) ||
        b.titleEn.toLowerCase().includes(q) ||
        b.lane.toLowerCase().includes(q)
      );
    });
  }, [mobaBuilds, q, showSavedOnly, savedIds]);

  const filteredTricks = useMemo(() => {
    return [...proTricks, ...valorantTricks].filter((t) => {
      if (!q) return true;
      return (
        t.titleAr.toLowerCase().includes(q) ||
        t.titleEn.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
  }, [proTricks, q, valorantTricks]);

  const filteredCreators = useMemo(() => {
    return allCreators.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.nameAr.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.specialtyAr.toLowerCase().includes(q)
      );
    });
  }, [allCreators, q]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) return;
    let active = true;
    import('./components/GlobalSearchView').then(({ buildGlobalSearchMatches }) => {
      if (!active) return;
      setSearchSuggestions(buildGlobalSearchMatches(query, lang, allChampions, allItems, allAgents, allCreators, 8));
    });
    return () => {
      active = false;
    };
  }, [searchQuery, lang, allChampions, allItems, allAgents, allCreators]);

  useEffect(() => {
    const titles: Record<NavSection, { ar: string; en: string }> = {
      home: { ar: 'HORUS GG | حورس GG — منصة الرياضات الإلكترونية', en: 'HORUS GG — Esports & Gaming Hub' },
      'wild-rift': { ar: 'أبطال وايلد ريفت وبيلداتهم | HORUS GG', en: 'Wild Rift Champions & Builds | HORUS GG' },
      'lol-pc': { ar: 'أبطال LoL PC وبيلداتهم | HORUS GG', en: 'League of Legends Champions & Builds | HORUS GG' },
      items: { ar: 'موسوعة الأدوات | HORUS GG', en: 'Items Encyclopedia | HORUS GG' },
      valorant: { ar: 'عملاء وأسلحة فالورانت | HORUS GG', en: 'VALORANT Agents & Weapons | HORUS GG' },
      leaks: { ar: 'التسريبات والتحديثات القادمة | HORUS GG', en: 'Upcoming Leaks & Updates | HORUS GG' },
      lore: { ar: 'رونتيرا: القصة والعوالم | HORUS GG', en: 'Runeterra: Story & Worlds | HORUS GG' },
      glossary: { ar: 'المصطلحات | HORUS GG', en: 'Esports Glossary | HORUS GG' },
      player: { ar: 'لاعب | HORUS GG', en: 'Player | HORUS GG' },
      esports: { ar: 'البطولات | HORUS GG', en: 'Esports Tournaments | HORUS GG' },
      teams: { ar: 'الفرق والمنظمات | HORUS GG', en: 'Esports Teams | HORUS GG' },
      matches: { ar: 'مباريات اليوم والبث المباشر | HORUS GG', en: 'Today Matches & Live Streams | HORUS GG' },
      news: { ar: 'أخبار ونتائج البطولات | HORUS GG', en: 'Esports News & Results | HORUS GG' },
      standings: { ar: 'ترتيب الدوريات | HORUS GG', en: 'League Standings | HORUS GG' },
      'match-detail': { ar: 'تفاصيل المباراة | HORUS GG', en: 'Match Details | HORUS GG' },
      streamers: { ar: 'صناع المحتوى | HORUS GG', en: 'Content Creators | HORUS GG' },
      search: { ar: searchQuery ? `نتائج البحث: ${searchQuery} | HORUS GG` : 'البحث الشامل | HORUS GG', en: searchQuery ? `Search: ${searchQuery} | HORUS GG` : 'Global Search | HORUS GG' },
      about: { ar: 'عن الموقع | HORUS GG', en: 'About | HORUS GG' },
      contact: { ar: 'تواصل معنا | HORUS GG', en: 'Contact Us | HORUS GG' },
      privacy: { ar: 'سياسة الخصوصية | HORUS GG', en: 'Privacy Policy | HORUS GG' },
      settings: { ar: 'الإعدادات والتحكم | HORUS GG', en: 'Settings & Control Panel | HORUS GG' },
      'not-found': { ar: 'الصفحة غير موجودة (404) | HORUS GG', en: 'Page Not Found (404) | HORUS GG' },
    };
    const t = titles[activeSection] || titles.home;
    document.title = lang !== 'en' ? t.ar : t.en;

    // Per-route social and search metadata. One sentence per page, the real
    // page imagery, and the language the visitor is reading in.
    const META: Record<string, { dAr: string; dEn: string; img: string }> = {
      home: { dAr: 'منصة عربية للرياضات الإلكترونية: أدلة الأبطال والأدوات والبيلدات، وبطولات ومباريات لول ووايلد ريفت وفالورانت، وصنّاع المحتوى.', dEn: 'An Arabic esports hub: champion and item guides, builds, tournaments and matches for League of Legends, Wild Rift and VALORANT, plus creators.', img: '/hero/wild-rift-card.webp' },
      'wild-rift': { dAr: 'أبطال وايلد ريفت ببيلداتهم وأدواتهم وتعاويذهم، مع حيل ونصائح لكل بطل.', dEn: 'Wild Rift champions with their builds, items, runes and tricks.', img: '/hero/wild-rift-card.webp' },
      'lol-pc': { dAr: 'أبطال ليج أوف ليجيندز بالبيلدات والأدوات والمهارات، وقصصهم الكاملة.', dEn: 'League of Legends champions with builds, items, abilities and full lore.', img: '/champs/Ahri.webp' },
      items: { dAr: 'موسوعة أدوات وايلد ريفت ولول بي سي: خصائص كل أداة ومكوناتها والأبطال اللي تناسبهم.', dEn: 'Item encyclopedia for Wild Rift and League of Legends: stats, components and the champions each item suits.', img: '/hero/varus-hero.webp' },
      valorant: { dAr: 'عملاء فالورانت وأسلحتهم، مع دليل لكل عميل ورماياته.', dEn: 'VALORANT agents and weapons with a guide and lineups for every agent.', img: '/hero/zaahen-card.webp' },
      esports: { dAr: 'سجل البطولات العالمية والإقليمية مع الأبطال والنتائج الموثقة لكل نسخة.', dEn: 'Tournament history with documented champions and results for every edition.', img: '/lore/regions/noxus-hero.webp' },
      teams: { dAr: 'دليل الفرق والمنظمات في لول ووايلد ريفت وفالورانت، مع التشكيلات والألقاب.', dEn: 'Teams and organisations across League, Wild Rift and VALORANT with rosters and titles.', img: '/hero/varus-hero.webp' },
      matches: { dAr: 'مباريات اليوم المباشرة والقادمة والنتائج السابقة لكل لعبة.', dEn: 'Today live and upcoming matches plus past results for each game.', img: '/hero/wild-rift-card.webp' },
      streamers: { dAr: 'صنّاع المحتوى العرب في الألعاب الثلاث، ومين شغال لايف دلوقتي.', dEn: 'Arabic creators across the three games, and who is live right now.', img: '/hero/zaahen-card.webp' },
      lore: { dAr: 'عوالم رونتيرا: الخريطة الرسمية، وحكاية كل منطقة وأبطالها.', dEn: 'The world of Runeterra: the official map, each region story and its champions.', img: '/lore/regions/ionia-hero.webp' },
      glossary: { dAr: 'شرح مصطلحات الرياضات الإلكترونية بالعربي، من الميتا للبلاي أوف.', dEn: 'Esports terms explained in Arabic, from meta to playoffs.', img: '/hero/wild-rift-card.webp' },
      leaks: { dAr: 'التسريبات والتحديثات القادمة لألعاب Riot، مع مصدر لكل خبر.', dEn: 'Upcoming Riot leaks and patch previews with a source for each.', img: '/champs/Ahri.webp' },
      about: { dAr: 'مين إحنا، وليه HORUS GG اتعملت، وإيه اللي بنقدمه.', dEn: 'Who we are, why HORUS GG exists, and what it offers.', img: '/hero/wild-rift-card.webp' },
      contact: { dAr: 'تواصل معنا للاقتراحات أو الإبلاغ عن خطأ أو التعاون.', dEn: 'Reach us with a suggestion, a correction or a partnership.', img: '/hero/wild-rift-card.webp' },
      privacy: { dAr: 'سياسة الخصوصية: إيه البيانات اللي بنحفظها وإزاي بنستخدمها.', dEn: 'Privacy policy: what we store and how we use it.', img: '/hero/wild-rift-card.webp' },
      search: { dAr: 'البحث الشامل في الأبطال والأدوات والبطولات وصنّاع المحتوى.', dEn: 'Global search across champions, items, tournaments and creators.', img: '/hero/wild-rift-card.webp' },
      settings: { dAr: 'الإعدادات والتحكم: المظهر والحساب والإشعارات.', dEn: 'Settings and control panel: theme, account and notifications.', img: '/hero/wild-rift-card.webp' },
      player: { dAr: 'صفحة اللاعب: فريقه وألقابه وتاريخه.', dEn: 'Player page: team, titles and history.', img: '/champs/Ahri.webp' },
      'not-found': { dAr: 'الصفحة اللي بتدور عليها مش موجودة.', dEn: 'The page you asked for does not exist.', img: '/hero/wild-rift-card.webp' },
    };
    const meta = META[activeSection] || META.home;
    const desc = lang === 'en' ? meta.dEn : meta.dAr;
    const put = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };
    const abs = (u: string) => new URL(u, window.location.origin).toString();
    put('name', 'description', desc);
    put('property', 'og:title', document.title);
    put('property', 'og:description', desc);
    put('property', 'og:image', abs(meta.img));
    put('property', 'og:image:alt', lang === 'en' ? 'HORUS GG' : 'حورس GG');
    put('property', 'og:type', 'website');
    put('property', 'og:url', window.location.href);
    put('property', 'og:locale', lang === 'en' ? 'en_US' : 'ar_AR');
    put('name', 'twitter:card', 'summary_large_image');
    put('name', 'twitter:title', document.title);
    put('name', 'twitter:description', desc);
    put('name', 'twitter:image', abs(meta.img));
  }, [activeSection, lang, searchQuery]);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash.startsWith('#/')) {
        window.history.replaceState(null, '', toCleanPath(window.location.hash));
      }
      const parts = getHashParts();
      const first = parts[0] as string | undefined;
      if (first === 'tools') {
        const next = `/items/${itemsGame}`;
        window.history.replaceState(null, '', next);
        setActiveSection('items');
        setItemSlug(undefined);
        return;
      }
      if (first === 'esports' && parts[1] === 'leaks') {
        window.history.replaceState(null, '', '/leaks');
        setActiveSection('leaks');
        setItemSlug(undefined);
        return;
      }
      if (first === 'matches') {
        const sub = parts[1];
        const valid = sub === 'live' || sub === 'upcoming' || sub === 'results' ? sub : undefined;
        window.history.replaceState(null, '', valid ? `/esports/matches/${valid}` : '/esports/matches');
        setMatchSubTab(valid);
        setActiveSection('matches');
        setItemSlug(undefined);
        return;
      }
      if (first === 'esports' && parts[1] === 'matches') {
        const sub = parts[2];
        setMatchSubTab(sub === 'live' || sub === 'upcoming' || sub === 'results' ? sub : undefined);
      }
      setActiveSection(resolveSectionFromParts(parts));
      if (first === 'search') {
        if (parts[1]) {
          try {
            setSearchQuery(decodeURIComponent(parts.slice(1).join('/')));
          } catch {
            setSearchQuery(parts.slice(1).join('/'));
          }
        }
        setItemSlug(undefined);
        return;
      }
      if (first === 'items') {
        setItemsGame(parts[1] === 'lol-pc' ? 'lol-pc' : 'wild-rift');
        if (parts[2]) {
          try {
            setItemSlug(decodeURIComponent(parts.slice(2).join('/')));
          } catch {
            setItemSlug(parts.slice(2).join('/'));
          }
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        } else {
          setItemSlug(undefined);
        }
      } else {
        setItemSlug(undefined);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [itemsGame]);

  const handleSelectSection = (section: NavSection) => {
    if (section === 'wild-rift' || section === 'lol-pc') {
      setItemsGame(section);
    }
    setActiveSection(section);
    if (section === 'wild-rift' || section === 'lol-pc') {
      navigateRoute(`/${section}/all`);
    } else if (section === 'items') {
      navigateRoute(`/items/${itemsGame}`);
    } else if (section === 'matches') {
      navigateRoute(`/esports/matches/${esportsGame}`);
    } else if (section === 'teams') {
      navigateRoute(`/esports/teams/${esportsGame}`);
    } else if (section === 'esports') {
      navigateRoute(`/esports/tournaments/${esportsGame}`);
    } else if (section === 'streamers') {
      navigateRoute('/streamers/all');
    } else if (section === 'search') {
      navigateRoute(searchQuery.trim() ? `/search/${encodeURIComponent(searchQuery.trim())}` : '/search');
    } else if (section === 'home') {
      navigateRoute('/');
    } else {
      navigateRoute(`/${section}`);
    }
    setNavResetNonce((n) => n + 1);
  };

  const handleSubmitSearch = (qText: string) => {
    const clean = qText.trim();
    if (!clean) return;
    setSearchQuery(clean);
    setActiveSection('search');
    navigateRoute(`/search/${encodeURIComponent(clean)}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const backdropGame: 'wild-rift' | 'lol-pc' | 'valorant' | null =
    activeSection === 'wild-rift'
      ? 'wild-rift'
      : activeSection === 'lol-pc'
        ? 'lol-pc'
        : activeSection === 'valorant'
          ? 'valorant'
          : activeSection === 'items'
            ? itemsGame
            : activeSection === 'esports' || activeSection === 'matches' || activeSection === 'streamers'
              ? (esportsGame === 'all' ? null : esportsGame)
              : null;

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSubmitSearch={handleSubmitSearch}
      searchSuggestions={searchSuggestions}
      lang={lang}
      itemsGame={itemsGame}
      esportsGame={esportsGame}
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      savedCount={savedIds.length}
      showSavedOnly={showSavedOnly}
      onToggleSavedOnly={() => setShowSavedOnly((prev) => !prev)}
      liveVersion={liveVersion}
      backdropGame={backdropGame}
      liveTwitchMap={liveTwitchMap}
      liveKickMap={liveKickMap}
      liveYoutubeMap={liveYoutubeMap}
      authUser={authUser}
      onAuthSuccess={(user, data) => {
        setAuthUser(user);
        applyCloudData(data);
        cloudSyncReadyRef.current = true;
      }}
      onLogout={async () => {
        await logoutAccount();
        setAuthUser(null);
        setIsAdmin(false);
      }}
      getLocalSyncSnapshot={() => buildCloudSnapshot()}
    >
      <Suspense
        fallback={
          <div className="min-h-[70vh] py-24 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'جارٍ التحميل...' : 'Loading...'}
          </div>
        }
      >
        {activeSection === 'home' && (
          <HomeOverview
            lang={lang}
            liveVersion={liveVersion}
            totalChampionsCount={allChampions.length}
            totalAgentsCount={allAgents.length}
            creators={allCreators}
            onNavigate={handleSelectSection}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSubmitSearch={handleSubmitSearch}
            searchSuggestions={searchSuggestions}
            theme={theme}
          />
        )}

        {activeSection === 'search' && (
          <GlobalSearchView
            query={searchQuery}
            lang={lang}
            allChampions={allChampions}
            allItems={allItems}
            allAgents={allAgents}
            creators={allCreators}
            onSearchChange={setSearchQuery}
            onNavigate={handleSelectSection}
          />
        )}

        {activeSection === 'not-found' && (
          <div className="page-wrap max-w-[760px] py-16 sm:py-24">
            <div className="page-head" style={{ borderBottom: 'none', paddingBottom: 0 }}>
              <div className="ed-kicker">{lang === 'ar' ? 'خطأ 404' : 'Error 404'}</div>
              <div className="flex items-start gap-5">
                <div className="font-display font-black leading-none select-none" style={{ fontSize: 'clamp(3.5rem, 9vw, 6rem)', color: 'var(--brand-gold)' }} dir="ltr">
                  404
                </div>
                <div className="min-w-0 pt-1">
                  <h1 className="page-head__title" style={{ marginTop: 0 }}>
                    {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page not found'}
                  </h1>
                  <p className="page-head__deck">
                    {lang === 'ar'
                      ? 'هذا العنوان غير مسجل لدينا؛ قد يكون مكتوباً بشكل غير صحيح أو أن الصفحة قد نُقلت. يمكنك العودة إلى الرئيسية أو البحث عن أي بطل أو أداة أو بطولة.'
                      : 'This address is not on record. It may be mistyped, or the page has moved. Head back home, or search for any champion, item or tournament.'}
                  </p>
                </div>
              </div>
              <div className="page-head__actions pt-1">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectSection('home');
                  }}
                  className="btn-volt"
                >
                  {lang === 'ar' ? 'العودة إلى الرئيسية' : 'Back to home'}
                </a>
                <a
                  href={`/esports/tournaments/${esportsGame}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectSection('esports');
                  }}
                  className="btn-outline"
                >
                  {lang === 'ar' ? 'تصفح البطولات' : 'Browse tournaments'}
                </a>
              </div>
            </div>
          </div>
        )}

        {(activeSection === 'about' || activeSection === 'contact' || activeSection === 'privacy') && (
          <div className="page-wrap max-w-[820px] py-10 sm:py-14">
            <div className="page-head">
              <div>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectSection('home');
                  }}
                  className="arrow-link"
                >
                  {lang !== 'en' ? '→ العودة إلى الرئيسية' : '← Back to home'}
                </a>
                <div className="ed-kicker mt-6">
                  {activeSection === 'about'
                    ? lang !== 'en' ? 'عن المنصة' : 'About'
                    : activeSection === 'contact'
                      ? lang !== 'en' ? 'تواصل' : 'Contact'
                      : lang !== 'en' ? 'قانوني' : 'Legal'}
                </div>
                <h1 className="page-head__title">
                  {activeSection === 'about'
                    ? lang !== 'en'
                      ? 'عن منصة HORUS GG'
                      : 'About HORUS GG'
                    : activeSection === 'contact'
                      ? lang !== 'en'
                        ? 'تواصل معنا'
                        : 'Contact us'
                      : lang !== 'en'
                        ? 'سياسة الخصوصية'
                        : 'Privacy policy'}
                </h1>
              </div>
            </div>
            <div className="pt-6 sm:pt-8 space-y-4 max-w-[68ch]">
              {activeSection === 'about' && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en'
                    ? 'HORUS GG منصة عربية متخصصة في ألعاب Riot Games (League of Legends PC و Wild Rift و VALORANT)، تقدم بيانات الأبطال والتجهيزات (البيلدات) والأدوات والبطولات ومباريات اليوم وصناع المحتوى مجاناً بالكامل.'
                    : 'HORUS GG is a bilingual esports and gaming platform dedicated to League of Legends PC, Wild Rift, and VALORANT—providing champion builds, items, live tournaments, matches, and content creators.'}
                </p>
              )}
              {activeSection === 'contact' && (
                <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang !== 'en'
                      ? 'للاقتراحات، إضافة صانع محتوى، أو الإبلاغ عن خطأ، يمكنك التواصل معنا مباشرة عبر واتساب:'
                      : 'For suggestions, creator submissions, or bug reports, reach out directly on WhatsApp:'}
                  </p>
                  <a
                    href="https://wa.me/201005130715"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-volt self-start"
                  >
                    {lang !== 'en' ? 'واتساب: 01005130715' : 'WhatsApp: 01005130715'}
                  </a>
                </div>
              )}
              {activeSection === 'privacy' && (
                <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang !== 'en'
                      ? 'يحفظ الموقع تفضيلاتك محلياً في متصفحك (مثل المظهر والمفضلة). وفي حال اختيارك تسجيل الدخول (بالبريد الإلكتروني أو عبر Google)، نستخدم فقط اسمك وبريدك الإلكتروني لمزامنة مفضلتك وإعداداتك، ولا نبيع أو نشارك بياناتك لأغراض إعلانية.'
                      : 'HORUS GG stores your preferences locally in your browser (theme and favorites). If you optionally sign in (with email or Google), we only use your name and email to sync your favorites and settings, and we never sell or share your data for advertising.'}
                  </p>
                  <p>
                    {lang !== 'en'
                      ? 'HORUS GG منصة مستقلة غير تابعة لـ Riot Games أو GRID، وغير معتمدة أو مدعومة منهما.'
                      : 'HORUS GG is an independent platform not affiliated with, endorsed, or sponsored by Riot Games or GRID.'}
                  </p>
                  <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{lang !== 'en' ? 'إخلاء المسؤولية' : 'Disclaimer'}</h3>
                    <p>{lang !== 'en' ? 'أُنشئ HORUS GG وفق سياسة «Legal Jibber Jabber» الخاصة بـRiot Games باستخدام أصول تملكها Riot Games. Riot Games لا تؤيد هذا المشروع ولا ترعاه.' : 'The title of your Project was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {(activeSection === 'wild-rift' || activeSection === 'lol-pc') && (
          <ChampionsDirectoryView
            key={activeSection}
            game={activeSection}
            lang={lang}
            liveVersion={liveVersion}
            allChampions={allChampions}
            allItems={allItems}
            allSpells={allSpells}
            loadingChampions={loadingChampions}
            curatedBuilds={filteredBuilds.filter((b) => b.game === activeSection)}
            tricks={filteredTricks}
            searchQuery={searchQuery}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            navResetNonce={navResetNonce}
          />
        )}

        {activeSection === 'items' && (
          <div className="page-wrap py-8 sm:py-10 page-stack">
            {!itemSlug && (
              <div className="page-head">
                <div className="page-head__row">
                  <div>
                    <div className="ed-kicker">{lang !== 'en' ? 'الموسوعة' : 'Codex'}</div>
                    <h1 className="page-head__title">
                      {lang !== 'en' ? 'الأدوات' : 'Items'}
                    </h1>
                    <p className="page-head__deck">
                      {lang !== 'en'
                        ? 'اختر اللعبة ثم اضغط على أي أداة لفتح صفحتها الخاصة: الخصائص، التأثيرات، أفضل الأبطال، والمكوّنات بالتفصيل.'
                        : 'Choose a game, then open any item for its dedicated page with stats, passives, best champions and components.'}
                    </p>
                  </div>
                  <div className="page-head__actions">
                    <div className="flex items-center border" style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-sm)' }}>
                      <button
                        onClick={() => {
                          setItemsGame('wild-rift');
                          setItemSlug(undefined);
                          replaceRoute('/items/wild-rift');
                        }}
                        className="px-4 min-h-11 text-xs font-bold cursor-pointer transition-colors"
                        style={{
                          backgroundColor: itemsGame === 'wild-rift' ? 'var(--brand-gold)' : 'transparent',
                          color: itemsGame === 'wild-rift' ? 'var(--on-brand)' : 'var(--text-secondary)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        {lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift'}
                      </button>
                      <button
                        onClick={() => {
                          setItemsGame('lol-pc');
                          setItemSlug(undefined);
                          replaceRoute('/items/lol-pc');
                        }}
                        className="px-4 min-h-11 text-xs font-bold cursor-pointer transition-colors"
                        style={{
                          backgroundColor: itemsGame === 'lol-pc' ? 'var(--brand-gold)' : 'transparent',
                          color: itemsGame === 'lol-pc' ? 'var(--on-brand)' : 'var(--text-secondary)',
                          borderRadius: 'var(--r-sm)',
                        }}
                      >
                        {lang !== 'en' ? 'لول بي سي' : 'LoL PC'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <ItemsEncyclopediaTab
              key={itemsGame}
              game={itemsGame}
              lang={lang}
              liveVersion={liveVersion}
              allItems={allItems}
              searchQuery={searchQuery}
              accent={itemsGame === 'wild-rift' ? '#0284c7' : '#8c661c'}
              resetNonce={navResetNonce}
              initialItemKey={itemSlug}
              onNavigateItem={(slug) => {
                if (slug) {
                  navigateRoute(`/items/${itemsGame}/${encodeURIComponent(slug)}`);
                } else {
                  navigateRoute(`/items/${itemsGame}`);
                }
              }}
            />
          </div>
        )}

        {activeSection === 'valorant' && (
          <ValorantView
            lang={lang}
            allAgents={allAgents}
            loadingAgents={loadingAgents}
            curatedSetups={valorantSetups}
            tricks={filteredTricks.filter((t) => t.game === 'valorant')}
            crosshairs={crosshairPresets}
            searchQuery={searchQuery}
          />
        )}

        {activeSection === 'leaks' && <LeaksView lang={lang} />}
        {activeSection === 'lore' && <RuneterraLoreView lang={lang} allChampions={allChampions} liveVersion={liveVersion} />}
        {activeSection === 'settings' && (
          <SettingsAdminView
            lang={lang}
            theme={theme}
            onToggleLang={() => {
              // Arabic only: the settings language toggle (removed in its own
              // port) must not flip the site to English.
            }}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            authUser={authUser}
            isAdmin={isAdmin}
            onOpenAuth={() => window.dispatchEvent(new Event('horus:open-auth-modal'))}
            onLogout={async () => {
              await logoutAccount();
              setAuthUser(null);
              setIsAdmin(false);
            }}
            onOverridesChanged={loadOverrides}
          />
        )}

        {activeSection === 'glossary' && <GlossaryView lang={lang} />}

        {activeSection === 'player' && <PlayerView lang={lang} />}

        {activeSection === 'news' && <NewsResultsView lang={lang} />}
        {activeSection === 'standings' && <LeagueStandingsView lang={lang} />}
        {activeSection === 'match-detail' && <MatchDetailView lang={lang} />}

        {(activeSection === 'esports' || activeSection === 'matches' || activeSection === 'teams') && (
          <CreatorsHubView
            key={`esports-${activeSection}-${matchSubTab ?? ''}`}
            mode="esports"
            initialTab={activeSection === 'matches' ? 'matches' : activeSection === 'teams' ? 'teams' : 'tournaments'}
            initialMatchSubTab={activeSection === 'matches' ? matchSubTab : undefined}
            lang={lang}
            creators={filteredCreators}
            searchQuery={searchQuery}
            liveTwitchMap={liveTwitchMap}
            liveKickMap={liveKickMap}
            liveYoutubeMap={liveYoutubeMap}
            lastSyncedAt={lastSyncedAt}
            onManualSync={() => setSyncNonce((n) => n + 1)}
            onAddCreator={handleAddCreator}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            notifyCreatorIds={notifyCreatorIds}
            onSetNotifyCreator={setCreatorNotifyPref}
            onGameChange={setEsportsGame}
          />
        )}
        {activeSection === 'streamers' && (
          <CreatorsHubView
            key="streamers"
            mode="streamers"
            lang={lang}
            creators={filteredCreators}
            searchQuery={searchQuery}
            liveTwitchMap={liveTwitchMap}
            liveKickMap={liveKickMap}
            liveYoutubeMap={liveYoutubeMap}
            lastSyncedAt={lastSyncedAt}
            onManualSync={() => setSyncNonce((n) => n + 1)}
            onAddCreator={handleAddCreator}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            notifyCreatorIds={notifyCreatorIds}
            onSetNotifyCreator={setCreatorNotifyPref}
            onGameChange={setEsportsGame}
          />
        )}
      </Suspense>

      {liveToasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-28 lg:top-20 inset-x-0 z-[70] flex flex-col items-center gap-2 px-3 pointer-events-none"
        >
          {liveToasts.map((toast) => (
            <div
              key={toast.id}
              className={`horus-notif-popup${toast.closing ? ' horus-notif-popup--out' : ''} pointer-events-auto flex items-center gap-3 p-3 rounded-lg border max-w-[360px] w-full`}
              style={{
                backgroundColor: 'rgba(11, 14, 20, 0.94)',
                borderColor: toast.color,
                boxShadow: `0 0 18px ${toast.color}40`,
              }}
            >
              <a
                href={toast.route}
                onClick={(e) => {
                  e.preventDefault();
                  navigateRoute(toast.route);
                  dismissLiveToast(toast.id);
                }}
                className="flex items-center gap-3 min-w-0 flex-1 text-start"
              >
                {toast.avatar ? (
                  <img
                    src={toast.avatar}
                    alt={toast.name}
                    className="w-10 h-10 rounded-full object-cover shrink-0 ring-2"
                    style={{ ['--tw-ring-color' as string]: toast.color }}
                  />
                ) : (
                  <div
                    className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-xs"
                    style={{ backgroundColor: `${toast.color}22`, color: toast.color }}
                  >
                    LIVE
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ backgroundColor: toast.color }} />
                    <span className="text-xs font-extrabold text-white truncate" title={toast.name}>{toast.name}</span>
                  </div>
                  <div className="text-[11px] font-semibold truncate" style={{ color: toast.color }}>
                    {lang !== 'en' ? `طلع لايف على ${toast.platform}` : `LIVE on ${toast.platform}`}
                  </div>
                </div>
              </a>
              <button
                type="button"
                aria-label={lang !== 'en' ? 'إغلاق الإشعار' : 'Dismiss'}
                onClick={() => dismissLiveToast(toast.id)}
                className="p-1.5 min-h-11 min-w-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <footer
        className="site-footer border-t"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-base)' }}
      >
        <div
          className="page-wrap py-8 space-y-6 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="site-footer__columns grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 justify-start">
                <img src={BRAND_MARK} alt="HORUS GG" width={24} height={24} draggable={false} className="w-6 h-6 shrink-0 object-contain select-none" />
                <div dir="ltr" className="font-display font-black text-base tracking-wider leading-none" style={{ color: 'var(--text-primary)' }}>
                  HORUS <span className="text-[var(--amber-text)]">GG</span>
                </div>
              </div>
              <p className="leading-relaxed">
                {lang === 'ar'
                  ? 'منصة الرياضات الإلكترونية: الأبطال، التجهيزات، الأدوات، البطولات، وصنّاع المحتوى.'
                  : 'Esports & Gaming Platform: Champions, Builds, Items, Tournaments & Content Creators.'}
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="font-extrabold text-xs uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                {lang !== 'en' ? 'الأقسام الرئيسية' : 'Quick Links'}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <a href="/wild-rift/all" onClick={(e) => { e.preventDefault(); handleSelectSection('wild-rift'); }} className="hover:text-[#0284c7] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift'}
                </a>
                <a href="/lol-pc/all" onClick={(e) => { e.preventDefault(); handleSelectSection('lol-pc'); }} className="hover:text-[var(--brand-gold)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'لول بي سي' : 'LoL PC'}
                </a>
                <a href={`/items/${itemsGame}`} onClick={(e) => { e.preventDefault(); handleSelectSection('items'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'الأدوات' : 'Items'}
                </a>
                <a href="/valorant" onClick={(e) => { e.preventDefault(); handleSelectSection('valorant'); }} className="hover:text-[#ff4655] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'فالورانت' : 'VALORANT'}
                </a>
                <a href={`/esports/tournaments/${esportsGame}`} onClick={(e) => { e.preventDefault(); handleSelectSection('esports'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'البطولات' : 'Tournaments'}
                </a>
                <a href="/streamers/all" onClick={(e) => { e.preventDefault(); handleSelectSection('streamers'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'صناع المحتوى' : 'Creators'}
                </a>
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="font-extrabold text-xs uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                {lang !== 'en' ? 'عن المنصة والتواصل' : 'Platform & Legal'}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <a href="/about" onClick={(e) => { e.preventDefault(); handleSelectSection('about'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'عن الموقع' : 'About'}
                </a>
                <a href="/contact" onClick={(e) => { e.preventDefault(); handleSelectSection('contact'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'تواصل معنا' : 'Contact'}
                </a>
                <a href="/privacy" onClick={(e) => { e.preventDefault(); handleSelectSection('privacy'); }} className="hover:text-[var(--amber-text)] transition-colors inline-flex items-center min-h-11">
                  {lang !== 'en' ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </a>
                <a href="https://wa.me/201005130715" target="_blank" rel="noreferrer" className="hover:text-[#22c55e] transition-colors inline-flex items-center min-h-11">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              HORUS GG © 2026 — {lang !== 'en' ? 'منصة الرياضات الإلكترونية العربية' : 'Arabic Esports & Gaming Hub'}
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('horus-open-support'))}
              className="px-4 py-2 min-h-11 rounded-lg bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
            >
              {lang !== 'en' ? 'ادعم المنصة' : 'Support HORUS GG'}
            </button>
          </div>
        </div>
      </footer>
    </AppShell>
  );
}

export default App;
