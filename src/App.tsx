import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { HomeOverview } from './components/HomeOverview';
import { MOBA_BUILDS, PRO_TRICKS } from './data/buildsData';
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
  fetchTwitchLiveStreams,
} from './services/riotApi';
import type { CreatorProfile, Lang, NavSection } from './types';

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
const CreatorsHubView = lazy(() =>
  import('./components/CreatorsHubView').then((m) => ({ default: m.CreatorsHubView }))
);
const ItemsEncyclopediaTab = lazy(() =>
  import('./components/ItemsEncyclopediaTab').then((m) => ({ default: m.ItemsEncyclopediaTab }))
);

function getHashParts(): string[] {
  return window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
}

const VALID_SECTIONS: NavSection[] = ['home', 'wild-rift', 'lol-pc', 'items', 'valorant', 'leaks', 'esports', 'matches', 'streamers'];

function resolveSectionFromParts(parts: string[]): NavSection {
  if (parts[0] === 'esports' && parts[1] === 'matches') return 'matches';
  const first = parts[0] as NavSection;
  return VALID_SECTIONS.includes(first) ? first : 'home';
}

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    return resolveSectionFromParts(getHashParts());
  });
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
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [liveVersion, setLiveVersion] = useState('16.24.1');
  const [allChampions, setAllChampions] = useState<DDragonChampionSummary[]>([]);
  const [allItems, setAllItems] = useState<Record<string, DDragonItemInfo>>({});
  const [allSpells, setAllSpells] = useState<DDragonSummonerSpell[]>([]);
  const [loadingChampions, setLoadingChampions] = useState(true);
  const [allAgents, setAllAgents] = useState<ValorantApiAgent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [liveTwitchMap, setLiveTwitchMap] = useState<Record<string, LiveTwitchStreamInfo>>({});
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
      fetchAllItems(ver, lang).then((items) => {
        if (!active) return;
        setAllItems(items);
      });
      fetchAllSummonerSpells(ver, lang).then((spells) => {
        if (!active) return;
        setAllSpells(spells);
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

    setLastSyncedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

    return () => {
      active = false;
    };
  }, [lang, syncNonce]);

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

  const allCreators = useMemo(() => [...customCreators, ...INITIAL_CREATORS], [customCreators]);
  const q = searchQuery.trim().toLowerCase();

  const filteredBuilds = useMemo(() => {
    return MOBA_BUILDS.filter((b) => {
      if (showSavedOnly && !savedIds.includes(b.id)) return false;
      if (!q) return true;
      return (
        b.champion.toLowerCase().includes(q) ||
        b.titleAr.toLowerCase().includes(q) ||
        b.titleEn.toLowerCase().includes(q) ||
        b.lane.toLowerCase().includes(q)
      );
    });
  }, [q, showSavedOnly, savedIds]);

  const filteredTricks = useMemo(() => {
    return [...PRO_TRICKS, ...VALORANT_TRICKS].filter((t) => {
      if (!q) return true;
      return (
        t.titleAr.toLowerCase().includes(q) ||
        t.titleEn.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
  }, [q]);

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
    const syncFromHash = () => {
      const parts = getHashParts();
      const first = parts[0] as NavSection;
      if (VALID_SECTIONS.includes(first)) {
        setActiveSection(resolveSectionFromParts(parts));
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
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const handleSelectSection = (section: NavSection) => {
    if (section === 'wild-rift' || section === 'lol-pc') {
      setItemsGame(section);
    }
    setActiveSection(section);
    if (section === 'items') {
      window.location.hash = `#/items/${itemsGame}`;
    } else if (section === 'matches') {
      window.location.hash = '#/esports/matches';
    } else {
      window.location.hash = `#/${section}`;
    }
    setNavResetNonce((n) => n + 1);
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
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onNavigate={handleSelectSection}
          />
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
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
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
                      backgroundColor: itemsGame === 'wild-rift' ? '#f59e0b' : 'transparent',
                      color: itemsGame === 'wild-rift' ? '#090a0f' : 'var(--text-secondary)',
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
                      backgroundColor: itemsGame === 'lol-pc' ? '#a78bfa' : 'transparent',
                      color: itemsGame === 'lol-pc' ? '#090a0f' : 'var(--text-secondary)',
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
              accent={itemsGame === 'wild-rift' ? '#f59e0b' : '#a78bfa'}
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
            curatedSetups={VALORANT_SETUPS}
            tricks={filteredTricks.filter((t) => t.game === 'valorant')}
            crosshairs={CROSSHAIR_PRESETS}
            searchQuery={searchQuery}
          />
        )}

        {activeSection === 'leaks' && <LeaksView lang={lang} />}

        {(activeSection === 'esports' || activeSection === 'matches') && (
          <CreatorsHubView
            key={`esports-${activeSection}`}
            mode="esports"
            initialTab={activeSection === 'matches' ? 'matches' : 'tournaments'}
            lang={lang}
            creators={filteredCreators}
            searchQuery={searchQuery}
            liveTwitchMap={liveTwitchMap}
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
        className="border-t mt-16"
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-base)' }}
      >
        <div
          className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          <div>
            <span className="font-display font-bold" style={{ color: 'var(--text-primary)' }}>
              HORUS GG
            </span>{' '}
            —{' '}
            {lang === 'ar'
              ? 'منصة الإيسبورتس: الأبطال، القصص، التسريبات، البطولات والستريمرز'
              : 'Esports Platform: Champions, Lore, Leaks, Tournaments & Creators'}
          </div>
          <div className="text-[11px]">
            {lang === 'ar'
              ? `HORUS GG • التحديث ${liveVersion}`
              : `HORUS GG • Patch ${liveVersion}`}
          </div>
        </div>
      </footer>
    </AppShell>
  );
}

export default App;
