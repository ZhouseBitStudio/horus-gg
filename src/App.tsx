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
  'sobek-ai',
];

function resolveSectionFromParts(parts: string[]): NavSection {
  if (parts.length === 0) return 'home';
  // A route can carry its parameters in the hash query, as the player page does,
  // so the first segment is compared without them.
  const head0 = (parts[0] || '').split('?')[0];
  if (head0 === 'tools') return 'items';
  if (head0 === 'sobek-ai' || head0 === 'horus-ai') return 'sobek-ai';
  if (head0 === 'tournaments') return 'esports';
  if (head0 === 'wildrift' || head0 === 'wild_rift') return 'wild-rift';
  if (head0 === 'lol' || head0 === 'league-of-legends') return 'lol-pc';
  if (head0 === 'matches') return 'matches';
  if (head0 === 'match') return 'match-detail';
  if (head0 === 'glossary' || head0 === 'terms') return 'glossary';
  if (head0 === 'player') return 'player';
  // Old links called this page creators; it has always been the streamers page.
  if (head0 === 'creators') return 'streamers';
  if (head0 === 'esports' && parts[1] === 'matches') return 'matches';
  if (head0 === 'esports' && parts[1] === 'teams') return 'teams';
  // Legacy link: the leaks page used to live under /esports/leaks.
  if (head0 === 'esports' && parts[1] === 'leaks') return 'leaks';
  const first = parts[0] as NavSection;
  return VALID_SECTIONS.includes(first) ? first : 'not-found';
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    const fromRoute = resolveSectionFromParts(getHashParts());
    if (fromRoute !== 'home') return fromRoute;
    // A path-based deep link whose first segment is not a section is a wrong
    // address: show the not-found view instead of pretending it is home.
    const seg = (window.location.pathname || '/').split('/').filter(Boolean)[0] || '';
    const legacy = ['tools', 'terms', 'creators', 'player', 'matches', 'glossary', 'horus-ai', 'tournaments', 'wildrift', 'lol'];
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
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('horus_lang');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });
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
      if (prefs.lang === 'ar' || prefs.lang === 'en') {
        setLang(prefs.lang);
      }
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
      home: { ar: 'SOBEK GG | سوبك GG — منصة الرياضات الإلكترونية', en: 'SOBEK GG — Esports & Gaming Hub' },
      'wild-rift': { ar: 'أبطال وايلد ريفت وبيلداتهم | SOBEK GG', en: 'Wild Rift Champions & Builds | SOBEK GG' },
      'lol-pc': { ar: 'أبطال LoL PC وبيلداتهم | SOBEK GG', en: 'League of Legends Champions & Builds | SOBEK GG' },
      items: { ar: 'موسوعة الأدوات | SOBEK GG', en: 'Items Encyclopedia | SOBEK GG' },
      valorant: { ar: 'عملاء وأسلحة فالورانت | SOBEK GG', en: 'VALORANT Agents & Weapons | SOBEK GG' },
      leaks: { ar: 'التسريبات والتحديثات القادمة | SOBEK GG', en: 'Upcoming Leaks & Updates | SOBEK GG' },
      lore: { ar: 'رونتيرا: القصة والعوالم | SOBEK GG', en: 'Runeterra: Story & Worlds | SOBEK GG' },
      glossary: { ar: 'المصطلحات | SOBEK GG', en: 'Esports Glossary | SOBEK GG' },
      player: { ar: 'لاعب | SOBEK GG', en: 'Player | SOBEK GG' },
      esports: { ar: 'البطولات | SOBEK GG', en: 'Esports Tournaments | SOBEK GG' },
      teams: { ar: 'الفرق والمنظمات | SOBEK GG', en: 'Esports Teams | SOBEK GG' },
      matches: { ar: 'مباريات اليوم والبث المباشر | SOBEK GG', en: 'Today Matches & Live Streams | SOBEK GG' },
      news: { ar: 'أخبار ونتائج البطولات | SOBEK GG', en: 'Esports News & Results | SOBEK GG' },
      standings: { ar: 'ترتيب الدوريات | SOBEK GG', en: 'League Standings | SOBEK GG' },
      'match-detail': { ar: 'تفاصيل المباراة | SOBEK GG', en: 'Match Details | SOBEK GG' },
      streamers: { ar: 'صناع المحتوى | SOBEK GG', en: 'Content Creators | SOBEK GG' },
      search: { ar: searchQuery ? `نتائج البحث: ${searchQuery} | SOBEK GG` : 'البحث الشامل | SOBEK GG', en: searchQuery ? `Search: ${searchQuery} | SOBEK GG` : 'Global Search | SOBEK GG' },
      about: { ar: 'عن الموقع | SOBEK GG', en: 'About | SOBEK GG' },
      contact: { ar: 'تواصل معنا | SOBEK GG', en: 'Contact Us | SOBEK GG' },
      privacy: { ar: 'سياسة الخصوصية | SOBEK GG', en: 'Privacy Policy | SOBEK GG' },
      settings: { ar: 'الإعدادات والتحكم | SOBEK GG', en: 'Settings & Control Panel | SOBEK GG' },
      'sobek-ai': { ar: 'سوبك AI — كوتش الألعاب الثلاث | SOBEK GG', en: 'Sobek AI — Coach for the Three Games | SOBEK GG' },
      'not-found': { ar: 'الصفحة غير موجودة (404) | SOBEK GG', en: 'Page Not Found (404) | SOBEK GG' },
    };
    const t = titles[activeSection] || titles.home;
    document.title = lang !== 'en' ? t.ar : t.en;
    // Detail routes get their own searchable title instead of inheriting the
    // section title: a champion/agent/item/story page must read as itself in
    // Google and in shares, with the game named so Ahri LoL PC never reads as
    // Ahri Wild Rift.
    const routeParts = getHashParts();
    const humanize = (slug: string) => {
      try { slug = decodeURIComponent(slug); } catch { /* keep raw slug */ }
      return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
    };
    let detailTitle = '';
    let detailDesc = '';
    if ((routeParts[0] === 'lol-pc' || routeParts[0] === 'wild-rift') && routeParts[1] && routeParts[1] !== 'all') {
      const gameAr = routeParts[0] === 'lol-pc' ? 'LoL PC' : 'وايلد ريفت';
      const gameEn = routeParts[0] === 'lol-pc' ? 'LoL PC' : 'Wild Rift';
      const name = humanize(routeParts[1]);
      detailTitle = lang !== 'en' ? `${name} ${gameAr} — البيلد والرونز والكونتر | SOBEK GG` : `${name} ${gameEn} Build, Runes & Counters | SOBEK GG`;
      detailDesc = lang !== 'en' ? `دليل ${name} في ${gameAr}: البيلد والأدوات والرونز والمهارات والكونتر ونصائح اللعب.` : `${name} ${gameEn} guide: build, items, runes, abilities, counters and play tips.`;
    } else if ((routeParts[0] === 'lol-pc' || routeParts[0] === 'wild-rift') && routeParts[1] === 'all' && routeParts[2]) {
      const gameAr = routeParts[0] === 'lol-pc' ? 'LoL PC' : 'وايلد ريفت';
      const gameEn = routeParts[0] === 'lol-pc' ? 'LoL PC' : 'Wild Rift';
      const name = humanize(routeParts[2]);
      detailTitle = lang !== 'en' ? `${name} ${gameAr} — البيلد والرونز والكونتر | SOBEK GG` : `${name} ${gameEn} Build, Runes & Counters | SOBEK GG`;
      detailDesc = lang !== 'en' ? `دليل ${name} في ${gameAr}: البيلد والأدوات والرونز والمهارات والكونتر ونصائح اللعب.` : `${name} ${gameEn} guide: build, items, runes, abilities, counters and play tips.`;
    } else if (routeParts[0] === 'valorant' && routeParts[1] === 'agents' && routeParts[2]) {
      const name = humanize(routeParts[2]);
      detailTitle = lang !== 'en' ? `${name} فالورانت — القدرات واللود آوت | SOBEK GG` : `${name} VALORANT Abilities & Loadout | SOBEK GG`;
      detailDesc = lang !== 'en' ? `دليل ${name} في فالورانت: الدور والقدرات واللود آوت واللاين أبس ونصائح اللعب.` : `${name} VALORANT guide: role, abilities, loadout, lineups and play tips.`;
    } else if (routeParts[0] === 'valorant' && routeParts[1] === 'weapons' && routeParts[2]) {
      const name = humanize(routeParts[2]);
      detailTitle = lang !== 'en' ? `${name} فالورانت — السعر والضرر والإحصائيات | SOBEK GG` : `${name} VALORANT Price, Damage & Stats | SOBEK GG`;
      detailDesc = lang !== 'en' ? `إحصائيات ${name} في فالورانت: السعر والضرر حسب المسافة ومعدل الإطلاق والسكينات.` : `${name} VALORANT stats: price, damage by range, fire rate and skins.`;
    } else if (routeParts[0] === 'lore' && routeParts[1] === 'champion' && routeParts[2]) {
      const name = humanize(routeParts[2]);
      detailTitle = lang !== 'en' ? `قصة ${name} الكاملة بالعربي — صوت ونص | SOBEK GG` : `${name} Full Story — Audio & Text | SOBEK GG`;
      detailDesc = lang !== 'en' ? `اسمع واقرأ قصة ${name} الكاملة من عالم رونتيرا بالعربي، مع النص الكامل.` : `Listen to and read the full story of ${name} from Runeterra, with the complete text.`;
    } else if (routeParts[0] === 'items' && routeParts[2]) {
      const name = humanize(routeParts.slice(2).join(' '));
      const gameAr = routeParts[1] === 'lol-pc' ? 'LoL PC' : 'وايلد ريفت';
      detailTitle = lang !== 'en' ? `${name} — أداة ${gameAr} | SOBEK GG` : `${name} Item Guide | SOBEK GG`;
      detailDesc = lang !== 'en' ? `خصائص ${name} وسعرها ومكوناتها والأبطال اللي تناسبهم في ${gameAr}.` : `${name} stats, price, components and the champions it suits.`;
    } else if (routeParts[0] === 'esports' && routeParts[3] && routeParts[3] !== 'profile') {
      const name = humanize(routeParts[3]);
      detailTitle = `${name} | SOBEK GG`;
    } else if (routeParts[0] === 'streamers' && routeParts[2]) {
      const name = humanize(routeParts[2].replace(/^creator-/, ''));
      detailTitle = lang !== 'en' ? `${name} — صانع محتوى | SOBEK GG` : `${name} — Creator | SOBEK GG`;
    }
    if (detailTitle) document.title = detailTitle;

    // Per-route social and search metadata. One sentence per page, the real
    // page imagery, and the language the visitor is reading in.
    const META: Record<string, { dAr: string; dEn: string; img: string }> = {
      home: { dAr: 'منصة عربية للرياضات الإلكترونية: أدلة الأبطال والأدوات والبيلدات، وبطولات ومباريات لول ووايلد ريفت وفالورانت، وصنّاع المحتوى.', dEn: 'An Arabic esports hub: champion and item guides, builds, tournaments and matches for League of Legends, Wild Rift and VALORANT, plus creators.', img: '/hero/wild-rift-card.webp' },
      'wild-rift': { dAr: 'أبطال وايلد ريفت ببيلداتهم وأدواتهم وتعاويذهم، مع حيل ونصائح لكل بطل.', dEn: 'Wild Rift champions with their builds, items, runes and tricks.', img: '/hero/wild-rift-card.webp' },
      'lol-pc': { dAr: 'أبطال ليج أوف ليجيندز بالبيلدات والأدوات والمهارات، وقصصهم الكاملة.', dEn: 'League of Legends champions with builds, items, abilities and full lore.', img: '/champs/Ahri.webp' },
      items: { dAr: 'موسوعة أدوات وايلد ريفت وLoL PC: خصائص كل أداة ومكوناتها والأبطال اللي تناسبهم.', dEn: 'Item encyclopedia for Wild Rift and League of Legends: stats, components and the champions each item suits.', img: '/hero/varus-hero.webp' },
      valorant: { dAr: 'عملاء فالورانت وأسلحتهم، مع دليل لكل عميل ورماياته.', dEn: 'VALORANT agents and weapons with a guide and lineups for every agent.', img: '/hero/zaahen-card.webp' },
      esports: { dAr: 'سجل البطولات العالمية والإقليمية مع الأبطال والنتائج الموثقة لكل نسخة.', dEn: 'Tournament history with documented champions and results for every edition.', img: '/lore/regions/noxus-hero.webp' },
      teams: { dAr: 'دليل الفرق والمنظمات في لول ووايلد ريفت وفالورانت، مع التشكيلات والألقاب.', dEn: 'Teams and organisations across League, Wild Rift and VALORANT with rosters and titles.', img: '/hero/varus-hero.webp' },
      matches: { dAr: 'مباريات اليوم المباشرة والقادمة والنتائج السابقة لكل لعبة.', dEn: 'Today live and upcoming matches plus past results for each game.', img: '/hero/wild-rift-card.webp' },
      streamers: { dAr: 'صنّاع المحتوى العرب في الألعاب الثلاث، ومين شغال لايف دلوقتي.', dEn: 'Arabic creators across the three games, and who is live right now.', img: '/hero/zaahen-card.webp' },
      lore: { dAr: 'عوالم رونتيرا: الخريطة الرسمية، وحكاية كل منطقة وأبطالها.', dEn: 'The world of Runeterra: the official map, each region story and its champions.', img: '/lore/regions/ionia-hero.webp' },
      glossary: { dAr: 'شرح مصطلحات الرياضات الإلكترونية بالعربي، من الميتا للبلاي أوف.', dEn: 'Esports terms explained in Arabic, from meta to playoffs.', img: '/hero/wild-rift-card.webp' },
      leaks: { dAr: 'التسريبات والتحديثات القادمة لألعاب Riot، مع مصدر لكل خبر.', dEn: 'Upcoming Riot leaks and patch previews with a source for each.', img: '/champs/Ahri.webp' },
      about: { dAr: 'مين إحنا، وليه SOBEK GG اتعملت، وإيه اللي بنقدمه.', dEn: 'Who we are, why SOBEK GG exists, and what it offers.', img: '/hero/wild-rift-card.webp' },
      contact: { dAr: 'تواصل معنا للاقتراحات أو الإبلاغ عن خطأ أو التعاون.', dEn: 'Reach us with a suggestion, a correction or a partnership.', img: '/hero/wild-rift-card.webp' },
      privacy: { dAr: 'سياسة الخصوصية: إيه البيانات اللي بنحفظها وإزاي بنستخدمها.', dEn: 'Privacy policy: what we store and how we use it.', img: '/hero/wild-rift-card.webp' },
      search: { dAr: 'البحث الشامل في الأبطال والأدوات والبطولات وصنّاع المحتوى.', dEn: 'Global search across champions, items, tournaments and creators.', img: '/hero/wild-rift-card.webp' },
      settings: { dAr: 'الإعدادات والتحكم: المظهر واللغة والحساب والإشعارات.', dEn: 'Settings and control panel: theme, language, account and notifications.', img: '/hero/wild-rift-card.webp' },
      'sobek-ai': { dAr: 'اسأل سوبك AI عن بيلدات LoL PC ووايلد ريفت، عملاء فالورانت، البطولات والمباريات، وقصص الأبطال بالعربي.', dEn: 'Ask Sobek AI about LoL PC and Wild Rift builds, VALORANT agents, tournaments, matches and champion stories.', img: '/logo.png' },
      player: { dAr: 'صفحة اللاعب: فريقه وألقابه وتاريخه.', dEn: 'Player page: team, titles and history.', img: '/champs/Ahri.webp' },
      'not-found': { dAr: 'الصفحة اللي بتدور عليها مش موجودة.', dEn: 'The page you asked for does not exist.', img: '/hero/wild-rift-card.webp' },
    };
    const meta = META[activeSection] || META.home;
    const desc = detailDesc || (lang === 'en' ? meta.dEn : meta.dAr);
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
    put('property', 'og:image:alt', lang === 'en' ? 'SOBEK GG' : 'سوبك GG');
    put('property', 'og:type', 'website');
    put('property', 'og:url', window.location.href);
    put('property', 'og:locale', lang === 'en' ? 'en_US' : 'ar_AR');
    put('name', 'twitter:card', 'summary_large_image');
    put('name', 'twitter:title', document.title);
    put('name', 'twitter:description', desc);
    put('name', 'twitter:image', abs(meta.img));
    // Canonical always names this exact clean path on the real domain, so
    // hash/query variants consolidate onto one indexable URL.
    const canonicalPath = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    const canonicalUrl = `https://sobekgg.com${canonicalPath}`;
    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
    put('property', 'og:url', canonicalUrl);
  }, [activeSection, lang, searchQuery]);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash.startsWith('#/')) {
        window.history.replaceState(null, '', toCleanPath(window.location.hash));
      }
      const parts = getHashParts();
      const first = parts[0] as string | undefined;
      if (first === 'horus-ai') {
        window.history.replaceState(null, '', '/sobek-ai');
        setActiveSection('sobek-ai');
        window.dispatchEvent(new Event('sobek:open-ai'));
        return;
      }
      if (first === 'sobek-ai') {
        setActiveSection('sobek-ai');
        window.dispatchEvent(new Event('sobek:open-ai'));
        return;
      }
      if (first === 'tournaments') {
        window.history.replaceState(null, '', '/esports/tournaments/all');
        setActiveSection('esports');
        return;
      }
      if (first === 'wildrift' || first === 'wild_rift') {
        window.history.replaceState(null, '', '/wild-rift/all');
        setActiveSection('wild-rift');
        return;
      }
      if (first === 'lol' || first === 'league-of-legends') {
        window.history.replaceState(null, '', parts[1] === 'champions' ? '/lol-pc/all' : '/lol-pc/all');
        setActiveSection('lol-pc');
        return;
      }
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
    } else if (section === 'search') {
      navigateRoute(searchQuery.trim() ? `/search/${encodeURIComponent(searchQuery.trim())}` : '/search');
    } else if (section === 'sobek-ai') {
      navigateRoute('/sobek-ai');
      window.dispatchEvent(new Event('sobek:open-ai'));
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
      onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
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

        {activeSection === 'sobek-ai' && (
          <div className="max-w-[720px] mx-auto px-4 py-16 text-center space-y-4">
            <img src={BRAND_MARK} alt="SOBEK GG" width={72} height={72} className="mx-auto rounded-2xl" />
            <h1 className="font-black">{lang !== 'en' ? 'سوبك AI' : 'Sobek AI'}</h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'اسأل عن بيلدات LoL PC ووايلد ريفت، عملاء فالورانت، البطولات والمباريات، وقصص الأبطال. الإجابات مولّدة بالذكاء الاصطناعي وممكن تغلط، فراجع صفحة البطل أو العميل نفسها قبل ما تعتمد عليها.'
                : 'Ask about LoL PC and Wild Rift builds, VALORANT agents, tournaments, matches and champion stories. Answers are AI-generated and can be wrong, so check the champion or agent page itself before relying on them.'}
            </p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('sobek:open-ai'))}
              className="px-6 py-3 min-h-[44px] rounded-full bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] font-extrabold text-sm"
            >
              {lang !== 'en' ? 'افتح سوبك AI' : 'Open Sobek AI'}
            </button>
          </div>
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
          <div className="max-w-[720px] mx-auto px-4 py-20 text-center space-y-5">
            <div className="text-6xl font-display font-black text-[var(--amber-text)]">404</div>
            <h1 className="font-black">
              {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'العنوان ده مش موجود عندنا، يا إما اتكتب غلط يا إما الصفحة اتنقلت. تقدر ترجع للرئيسية أو تدوّر على أي بطل أو أداة أو بطولة من البحث.'
                : 'This address does not exist. Either it was typed wrong or the page has moved. Head back home, or search for any champion, item or tournament.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectSection('home');
                }}
                className="px-6 py-3 min-h-[44px] rounded-full bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] font-extrabold text-sm inline-flex items-center justify-center"
              >
                {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
              </a>
              <a
                href="/esports/tournaments/all"
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectSection('esports');
                }}
                className="px-6 py-3 min-h-[44px] rounded-full font-extrabold text-sm inline-flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                {lang === 'ar' ? 'تصفح البطولات' : 'Browse Tournaments'}
              </a>
            </div>
          </div>
        )}

        {(activeSection === 'about' || activeSection === 'contact' || activeSection === 'privacy') && (
          <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-12 space-y-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleSelectSection('home');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-extrabold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              {lang !== 'en' ? '← العودة للرئيسية' : '← Back to Home'}
            </a>
            <div className="riot-panel p-6 sm:p-8 space-y-4">
              <h1 className="font-black">
                {activeSection === 'about'
                  ? lang !== 'en'
                    ? 'عن منصة SOBEK GG'
                    : 'About SOBEK GG'
                  : activeSection === 'contact'
                    ? lang !== 'en'
                      ? 'تواصل معنا'
                      : 'Contact Us'
                    : lang !== 'en'
                      ? 'سياسة الخصوصية'
                      : 'Privacy Policy'}
              </h1>
              {activeSection === 'about' && (
                <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang !== 'en'
                      ? 'SOBEK GG (سوبك GG) منصة عربية متخصصة في ثلاث ألعاب، كل لعبة في قسمها لوحدها: League of Legends على الكمبيوتر (LoL PC)، وWild Rift على الموبايل، وVALORANT. هتلاقي بيلدات ورونز وكونتر لكل بطل، قدرات ولود آوت كل عميل، الأدوات والأسلحة والخرائط، البطولات والمباريات والفرق، وصناع المحتوى العرب.'
                      : 'SOBEK GG is an Arabic esports platform covering three games, each in its own section: League of Legends on PC (LoL PC), Wild Rift on mobile, and VALORANT — builds, runes and counters for every champion, abilities and loadouts for every agent, items, weapons, maps, tournaments, matches, teams and Arabic creators.'}
                  </p>
                  <p>
                    {lang !== 'en'
                      ? 'وعندنا مكتبة قصص أبطال رونتيرا كاملة بالعربي صوت ونص، وسوبك AI يجاوبك عن البيلدات والمباريات والقصص. المنصة كانت اسمها HORUS GG قبل كده، واتغير الاسم لـSOBEK GG — نفس الموقع ونفس المحتوى.'
                      : 'We also host the complete Runeterra champion story library in Arabic, audio and text, plus Sobek AI for builds, matches and stories. The platform was previously called HORUS GG and was renamed to SOBEK GG — same site, same content.'}
                  </p>
                  <p>
                    {lang !== 'en'
                      ? 'SOBEK GG مشروع معجبين مستقل، مش تابع لـRiot Games ومش معتمد ولا مدعوم منها.'
                      : 'SOBEK GG is an independent fan project, not affiliated with, endorsed or sponsored by Riot Games.'}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {([
                      ['/lol-pc/all', 'LoL PC'],
                      ['/wild-rift/all', 'Wild Rift'],
                      ['/valorant', 'VALORANT'],
                      ['/lore', lang !== 'en' ? 'قصص الأبطال' : 'Champion Stories'],
                      ['/sobek-ai', lang !== 'en' ? 'سوبك AI' : 'Sobek AI'],
                    ] as const).map(([href, label]) => (
                      <a key={href} href={href} className="px-3.5 py-2 min-h-[40px] inline-flex items-center rounded-full border text-xs font-extrabold hover:border-[var(--amber-text)] transition-colors" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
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
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[var(--amber-text)] text-[#0b0e14] font-extrabold text-sm"
                  >
                    {lang !== 'en' ? 'واتساب: 01005130715' : 'WhatsApp: 01005130715'}
                  </a>
                </div>
              )}
              {activeSection === 'privacy' && (
                <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang !== 'en'
                      ? 'يحفظ الموقع تفضيلاتك محلياً في متصفحك (مثل اللغة، المظهر، والمفضلة). وفي حال اختيارك تسجيل الدخول (بالبريد الإلكتروني أو عبر Google)، نستخدم فقط اسمك وبريدك الإلكتروني لمزامنة مفضلتك وإعداداتك، ولا نبيع أو نشارك بياناتك لأغراض إعلانية.'
                      : 'SOBEK GG stores your preferences locally in your browser (language, theme, and favorites). If you optionally sign in (with email or Google), we only use your name and email to sync your favorites and settings, and we never sell or share your data for advertising.'}
                  </p>
                  <p>
                    {lang !== 'en'
                      ? 'SOBEK GG منصة مستقلة غير تابعة لـ Riot Games أو GRID، وغير معتمدة أو مدعومة منهما.'
                      : 'SOBEK GG is an independent platform not affiliated with, endorsed, or sponsored by Riot Games or GRID.'}
                  </p>
                  <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{lang !== 'en' ? 'إخلاء المسؤولية' : 'Disclaimer'}</h3>
                    <p>
                      {lang !== 'en'
                        ? 'محادثات سوبك AI بتتحفظ في متصفحك على جهازك عشان تقدر ترجعلها، وتقدر تمسحها من سجل المحادثات في أي وقت. إجابات الذكاء الاصطناعي ممكن تغلط، فاعتبرها مساعدة سريعة مش مصدر نهائي.'
                        : 'Sobek AI conversations are stored in your browser on your device so you can return to them, and you can delete them from the chat history at any time. AI answers can be wrong; treat them as quick help, not a final source.'}
                    </p>
                    <p>{lang !== 'en' ? 'أُنشئ SOBEK GG وفق سياسة «Legal Jibber Jabber» الخاصة بـRiot Games باستخدام أصول تملكها Riot Games. Riot Games لا تؤيد هذا المشروع ولا ترعاه.' : 'The title of your Project was created under Riot Games\' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.'}</p>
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
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <h1 className="text-2xl sm:text-3xl font-black">
                    {lang !== 'en' ? 'الأدوات' : 'Items'}
                  </h1>
                  <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en'
                      ? 'اختر اللعبة واضغط على أي أداة لفتح صفحتها الخاصة ومعرفة خصائصها، بتعمل إيه، تنفع مع مين، ومكوناتها بالتفصيل.'
                      : 'Choose a game and click any item to open its dedicated page with stats, passives, best champions, and components.'}
                  </p>
                </div>
                <div
                  className="flex items-center gap-1.5 p-1 rounded-full self-start"
                  style={{ backgroundColor: 'var(--bg-surface)' }}
                >
                  <button
                    onClick={() => {
                      setItemsGame('wild-rift');
                      setItemSlug(undefined);
                      replaceRoute('/items/wild-rift');
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: itemsGame === 'wild-rift' ? (theme === 'light' ? 'var(--game-wr)' : '#0284c7') : 'transparent',
                      color: itemsGame === 'wild-rift' ? (theme === 'light' ? '#ffffff' : '#030406') : 'var(--text-secondary)',
                    }}
                  >
                    Wild Rift
                  </button>
                  <button
                    onClick={() => {
                      setItemsGame('lol-pc');
                      setItemSlug(undefined);
                      replaceRoute('/items/lol-pc');
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: itemsGame === 'lol-pc' ? (theme === 'light' ? 'var(--game-lol)' : '#8c661c') : 'transparent',
                      color: itemsGame === 'lol-pc' ? (theme === 'light' ? '#ffffff' : '#030406') : 'var(--text-secondary)',
                    }}
                  >
                    LoL PC
                  </button>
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
            onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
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
            onTabChange={(tab) => setActiveSection(tab === 'tournaments' ? 'esports' : tab)}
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
                    <span className="text-xs font-extrabold text-white truncate">{toast.name}</span>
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
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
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
                <img src={BRAND_MARK} alt="SOBEK GG" width={24} height={24} draggable={false} className="w-6 h-6 shrink-0 object-contain select-none" />
                <div dir="ltr" className="font-display font-black text-base tracking-wider leading-none" style={{ color: 'var(--text-primary)' }}>
                  SOBEK <span className="text-[var(--amber-text)]">GG</span>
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
                <a href="/wild-rift/all" onClick={(e) => { e.preventDefault(); handleSelectSection('wild-rift'); }} className="hover:text-[#0284c7] transition-colors">
                  {lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift'}
                </a>
                <a href="/lol-pc/all" onClick={(e) => { e.preventDefault(); handleSelectSection('lol-pc'); }} className="hover:text-[#cdae6e] transition-colors">
                  LoL PC
                </a>
                <a href="/items/wild-rift" onClick={(e) => { e.preventDefault(); handleSelectSection('items'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'الأدوات' : 'Items'}
                </a>
                <a href="/valorant" onClick={(e) => { e.preventDefault(); handleSelectSection('valorant'); }} className="hover:text-[#ff4655] transition-colors">
                  {lang !== 'en' ? 'فالورانت' : 'VALORANT'}
                </a>
                <a href="/esports/tournaments/all" onClick={(e) => { e.preventDefault(); handleSelectSection('esports'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'البطولات' : 'Tournaments'}
                </a>
                <a href="/streamers/all" onClick={(e) => { e.preventDefault(); handleSelectSection('streamers'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'صناع المحتوى' : 'Creators'}
                </a>
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="font-extrabold text-xs uppercase tracking-wider" style={{ color: 'var(--brand-gold)' }}>
                {lang !== 'en' ? 'عن المنصة والتواصل' : 'Platform & Legal'}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <a href="/about" onClick={(e) => { e.preventDefault(); handleSelectSection('about'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'عن الموقع' : 'About'}
                </a>
                <a href="/contact" onClick={(e) => { e.preventDefault(); handleSelectSection('contact'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'تواصل معنا' : 'Contact'}
                </a>
                <a href="/privacy" onClick={(e) => { e.preventDefault(); handleSelectSection('privacy'); }} className="hover:text-[var(--amber-text)] transition-colors">
                  {lang !== 'en' ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </a>
                <a href="https://wa.me/201005130715" target="_blank" rel="noreferrer" className="hover:text-[#22c55e] transition-colors">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t space-y-1.5 leading-relaxed" style={{ borderColor: 'var(--border-subtle)' }}>
            <p>
              {lang !== 'en'
                ? 'SOBEK GG مشروع معجبين مستقل، مش تابع لـRiot Games ومش معتمد ولا مدعوم منها. League of Legends وWild Rift وVALORANT علامات تجارية مملوكة لـRiot Games, Inc.'
                : 'SOBEK GG is an independent fan project, not affiliated with, endorsed or sponsored by Riot Games. League of Legends, Wild Rift and VALORANT are trademarks of Riot Games, Inc.'}
            </p>
            <p dir="ltr" className="text-left">
              SOBEK GG was created under Riot Games&apos; &quot;Legal Jibber Jabber&quot; policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.
            </p>
          </div>
          <div className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="font-semibold" style={{ color: 'var(--text-secondary)' }}>
              SOBEK GG © 2026 — {lang !== 'en' ? 'منصة الرياضات الإلكترونية العربية' : 'Arabic Esports & Gaming Hub'}
            </div>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('horus-open-support'))}
              className="px-4 py-2 min-h-[38px] rounded-lg bg-[var(--amber-text)] hover:bg-[var(--amber-hover)] text-[#0b0e14] text-xs font-extrabold cursor-pointer transition-colors"
            >
              {lang !== 'en' ? 'ادعم المنصة' : 'Support SOBEK GG'}
            </button>
          </div>
        </div>
      </footer>
    </AppShell>
  );
}

export default App;
