import { BRAND_MARK } from './components/brandMark';
import { GRID_MARK } from './components/gridMark';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import type { SearchSuggestion } from './components/GlobalSearchView';
import { INITIAL_CREATORS } from './data/creatorsData';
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
  fetchTwitchLiveStreams,
  fetchKickLiveStreams,
  fetchYouTubeLiveStreams,
  fetchTwitchOpenLiveStreams,
} from './services/riotApi';
import type { CreatorProfile, CrosshairPreset, Lang, MobaBuild, NavSection, TrickEntry, ValorantSetup } from './types';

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

const GlobalSearchView = lazy(() =>
  import('./components/GlobalSearchView').then((m) => ({ default: m.GlobalSearchView }))
);

const HomeOverview = lazy(() =>
  import('./components/HomeOverview').then((m) => ({ default: m.HomeOverview }))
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

function getHashParts(): string[] {
  return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
}

const VALID_SECTIONS: NavSection[] = [
  'home',
  'wild-rift',
  'lol-pc',
  'items',
  'valorant',
  'leaks',
  'glossary',
  'player',
  'esports',
  'teams',
  'matches',
  'streamers',
  'search',
  'about',
  'contact',
  'privacy',
];

function resolveSectionFromParts(parts: string[]): NavSection {
  if (parts.length === 0) return 'home';
  // A route can carry its parameters in the hash query, as the player page does,
  // so the first segment is compared without them.
  const head0 = (parts[0] || '').split('?')[0];
  if (head0 === 'tools') return 'items';
  if (head0 === 'matches') return 'matches';
  if (head0 === 'glossary' || head0 === 'terms') return 'glossary';
  if (head0 === 'player') return 'player';
  // Old links called this page creators; it has always been the streamers page.
  if (head0 === 'creators') return 'streamers';
  if (head0 === 'esports' && parts[1] === 'matches') return 'matches';
  if (head0 === 'esports' && parts[1] === 'teams') return 'teams';
  const first = parts[0] as NavSection;
  return VALID_SECTIONS.includes(first) ? first : 'not-found';
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    return resolveSectionFromParts(getHashParts());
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
  const previousSectionRef = useRef<NavSection | null>(null);
  useEffect(() => {
    const previous = previousSectionRef.current;
    previousSectionRef.current = activeSection;
    if (previous !== null && previous !== activeSection) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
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
  const [esportsGame, setEsportsGame] = useState<'wild-rift' | 'lol-pc' | 'valorant'>('lol-pc');
  const [lang, setLang] = useState<Lang>('ar');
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

  const [customCreators, setCustomCreators] = useState<CreatorProfile[]>(() => {
    try {
      const raw = localStorage.getItem('rift_val_custom_creators');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const allCreators = useMemo(() => [...customCreators, ...INITIAL_CREATORS], [customCreators]);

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
    import('./data/valorantData').then((data) => {
      if (!active) return;
      setValorantSetups(data.VALORANT_SETUPS);
      setValorantTricks(data.VALORANT_TRICKS);
      setCrosshairPresets(data.CROSSHAIR_PRESETS);
    });

    return () => {
      active = false;
    };
  }, [activeSection]);

  useEffect(() => {
    let active = true;
    setLoadingChampions(true);
    setLoadingAgents(true);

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

    fetchTwitchLiveStreams().then((tw) => {
      if (!active) return;
      setLiveTwitchMap(tw.liveMap);
    });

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
      setLiveTwitchMap((prev) => ({ ...map, ...prev }));
    });

    fetchKickLiveStreams(kickSlugs).then((map) => {
      if (!active) return;
      setLiveKickMap(map);
    });

    // YouTube is checked for creators whose only live-capable channel is YouTube, and
    // at most once every two hours: the official Data API allows about 100 channel
    // checks a day, so a 15-minute sweep would burn the quota before the evening.
    const YT_SWEEP_MS = 8 * 60 * 60 * 1000;
    const lastYtSweep = Number(localStorage.getItem('horus_yt_sweep_at') || 0);
    const ytDue = Date.now() - lastYtSweep > YT_SWEEP_MS;
    const ytHandleList = (c: { platforms: { platform: string; url: string }[] }) =>
      c.platforms
        .filter((p) => p.platform === 'YouTube' && p.url.includes('@'))
        .map((p) => p.url.split('@')[1]?.split(/[/?#]/)[0] || '')
        .filter(Boolean);
    // Page read covers every creator with a YouTube channel and costs nothing.
    const ytHandles = allCreators.flatMap(ytHandleList);
    // The quota-limited official sweep only covers creators who have no other channel.
    const ytOfficialHandles = allCreators
      .filter((c) => !c.platforms.some((p) => p.platform === 'Twitch' || p.platform === 'Kick'))
      .flatMap(ytHandleList);

    // The free Data API key allows about 100 channel checks a day, so the official
    // sweep runs every eight hours; the channel-page read keeps the fifteen-minute
    // freshness in between without spending any quota.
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

    return () => {
      active = false;
    };
  }, [allCreators, lang, syncNonce]);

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
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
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
      glossary: { ar: 'المصطلحات | HORUS GG', en: 'Esports Glossary | HORUS GG' },
      player: { ar: 'لاعب | HORUS GG', en: 'Player | HORUS GG' },
      esports: { ar: 'البطولات | HORUS GG', en: 'Esports Tournaments | HORUS GG' },
      teams: { ar: 'الفرق والمنظمات | HORUS GG', en: 'Esports Teams | HORUS GG' },
      matches: { ar: 'مباريات اليوم والبث المباشر | HORUS GG', en: 'Today Matches & Live Streams | HORUS GG' },
      streamers: { ar: 'صناع المحتوى | HORUS GG', en: 'Content Creators | HORUS GG' },
      search: { ar: searchQuery ? `نتائج البحث: ${searchQuery} | HORUS GG` : 'البحث الشامل | HORUS GG', en: searchQuery ? `Search: ${searchQuery} | HORUS GG` : 'Global Search | HORUS GG' },
      about: { ar: 'عن الموقع | HORUS GG', en: 'About | HORUS GG' },
      contact: { ar: 'تواصل معنا | HORUS GG', en: 'Contact Us | HORUS GG' },
      privacy: { ar: 'سياسة الخصوصية | HORUS GG', en: 'Privacy Policy | HORUS GG' },
      'not-found': { ar: 'الصفحة غير موجودة (404) | HORUS GG', en: 'Page Not Found (404) | HORUS GG' },
    };
    const t = titles[activeSection] || titles.home;
    document.title = lang === 'ar' ? t.ar : t.en;
  }, [activeSection, lang, searchQuery]);

  useEffect(() => {
    const syncFromHash = () => {
      const parts = getHashParts();
      const first = parts[0] as string | undefined;
      if (first === 'tools') {
        const next = `#/items/${itemsGame}`;
        window.history.replaceState(null, '', next);
        setActiveSection('items');
        setItemSlug(undefined);
        return;
      }
      if (first === 'matches') {
        const sub = parts[1];
        const valid = sub === 'live' || sub === 'upcoming' || sub === 'results' ? sub : undefined;
        window.history.replaceState(null, '', valid ? `#/esports/matches/${valid}` : '#/esports/matches');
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
          window.scrollTo({ top: 0, behavior: 'smooth' });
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
      window.location.hash = `#/${section}/all`;
    } else if (section === 'items') {
      window.location.hash = `#/items/${itemsGame}`;
    } else if (section === 'matches') {
      window.location.hash = `#/esports/matches/${esportsGame}`;
    } else if (section === 'teams') {
      window.location.hash = `#/esports/teams/${esportsGame}`;
    } else if (section === 'esports') {
      window.location.hash = `#/esports/tournaments/${esportsGame}`;
    } else if (section === 'search') {
      window.location.hash = searchQuery.trim() ? `#/search/${encodeURIComponent(searchQuery.trim())}` : '#/search';
    } else {
      window.location.hash = `#/${section}`;
    }
    setNavResetNonce((n) => n + 1);
  };

  const handleSubmitSearch = (qText: string) => {
    const clean = qText.trim();
    if (!clean) return;
    setSearchQuery(clean);
    setActiveSection('search');
    window.location.hash = `#/search/${encodeURIComponent(clean)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
              ? esportsGame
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
    >
      <Suspense
        fallback={
          <div className="py-24 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'جاري التحميل...' : 'Loading...'}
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
          <div className="max-w-[720px] mx-auto px-4 py-20 text-center space-y-5">
            <div className="text-6xl font-display font-black text-[#f59e0b]">404</div>
            <h1 className="font-black">
              {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'الرابط الذي طلبته غير صحيح أو تم نقله. يمكنك العودة للرئيسية أو استخدام البحث للوصول لأي بطل أو أداة أو بطولة.'
                : 'The requested URL does not exist or has been moved. Return to home or use search to find champions, items, or tournaments.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="#/home"
                onClick={(e) => {
                  e.preventDefault();
                  handleSelectSection('home');
                }}
                className="px-6 py-3 min-h-[44px] rounded-full bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] font-extrabold text-sm inline-flex items-center justify-center"
              >
                {lang === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
              </a>
              <a
                href="#/esports/tournaments/lol-pc"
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
              href="#/home"
              onClick={(e) => {
                e.preventDefault();
                handleSelectSection('home');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-xs font-extrabold"
              style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
            >
              {lang === 'ar' ? '← العودة للرئيسية' : '← Back to Home'}
            </a>
            <div className="riot-panel p-6 sm:p-8 space-y-4">
              <h1 className="font-black">
                {activeSection === 'about'
                  ? lang === 'ar'
                    ? 'عن منصة HORUS GG'
                    : 'About HORUS GG'
                  : activeSection === 'contact'
                    ? lang === 'ar'
                      ? 'تواصل معنا'
                      : 'Contact Us'
                    : lang === 'ar'
                      ? 'سياسة الخصوصية'
                      : 'Privacy Policy'}
              </h1>
              {activeSection === 'about' && (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar'
                    ? 'HORUS GG منصة عربية متخصصة في ألعاب Riot Games (League of Legends PC و Wild Rift و VALORANT)، تقدم بيانات الأبطال والبيلدات والأدوات والبطولات ومباريات اليوم وصناع المحتوى مجاناً بالكامل.'
                    : 'HORUS GG is a bilingual esports and gaming platform dedicated to League of Legends PC, Wild Rift, and VALORANT—providing champion builds, items, live tournaments, matches, and content creators.'}
                </p>
              )}
              {activeSection === 'contact' && (
                <div className="space-y-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang === 'ar'
                      ? 'للاقتراحات، إضافة صانع محتوى، أو الإبلاغ عن خطأ، يمكنك التواصل معنا مباشرة عبر واتساب:'
                      : 'For suggestions, creator submissions, or bug reports, reach out directly on WhatsApp:'}
                  </p>
                  <a
                    href="https://wa.me/201005130715"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#f59e0b] text-[#0b0e14] font-extrabold text-sm"
                  >
                    {lang === 'ar' ? 'واتساب: 01005130715' : 'WhatsApp: 01005130715'}
                  </a>
                </div>
              )}
              {activeSection === 'privacy' && (
                <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  <p>
                    {lang === 'ar'
                      ? 'يحفظ الموقع تفضيلاتك محلياً في متصفحك فقط (مثل اللغة المختارة، الوضع الليلي أو النهاري، وقائمة المفضلة) ولا يجمع أو يبيع أي بيانات شخصية.'
                      : 'HORUS GG stores your preferences locally in your browser only (language, theme, and favorites) and does not collect or sell personal data.'}
                  </p>
                  <p>
                    {lang === 'ar'
                      ? 'بيانات الرياضات الإلكترونية في الموقع تأتي من جهات خارجية: بيانات Riot Games الرسمية للرياضات الإلكترونية، ومنصة GRID.'
                      : "The esports data on this site comes from third parties: Riot Games' official esports data and GRID."}
                  </p>
                  <p>
                    {lang === 'ar'
                      ? 'HORUS GG غير تابعة لـ Riot Games أو GRID، وغير معتمدة أو مدعومة منهما. الإشعارات الكاملة الخاصة بهذه الجهات موجودة في تذييل كل صفحة.'
                      : 'HORUS GG is not affiliated with, endorsed, or sponsored by Riot Games or GRID. The full notices for those third parties are in the footer of every page.'}
                  </p>
                  <p>
                    {lang === 'ar'
                      ? 'الصور الشخصية للاعبين مصدرها صفحات الفرق الرسمية في Riot Games، وTHESPIKE.GG، وLiquipedia، ومواقع الفرق. كل صورة محفوظ مصدرها مع بيانات اللاعب.'
                      : "Player portraits come from the official Riot Games team pages, THESPIKE.GG, Liquipedia and team sites. Each portrait's source is kept with the player's record."}
                  </p>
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
                    {lang === 'ar' ? 'الأدوات' : 'Items'}
                  </h1>
                  <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar'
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
                      window.history.replaceState(null, '', '#/items/wild-rift');
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: itemsGame === 'wild-rift' ? '#38bdf8' : 'transparent',
                      color: itemsGame === 'wild-rift' ? '#030406' : 'var(--text-secondary)',
                    }}
                  >
                    Wild Rift
                  </button>
                  <button
                    onClick={() => {
                      setItemsGame('lol-pc');
                      setItemSlug(undefined);
                      window.history.replaceState(null, '', '#/items/lol-pc');
                    }}
                    className="px-4 py-1.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: itemsGame === 'lol-pc' ? '#c8aa6e' : 'transparent',
                      color: itemsGame === 'lol-pc' ? '#030406' : 'var(--text-secondary)',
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
              accent={itemsGame === 'wild-rift' ? '#38bdf8' : '#c8aa6e'}
              resetNonce={navResetNonce}
              initialItemKey={itemSlug}
              onNavigateItem={(slug) => {
                if (slug) {
                  window.location.hash = `#/items/${itemsGame}/${encodeURIComponent(slug)}`;
                } else {
                  window.location.hash = `#/items/${itemsGame}`;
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

        {activeSection === 'glossary' && <GlossaryView lang={lang} />}

        {activeSection === 'player' && <PlayerView lang={lang} />}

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
            onGameChange={setEsportsGame}
          />
        )}
      </Suspense>

      <footer
        className="site-footer border-t"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-base)' }}
      >
        <div
          className="page-wrap py-10 space-y-6 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div className="site-footer__columns grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2" dir="ltr">
                <img src={BRAND_MARK} alt="HORUS GG" width={24} height={24} draggable={false} className="w-6 h-6 shrink-0 object-contain select-none" />
                <div className="font-display font-black text-base tracking-wider leading-none" style={{ color: 'var(--text-primary)' }}>
                  HORUS <span className="text-[#f59e0b]">GG</span>
                </div>
              </div>
              <p className="leading-relaxed">
                {lang === 'ar'
                  ? 'منصة الرياضات الإلكترونية: الأبطال، البيلدات، الأدوات، البطولات، وصناع المحتوى.'
                  : 'Esports & Gaming Platform: Champions, Builds, Items, Tournaments & Content Creators.'}
              </p>
            </div>
            <div className="space-y-2">
              <div className="font-extrabold text-xs" style={{ color: 'var(--text-primary)' }}>
                {lang === 'ar' ? 'الأقسام الرئيسية' : 'Quick Links'}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <a href="#/wild-rift/all" onClick={(e) => { e.preventDefault(); handleSelectSection('wild-rift'); }} className="hover:text-[#38bdf8] py-1">
                  {lang === 'ar' ? 'وايلد ريفت' : 'Wild Rift'}
                </a>
                <a href="#/lol-pc/all" onClick={(e) => { e.preventDefault(); handleSelectSection('lol-pc'); }} className="hover:text-[#c8aa6e] py-1">
                  {lang === 'ar' ? 'لول بي سي' : 'LoL PC'}
                </a>
                <a href="#/items/wild-rift" onClick={(e) => { e.preventDefault(); handleSelectSection('items'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'الأدوات' : 'Items'}
                </a>
                <a href="#/valorant" onClick={(e) => { e.preventDefault(); handleSelectSection('valorant'); }} className="hover:text-[#ff4655] py-1">
                  {lang === 'ar' ? 'فالورانت' : 'VALORANT'}
                </a>
                <a href="#/esports/tournaments/lol-pc" onClick={(e) => { e.preventDefault(); handleSelectSection('esports'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'البطولات' : 'Tournaments'}
                </a>
                <a href="#/streamers/lol-pc" onClick={(e) => { e.preventDefault(); handleSelectSection('streamers'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'صناع المحتوى' : 'Creators'}
                </a>
              </div>
            </div>
            <div className="space-y-2">
              <div className="font-extrabold text-xs" style={{ color: 'var(--text-primary)' }}>
                {lang === 'ar' ? 'عن المنصة والتواصل' : 'Platform & Legal'}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                <a href="#/about" onClick={(e) => { e.preventDefault(); handleSelectSection('about'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'عن الموقع' : 'About'}
                </a>
                <a href="#/contact" onClick={(e) => { e.preventDefault(); handleSelectSection('contact'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'تواصل معنا' : 'Contact'}
                </a>
                <a href="#/privacy" onClick={(e) => { e.preventDefault(); handleSelectSection('privacy'); }} className="hover:text-[#f59e0b] py-1">
                  {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </a>
                <a href="https://wa.me/201005130715" target="_blank" rel="noreferrer" className="hover:text-[#f59e0b] py-1">
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('horus-open-support'))}
                  className="hover:text-[#f59e0b] py-1 cursor-pointer font-bold"
                  style={{ color: 'var(--brand-gold)' }}
                >
                  {lang === 'ar' ? 'ادعمنا' : 'Support Us'}
                </button>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t space-y-3 text-[11px]" style={{ borderColor: 'var(--border-subtle)' }}>
            <div>HORUS GG © 2026</div>
            {/* Legal notices stay in English on both languages: the wording is the
                exact required text, so it is not translated. Footer only. */}
            <div className="space-y-1.5 text-[10px] leading-snug text-center sm:text-start" dir="ltr">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <img src={GRID_MARK} alt="GRID" className="h-4 w-auto opacity-70 shrink-0" draggable={false} />
                  <span>Official Riot Esports Data powered by GRID</span>
                </span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span>HORUS GG and any product on it are not endorsed or sponsored by Riot Games or GRID.</span>
              </div>
              <p>HORUS GG was created under Riot Games&apos; &quot;Legal Jibber Jabber&quot; policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.</p>
              <p>HORUS GG isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
            </div>
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('horus-open-support'))}
                className="px-5 py-2 min-h-[40px] rounded-md bg-[#f59e0b] hover:bg-[#fbbf24] text-[#0b0e14] text-xs font-bold cursor-pointer transition-colors"
              >
                {lang === 'ar' ? 'ادعمنا' : 'Support Us'}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </AppShell>
  );
}

export default App;
