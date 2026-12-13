import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { SortDropdown } from './SortDropdown';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  Heart,
  History,
  Loader2,
  Package,
  Palette,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { getChampIcon, getItemIcon, getSpellIcon } from '../data/cdn';
import { WR_CHAMPION_STATS, type ChampionLiveStat, getChampionMatchups } from '../data/championStatsData';
import {
  CHAMPION_HISTORY_META,
  PATCH_TIMELINE,
  getChampionBuildsList,
  getWildRiftOfficialImage,
  isChampionInWildRift,
} from '../data/patchHistoryData';
import { WILD_RIFT_PROFILES } from '../data/wildRiftAbilities';
import { WILD_RIFT_ITEMS_DB, getWildRiftBuildsList, getWildRiftCombos } from '../data/wildRiftItems';
import { SUMMONER_SPELLS_INFO } from '../data/spellsData';
import { CHAMPION_LORE_VIDEOS, CHAMPION_VIDEOS } from '../data/videoGuidesData';
import {
  type DDragonChampionDetail,
  type DDragonChampionSummary,
  type DDragonItemInfo,
  type DDragonSummonerSpell,
  fetchChampionDetail,
  getDDragonChampSquare,
  getDDragonLoadingPortrait,
  getDDragonLoadingPortraitRemote,
  getDDragonPassiveIcon,
  getDDragonSpellIcon,
  getDDragonSplash,
} from '../services/riotApi';
import type { Lang, MobaBuild, TrickEntry } from '../types';
import { ItemTooltip } from './ItemTooltip';
const ItemsEncyclopediaTab = lazy(() =>
  import('./ItemsEncyclopediaTab').then((m) => ({ default: m.ItemsEncyclopediaTab }))
);
import { LazyYouTubePlayer } from './LazyYouTubePlayer';
import { BrandMark } from './GameBrandIcon';

interface ChampionsDirectoryViewProps {
  game: 'wild-rift' | 'lol-pc';
  lang: Lang;
  liveVersion: string;
  allChampions: DDragonChampionSummary[];
  allItems: Record<string, DDragonItemInfo>;
  allSpells: DDragonSummonerSpell[];
  loadingChampions: boolean;
  curatedBuilds: MobaBuild[];
  tricks: TrickEntry[];
  searchQuery: string;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  navResetNonce: number;
}

const ARABIC_CHAMP_ALIASES: Record<string, string> = {
  اهري: 'ahri',
  ياسو: 'yasuo',
  يون: 'yone',
  زيد: 'zed',
  جيكس: 'jax',
  جينكس: 'jinx',
  لوكس: 'lux',
  ليسين: 'leesin',
  'لي سين': 'leesin',
  داريوس: 'darius',
  جارين: 'garen',
  غارين: 'garen',
  تيمو: 'teemo',
  براوم: 'braum',
  ثريش: 'thresh',
  مورجانا: 'morgana',
  مورغانا: 'morgana',
  كايسا: 'kaisa',
  ازريال: 'ezreal',
  فاروس: 'varus',
  اكالي: 'akali',
  ايريليا: 'irelia',
  يومي: 'yuumi',
  ميليو: 'milio',
  اش: 'ashe',
  فاين: 'vayne',
  كاتارينا: 'katarina',
  فيز: 'fizz',
  ايكو: 'ekko',
  سيلس: 'sylas',
  سايلس: 'sylas',
  جين: 'jhin',
  درايفن: 'draven',
  لوسيان: 'lucian',
  سينا: 'senna',
  سيرافين: 'seraphine',
  سيت: 'sett',
  مورديكايزر: 'mordekaiser',
  فيجو: 'viego',
  بايك: 'pyke',
};

function normalizeArQuery(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

function parseReleaseTs(dateStr?: string): number {
  if (!dateStr) return 0;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export const ChampionsDirectoryView: React.FC<ChampionsDirectoryViewProps> = ({
  game,
  lang,
  liveVersion,
  allChampions,
  allItems,
  allSpells,
  loadingChampions,
  curatedBuilds,
  tricks,
  searchQuery,
  savedIds,
  onToggleSave,
  navResetNonce,
}) => {
  const [subTab, setSubTab] = useState<'all' | 'builds' | 'items' | 'spells' | 'tricks' | 'patches'>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const tab = parts[1];
    if (tab === 'builds' || tab === 'items' || tab === 'spells' || tab === 'tricks' || tab === 'patches' || tab === 'all') {
      return tab;
    }
    return 'all';
  });
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [localChampSearch, setLocalChampSearch] = useState<string>('');
  const [champSort, setChampSort] = useState<'newest' | 'winrate' | 'az' | 'za' | 'difficulty' | 'attack'>('newest');
  const [liveStatsMap, setLiveStatsMap] = useState<Record<string, ChampionLiveStat>>(WR_CHAMPION_STATS);
  const [activeChamp, setActiveChamp] = useState<DDragonChampionSummary | null>(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const champSlug = parts[2];
    if (champSlug && allChampions.length > 0) {
      return allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase()) || null;
    }
    return null;
  });
  const [champReturnTab, setChampReturnTab] = useState<'all' | 'builds'>('all');

  const openChampion = (champ: DDragonChampionSummary, fromTab: 'all' | 'builds' = 'all') => {
    setChampReturnTab(fromTab);
    setActiveChamp(champ);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeChampion = () => {
    setActiveChamp(null);
    setSubTab(champReturnTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    let mounted = true;
    fetch('/api/champion-stats')
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
      .then((d) => {
        if (mounted && d?.ok && d?.stats && Object.keys(d.stats).length > 0) {
          setLiveStatsMap(d.stats);
        }
      })
      .catch(() => {
        // local fallback already loaded via WR_CHAMPION_STATS
      });
    return () => {
      mounted = false;
    };
  }, []);
  const openItemInItemsPage = (itemName: string, itemId?: string) => {
    const slug = game === 'lol-pc' && itemId ? itemId : itemName;
    window.location.hash = `#/items/${game}/${encodeURIComponent(slug)}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [selectedBuildIdx, setSelectedBuildIdx] = useState<number>(0);
  const [selectedBuildCard, setSelectedBuildCard] = useState<MobaBuild | null>(null);
  const [buildLaneFilter, setBuildLaneFilter] = useState<string>('all');
  const [selectedSkinNum, setSelectedSkinNum] = useState<number>(0);

  useEffect(() => {
    if (activeChamp) {
      window.dispatchEvent(
        new CustomEvent('horus-backdrop-change', {
          detail: {
            img: getDDragonSplash(activeChamp.id, selectedSkinNum),
            glow:
              game === 'wild-rift'
                ? 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(59, 130, 246, 0.24), transparent 68%)'
                : 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(139, 92, 246, 0.24), transparent 68%)',
          },
        })
      );
    } else {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    }
    return () => {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    };
  }, [activeChamp, selectedSkinNum, game]);
  const [brokenSkinNums, setBrokenSkinNums] = useState<number[]>([]);
  const [selectedAbilityIdx, setSelectedAbilityIdx] = useState<number>(0);
  const [champViewTab, setChampViewTab] = useState<'kit' | 'lore' | 'skins'>('kit');
  const [champDetail, setChampDetail] = useState<DDragonChampionDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const accent = game === 'lol-pc' ? '#c8aa6e' : '#38bdf8';
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  // Restore active champion from hash once allChampions loads
  useEffect(() => {
    if (allChampions.length === 0) return;
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const champSlug = parts[2];
    if (champSlug && !activeChamp) {
      const found = allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase());
      if (found) setActiveChamp(found);
    }
  }, [allChampions]);

  // Keep URL hash synced with current game, subTab, and activeChamp
  useEffect(() => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    // Avoid clobbering a deep champion URL while allChampions is still loading
    if (parts[0] === game && parts[2] && !activeChamp && allChampions.length === 0) return;
    if (parts[0] && parts[0] !== game) return;
    const nextHash = activeChamp
      ? `#/${game}/${champReturnTab}/${activeChamp.id}`
      : `#/${game}/${subTab}`;
    if (window.location.hash !== nextHash) {
      // Normalize bare #/lol-pc or #/wild-rift without adding a duplicate history entry
      if (parts.length <= 1 && !activeChamp) {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.history.pushState(null, '', nextHash);
      }
    }
  }, [game, subTab, activeChamp, champReturnTab, allChampions.length]);

  // Support browser/phone back button cleanly
  useEffect(() => {
    const handlePopState = () => {
      const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
      if (parts[0] !== game) return;
      const tab = parts[1];
      const champSlug = parts[2];
      if (tab === 'all' || tab === 'builds' || tab === 'items' || tab === 'spells' || tab === 'tricks' || tab === 'patches') {
        setSubTab(tab);
      }
      if (!champSlug) {
        setActiveChamp(null);
      } else if (allChampions.length > 0) {
        const found = allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase());
        if (found) setActiveChamp(found);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [allChampions, game]);

  const prevNavResetNonceRef = React.useRef(navResetNonce);
  useEffect(() => {
    if (navResetNonce !== prevNavResetNonceRef.current) {
      prevNavResetNonceRef.current = navResetNonce;
      setActiveChamp(null);
    }
  }, [navResetNonce]);

  useEffect(() => {
    setSelectedBuildIdx(0);
    setSelectedSkinNum(0);
    setBrokenSkinNums([]);
    setSelectedAbilityIdx(0);
    setChampViewTab('kit');
    if (!activeChamp) {
      setChampDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    fetchChampionDetail(liveVersion, activeChamp.id, lang).then((detail) => {
      if (!cancelled) {
        setChampDetail(detail);
        setLoadingDetail(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeChamp, liveVersion, lang]);

  const roleLabelMap: Record<string, string> = {
    Fighter: 'مقاتل',
    Mage: 'ساحر',
    Assassin: 'قاتل',
    Marksman: 'رامي',
    Tank: 'مدافع',
    Support: 'داعم',
  };

  const roles = [
    { id: 'all', labelAr: 'الكل', labelEn: 'ALL' },
    { id: 'new', labelAr: 'أحدث الأبطال', labelEn: 'NEW & REWORKED' },
    { id: 'Fighter', labelAr: 'مقاتل', labelEn: 'FIGHTER' },
    { id: 'Mage', labelAr: 'ساحر', labelEn: 'MAGE' },
    { id: 'Assassin', labelAr: 'قاتل', labelEn: 'ASSASSIN' },
    { id: 'Marksman', labelAr: 'رامي', labelEn: 'MARKSMAN' },
    { id: 'Tank', labelAr: 'مدافع', labelEn: 'TANK' },
    { id: 'Support', labelAr: 'داعم', labelEn: 'SUPPORT' },
  ];

  const q = (localChampSearch || searchQuery).trim().toLowerCase();

  const filteredChampions = useMemo(() => {
    const list = allChampions.filter((c) => {
      if (game === 'wild-rift' && !isChampionInWildRift(c.id)) {
        return false;
      }
      if (q) {
        const normQ = normalizeArQuery(q);
        const mappedId = ARABIC_CHAMP_ALIASES[normQ];
        const matchesDirect =
          c.name.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          normalizeArQuery(c.name).includes(normQ);
        const matchesAlias = mappedId ? c.id.toLowerCase().includes(mappedId) : false;
        if (!matchesDirect && !matchesAlias) {
          return false;
        }
      }
      if (roleFilter === 'new') {
        const meta = CHAMPION_HISTORY_META[c.id];
        return meta?.recentPatchStatus === 'NEW' || meta?.recentPatchStatus === 'REWORK' || Number(c.key) > 880;
      }
      if (roleFilter !== 'all') {
        return c.tags.includes(roleFilter);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const favA = savedIds.includes(`champ:${game}:${a.id}`);
      const favB = savedIds.includes(`champ:${game}:${b.id}`);
      if (favA !== favB) return Number(favB) - Number(favA);
      if (champSort === 'winrate') {
        const wrA = liveStatsMap[a.id]?.winRate || 0;
        const wrB = liveStatsMap[b.id]?.winRate || 0;
        return wrB - wrA;
      }
      if (champSort === 'az') return a.name.localeCompare(b.name);
      if (champSort === 'za') return b.name.localeCompare(a.name);
      if (champSort === 'difficulty') return b.info.difficulty - a.info.difficulty;
      if (champSort === 'attack') return b.info.attack - a.info.attack;
      // Sort by actual release date for the selected game (Wild Rift vs LoL PC), fallback to key
      const metaA = CHAMPION_HISTORY_META[a.id];
      const metaB = CHAMPION_HISTORY_META[b.id];
      const tsA = parseReleaseTs(game === 'wild-rift' ? metaA?.wrReleaseDate : metaA?.lolReleaseDate);
      const tsB = parseReleaseTs(game === 'wild-rift' ? metaB?.wrReleaseDate : metaB?.lolReleaseDate);
      if (tsA !== tsB) return tsB - tsA;
      return Number(b.key) - Number(a.key);
    });
  }, [allChampions, game, q, roleFilter, champSort, liveStatsMap, savedIds]);

  const gamePatches = PATCH_TIMELINE.filter((p) => p.game === game);
  const gameTricks = tricks.filter(
    (t) => t.game === game || (game === 'wild-rift' && t.subject === 'General / Macro')
  );

  const matchedCuratedBuild = activeChamp
    ? curatedBuilds.find((b) => b.championKey.toLowerCase() === activeChamp.id.toLowerCase())
    : undefined;

  const stripHtml = (html: string) => html.replace(/<[^>]+>/g, '');

  // FULL-PAGE CHAMPION SHOWCASE (Riot Universe / LeagueOfLegends.com style)
  if (activeChamp) {
    const meta = CHAMPION_HISTORY_META[activeChamp.id];
    const multiBuilds =
      game === 'wild-rift'
        ? getWildRiftBuildsList(activeChamp.tags, activeChamp.id)
        : getChampionBuildsList(activeChamp.tags, activeChamp.id);
    const allBuildOptions = matchedCuratedBuild
      ? [
          {
            id: matchedCuratedBuild.id,
            labelAr: `${matchedCuratedBuild.lane.toUpperCase()} — ميتا البطل`,
            labelEn: `${matchedCuratedBuild.lane.toUpperCase()} — Signature Meta`,
            summaryAr: matchedCuratedBuild.tipsAr[0] || matchedCuratedBuild.titleAr,
            summaryEn: matchedCuratedBuild.tipsEn[0] || matchedCuratedBuild.titleEn,
            keystone: matchedCuratedBuild.runes.keystone,
            items: matchedCuratedBuild.coreItems.map((it) => ({
              id: it.itemId || '',
              name: it.name,
              nameAr: it.nameAr,
              noteAr: `أداة أساسية (${it.tag || 'Core'})`,
              noteEn: `Core slot (${it.tag || 'Core'})`,
            })),
            boots: matchedCuratedBuild.boots
              ? { id: matchedCuratedBuild.boots.itemId || '', name: matchedCuratedBuild.boots.name, nameAr: matchedCuratedBuild.boots.nameAr }
              : undefined,
            skillPriority: matchedCuratedBuild.skillPriority.join(' > '),
            spells: matchedCuratedBuild.spells.map((s) => s.spellKey),
          },
          ...multiBuilds,
        ]
      : multiBuilds;
    const currentBuild = allBuildOptions[selectedBuildIdx] || allBuildOptions[0];
    const currentBoots =
      'boots' in currentBuild && currentBuild.boots
        ? currentBuild.boots
        : activeChamp.tags.includes('Mage') ||
          ['Lulu', 'Nami', 'Janna', 'Soraka', 'Sona', 'Yuumi', 'Milio', 'Karma', 'Seraphine', 'Renata', 'Zilean', 'Bard', 'Ivern'].includes(activeChamp.id)
        ? { id: '3158', name: game === 'wild-rift' ? 'Ionian Boots of Lucidity (Redemption)' : 'Ionian Boots of Lucidity', nameAr: game === 'wild-rift' ? 'أحذية إيونيا + الفداء' : 'أحذية إيونيا للصفاء' }
        : activeChamp.tags.includes('Marksman')
        ? { id: '3006', name: game === 'wild-rift' ? 'Gluttonous Greaves (Stasis)' : "Berserker's Greaves", nameAr: game === 'wild-rift' ? 'أحذية الشره + التجمد' : 'أحذية الغضب' }
        : activeChamp.tags.includes('Tank')
        ? { id: '3047', name: game === 'wild-rift' ? 'Plated Steelcaps (Gargoyle)' : 'Plated Steelcaps', nameAr: game === 'wild-rift' ? 'أحذية الدروع + تمثال الغرغول' : 'أحذية الدروع' }
        : { id: '3111', name: game === 'wild-rift' ? "Mercury's Treads (Quicksilver)" : "Mercury's Treads", nameAr: game === 'wild-rift' ? 'أحذية مقاومة السحر + وشاح الزئبق' : 'أحذية مقاومة السحر' };

    const itemGold = (itemId: string) =>
      game === 'lol-pc' ? allItems[itemId]?.gold?.total || 0 : WILD_RIFT_ITEMS_DB[itemId]?.gold || 0;
    const championCombos = game === 'wild-rift'
      ? getWildRiftCombos(activeChamp.id).map((steps, index) => ({
          id: `${activeChamp.id}-wr-combo-${index}`,
          titleAr: `كومبو ${index + 1}`,
          titleEn: `Combo ${index + 1}`,
          steps,
        }))
      : tricks.filter((trick) => trick.game === 'lol-pc' && trick.subject.toLowerCase() === activeChamp.name.toLowerCase())
          .map((trick) => ({
            id: trick.id,
            titleAr: trick.titleAr,
            titleEn: trick.titleEn,
            steps: lang === 'ar' ? trick.stepsAr : trick.stepsEn,
          }));

    const wrProfile = game === 'wild-rift' ? WILD_RIFT_PROFILES[activeChamp.id] : undefined;
    const wrSkillBySlot = new Map((wrProfile?.skills || []).map((s) => [s.slot === 'Passive' ? 'P' : s.slot, s]));

    const abilitiesList = champDetail
      ? [
          {
            key: 'P',
            name: wrSkillBySlot.get('P')
              ? lang === 'ar'
                ? `${wrSkillBySlot.get('P')!.nameAr} (${wrSkillBySlot.get('P')!.nameEn})`
                : wrSkillBySlot.get('P')!.nameEn
              : champDetail.passive.name,
            desc: wrSkillBySlot.get('P')
              ? lang === 'ar'
                ? wrSkillBySlot.get('P')!.descAr
                : wrSkillBySlot.get('P')!.descEn
              : stripHtml(champDetail.passive.description),
            icon: getDDragonPassiveIcon(liveVersion, champDetail.passive.image.full),
            cd: 'Passive',
            cost: '',
          },
          ...champDetail.spells.map((sp, i) => {
            const slotKey = game === 'wild-rift' ? ['1', '2', '3', 'Ult'][i] : ['Q', 'W', 'E', 'R'][i];
            const wrSk = wrSkillBySlot.get(slotKey);
            return {
              key: slotKey,
              name: wrSk
                ? lang === 'ar'
                  ? `${wrSk.nameAr} (${wrSk.nameEn})`
                  : wrSk.nameEn
                : sp.name,
              desc: wrSk ? (lang === 'ar' ? wrSk.descAr : wrSk.descEn) : stripHtml(sp.description),
              icon: getDDragonSpellIcon(liveVersion, sp.image.full),
              cd: `${sp.cooldownBurn}s`,
              cost: sp.costBurn !== '0' ? sp.costBurn : '',
            };
          }),
        ]
      : [];

    const activeAbility = abilitiesList[selectedAbilityIdx] || abilitiesList[0];
    const champStat = game === 'wild-rift' ? liveStatsMap[activeChamp.id] : undefined;
    const matchups = getChampionMatchups(activeChamp.id, activeChamp.tags, game, liveStatsMap);
    const openChampById = (cid: string) => {
      const found = allChampions.find((c) => c.id.toLowerCase() === cid.toLowerCase());
      if (found) {
        setActiveChamp(found);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    return (
      <div className="pb-16">
        {/* Clean Editorial Champion Hero */}
        <section className="relative min-h-[380px] sm:min-h-[440px] flex flex-col justify-between border-b overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
          <img loading="lazy" decoding="async"
            src={getDDragonSplash(activeChamp.id, selectedSkinNum)}
            alt={activeChamp.name}
            className="absolute inset-0 w-full h-full object-cover object-[60%_20%] transition-all duration-500"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,8,13,0.45) 0%, rgba(6,8,13,0.78) 65%, var(--bg-base) 100%)',
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 page-wrap pt-5 flex items-center justify-between gap-3">
            <button
              onClick={closeChampion}
              className="px-4 py-2 rounded-full border border-white/15 bg-black/55 backdrop-blur-md hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <BackIcon className="w-4 h-4" />
              <span>
                {champReturnTab === 'builds'
                  ? lang === 'ar' ? 'العودة للبيلدات' : 'Back to Builds'
                  : lang === 'ar' ? 'العودة للأبطال' : 'Back to Champions'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleSave(activeChamp.id)}
                className="px-4 py-2 rounded-full border text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-black/55 backdrop-blur-md transition-colors"
                style={{
                  borderColor: savedIds.includes(activeChamp.id) ? accent : 'rgba(255,255,255,0.18)',
                  color: savedIds.includes(activeChamp.id) ? accent : '#f4f4f5',
                }}
              >
                <Bookmark className="w-3.5 h-3.5" fill={savedIds.includes(activeChamp.id) ? 'currentColor' : 'none'} />
                <span>{savedIds.includes(activeChamp.id) ? (lang === 'ar' ? 'محفوظ' : 'Saved') : lang === 'ar' ? 'حفظ' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => setChampViewTab('lore')}
                className="px-4 py-2 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent, color: '#06080d' }}
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{lang === 'ar' ? 'فيديو الشرح' : 'Video Guide'}</span>
              </button>
            </div>
          </div>

          {/* Champion Title + Clean Inline Metrics */}
          <div className="relative z-10 page-wrap pb-8 pt-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex items-end gap-4 sm:gap-5">
              <img loading="lazy" decoding="async"
                src={getDDragonChampSquare(liveVersion, activeChamp.id)}
                alt={activeChamp.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ring-2 shrink-0 object-cover object-top shadow-2xl"
                style={{ ['--tw-ring-color' as string]: accent }}
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                    style={{ backgroundColor: `${accent}22`, color: accent }}
                  >
                    {game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'}
                  </span>
                  <span className="text-xs font-semibold text-zinc-300">
                    {activeChamp.tags
                      .map((t) => (lang === 'ar' ? roleLabelMap[t] || t : t))
                      .join(' • ')}
                  </span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">{activeChamp.name}</h1>
                <p className="text-sm sm:text-base text-zinc-300 capitalize">{activeChamp.title}</p>
              </div>
            </div>

            {/* Right Hero Metrics: Live Win/Pick/Ban + Base Stats */}
            <div className="flex flex-wrap items-center gap-3">
              {champStat && (
                <div className="flex items-center gap-4 px-4 py-3 rounded-2xl bg-black/55 backdrop-blur-md border border-white/10">
                  <div>
                    <div className="text-[10px] text-zinc-400">{lang === 'ar' ? 'نسبة الفوز' : 'Win Rate'}</div>
                    <div className={`text-base font-black ${champStat.winRate >= 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {champStat.winRate.toFixed(1)}%
                    </div>
                  </div>
                  <div className="w-px h-7 bg-white/10" />
                  <div>
                    <div className="text-[10px] text-zinc-400">{lang === 'ar' ? 'الاختيار' : 'Pick'}</div>
                    <div className="text-base font-black text-white">{champStat.pickRate.toFixed(1)}%</div>
                  </div>
                  <div className="w-px h-7 bg-white/10" />
                  <div>
                    <div className="text-[10px] text-zinc-400">{lang === 'ar' ? 'البان' : 'Ban'}</div>
                    <div className="text-base font-black text-rose-400">{champStat.banRate.toFixed(1)}%</div>
                  </div>
                </div>
              )}

              {game === 'lol-pc' && champDetail && (
                <div className="rounded-[5px] bg-black/55 backdrop-blur-md border border-white/10 px-3.5 py-2.5">
                  <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-400 mb-1.5">
                    {lang === 'ar' ? 'الإحصائيات الأساسية' : 'Base stats'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-1">
                    {[
                      { ar: 'الصحة', en: 'Health', v: champDetail.stats.hp },
                      { ar: 'المانا', en: 'Mana', v: champDetail.stats.mp },
                      { ar: 'ضرر الهجوم', en: 'Attack damage', v: champDetail.stats.attackdamage },
                      { ar: 'الدرع', en: 'Armor', v: champDetail.stats.armor },
                      
                      { ar: 'سرعة الحركة', en: 'Move speed', v: champDetail.stats.movespeed },
                      { ar: 'المدى', en: 'Range', v: champDetail.stats.attackrange },
                    ].map((row) => (
                      <div key={row.en} className="flex items-baseline justify-between gap-3 text-[11px] leading-5">
                        <span className="text-zinc-400">{lang === 'ar' ? row.ar : row.en}</span>
                        <span className="font-display font-semibold tabular-nums text-white">
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Clean LoL-Esports-style Sub-Navigation Bar */}
        <div className="border-b" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
          <div className="page-wrap flex flex-wrap items-center gap-2 py-3">
            {(
              [
                { id: 'kit', ar: 'المهارات والبيلد والمواجهات', en: 'Abilities, Builds & Matchups' },
                { id: 'lore', ar: 'القصة وفيديوهات الشرح', en: 'Lore & Video Guides' },
                { id: 'skins', ar: game === 'lol-pc' ? 'السكينات وتاريخ البطل' : 'تاريخ البطل والباتش', en: game === 'lol-pc' ? 'Skins & History' : 'Release & Patch History' },
              ] as const
            ).map((tab) => {
              const active = champViewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setChampViewTab(tab.id)}
                  className="px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? accent : 'transparent',
                    color: active ? '#06080d' : 'var(--text-secondary)',
                  }}
                >
                  {lang === 'ar' ? tab.ar : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="page-wrap pt-8 space-y-8">
          {/* TAB 1: ABILITIES, BUILDS & MATCHUPS */}
          {champViewTab === 'kit' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 Cols: Interactive Abilities */}
                <div className="lg:col-span-7 riot-panel p-6 space-y-5">
                  <h2 className="text-base font-black" style={{ color: accent }}>
                    {game === 'wild-rift'
                      ? lang === 'ar'
                        ? 'مهارات وايلد ريفت (Passive + 1 / 2 / 3 / Ult)'
                        : 'Wild Rift Abilities (Passive + 1 / 2 / 3 / Ult)'
                      : lang === 'ar'
                        ? 'المهارات (Passive + Q / W / E / R)'
                        : 'Abilities (Passive + Q / W / E / R)'}
                  </h2>

                  {wrProfile ? (
                    <div
                      className="p-3.5 rounded-xl text-xs sm:text-sm font-semibold"
                      style={{ backgroundColor: `${accent}18`, color: accent }}
                    >
                      {lang === 'ar' ? wrProfile.wrDiffAr : wrProfile.wrDiffEn}
                    </div>
                  ) : game === 'wild-rift' ? (
                    <div
                      className="px-3.5 py-2 rounded-lg text-xs font-medium"
                      style={{ backgroundColor: `${accent}12`, color: accent }}
                    >
                      {lang === 'ar'
                        ? 'نسخة وايلد ريفت (الحد الأقصى Lvl 15 • تحكم الموبايل 1 / 2 / 3 / Ult)'
                        : 'Wild Rift Mobile Kit (Max Lvl 15 • Controls 1 / 2 / 3 / Ult)'}
                    </div>
                  ) : null}

                  {loadingDetail ? (
                        <div className="py-8 flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{lang === 'ar' ? 'جاري تحميل المهارات...' : 'Loading abilities...'}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-3">
                            {abilitiesList.map((ab, idx) => {
                              const active = selectedAbilityIdx === idx;
                              return (
                                <button
                                  key={ab.key}
                                  onClick={() => setSelectedAbilityIdx(idx)}
                                  className={`relative p-1 rounded-xl transition-all cursor-pointer ${
                                    active ? 'scale-105 ring-2' : 'opacity-65 hover:opacity-100'
                                  }`}
                                  style={active ? { '--tw-ring-color': accent } as React.CSSProperties : undefined}
                                >
                                  <img loading="lazy" decoding="async" src={ab.icon} alt={ab.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg" />
                                  <span
                                    className="absolute -bottom-2 start-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-[#010a13] text-[10px] font-display font-bold"
                                    style={{ color: accent }}
                                  >
                                    {ab.key}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {activeAbility && (
                            <div className="p-4 sm:p-5 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-base sm:text-lg font-extrabold">
                                  <span style={{ color: accent }}>{activeAbility.key}</span> — {activeAbility.name}
                                </h3>
                                <div className="text-xs font-display font-bold" style={{ color: 'var(--text-secondary)' }}>
                                  {activeAbility.cd && <span>CD: {activeAbility.cd}</span>}
                                  {activeAbility.cost && <span> • Cost: {activeAbility.cost}</span>}
                                </div>
                              </div>
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                {activeAbility.desc}
                              </p>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {abilitiesList.map((ab, idx) => (
                              <button
                                key={ab.key}
                                onClick={() => setSelectedAbilityIdx(idx)}
                                className="p-3 rounded-xl text-start flex items-start gap-3 cursor-pointer hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: 'var(--bg-muted)' }}
                              >
                                <img loading="lazy" decoding="async" src={ab.icon} alt={ab.name} className="w-9 h-9 rounded-lg shrink-0" />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold break-words">
                                    <span style={{ color: accent }}>{ab.key}:</span> {ab.name}
                                  </div>
                                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                                    {ab.desc}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                </div>

                {/* Right 5 Cols: Matchups & Quick Tips */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="riot-panel p-6 space-y-5">
                    <h2 className="text-base font-black" style={{ color: accent }}>
                      {lang === 'ar' ? 'المواجهات (Counters)' : 'Counter Matchups'}
                    </h2>

                    {(matchups.reasonAr || matchups.reasonEn) && (
                      <p className="text-xs leading-relaxed p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                        {lang === 'ar' ? matchups.reasonAr : matchups.reasonEn}
                      </p>
                    )}

                    <div className="space-y-2.5">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {lang === 'ar' ? `قوي ضد (${activeChamp.name} يتفوق على):` : `${activeChamp.name} Strong Against:`}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {matchups.strongAgainst.map((cid) => (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => openChampById(cid)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer hover:opacity-85 transition-opacity"
                            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                          >
                            <img loading="lazy" decoding="async" src={getChampIcon(cid)} alt={cid} className="w-6 h-6 rounded-full" />
                            <span>{cid}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="text-xs font-extrabold text-rose-400">
                        {lang === 'ar' ? `بيكاونتره (${activeChamp.name} ضعيف ضد):` : `Countered By:`}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {matchups.counteredBy.map((cid) => (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => openChampById(cid)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer hover:opacity-85 transition-opacity"
                            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                          >
                            <img loading="lazy" decoding="async" src={getChampIcon(cid)} alt={cid} className="w-6 h-6 rounded-full" />
                            <span>{cid}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {champDetail && (champDetail.allytips.length > 0 || champDetail.enemytips.length > 0) && (
                    <div className="riot-panel p-6 space-y-4">
                      {champDetail.allytips.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? `نصايح اللعب بـ ${activeChamp.name}` : `Playing As ${activeChamp.name}`}</span>
                          </h3>
                          <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {champDetail.allytips.slice(0, 3).map((tip, i) => (
                              <li key={i}>• {tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {champDetail.enemytips.length > 0 && (
                        <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                          <h3 className="text-xs font-extrabold text-rose-400 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>{lang === 'ar' ? `إزاي تلعب ضد ${activeChamp.name}` : `Playing Against ${activeChamp.name}`}</span>
                          </h3>
                          <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            {champDetail.enemytips.slice(0, 3).map((tip, i) => (
                              <li key={i}>• {tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Build: purchase order + variants */}
              <section className="p-5 sm:p-6 rounded-[7px] border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                <div className="flex flex-wrap items-end justify-between gap-4 pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.22em] mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'البيلد' : 'Build'}
                    </div>
                    <h2 className="text-lg sm:text-xl font-black">
                      {lang === 'ar'
                        ? `بيلدات ${game === 'wild-rift' ? 'وايلد ريفت' : 'لول بي سي'}`
                        : `${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} builds`}
                    </h2>
                  </div>
                  {allBuildOptions.length > 1 ? (
                    <div className="flex flex-wrap items-center gap-5">
                      {allBuildOptions.map((opt, idx) => (
                        <button
                          key={opt.id}
                          onClick={() => setSelectedBuildIdx(idx)}
                          title={lang === 'ar' ? opt.summaryAr : opt.summaryEn}
                          className="pb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer border-b-2 transition-colors"
                          style={{
                            borderColor: selectedBuildIdx === idx ? 'var(--text-primary)' : 'transparent',
                            color: selectedBuildIdx === idx ? 'var(--text-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {lang === 'ar' ? opt.labelAr : opt.labelEn}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[10px] font-semibold uppercase tracking-[0.14em] pb-1.5" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? currentBuild.labelAr : currentBuild.labelEn}
                    </div>
                  )}
                </div>

                <p className="text-[13px] leading-relaxed mt-3 max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? currentBuild.summaryAr : currentBuild.summaryEn}
                </p>

                {/* Items in purchase order, with the gold each one costs */}
                <div className="flex flex-wrap items-start gap-y-5 mt-5 sm:justify-between">
                  {currentBuild.items.map((it, idx) => {
                    const gold = itemGold(it.id);
                    return (
                      <div key={idx} className="flex items-start">
                        {idx > 0 && (
                          <span
                            aria-hidden
                            className="shrink-0 h-px w-4 sm:w-6 mt-6 mx-0.5"
                            style={{ backgroundColor: 'rgba(255,255,255,0.22)' }}
                          />
                        )}
                        <ItemTooltip
                          game={game}
                          itemId={it.id}
                          name={it.name}
                          nameAr={it.nameAr}
                          itemData={game === 'lol-pc' && it.id ? allItems[it.id] : undefined}
                          wrItemData={game === 'wild-rift' && it.id ? WILD_RIFT_ITEMS_DB[it.id] : undefined}
                          customNoteAr={it.noteAr}
                          customNoteEn={it.noteEn}
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => openItemInItemsPage(it.name, it.id)}
                            className="w-[72px] sm:w-[88px] flex flex-col items-center gap-1.5 cursor-pointer"
                          >
                            <span className="relative">
                              {getItemIcon(it.id, liveVersion) ? (
                                <img loading="lazy" decoding="async"
                                  src={getItemIcon(it.id, liveVersion)!}
                                  alt={it.name}
                                  className="w-11 h-11 rounded-[2px] object-cover"
                                  style={{ border: '1px solid var(--border-subtle)' }}
                                />
                              ) : (
                                <span
                                  className="w-11 h-11 rounded-[2px] flex items-center justify-center text-[9px] font-bold"
                                  style={{ backgroundColor: 'var(--bg-muted)' }}
                                >
                                  {it.name.slice(0, 2)}
                                </span>
                              )}
                              <span
                                className="absolute -top-1.5 -start-1.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums"
                                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                              >
                                {idx + 1}
                              </span>
                            </span>
                            <span className="text-[10px] leading-tight text-center break-words w-full">
                              {lang === 'ar' ? it.nameAr : it.name}
                            </span>
                            {gold > 0 && (
                              <span className="text-[9px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                {gold.toLocaleString('en-US')}
                              </span>
                            )}
                          </button>
                        </ItemTooltip>
                      </div>
                    );
                  })}
                </div>

                {/* Boots, keystone, spells and skill order as their own block */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 mt-6 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-start gap-3">
                    <span className="w-[88px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] pt-1" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'البووتس' : 'Boots'}
                    </span>
                    <button
                      type="button"
                      onClick={() => openItemInItemsPage(currentBoots.name, currentBoots.id)}
                      className="flex items-center gap-2 cursor-pointer text-start"
                    >
                      {getItemIcon(currentBoots.id, liveVersion) && (
                        <img loading="lazy" decoding="async"
                          src={getItemIcon(currentBoots.id, liveVersion)!}
                          alt={currentBoots.name}
                          className="w-7 h-7 rounded-[2px] shrink-0"
                        />
                      )}
                      <span className="text-[12px] font-medium break-words">
                        {lang === 'ar' ? currentBoots.nameAr : currentBoots.name}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-[88px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] pt-1" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'الكيستون' : 'Keystone'}
                    </span>
                    <span className="text-[12px] font-medium break-words">{currentBuild.keystone}</span>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-[88px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] pt-1" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'السبيلز' : 'Spells'}
                    </span>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {currentBuild.spells.map((spKey) => {
                        const spInfo = SUMMONER_SPELLS_INFO[spKey];
                        return (
                          <ItemTooltip
                            key={spKey}
                            game={game}
                            name={spInfo?.nameEn || spKey.replace('Summoner', '')}
                            nameAr={spInfo?.nameAr}
                            customNoteAr={spInfo?.descAr}
                            customNoteEn={spInfo?.descEn}
                            lang={lang}
                          >
                            <div className="flex items-center gap-1.5 cursor-help">
                              <img loading="lazy" decoding="async"
                                src={getSpellIcon(spKey, liveVersion, game)}
                                alt={spInfo?.nameEn || spKey}
                                className="w-5 h-5 rounded-full shrink-0"
                              />
                              <span className="text-[11px] font-medium">
                                {lang === 'ar' ? spInfo?.nameAr : spInfo?.nameEn}
                              </span>
                            </div>
                          </ItemTooltip>
                        );
                      })}
                    </div>
                  </div>

                  {'skillPriority' in currentBuild && currentBuild.skillPriority && (
                    <div className="flex items-start gap-3">
                      <span className="w-[88px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] pt-1" style={{ color: 'var(--text-secondary)' }}>
                        {lang === 'ar' ? 'المهارات' : 'Skills'}
                      </span>
                      <span className="text-[12px] font-medium tabular-nums">{currentBuild.skillPriority}</span>
                    </div>
                  )}
                </div>

              </section>
              {championCombos.length > 0 && (
                <section className="riot-panel p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Swords className="w-4 h-4" style={{ color: accent }} />
                    <h2 className="text-base font-black" style={{ color: accent }}>
                      {lang === 'ar' ? 'الكومبوهات' : 'Combos'}
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {championCombos.map((combo) => (
                      <article key={combo.id} className="rounded-xl p-4 space-y-2" style={{ backgroundColor: 'var(--bg-muted)' }}>
                        <h3 className="text-sm font-bold">{lang === 'ar' ? combo.titleAr : combo.titleEn}</h3>
                        <p className="text-xs leading-relaxed" dir="auto" style={{ color: 'var(--text-secondary)' }}>
                          {combo.steps.join(' → ')}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* TAB 2: LORE & VIDEO GUIDES */}
          {champViewTab === 'lore' && (
            <div className="space-y-6">
              <section className="riot-panel p-6 space-y-4">
                <h2 className="text-base font-black flex items-center gap-2" style={{ color: accent }}>
                  <BookOpen className="w-4 h-4" />
                  <span>{lang === 'ar' ? `قصة ${activeChamp.name}` : `${activeChamp.name} Lore`}</span>
                </h2>
                {loadingDetail ? (
                  <div className="py-6 flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{lang === 'ar' ? 'جاري تحميل القصة...' : 'Loading lore...'}</span>
                  </div>
                ) : (
                  <p className="text-sm leading-loose" style={{ color: 'var(--text-secondary)' }}>
                    {champDetail?.lore || activeChamp.blurb}
                  </p>
                )}

                {(CHAMPION_LORE_VIDEOS[activeChamp.id] || []).length > 0 && (
                  <div className="pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-5" style={{ borderColor: 'var(--border-subtle)' }}>
                    {(CHAMPION_LORE_VIDEOS[activeChamp.id] || []).map((lv, idx) => (
                      <LazyYouTubePlayer
                        key={`${activeChamp.id}-lore-${lv.videoId}-${idx}`}
                        videoId={lv.videoId}
                        title={lang === 'ar' ? lv.labelAr : lv.labelEn}
                        lang={lang}
                        badgeText={lv.lang === 'ar' ? `قصة البطل — عربي (${lv.channel})` : `Champion Lore (${lv.channel})`}
                        accentColor={lv.lang === 'ar' ? '#0ac8b9' : '#38bdf8'}
                      />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`قصة ${activeChamp.name} ليج اوف ليجيندز`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                  >
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>{lang === 'ar' ? `بحث: قصة ${activeChamp.name} بالعربي` : 'Search Arabic Lore'}</span>
                  </a>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${activeChamp.id} lore story league of legends`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                  >
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>{lang === 'ar' ? `بحث: ${activeChamp.id} Lore EN` : `Search ${activeChamp.id} Lore EN`}</span>
                  </a>
                </div>
              </section>

              <section id="champ-video-section" className="riot-panel p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-black flex items-center gap-2" style={{ color: accent }}>
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `فيديوهات شرح ${activeChamp.name}`
                        : `${activeChamp.name} Video Guides`}
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `شرح ${activeChamp.name} ${game === 'wild-rift' ? 'وايلد ريفت' : 'ليج اوف ليجيندز'}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                    >
                      <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                      <span>{lang === 'ar' ? 'بحث يوتيوب عربي' : 'YouTube AR'}</span>
                    </a>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${activeChamp.name} ${game === 'wild-rift' ? 'Wild Rift' : 'LoL'} spotlight guide`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
                      style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                    >
                      <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                      <span>{lang === 'ar' ? 'بحث يوتيوب إنجليزي' : 'YouTube EN'}</span>
                    </a>
                  </div>
                </div>

                {CHAMPION_VIDEOS[activeChamp.id] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {CHAMPION_VIDEOS[activeChamp.id].ar && (
                      <LazyYouTubePlayer
                        key={`${activeChamp.id}-ar`}
                        videoId={CHAMPION_VIDEOS[activeChamp.id].ar!.videoId}
                        title={
                          lang === 'ar'
                            ? CHAMPION_VIDEOS[activeChamp.id].ar!.titleAr
                            : CHAMPION_VIDEOS[activeChamp.id].ar!.titleEn
                        }
                        badgeText={lang === 'ar' ? 'شرح عربي' : 'Arabic Guide'}
                        accentColor={accent}
                        lang={lang}
                      />
                    )}
                    {CHAMPION_VIDEOS[activeChamp.id].en && (
                      <LazyYouTubePlayer
                        key={`${activeChamp.id}-en`}
                        videoId={CHAMPION_VIDEOS[activeChamp.id].en!.videoId}
                        title={
                          lang === 'ar'
                            ? CHAMPION_VIDEOS[activeChamp.id].en!.titleAr
                            : CHAMPION_VIDEOS[activeChamp.id].en!.titleEn
                        }
                        badgeText="English Spotlight"
                        accentColor="#38bdf8"
                        lang={lang}
                      />
                    )}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* TAB 3: SKINS & RELEASE HISTORY */}
          {champViewTab === 'skins' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {game === 'lol-pc' ? (
                  <div className="riot-panel p-5">
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'تاريخ النزول في LoL PC' : 'LoL PC Release'}
                    </div>
                    <div className="text-base font-black mt-1">
                      {meta ? `${meta.lolReleaseDate} (${meta.lolReleasePatch})` : 'Classic Roster'}
                    </div>
                  </div>
                ) : (
                  <div className="riot-panel p-5">
                    <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'ar' ? 'المنصة والنسخة' : 'Platform'}
                    </div>
                    <div className="text-base font-black text-[#0ac8b9] mt-1">
                      {lang === 'ar' ? 'وايلد ريفت (موبايل)' : 'Wild Rift (Mobile)'}
                    </div>
                  </div>
                )}

                <div className="riot-panel p-5">
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {game === 'wild-rift'
                      ? lang === 'ar' ? 'تاريخ النزول في وايلد ريفت' : 'Wild Rift Release'
                      : lang === 'ar' ? 'حالة وايلد ريفت' : 'Wild Rift Status'}
                  </div>
                  <div className="text-base font-black text-[#0ac8b9] mt-1">
                    {!isChampionInWildRift(activeChamp.id)
                      ? lang === 'ar'
                        ? 'لم ينزل وايلد ريفت بعد (PC فقط)'
                        : 'Not yet in Wild Rift (PC Only)'
                      : meta?.wrReleaseDate
                      ? `${meta.wrReleaseDate} (Patch ${meta.wrReleasePatch || 'Live'})`
                      : lang === 'ar'
                      ? 'متاح رسمياً في وايلد ريفت'
                      : 'Available in Wild Rift'}
                  </div>
                </div>

                <div className="riot-panel p-5">
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'حالة الباتش' : 'Patch Status'}
                  </div>
                  <div className="text-base font-black text-emerald-400 mt-1">
                    {meta?.recentPatchStatus || 'STABLE'}
                  </div>
                </div>
              </div>

              {game === 'lol-pc' && champDetail && champDetail.skins.length > 0 && (
                <section className="riot-panel p-6 space-y-4">
                  <h2 className="text-base font-black flex items-center gap-2" style={{ color: accent }}>
                    <Palette className="w-4 h-4" />
                    <span>
                      {lang === 'ar'
                        ? `السكينات (${champDetail.skins.length})`
                        : `Skins (${champDetail.skins.length})`}
                    </span>
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {champDetail.skins
                      .filter((skin) => !brokenSkinNums.includes(skin.num))
                      .map((skin) => {
                      const active = selectedSkinNum === skin.num;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => setSelectedSkinNum(skin.num)}
                          className="rounded-lg text-start border overflow-hidden cursor-pointer transition-colors"
                          style={{ borderColor: active ? accent : 'var(--border-subtle)' }}
                        >
                          <img
                            src={getDDragonSplash(activeChamp.id, skin.num)}
                            alt={skin.name}
                            loading="lazy"
                            onError={() => {
                              setBrokenSkinNums((prev) => (prev.includes(skin.num) ? prev : [...prev, skin.num]));
                            }}
                            className="w-full h-24 object-cover object-top"
                          />
                          <div className="p-2.5 text-[11px] font-semibold break-words leading-tight" style={{ backgroundColor: 'var(--bg-surface)' }}>
                            {skin.name === 'default' ? activeChamp.name : skin.name}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8 space-y-6">
      {/* Header + Sub-Nav */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black">
              {game === 'wild-rift'
                ? lang === 'ar'
                  ? 'وايلد ريفت — الأبطال، البيلدات، والباتشات'
                  : 'Wild Rift — Champions, Builds & Patches'
                : lang === 'ar'
                ? 'لول بي سي — كل الأبطال، القصة، والمهارات'
                : 'League of Legends — All Champions & Lore'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? `بيانات رسمية من Riot لـ ${filteredChampions.length} بطل — اضغط على أي بطل لعرض القصة، المهارات، السكينات والبيلدات`
              : `Official Riot roster (${filteredChampions.length} champions) — click any champion for lore, skills, skins & multi-builds`}
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs sm:text-sm font-extrabold">
            <button
              type="button"
              onClick={() => {
                window.location.hash = `#/esports/tournaments/${game}`;
              }}
              className="hover:underline cursor-pointer transition-colors"
              style={{ color: accent }}
            >
              {lang === 'ar'
                ? `بطولات وفرق ${game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC'} ←`
                : `${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} Esports →`}
            </button>
            <span style={{ color: 'var(--border-subtle)' }}>|</span>
            <button
              type="button"
              onClick={() => {
                window.location.hash = `#/streamers/${game}`;
              }}
              className="hover:underline cursor-pointer transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              {lang === 'ar'
                ? `صناع محتوى ${game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC'} ←`
                : `${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} Creators →`}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 border p-1.5 rounded-2xl self-start w-full max-w-md" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
          {[
            { id: 'all', ar: `الأبطال (${filteredChampions.length})`, en: `Champions (${filteredChampions.length})`, icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'builds', ar: `التجهيزات (${curatedBuilds.length})`, en: `Meta (${curatedBuilds.length})`, icon: <Swords className="w-3.5 h-3.5" /> },
            { id: 'items', ar: 'الأدوات', en: 'All Items', icon: <Package className="w-3.5 h-3.5" /> },
            { id: 'spells', ar: 'السبيلز', en: 'Spells', icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'tricks', ar: `حيل ونصائح (${gameTricks.length})`, en: `Tricks (${gameTricks.length})`, icon: <Sparkles className="w-3.5 h-3.5" /> },
            { id: 'patches', ar: 'التحديثات', en: 'Patches', icon: <History className="w-3.5 h-3.5" /> },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold tracking-wide flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? accent : 'transparent',
                  color: active ? '#010a13' : 'var(--text-secondary)',
                }}
              >
                {tab.icon}
                <span>{lang === 'ar' ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: RIOT UNIVERSE POSTER GRID */}
      {subTab === 'all' && (
        <div className="space-y-5">
          {/* League Client Style Search + Sort + Role Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={localChampSearch}
                onChange={(e) => setLocalChampSearch(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث عن بطل بالاسم أو اللقب...' : 'Search champion by name or title...'}
                className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none transition-colors"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <SortDropdown
              value={champSort}
              onChange={setChampSort}
              label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
              accent={accent}
              options={[
                { value: 'newest', label: lang === 'ar' ? 'الأحدث إصداراً' : 'Newest Release' },
                ...(game === 'wild-rift'
                  ? [{ value: 'winrate' as const, label: lang === 'ar' ? 'الأعلى نسبة فوز (WR%)' : 'Highest Win Rate' }]
                  : []),
                { value: 'az', label: lang === 'ar' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
                { value: 'za', label: lang === 'ar' ? 'الاسم (Z - A)' : 'Name (Z - A)' },
                { value: 'difficulty', label: lang === 'ar' ? 'الأعلى صعوبة' : 'Highest Difficulty' },
                { value: 'attack', label: lang === 'ar' ? 'الأقوى هجومياً' : 'Highest Attack' },
              ]}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {roles.map((r) => {
              const active = roleFilter === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setRoleFilter(r.id)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider whitespace-nowrap cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? accent : 'var(--bg-surface)',
                    color: active ? '#010a13' : 'var(--text-secondary)',
                  }}
                >
                  {lang === 'ar' ? r.labelAr : r.labelEn}
                </button>
              );
            })}
          </div>

          {loadingChampions ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-7 h-7 animate-spin" style={{ color: accent }} />
              <span className="text-sm">{lang === 'ar' ? 'جاري تحميل الأبطال من Riot...' : 'Loading champions from Riot...'}</span>
            </div>
          ) : filteredChampions.length === 0 ? (
            <div className="py-20 text-center space-y-2" style={{ color: 'var(--text-secondary)' }}>
              <div className="text-base font-bold">
                {lang === 'ar' ? 'مفيش أبطال مطابقة للبحث ده' : 'No champions match your search'}
              </div>
              <div className="text-xs">
                {lang === 'ar' ? 'جرب تبحث بالاسم العربي أو الإنجليزي' : 'Try searching by English or Arabic name'}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredChampions.map((champ) => {
                const champFavKey = `champ:${game}:${champ.id}`;
                const isChampFav = savedIds.includes(champFavKey);
                return (
                  <div
                    key={champ.id}
                    className="group relative pb-3 border-b transition-colors"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <a
                      href={`#/${game}/all/${champ.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openChampion(champ, 'all');
                      }}
                      className="block text-start cursor-pointer space-y-2.5"
                    >
                      <div className={`relative w-full overflow-hidden rounded-lg ${game === 'wild-rift' ? 'aspect-[285/323]' : 'aspect-[3/4]'}`}>
                        <img
                          src={
                            game === 'wild-rift'
                              ? getWildRiftOfficialImage(champ.id) || getDDragonLoadingPortrait(champ.id, 0)
                              : getDDragonLoadingPortrait(champ.id, 0)
                          }
                          alt={champ.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            const remote = getDDragonLoadingPortraitRemote(champ.id, 0);
                            const sq = getDDragonChampSquare(liveVersion, champ.id);
                            if (!e.currentTarget.src.endsWith(remote.slice(-24))) {
                              e.currentTarget.src = remote;
                            } else if (e.currentTarget.src !== sq) {
                              e.currentTarget.src = sq;
                            }
                          }}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="pe-10">
                        <div className="font-semibold text-sm sm:text-base leading-5 line-clamp-2 min-h-10" style={{ color: 'var(--text-primary)' }}>
                          {champ.name}
                        </div>
                        <div className="text-[12px] flex items-center gap-2 flex-wrap" style={{ color: 'var(--text-secondary)' }}>
                          <span>{lang === 'ar' ? roleLabelMap[champ.tags[0]] || champ.tags[0] : champ.tags[0]}</span>
                          {game === 'wild-rift' && liveStatsMap[champ.id] && (
                            <>
                              <span>•</span>
                              <bdi dir="ltr" className="font-display font-semibold">
                                {liveStatsMap[champ.id].winRate.toFixed(1)}% WR
                              </bdi>
                            </>
                          )}
                        </div>
                      </div>
                    </a>

                    <button
                      type="button"
                      onClick={() => onToggleSave(champFavKey)}
                      aria-label={
                        isChampFav
                          ? lang === 'ar'
                            ? `إزالة ${champ.name} من المفضلة`
                            : `Remove ${champ.name} from favorites`
                          : lang === 'ar'
                            ? `إضافة ${champ.name} للمفضلة`
                            : `Add ${champ.name} to favorites`
                      }
                      aria-pressed={isChampFav}
                      className="absolute bottom-2 end-0 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${isChampFav ? 'text-[#38bdf8] fill-[#38bdf8]' : 'text-slate-400'}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CURATED BUILDS (Standalone Build Cards + Detail Modal) */}
      {subTab === 'builds' && (() => {
        const filteredBuildCards = curatedBuilds.filter((b) => {
          if (buildLaneFilter !== 'all' && b.lane !== buildLaneFilter) return false;
          if (q && !b.champion.toLowerCase().includes(q) && !b.titleAr.toLowerCase().includes(q) && !b.titleEn.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', ar: 'كل المسارات', en: 'All Lanes' },
                { id: 'top', ar: game === 'wild-rift' ? 'بارون / توب' : 'Top', en: 'Top' },
                { id: 'jungle', ar: 'جانجل', en: 'Jungle' },
                { id: 'mid', ar: 'ميد', en: 'Mid' },
                { id: 'adc', ar: game === 'wild-rift' ? 'دراجون / ADC' : 'ADC', en: 'ADC' },
                { id: 'support', ar: 'سبورت', en: 'Support' },
              ].map((ln) => (
                <button
                  key={ln.id}
                  onClick={() => setBuildLaneFilter(ln.id)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: buildLaneFilter === ln.id ? accent : 'var(--bg-muted)',
                    color: buildLaneFilter === ln.id ? '#06080d' : 'var(--text-secondary)',
                  }}
                >
                  {lang === 'ar' ? ln.ar : ln.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBuildCards.map((b) => {
                const isSaved = savedIds.includes(b.id);
                return (
                  <div key={b.id} className="riot-card h-full overflow-hidden flex flex-col justify-between">
                    <div>
                      <div
                        onClick={() => {
                          const found = allChampions.find((c) => c.id.toLowerCase() === b.championKey.toLowerCase());
                          if (found) {
                            openChampion(found, 'builds');
                          } else {
                            setSelectedBuildCard(b);
                          }
                        }}
                        className="relative h-36 overflow-hidden cursor-pointer group"
                      >
                        <img loading="lazy" decoding="async"
                          src={getDDragonSplash(b.championKey, 0)}
                          alt={b.champion}
                          className="w-full h-full object-cover object-[60%_20%] opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091428] via-transparent to-transparent" />
                        <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                          <div className="flex items-center gap-3">
                            <img loading="lazy" decoding="async"
                              src={getDDragonChampSquare(liveVersion, b.championKey)}
                              alt={b.champion}
                              className="w-11 h-11 rounded-xl border object-cover object-top"
                              style={{ borderColor: accent }}
                            />
                            <div>
                              <div className="font-extrabold text-base text-[#f0e6d2]">{b.champion}</div>
                              <div className="text-[11px] uppercase" style={{ color: accent }}>
                                {b.lane} • {b.winRate} WR
                              </div>
                            </div>
                          </div>
                          <span
                            className="px-2.5 py-0.5 rounded-full text-xs font-display font-bold border bg-[#010a13]/85"
                            style={{ borderColor: `${accent}80`, color: accent }}
                          >
                            {b.tier}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        <div className="text-xs leading-4 font-bold line-clamp-2 min-h-8">{lang === 'ar' ? b.titleAr : b.titleEn}</div>
                        <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
                          {b.coreItems.map((item, i) => {
                            const src = getItemIcon(item.itemId);
                            return src ? (
                              <ItemTooltip
                                key={i}
                                game={game}
                                itemId={item.itemId}
                                name={item.name}
                                nameAr={item.nameAr}
                                itemData={game === 'lol-pc' && item.itemId ? allItems[item.itemId] : undefined}
                                wrItemData={game === 'wild-rift' && item.itemId ? WILD_RIFT_ITEMS_DB[item.itemId] : undefined}
                                lang={lang}
                              >
                                <img loading="lazy" decoding="async"
                                  src={src}
                                  alt={item.name}
                                  className="w-8 h-8 rounded-lg border border-[#38bdf8]/30 hover:border-[#38bdf8] cursor-help"
                                />
                              </ItemTooltip>
                            ) : null;
                          })}
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="font-semibold" style={{ color: accent }}>{b.runes.keystone}</span>
                          <div className="flex gap-1">
                            {b.spells.map((sp) => (
                              <img loading="lazy" decoding="async" key={sp.spellKey} src={getSpellIcon(sp.spellKey, liveVersion, game)} alt={sp.name} className="w-6 h-6 rounded border border-white/10" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                      <button
                        onClick={() => setSelectedBuildCard(b)}
                        className="text-xs font-extrabold hover:underline cursor-pointer"
                        style={{ color: accent }}
                      >
                        {lang === 'ar' ? 'عرض تفاصيل البيلد ←' : 'View Build Details →'}
                      </button>
                      <button
                        onClick={() => onToggleSave(b.id)}
                        className="p-1 cursor-pointer"
                        style={{ color: isSaved ? '#38bdf8' : 'var(--text-secondary)' }}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Standalone Build Detail Modal */}
            {selectedBuildCard && (
              <div
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={() => setSelectedBuildCard(null)}
              >
                <div
                  className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 space-y-5 shadow-2xl border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-3">
                      <img loading="lazy" decoding="async"
                        src={getDDragonChampSquare(liveVersion, selectedBuildCard.championKey)}
                        alt={selectedBuildCard.champion}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <h3 className="text-lg font-black">{selectedBuildCard.champion} — {lang === 'ar' ? selectedBuildCard.titleAr : selectedBuildCard.titleEn}</h3>
                        <div className="text-xs font-bold" style={{ color: accent }}>
                          {selectedBuildCard.lane.toUpperCase()} • {selectedBuildCard.tier} Tier • {selectedBuildCard.winRate} WR
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setSelectedBuildCard(null)} className="p-1 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Core Items */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: accent }}>
                      {lang === 'ar' ? 'الأدوات الأساسية:' : 'Core Build Items:'}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {selectedBuildCard.coreItems.map((it, idx) => (
                        <ItemTooltip
                          key={idx}
                          game={game}
                          itemId={it.itemId}
                          name={it.name}
                          nameAr={it.nameAr}
                          itemData={game === 'lol-pc' && it.itemId ? allItems[it.itemId] : undefined}
                          wrItemData={game === 'wild-rift' && it.itemId ? WILD_RIFT_ITEMS_DB[it.itemId] : undefined}
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBuildCard(null);
                              openItemInItemsPage(it.name, it.itemId);
                            }}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer hover:border-[#38bdf8]"
                            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                          >
                            {getItemIcon(it.itemId) && <img loading="lazy" decoding="async" src={getItemIcon(it.itemId)!} alt={it.name} className="w-7 h-7 rounded-lg" />}
                            <span className="text-xs font-bold">{lang === 'ar' ? it.nameAr : it.name}</span>
                          </button>
                        </ItemTooltip>
                      ))}
                    </div>
                  </div>

                  {/* Runes, Spells & Skill Order */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {lang === 'ar' ? 'الرونز الأساسية:' : 'Primary Runes:'}
                      </div>
                      <div className="text-xs font-black text-[#38bdf8]">{selectedBuildCard.runes.keystone}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {selectedBuildCard.runes.primaryRunes.join(' • ')}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {lang === 'ar' ? 'أولوية المهارات:' : 'Skill Priority:'}
                      </div>
                      <div className="text-xs font-black">{selectedBuildCard.skillPriority.join(' > ')}</div>
                      <div className="flex items-center gap-2 pt-1">
                        {selectedBuildCard.spells.map((sp) => (
                          <span key={sp.spellKey} className="inline-flex items-center gap-1 text-[11px] font-bold">
                            <img loading="lazy" decoding="async" src={getSpellIcon(sp.spellKey, liveVersion, game)} alt={sp.name} className="w-5 h-5 rounded" />
                            <span>{sp.name}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Tips */}
                  {(lang === 'ar' ? selectedBuildCard.tipsAr : selectedBuildCard.tipsEn).length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {lang === 'ar' ? 'نصايح اللعب بالبيلد:' : 'Build Gameplay Tips:'}
                      </div>
                      <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {(lang === 'ar' ? selectedBuildCard.tipsAr : selectedBuildCard.tipsEn).map((tip, idx) => (
                          <li key={idx}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const found = allChampions.find((c) => c.id.toLowerCase() === selectedBuildCard.championKey.toLowerCase());
                        setSelectedBuildCard(null);
                        if (found) openChampion(found, 'builds');
                      }}
                      className="px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer"
                      style={{ backgroundColor: accent, color: '#06080d' }}
                    >
                      {lang === 'ar' ? `فتح صفحة ${selectedBuildCard.champion} الكاملة` : `Open ${selectedBuildCard.champion} Full Page`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBuildCard(null)}
                      className="px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    >
                      {lang === 'ar' ? 'إغلاق' : 'Close'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 3: FULL ITEMS ENCYCLOPEDIA (Square Grid + Detail Modal) */}
      {subTab === 'items' && (
        <Suspense
          fallback={
            <div className="py-16 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{lang === 'ar' ? 'جاري تحميل الأدوات...' : 'Loading items...'}</span>
            </div>
          }
        >
          <ItemsEncyclopediaTab
            game={game}
            lang={lang}
            liveVersion={liveVersion}
            allItems={allItems}
            searchQuery={searchQuery}
            accent={accent}
            onNavigateItem={(slug) => {
              if (slug) {
                window.location.hash = `#/items/${game}/${encodeURIComponent(slug)}`;
              } else {
                window.location.hash = `#/items/${game}`;
              }
            }}
          />
        </Suspense>
      )}

      {/* TAB 3B: SUMMONER SPELLS ENCYCLOPEDIA */}
      {subTab === 'spells' && (
        <div className="space-y-6">
          <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'جميع السبيلز الأساسية مع وقت التهدئة والشرح'
              : 'All core Summoner Spells with cooldowns and descriptions'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {allSpells
              .filter((sp) => Boolean(SUMMONER_SPELLS_INFO[sp.id]) && (game !== 'wild-rift' || sp.id !== 'SummonerTeleport'))
              .map((sp) => {
                const info = SUMMONER_SPELLS_INFO[sp.id];
                return (
                  <div key={sp.id} className="riot-card p-4 grid grid-cols-[48px_minmax(0,1fr)] items-start gap-3.5 min-h-[164px]">
                    <img
                      src={getSpellIcon(sp.id, liveVersion, game)}
                      alt={sp.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-12 h-12 rounded-xl shrink-0"
                    />
                    <div className="min-w-0 flex flex-col gap-2">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 min-h-10">
                        <div className="font-extrabold text-sm leading-5 line-clamp-2 min-w-0 overflow-hidden">
                          {lang === 'ar' && info ? `${info.nameAr} • ${sp.name}` : sp.name}
                        </div>
                        <span className="text-[11px] leading-5 font-display font-bold text-[#38bdf8] whitespace-nowrap shrink-0">
                          CD: {sp.cooldownBurn}s
                        </span>
                      </div>
                      <p className="text-xs leading-4 line-clamp-3 min-h-12 overflow-hidden" style={{ color: 'var(--text-secondary)' }}>
                        {lang === 'ar' && info ? info.descAr : stripHtml(sp.description)}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 4: TRICKS */}
      {subTab === 'tricks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {gameTricks.map((t) => (
            <div key={t.id} className="riot-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="px-2.5 py-0.5 border text-xs font-bold"
                    style={{ borderColor: `${accent}66`, color: accent }}
                  >
                    {t.subject}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? `${t.categoryAr} • ${t.difficulty}` : `${t.categoryEn} • ${t.difficultyEn}`}
                  </span>
                </div>
                <h3 className="text-base font-extrabold">{lang === 'ar' ? t.titleAr : t.titleEn}</h3>
                <ol className="space-y-2 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {(lang === 'ar' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-display font-bold" style={{ color: accent }}>0{idx + 1}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="p-3 border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-400">
                <span className="font-bold">{lang === 'ar' ? 'ملحوظة: ' : 'Pro Note: '}</span>
                {lang === 'ar' ? t.proNoteAr : t.proNoteEn}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: PATCHES */}
      {subTab === 'patches' && (
        <div className="space-y-4">
          {gamePatches.map((p) => (
            <div key={p.id} className="riot-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-0.5 text-xs font-extrabold border" style={{ borderColor: accent, color: accent }}>
                    {p.patch}
                  </span>
                  <span className="text-sm font-bold">{lang === 'ar' ? p.seasonAr : p.seasonEn}</span>
                </div>
                <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Calendar className="w-3.5 h-3.5" />
                  {p.date}
                </span>
              </div>
              <h3 className="text-base font-bold">{lang === 'ar' ? p.headlineAr : p.headlineEn}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-3.5 border border-emerald-500/20 bg-emerald-500/[0.05] space-y-1">
                  <div className="text-emerald-400 font-bold">{lang === 'ar' ? '+ إضافات:' : '+ Added:'}</div>
                  {(lang === 'ar' ? p.addedAr : p.addedEn).map((item, i) => (
                    <div key={i} style={{ color: 'var(--text-secondary)' }}>• {item}</div>
                  ))}
                </div>
                <div className="p-3.5 border border-rose-500/20 bg-rose-500/[0.05] space-y-1">
                  <div className="text-rose-400 font-bold">{lang === 'ar' ? '- تغييرات / إزالة:' : '- Removed / Changed:'}</div>
                  {(lang === 'ar' ? p.removedOrChangedAr : p.removedOrChangedEn).map((item, i) => (
                    <div key={i} style={{ color: 'var(--text-secondary)' }}>• {item}</div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
