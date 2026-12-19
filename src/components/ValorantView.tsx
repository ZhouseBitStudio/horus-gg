import React, { useMemo, useState } from 'react';
import { getRouteParts, navigateRoute, replaceRoute } from '../utils/navigation';
import { patchDateLabel, patchLabel } from '../utils/i18n';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Check, Copy, Crosshair, History, Layers, Lightbulb, Loader2, Map as MapIcon, MapPin, Play, Search, Shield, Swords } from 'lucide-react';
import { PATCH_TIMELINE, VALORANT_HISTORY_META } from '../data/patchHistoryData';
import { VALORANT_VIDEOS } from '../data/videoGuidesData';
import {
  type ValorantApiAgent,
  type ValorantApiMap,
  type ValorantApiWeapon,
  fetchValorantMaps,
  fetchValorantWeapons,
} from '../services/riotApi';
import type { CrosshairPreset, Lang, TrickEntry, ValorantSetup } from '../types';
import { LazyYouTubePlayer } from './LazyYouTubePlayer';
import { SortDropdown } from './SortDropdown';
import { BrandMark } from './GameBrandIcon';
import { HorusCreatorsIcon, HorusTournamentsIcon } from './HorusNavIcons';
import { DragScrollRow } from './DragScrollRow';

interface ValorantViewProps {
  lang: Lang;
  allAgents: ValorantApiAgent[];
  loadingAgents: boolean;
  curatedSetups: ValorantSetup[];
  tricks: TrickEntry[];
  crosshairs: CrosshairPreset[];
  searchQuery: string;
}

const VAL_ROLE_AR: Record<string, string> = {
  Duelist: '\u0645\u0628\u0627\u0631\u0632',
  Initiator: '\u0645\u0628\u0627\u062f\u0631',
  Controller: '\u0645\u062a\u062d\u0643\u0645',
  Sentinel: '\u062d\u0627\u0631\u0633',
};

// Clean up the few weapon categories the ar-AE API localizes awkwardly.
const WEAPON_CATEGORY_AR: Record<string, string> = {
  'بنادق الشوتغن': 'بنادق رش (شوتغن)',
  'مسدسات رشاشة': 'رشاشات (SMG)',
  Melee: 'سلاح يدوي',
  Sidearms: 'مسدسات',
  SMGs: 'رشاشات (SMG)',
  Shotguns: 'بنادق رش (شوتغن)',
  Rifles: 'بنادق',
  'Sniper Rifles': 'قناصات',
  'Machine Guns': 'رشاشات ثقيلة',
  Heavy: 'أسلحة ثقيلة',
};

const SKIN_LEVEL_AR: Record<string, string> = {
  VFX: 'مؤثرات بصرية',
  Animation: 'حركة خاصة',
  Finisher: 'إنهاء خاص',
  KillCounter: 'عدّاد القتلات',
  KillBanner: 'شعار القتل',
  TopFrag: 'أفضل لاعب في الجولة',
  Heart: 'قلب',
};

function arabicReleaseDate(value: string, lang: Lang): string {
  if (lang === 'en') return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const hasDay = /\d{1,2},/.test(value);
  return new Intl.DateTimeFormat('ar-EG', hasDay ? { day: 'numeric', month: 'long', year: 'numeric' } : { month: 'long', year: 'numeric' }).format(parsed);
}

function siteSideLabel(site: string, side: string, lang: Lang): string {
  if (lang === 'en') return `${site} (${side})`;
  const siteAr = site.replace(/\s*Site$/i, (m) => ` موقع${m ? '' : ''}`).trim();
  const siteLabel = /^([A-Z])\s+Site$/i.test(site) ? `موقع ${site.trim().charAt(0).toUpperCase()}` : siteAr;
  const sideAr = /attack/i.test(side) ? 'هجوم' : /defen/i.test(side) ? 'دفاع' : side;
  return `${siteLabel} (${sideAr})`;
}

const weaponSlug = (weapon: ValorantApiWeapon): string =>
  (weapon.displayNameEn || weapon.displayName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || weapon.uuid;

function weaponCategoryLabel(w: ValorantApiWeapon, lang: Lang): string {
  const raw = (w.shopData?.categoryText || w.category.replace('EEquippableCategory::', '')).trim();
  if (lang === 'en') return raw;
  return WEAPON_CATEGORY_AR[raw] ?? raw;
}

function weaponDisplayName(w: ValorantApiWeapon, lang: Lang): string {
  if (lang !== 'en' && w.displayName === 'Melee') return 'سلاح يدوي';
  return w.displayName;
}

function releaseEpisodeLabel(episode: string, lang: Lang): string {
  if (lang === 'en') return episode;
  return episode
    .replace(/^Episode (\d+) Act (\d+)/, 'الحلقة $1، الفصل $2')
    .replace(/^Season (\d+) Act (\d+)/, 'موسم $1، الفصل $2')
    .replace(/^Beta \/ Launch/, 'النسخة التجريبية / الإطلاق')
    .replace(/\(Patch ([^)]+)\)/, '(تحديث $1)');
}

function mapDisplayName(name: string, lang: Lang): string {
  if (lang === 'en') return name;
  return name === 'هايفن' ? 'هافن' : name;
}

// valorant-api returns localized display names, while the curated history,
// video guides and loadouts are keyed by the English agent name. Keep a stable
// UUID -> English-name map so those lookups (and "newest" sorting) work in
// Arabic too. Unknown future agents simply fall back to their localized name.
const AGENT_ENGLISH_NAME_BY_UUID: Record<string, string> = {
  '41fb69c1-4189-7b37-f117-bcaf1e96f1bf': 'Astra',
  '5f8d3a7f-467b-97f3-062c-13acf203c006': 'Breach',
  '9f0d8ba9-4140-b941-57d3-a7ad57c6b417': 'Brimstone',
  '22697a3d-45bf-8dd7-4fec-84a9e28c69d7': 'Chamber',
  '1dbf2edd-4729-0984-3115-daa5eed44993': 'Clove',
  '117ed9e3-49f3-6512-3ccf-0cada7e3823b': 'Cypher',
  'cc8b64c8-4b25-4ff9-6e7f-37b4da43d235': 'Deadlock',
  'dade69b4-4f5a-8528-247b-219e5a1facd6': 'Fade',
  'e370fa57-4757-3604-3648-499e1f642d3f': 'Gekko',
  '95b78ed7-4637-86d9-7e41-71ba8c293152': 'Harbor',
  'ddd5a15c-4fbe-42fa-3789-11a55ca5ee04': 'Hush',
  '0e38b510-41a8-5780-5e8f-568b2a4f2d6c': 'Iso',
  'add6443a-41bd-e414-f6ad-e58d267f4e95': 'Jett',
  '601dbbe7-43ce-be57-2a40-4abd24953621': 'KAY/O',
  '1e58de9c-4950-5125-93e9-a0aee9f98746': 'Killjoy',
  '7c8a4701-4de6-9355-b254-e09bc2a34b72': 'Miks',
  'bb2a4828-46eb-8cd1-e765-15848195d751': 'Neon',
  '8e253930-4c05-31dd-1b6c-968525494517': 'Omen',
  'eb93336a-449b-9c1b-0a54-a891f7921d69': 'Phoenix',
  'f94c3b30-42be-e959-889c-5aa313dba261': 'Raze',
  'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc': 'Reyna',
  '569fdd95-4d10-43ab-ca70-79becc718b46': 'Sage',
  '6f2a04ca-43e0-be17-7f36-b3908627744d': 'Skye',
  '320b2a48-4d9b-a075-30f1-1f93a9b638fa': 'Sova',
  'b444168c-4e35-8076-db47-ef9bf368f384': 'Tejo',
  '92eeef5d-43b5-1d4a-8d03-b3927a09034b': 'Veto',
  '707eab51-4836-f488-046a-cda6bf494859': 'Viper',
  'efba5359-4016-a1e5-7626-b1ae76895940': 'Vyse',
  'df1cb487-4902-002e-5c17-d28e83e78588': 'Waylay',
  '7f94d92c-4234-0a36-9646-3a87eb8b5c89': 'Yoru',
};

function agentEnglishName(agent: ValorantApiAgent): string {
  return AGENT_ENGLISH_NAME_BY_UUID[agent.uuid] || agent.displayName;
}

const ABILITY_SLOT_META: Record<string, { ar: string; en: string; key?: string }> = {
  Ability1: { ar: 'القدرة الأولى', en: 'Ability 1', key: 'C' },
  Ability2: { ar: 'القدرة الثانية', en: 'Ability 2', key: 'Q' },
  Grenade: { ar: 'القدرة المميزة', en: 'Signature', key: 'E' },
  Ultimate: { ar: 'القدرة القاضية', en: 'Ultimate', key: 'X' },
  Passive: { ar: 'قدرة سلبية', en: 'Passive' },
};

function abilitySlotInfo(slot: string, lang: Lang): { label: string; key?: string } {
  const meta = ABILITY_SLOT_META[slot];
  if (!meta) return { label: slot };
  return { label: lang === 'en' ? meta.en : meta.ar, key: meta.key };
}

function abilityParagraphs(description: string): string[] {
  return description
    .replace(/<[^>]+>/g, '')
    .replace(/\r/g, '')
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const RELEASE_STATUS_META: Record<string, { ar: string; en: string; className: string }> = {
  NEW: { ar: 'جديد', en: 'NEW', className: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' },
  BUFF: { ar: 'تعزيز', en: 'BUFF', className: 'bg-sky-500/15 text-sky-300 border-sky-400/25' },
  NERF: { ar: 'تضعيف', en: 'NERF', className: 'bg-rose-500/15 text-rose-300 border-rose-400/25' },
  ADJUST: { ar: 'تعديل', en: 'ADJUST', className: 'bg-[color-mix(in_srgb,var(--brand-gold)_15%,transparent)] text-[var(--brand-gold)] border-[color-mix(in_srgb,var(--brand-gold)_25%,transparent)]' },
};

function safeDecodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Every agent gets a stable, readable URL: /valorant/agents/jett, /kay-o ...
const agentSlug = (agent: ValorantApiAgent): string =>
  agentEnglishName(agent)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const findAgentByRouteSlug = (agents: ValorantApiAgent[], rawSlug: string): ValorantApiAgent | undefined => {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) return undefined;
  return agents.find(
    (a) => a.uuid.toLowerCase() === slug || agentSlug(a) === slug || a.displayName.toLowerCase() === slug
  );
};

export const ValorantView: React.FC<ValorantViewProps> = ({
  lang,
  allAgents,
  loadingAgents,
  curatedSetups,
  tricks,
  crosshairs,
  searchQuery,
}) => {
  const [subTab, setSubTab] = useState<'agents' | 'weapons' | 'maps' | 'tricks' | 'crosshairs' | 'patches'>(() => {
    const parts = getRouteParts();
    const tab = parts[1];
    if (tab === 'agents' || tab === 'weapons' || tab === 'maps' || tab === 'tricks' || tab === 'crosshairs' || tab === 'patches') {
      return tab;
    }
    return 'agents';
  });
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [localValSearch, setLocalValSearch] = useState<string>('');
  const [agentSort, setAgentSort] = useState<'newest' | 'az' | 'role'>('newest');
  const [activeAgent, setActiveAgent] = useState<ValorantApiAgent | null>(null);
  const [agentRouteSlug, setAgentRouteSlug] = useState<string>(() => {
    const parts = getRouteParts();
    return parts[0] === 'valorant' && parts[1] === 'agents' && parts[2] ? safeDecodeSegment(parts[2]) : '';
  });
  const scrollBeforeAgentRef = React.useRef<number>(0);
  const prevActiveAgentRef = React.useRef<ValorantApiAgent | null>(activeAgent);

  const openAgent = (agent: ValorantApiAgent) => {
    scrollBeforeAgentRef.current = window.scrollY;
    setAgentRouteSlug(agentSlug(agent));
    setActiveAgent(agent);
    navigateRoute(`/valorant/agents/${agentSlug(agent)}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeAgent = () => {
    setActiveAgent(null);
    setAgentRouteSlug('');
    navigateRoute('/valorant/agents');
  };

  // Keep the list's scroll position when coming back from an agent page.
  React.useLayoutEffect(() => {
    const prev = prevActiveAgentRef.current;
    prevActiveAgentRef.current = activeAgent;
    if (prev && !activeAgent && scrollBeforeAgentRef.current > 0) {
      const targetY = scrollBeforeAgentRef.current;
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [activeAgent]);

  // Direct links (/valorant/agents/jett) resolve once the agent list loads.
  React.useEffect(() => {
    if (!agentRouteSlug || allAgents.length === 0) return;
    const found = findAgentByRouteSlug(allAgents, agentRouteSlug);
    if (found) setActiveAgent(found);
  }, [allAgents, agentRouteSlug]);

  React.useEffect(() => {
    if (!activeAgent) return;
    const previous = document.title;
    document.title = `${activeAgent.displayName} — VALORANT | HORUS GG`;
    return () => {
      document.title = previous;
    };
  }, [activeAgent]);

  React.useEffect(() => {
    if (activeAgent) {
      const img = activeAgent.fullPortrait || activeAgent.displayIcon;
      window.dispatchEvent(
        new CustomEvent('horus-backdrop-change', {
          detail: {
            img,
          },
        })
      );
    } else {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    }
    return () => {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    };
  }, [activeAgent]);
  const [weapons, setWeapons] = useState<ValorantApiWeapon[]>([]);
  const [activeWeapon, setActiveWeapon] = useState<ValorantApiWeapon | null>(null);
  const [selectedSkinIdx, setSelectedSkinIdx] = useState<number>(0);
  const [selectedChromaIdx, setSelectedChromaIdx] = useState<number>(0);
  const [skinSearch, setSkinSearch] = useState<string>('');
  const [maps, setMaps] = useState<ValorantApiMap[]>([]);
  const [loadingExtra, setLoadingExtra] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const scrollBeforeWeaponRef = React.useRef<number>(0);
  const prevActiveWeaponRef = React.useRef<ValorantApiWeapon | null>(activeWeapon);

  const openWeapon = (weapon: ValorantApiWeapon) => {
    scrollBeforeWeaponRef.current = window.scrollY;
    setActiveWeapon(weapon);
    setSelectedSkinIdx(0);
    setSelectedChromaIdx(0);
    setSkinSearch('');
    window.history.pushState(null, '', `/valorant/weapons/${weaponSlug(weapon)}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeWeapon = () => {
    setActiveWeapon(null);
    setSelectedSkinIdx(0);
    setSelectedChromaIdx(0);
    setSkinSearch('');
    window.history.pushState(null, '', '/valorant/weapons');
  };

  React.useLayoutEffect(() => {
    const prev = prevActiveWeaponRef.current;
    prevActiveWeaponRef.current = activeWeapon;
    if (prev && !activeWeapon && scrollBeforeWeaponRef.current > 0) {
      const targetY = scrollBeforeWeaponRef.current;
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [activeWeapon]);

  React.useEffect(() => {
    if (weapons.length === 0) return;
    const parts = getRouteParts();
    if (parts[0] === 'valorant' && parts[1] === 'weapons' && parts[2]) {
      const slug = safeDecodeSegment(parts[2]).toLowerCase();
      const found = weapons.find(
        (w) =>
          w.displayName.toLowerCase() === slug ||
          (w.displayNameEn || '').toLowerCase() === slug ||
          weaponSlug(w) === slug ||
          w.uuid.toLowerCase() === slug
      );
      if (found) {
        setActiveWeapon(found);
        setSelectedSkinIdx(0);
        setSelectedChromaIdx(0);
        setSkinSearch('');
      }
    }
  }, [weapons]);

  React.useEffect(() => {
    const onPop = () => {
      const parts = getRouteParts();
      if (parts[0] !== 'valorant') return;
      if (parts[1] === 'weapons' && parts[2]) {
        const slug = safeDecodeSegment(parts[2]).toLowerCase();
        const found = weapons.find(
          (w) =>
            w.displayName.toLowerCase() === slug ||
            (w.displayNameEn || '').toLowerCase() === slug ||
            weaponSlug(w) === slug ||
            w.uuid.toLowerCase() === slug
        );
        setActiveWeapon(found || null);
        setSelectedSkinIdx(0);
        setSelectedChromaIdx(0);
        setSkinSearch('');
      } else if (parts[1] === 'agents' && parts[2]) {
        const slug = safeDecodeSegment(parts[2]);
        setAgentRouteSlug(slug);
        setActiveAgent(findAgentByRouteSlug(allAgents, slug) || null);
        setSubTab('agents');
      } else {
        setActiveWeapon(null);
        setActiveAgent(null);
        setAgentRouteSlug('');
        if (parts[1] === 'agents' || parts[1] === 'weapons' || parts[1] === 'maps' || parts[1] === 'tricks' || parts[1] === 'crosshairs' || parts[1] === 'patches') {
          setSubTab(parts[1]);
        }
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [weapons, allAgents]);

  React.useEffect(() => {
    const parts = getRouteParts();
    if (parts[0] === 'valorant' && parts[1] === 'weapons' && parts[2]) return;
    if (parts[0] === 'valorant' && parts[1] === 'agents' && parts[2]) return;
    const nextPath = `/valorant/${subTab}`;
    if (window.location.pathname !== nextPath) {
      replaceRoute(nextPath);
    }
  }, [subTab]);

  React.useEffect(() => {
    let mounted = true;
    setLoadingExtra(true);
    Promise.all([fetchValorantWeapons(lang), fetchValorantMaps(lang)])
      .then(([wp, mp]) => {
        if (!mounted) return;
        setWeapons(wp);
        setMaps(mp);
      })
      .finally(() => {
        if (mounted) setLoadingExtra(false);
      });
    return () => {
      mounted = false;
    };
  }, [lang]);

  // Role names as the ar-AE client spells them (they come back from valorant-api in Arabic).
  const roles = ['all', 'Duelist', 'Initiator', 'Controller', 'Sentinel'];
  const q = (localValSearch || searchQuery).trim().toLowerCase();

  const filteredAgents = useMemo(() => {
    const list = allAgents.filter((a) => {
      const english = agentEnglishName(a);
      if (q && !a.displayName.toLowerCase().includes(q) && !english.toLowerCase().includes(q)) return false;
      const roleTarget = lang !== 'en' ? VAL_ROLE_AR[roleFilter] || roleFilter : roleFilter;
      if (roleFilter !== 'all' && a.role?.displayName !== roleTarget) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (agentSort === 'az') return a.displayName.localeCompare(b.displayName);
      if (agentSort === 'role') return (a.role?.displayName || '').localeCompare(b.role?.displayName || '');
      const metaA = VALORANT_HISTORY_META[agentEnglishName(a)]?.releaseDate;
      const metaB = VALORANT_HISTORY_META[agentEnglishName(b)]?.releaseDate;
      const apiA = a.releaseDate && !a.releaseDate.startsWith('1970') ? Date.parse(a.releaseDate) : 0;
      const apiB = b.releaseDate && !b.releaseDate.startsWith('1970') ? Date.parse(b.releaseDate) : 0;
      const tsA = (metaA ? Date.parse(metaA) : 0) || (Number.isNaN(apiA) ? 0 : apiA);
      const tsB = (metaB ? Date.parse(metaB) : 0) || (Number.isNaN(apiB) ? 0 : apiB);
      if (tsA !== tsB) return tsB - tsA;
      return a.displayName.localeCompare(b.displayName);
    });
  }, [allAgents, q, roleFilter, agentSort, lang]);

  const valPatches = PATCH_TIMELINE.filter((p) => p.game === 'valorant');

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyFailedId(null);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
      setCopyFailedId(id);
      setTimeout(() => setCopyFailedId(null), 2500);
    }
  };

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Header */}
      <div className="page-head">
        <div className="page-head__row">
          <div>
            <h1 className="page-head__title game-hero">
              <BrandMark brand="valorant" className="game-hero__logo" />
              <span>{lang !== 'en' ? 'فالورانت' : 'VALORANT'}</span>
            </h1>
            <div className="page-head__actions mt-4">
              <button
                type="button"
                onClick={() => {
                  navigateRoute('/esports/tournaments/valorant');
                }}
                className="btn-outline min-h-11 px-3"
              >
                <HorusTournamentsIcon className="w-4 h-4 shrink-0" />
                <span>{lang !== 'en' ? 'بطولات وفرق VALORANT' : 'VALORANT Esports'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateRoute('/streamers/valorant');
                }}
                className="btn-outline min-h-11 px-3"
              >
                <HorusCreatorsIcon className="w-4 h-4 shrink-0" />
                <span>{lang !== 'en' ? 'صنّاع محتوى VALORANT' : 'VALORANT Creators'}</span>
              </button>
            </div>
          </div>
        </div>

        <DragScrollRow
          className="flex items-center gap-5 w-full border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {[
            { id: 'agents', ar: `العملاء (${allAgents.length})`, en: `Agents (${allAgents.length})`, icon: <BookOpen className="w-3.5 h-3.5 shrink-0" /> },
            // Counts appear once the lazy lists have loaded; "(0)" would read as
            // "no weapons/maps" while the request is still in flight.
            { id: 'weapons', ar: weapons.length ? `الأسلحة (${weapons.length})` : 'الأسلحة', en: weapons.length ? `Weapons (${weapons.length})` : 'Weapons', icon: <Swords className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'maps', ar: maps.length ? `الخرائط (${maps.length})` : 'الخرائط', en: maps.length ? `Maps (${maps.length})` : 'Maps', icon: <MapIcon className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'tricks', ar: `الحيل (${tricks.length})`, en: `Tricks (${tricks.length})`, icon: <Lightbulb className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'crosshairs', ar: `التصويب (${crosshairs.length})`, en: `Crosshairs (${crosshairs.length})`, icon: <Crosshair className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'patches', ar: 'التحديثات', en: 'Patches', icon: <History className="w-3.5 h-3.5 shrink-0" /> },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveAgent(null);
                  setAgentRouteSlug('');
                  setActiveWeapon(null);
                  setSelectedSkinIdx(0);
                  setSelectedChromaIdx(0);
                  setSkinSearch('');
                  setSubTab(tab.id as typeof subTab);
                  navigateRoute(`/valorant/${tab.id}`);
                }}
                className="ed-tab min-h-11 gap-1.5 whitespace-nowrap"
                aria-pressed={active}
              >
                {tab.icon}
                <span>{lang !== 'en' ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </DragScrollRow>
      </div>

      {/* ALL AGENTS */}
      {subTab === 'agents' && (
        <div className="space-y-5">
          {activeAgent ? (
            <AgentDetail
              key={activeAgent.uuid}
              agent={activeAgent}
              lang={lang}
              curatedSetups={curatedSetups}
              onBack={closeAgent}
            />
          ) : agentRouteSlug && !loadingAgents && allAgents.length > 0 ? (
            <div
              className="py-16 px-4 border flex flex-col items-center justify-center gap-3 text-center"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--r-lg)' }}
            >
              <Search className="w-7 h-7" style={{ color: 'var(--text-secondary)' }} />
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                {lang !== 'en' ? 'العميل غير موجود' : 'Agent not found'}
              </div>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? 'قد يكون الرابط قديماً أو أن الاسم غير صحيح.' : 'The link may be old or the name is wrong.'}
              </p>
              <button
                type="button"
                onClick={closeAgent}
                className="btn-volt mt-1 min-h-[38px] px-4"
              >
                {lang !== 'en' ? 'كل العملاء' : 'All agents'}
              </button>
            </div>
          ) : (
            <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={localValSearch}
                onChange={(e) => setLocalValSearch(e.target.value)}
                aria-label={lang !== 'en' ? 'ابحث عن عميل بالاسم' : 'Search agents by name'}
                placeholder={lang !== 'en' ? 'ابحث عن عميل بالاسم...' : 'Search agent by name...'}
                className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

            <SortDropdown
              value={agentSort}
              onChange={setAgentSort}
              label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
              accent="#9b1c28"
              options={[
                { value: 'newest', label: lang !== 'en' ? 'الأحدث إصداراً' : 'Newest Release' },
                { value: 'az', label: lang !== 'en' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
                { value: 'role', label: lang !== 'en' ? 'حسب الدور' : 'By Role' },
              ]}
            />
          </div>

          <DragScrollRow className="flex items-center gap-2 pb-1">
            {roles.map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className="px-4 py-1.5 min-h-11 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all hover:opacity-90"
                style={
                  roleFilter === r
                    ? { backgroundColor: '#9b1c28', color: '#ffffff' }
                    : { backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }
                }
              >
                {r === 'all' ? (lang !== 'en' ? 'الكل' : 'All') : lang !== 'en' ? VAL_ROLE_AR[r] || r : r}
              </button>
            ))}
          </DragScrollRow>

          {loadingAgents ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-[var(--game-val-text)]" />
              <span className="text-sm">
                {lang !== 'en' ? 'جاري تحميل جميع عملاء فالورانت...' : 'Loading all Valorant agents...'}
              </span>
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="py-16 px-4 rounded-2xl border border-dashed flex flex-col items-center justify-center gap-3 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <Search className="w-7 h-7" style={{ color: 'var(--text-secondary)' }} />
              <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {allAgents.length === 0
                  ? lang !== 'en' ? 'تعذر تحميل قائمة العملاء حالياً' : 'Could not load the agents list right now'
                  : lang !== 'en' ? 'مفيش عملاء مطابقين لبحثك' : 'No agents match your search'}
              </div>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                {allAgents.length === 0
                  ? lang !== 'en' ? 'تأكد من اتصالك بالإنترنت ثم حدّث الصفحة.' : 'Check your connection and refresh the page.'
                  : lang !== 'en' ? 'جرّب اسم عميل آخر أو غيّر فلتر الدور.' : 'Try another agent name or change the role filter.'}
              </p>
              {allAgents.length === 0 ? (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-1 px-4 py-2 rounded-full text-xs font-extrabold bg-[#9b1c28] text-white cursor-pointer hover:opacity-90"
                >
                  {lang !== 'en' ? 'إعادة المحاولة' : 'Retry'}
                </button>
              ) : (
                (localValSearch || roleFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalValSearch('');
                      setRoleFilter('all');
                    }}
                    className="mt-1 px-4 py-2 rounded-full text-xs font-extrabold bg-[#9b1c28] text-white cursor-pointer hover:opacity-90"
                  >
                    {lang !== 'en' ? 'مسح البحث والفلاتر' : 'Clear search & filters'}
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredAgents.map((agent) => {
                const meta = VALORANT_HISTORY_META[agentEnglishName(agent)];
                return (
                  <a
                    key={agent.uuid}
                    href={`/valorant/agents/${agentSlug(agent)}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      openAgent(agent);
                    }}
                    className="group relative rounded-lg overflow-hidden bg-[#0e1420] text-start transition-transform duration-200 hover:-translate-y-1 cursor-pointer aspect-[3/4]"
                  >
                    <img
                      src={`/agents/${agent.uuid}.webp`}
                      alt={agent.displayName}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        if (agent.displayIcon && e.currentTarget.src !== agent.displayIcon) {
                          e.currentTarget.src = agent.displayIcon;
                        }
                      }}
                      className="absolute inset-0 w-full h-full object-contain object-top pt-3 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070a10] via-[#070a10]/25 to-transparent" />

                    <div className="absolute top-0 inset-x-0 z-10 p-2.5 flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full bg-black/60 text-[10px] font-semibold text-slate-200">
                        {lang !== 'en' ? VAL_ROLE_AR[agent.role?.displayName || ''] || agent.role?.displayName : agent.role?.displayName}
                      </span>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 p-3 z-10">
                      <div className="flex items-center justify-between gap-1">
                        <div className="font-extrabold text-base text-white break-words">{agent.displayName}</div>
                      </div>
                      {meta?.releaseEpisode && (
                        <div className="text-[10px] text-slate-400 mt-0.5">{releaseEpisodeLabel(meta.releaseEpisode, lang)}</div>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          )}
            </>
          )}
        </div>
      )}

      {/* WEAPONS (Live from Valorant-API) */}
      {subTab === 'weapons' && (
        <div className="space-y-4">
          {loadingExtra && weapons.length === 0 ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-5 h-5 animate-spin text-[var(--game-val-text)]" />
              <span>{lang !== 'en' ? 'جاري تحميل الأسلحة...' : 'Loading weapons...'}</span>
            </div>
          ) : activeWeapon ? (
            (() => {
              const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;
              const skins = (activeWeapon.skins || []).filter(
                (s) =>
                  !s.displayName.toLowerCase().includes('random favorite') &&
                  (!skinSearch.trim() || s.displayName.toLowerCase().includes(skinSearch.trim().toLowerCase()))
              );
              const currentSkin = skins[selectedSkinIdx] || skins[0];
              const chromas = currentSkin?.chromas || [];
              const currentChroma = chromas[selectedChromaIdx] || chromas[0];
              const levels = currentSkin?.levels || [];
              const wallPen = activeWeapon.weaponStats?.wallPenetration?.split('::')[1] || '';
              const wallPenAr =
                wallPen === 'High' ? 'عالية' : wallPen === 'Medium' ? 'متوسطة' : wallPen === 'Low' ? 'منخفضة' : wallPen;

              return (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      onClick={closeWeapon}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
                      style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                    >
                      <BackIcon className="w-4 h-4" />
                      <span>{lang !== 'en' ? 'العودة لكل الأسلحة' : 'Back to All Weapons'}</span>
                    </button>
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#9b1c28]/15 text-[var(--game-val-text)]">
                      {activeWeapon.shopData?.cost
                        ? `${activeWeapon.shopData.cost} ${lang !== 'en' ? 'كريدت' : 'Credits'}`
                        : lang !== 'en'
                        ? 'مجاني'
                        : 'Free'}
                    </span>
                  </div>

                  {/* Weapon Hero & Core Stats */}
                  <div className="riot-card p-6 space-y-6">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      {activeWeapon.displayIcon && (
                        <div
                          className="w-full md:w-80 h-36 rounded-2xl flex items-center justify-center p-5 shrink-0"
                          style={{ backgroundColor: 'var(--bg-muted)' }}
                        >
                          <img loading="lazy" decoding="async" src={activeWeapon.displayIcon} alt={activeWeapon.displayName} className="max-h-24 object-contain" />
                        </div>
                      )}
                      <div className="flex-1 w-full space-y-4">
                        <div>
                          {weaponCategoryLabel(activeWeapon, lang) && (
                            <span className="text-[11px] font-extrabold uppercase text-[var(--game-val-text)]">
                              {weaponCategoryLabel(activeWeapon, lang)}
                            </span>
                          )}
                          <h2 className="text-2xl sm:text-3xl font-black">{weaponDisplayName(activeWeapon, lang)}</h2>
                        </div>

                        {activeWeapon.weaponStats && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-center text-xs">
                            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'معدل النار' : 'Fire Rate'}
                              </div>
                              <div className="font-black text-sm mt-0.5">{activeWeapon.weaponStats.fireRate}/s</div>
                            </div>
                            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'المخزن' : 'Magazine'}
                              </div>
                              <div className="font-black text-sm mt-0.5">{activeWeapon.weaponStats.magazineSize}</div>
                            </div>
                            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'إعادة التلقيم' : 'Reload'}
                              </div>
                              <div className="font-black text-sm mt-0.5">{activeWeapon.weaponStats.reloadTimeSeconds}s</div>
                            </div>
                            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'اختراق الجدار' : 'Penetration'}
                              </div>
                              <div className="font-black text-sm mt-0.5">{lang !== 'en' ? wallPenAr || '-' : wallPen || '-'}</div>
                            </div>
                            <div className="p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'سرعة السحب' : 'Equip'}
                              </div>
                              <div className="font-black text-sm mt-0.5">
                                {activeWeapon.weaponStats.equipTimeSeconds ? `${activeWeapon.weaponStats.equipTimeSeconds}s` : '-'}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Damage Ranges */}
                    {activeWeapon.weaponStats?.damageRanges && activeWeapon.weaponStats.damageRanges.length > 0 && (
                      <div className="space-y-2.5 pt-2">
                        <div className="text-xs font-extrabold uppercase" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en' ? 'جدول الضرر حسب المسافة' : 'Damage Ranges'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {activeWeapon.weaponStats.damageRanges.map((dr, idx) => (
                            <div key={idx} className="p-3.5 rounded-xl space-y-2" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-xs font-black text-[var(--game-val-text)]">
                                {dr.rangeStartMeters}m – {dr.rangeEndMeters}m
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                <div>
                                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الرأس' : 'Head'}</div>
                                  <div className="font-black text-[var(--game-val-text)]">{Math.round(dr.headDamage)}</div>
                                </div>
                                <div>
                                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الجسم' : 'Body'}</div>
                                  <div className="font-black">{Math.round(dr.bodyDamage)}</div>
                                </div>
                                <div>
                                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الأرجل' : 'Leg'}</div>
                                  <div className="font-black">{Math.round(dr.legDamage)}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Skins & Upgrades Section */}
                  {(activeWeapon.skins || []).length > 0 && (
                    <div className="riot-card p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Layers className="w-5 h-5 text-[var(--game-val-text)]" />
                          <h3 className="text-base sm:text-lg font-black">
                            {lang !== 'en' ? `السكينات ومستويات الترقية (${skins.length})` : `Skins & Upgrades (${skins.length})`}
                          </h3>
                        </div>
                        <div className="relative w-full sm:w-64">
                          <Search className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" style={{ color: 'var(--text-secondary)' }} />
                          <input
                            type="text"
                            value={skinSearch}
                            onChange={(e) => {
                              setSkinSearch(e.target.value);
                              setSelectedSkinIdx(0);
                              setSelectedChromaIdx(0);
                            }}
                            placeholder={lang !== 'en' ? 'ابحث عن سكين...' : 'Search skins...'}
                            aria-label={lang !== 'en' ? 'ابحث عن سكين' : 'Search skins'}
                            className="w-full min-h-11 py-2 ps-9 pe-3 rounded-full text-xs outline-none"
                            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                          />
                        </div>
                      </div>

                      {skins.length === 0 ? (
                        <div className="py-10 text-center space-y-3">
                          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            {lang !== 'en' ? 'مفيش سكينات مطابقة لبحثك.' : 'No skins match your search.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => { setSkinSearch(''); setSelectedSkinIdx(0); setSelectedChromaIdx(0); }}
                            className="min-h-11 px-4 rounded-full text-xs font-extrabold bg-[#9b1c28] text-white cursor-pointer hover:opacity-90"
                          >
                            {lang !== 'en' ? 'مسح البحث' : 'Clear search'}
                          </button>
                        </div>
                      ) : currentSkin && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                          <div className="lg:col-span-7 space-y-4">
                            <div className="p-5 rounded-2xl flex flex-col items-center justify-center min-h-[200px] gap-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              {(currentChroma?.fullRender || currentChroma?.displayIcon || currentSkin.displayIcon || activeWeapon.displayIcon) && (
                                <img loading="lazy" decoding="async"
                                  src={currentChroma?.fullRender || currentChroma?.displayIcon || currentSkin.displayIcon || activeWeapon.displayIcon}
                                  alt={currentSkin.displayName}
                                  className="max-h-36 object-contain"
                                />
                              )}
                              <div className="text-sm font-black text-center">{currentChroma?.displayName || currentSkin.displayName}</div>
                            </div>

                            {/* Chromas */}
                            {chromas.length > 1 && (
                              <div className="space-y-2">
                                <div className="text-xs font-extrabold" style={{ color: 'var(--text-secondary)' }}>
                                  {lang !== 'en' ? 'الألوان (Chromas)' : 'Chromas'}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {chromas.map((ch, idx) => (
                                    <button
                                      key={ch.uuid}
                                      onClick={() => setSelectedChromaIdx(idx)}
                                      className="flex min-h-11 items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors" title={ch.displayName}
                                      style={{
                                        backgroundColor: selectedChromaIdx === idx ? 'var(--brand-gold)' : 'var(--bg-muted)',
                                        color: selectedChromaIdx === idx ? '#ffffff' : 'var(--text-primary)',
                                      }}
                                    >
                                      {ch.swatch && <img loading="lazy" decoding="async" src={ch.swatch} alt={ch.displayName} className="w-4 h-4 rounded-full" />}
                                      <span>{ch.displayName.replace(currentSkin.displayName, '').trim() || (lang !== 'en' ? `شكل ${idx + 1}` : `Variant ${idx + 1}`)}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Upgrade Levels */}
                            {levels.length > 0 && (
                              <div className="space-y-2">
                                <div className="text-xs font-extrabold" style={{ color: 'var(--text-secondary)' }}>
                                  {lang !== 'en' ? 'مستويات الترقية (Upgrades)' : 'Upgrade Levels'}
                                </div>
                                <div className="space-y-2">
                                  {levels.map((lv, idx) => {
                                    const levelType = lv.levelItem ? lv.levelItem.replace('EEquippableSkinLevelItem::', '') : '';
                                    return (
                                      <div
                                        key={lv.uuid}
                                        className="p-3 rounded-xl flex items-center justify-between gap-3 text-xs"
                                        style={{ backgroundColor: 'var(--bg-muted)' }}
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <span className="w-6 h-6 rounded-full bg-[var(--brand-gold)]/20 text-[var(--brand-gold)] font-black flex items-center justify-center text-[11px]">
                                            {idx + 1}
                                          </span>
                                          <div>
                                            <div className="font-bold">{lv.displayName}</div>
                                            {levelType && (
                                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                                {lang !== 'en' ? SKIN_LEVEL_AR[levelType] || 'ترقية إضافية' : levelType}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        {lv.streamedVideo && (
                                          <a
                                            href={lv.streamedVideo}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="px-3 py-1 min-h-11 rounded-full bg-[#9b1c28]/15 text-[var(--game-val-text)] font-extrabold text-[11px] inline-flex items-center gap-1"
                                          >
                                            <Play className="w-3 h-3 fill-current" />
                                            <span>{lang !== 'en' ? 'معاينة' : 'Preview'}</span>
                                          </a>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Skin Picker List */}
                          <div className="lg:col-span-5 space-y-2 max-h-[460px] overflow-y-auto pe-1">
                            {skins.map((sk, idx) => (
                              <button
                                key={sk.uuid}
                                onClick={() => {
                                  setSelectedSkinIdx(idx);
                                  setSelectedChromaIdx(0);
                                }}
                                className="w-full p-2.5 rounded-xl flex items-center gap-3 text-start cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: selectedSkinIdx === idx ? 'rgba(59, 130, 246, 0.16)' : 'var(--bg-muted)',
                                }}
                              >
                                {(sk.displayIcon || activeWeapon.displayIcon) && (
                                  <img
                                    src={sk.displayIcon || activeWeapon.displayIcon}
                                    alt={sk.displayName}
                                    loading="lazy"
                                    className="w-16 h-9 object-contain shrink-0"
                                  />
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-extrabold break-words leading-tight">{sk.displayName}</div>
                                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                    {(sk.levels?.length || 1)} {lang !== 'en' ? 'مستويات' : 'Levels'} • {(sk.chromas?.length || 1)}{' '}
                                    {lang !== 'en' ? 'ألوان' : 'Chromas'}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {!loadingExtra && weapons.length === 0 && (
                <div className="col-span-full py-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'تعذر تحميل الأسلحة حالياً.' : 'Could not load weapons right now.'}
                </div>
              )}
              {weapons
                .filter(
                  (w) =>
                    !q ||
                    w.displayName.toLowerCase().includes(q) ||
                    (w.displayNameEn || '').toLowerCase().includes(q)
                )
                .sort((a, b) => (b.shopData?.cost || 0) - (a.shopData?.cost || 0))
                .map((w) => {
                  const firstRange = w.weaponStats?.damageRanges?.[0];
                  return (
                    <button
                      key={w.uuid}
                      onClick={() => openWeapon(w)}
                      className="riot-card h-full min-h-[280px] p-5 flex flex-col justify-between gap-4 text-start cursor-pointer transition-transform hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div>
                          <div className="font-black text-base leading-5 line-clamp-2 min-h-10">{weaponDisplayName(w, lang)}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {weaponCategoryLabel(w, lang)}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#9b1c28]/15 text-[var(--game-val-text)]">
                          {w.shopData?.cost
                            ? `${w.shopData.cost} ${lang !== 'en' ? 'كريدت' : 'Credits'}`
                            : lang !== 'en'
                            ? 'مجاني'
                            : 'Free'}
                        </span>
                      </div>

                      {w.displayIcon && (
                        <div className="h-20 w-full flex items-center justify-center rounded-xl p-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <img src={w.displayIcon} alt={w.displayName} loading="lazy" className="max-h-14 object-contain" />
                        </div>
                      )}

                      {w.weaponStats && (
                        <div className="grid grid-cols-3 gap-2 text-center text-xs w-full">
                          <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'معدل النار' : 'Fire Rate'}
                            </div>
                            <div className="font-black">{w.weaponStats.fireRate}</div>
                          </div>
                          <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'المخزن' : 'Mag'}
                            </div>
                            <div className="font-black">{w.weaponStats.magazineSize}</div>
                          </div>
                          <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'ضرر الرأس' : 'Head DMG'}
                            </div>
                            <div className="font-black text-[var(--game-val-text)]">{firstRange ? Math.round(firstRange.headDamage) : '-'}</div>
                          </div>
                        </div>
                      )}

                      <div className="text-[11px] font-extrabold text-[var(--game-val-text)]">
                        {lang !== 'en'
                          ? `عرض السكينات والترقيات (${w.skins?.length || 0}) ←`
                          : `View Skins & Upgrades (${w.skins?.length || 0}) →`}
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* MAPS (Live from Valorant-API) */}
      {subTab === 'maps' && (
        loadingExtra && maps.length === 0 ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <Loader2 className="w-5 h-5 animate-spin text-[var(--game-val-text)]" />
            <span>{lang !== 'en' ? 'جاري تحميل الخرائط...' : 'Loading maps...'}</span>
          </div>
        ) : maps.filter((m) => !q || m.displayName.toLowerCase().includes(q) || (m.displayNameEn || '').toLowerCase().includes(q)).length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? (maps.length === 0 ? 'تعذر تحميل الخرائط حالياً.' : 'مفيش خرائط مطابقة لبحثك.') : maps.length === 0 ? 'Could not load maps right now.' : 'No maps match your search.'}
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {maps
            .filter((m, i, arr) => arr.findIndex((x) => x.displayName === m.displayName) === i)
            .filter(
              (m) =>
                !q ||
                m.displayName.toLowerCase().includes(q) ||
                (m.displayNameEn || '').toLowerCase().includes(q)
            )
            .map((m) => (
              <div key={m.uuid} className="riot-card overflow-hidden flex flex-col justify-between">
                <div className="relative h-44 overflow-hidden">
                  <img src={m.listViewIcon || m.splash} alt={m.displayName} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f] via-transparent to-transparent" />
                  <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                    <div>
                      <div className="font-black text-lg text-white">{mapDisplayName(m.displayName, lang)}</div>
                      {m.tacticalDescription && (
                        <div className="text-xs font-bold text-[var(--game-val-text)]">{m.tacticalDescription}</div>
                      )}
                    </div>
                    {/* The Arabic API returns localized placeholder coordinates
                        ("45°26'BF'N"), so only show them while the UI is English. */}
                    {m.coordinates && lang === 'en' && (
                      <span dir="ltr" className="text-[10px] font-mono text-zinc-300 bg-black/50 px-2 py-0.5 rounded-full">
                        {m.coordinates}
                      </span>
                    )}
                  </div>
                </div>
                {m.callouts && m.callouts.length > 0 && (
                  <div className="p-4 flex flex-wrap gap-1.5">
                    {Array.from(new Set(m.callouts.map((c) => c.regionName)))
                      .slice(0, 8)
                      .map((region) => (
                        <span
                          key={region}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                          style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                        >
                          {region}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            ))}
        </div>
        )
      )}

      {/* TRICKS */}
      {subTab === 'tricks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tricks.map((t) => (
            <div key={t.id} className="riot-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#9b1c28]/15 text-xs font-bold text-[var(--game-val-text)]">
                    {lang !== 'en' ? t.categoryAr : t.categoryEn}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? t.difficulty : t.difficultyEn}
                  </span>
                </div>
                <h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>{lang !== 'en' ? t.titleAr : t.titleEn}</h2>
                <ol className="space-y-2 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {(lang !== 'en' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-display font-bold text-[var(--game-val-text)]">0{idx + 1}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div
                className="p-3.5 rounded-xl text-xs"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--emerald-text) 12%, transparent)',
                  color: 'var(--emerald-text)',
                }}
              >
                <span className="font-bold">{lang !== 'en' ? 'تريكة المحترفين: ' : 'Pro Tip: '}</span>
                {lang !== 'en' ? t.proNoteAr : t.proNoteEn}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CROSSHAIRS */}
      {subTab === 'crosshairs' && (
        crosshairs.length === 0 ? (
          <div className="py-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'مفيش إعدادات تصويب متاحة حالياً.' : 'No crosshair setups available right now.'}
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {crosshairs.map((ch) => (
            <div key={ch.id} className="riot-card p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-[var(--game-val-text)] font-bold">{ch.player} • {ch.region}</div>
                  <h2 className="text-base font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>{ch.name}</h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? ch.notesAr : ch.notesEn}</p>
                </div>

                <div className="w-16 h-16 rounded-xl bg-[#182234] flex items-center justify-center shrink-0">
                  <svg width="44" height="44" viewBox="0 0 44 44">
                    {ch.dot ? (
                      <circle cx="22" cy="22" r="2.2" fill={ch.color} />
                    ) : (
                      <>
                        <rect x={22 - ch.innerThickness / 2} y={22 - ch.innerOffset - ch.innerLength * 2} width={ch.innerThickness} height={ch.innerLength * 2} fill={ch.color} />
                        <rect x={22 - ch.innerThickness / 2} y={22 + ch.innerOffset} width={ch.innerThickness} height={ch.innerLength * 2} fill={ch.color} />
                        <rect x={22 - ch.innerOffset - ch.innerLength * 2} y={22 - ch.innerThickness / 2} width={ch.innerLength * 2} height={ch.innerThickness} fill={ch.color} />
                        <rect x={22 + ch.innerOffset} y={22 - ch.innerThickness / 2} width={ch.innerLength * 2} height={ch.innerThickness} fill={ch.color} />
                      </>
                    )}
                  </svg>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <code dir="ltr" title={ch.code} className="flex-1 bg-[#070a10] rounded-xl px-3.5 py-2.5 text-[11px] text-slate-300 font-mono-code truncate text-left">
                  {ch.code}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(ch.id, ch.code)}
                  title={lang !== 'en' ? `نسخ كود تصويب ${ch.player}` : `Copy ${ch.player} crosshair code`}
                  aria-label={lang !== 'en' ? `نسخ كود تصويب ${ch.player}` : `Copy ${ch.player} crosshair code`}
                  className="px-4 py-2.5 min-h-11 rounded-xl bg-[#9b1c28] hover:bg-[#7f1520] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedId === ch.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copyFailedId === ch.id ? (lang !== 'en' ? 'تعذر النسخ' : 'Copy failed') : copiedId === ch.id ? (lang !== 'en' ? 'اتنسخ!' : 'Copied!') : lang !== 'en' ? 'نسخ الكود' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        )
      )}

      {/* PATCH HISTORY */}
      {subTab === 'patches' && (
        <div className="space-y-4">
          {valPatches.length === 0 && (
            <div className="py-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'مفيش تحديثات فالورانت مسجلة حالياً.' : 'No VALORANT patches recorded right now.'}
            </div>
          )}
          {valPatches.map((p) => (
            <div key={p.id} className="riot-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#9b1c28]/20 text-[var(--game-val-text)]">
                    {patchLabel(p.patch)}
                  </span>
                  <span className="text-sm font-bold text-white">
                    {lang !== 'en' ? p.seasonAr : p.seasonEn}
                  </span>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {patchDateLabel(p.date, lang)}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-100">{lang !== 'en' ? p.headlineAr : p.headlineEn}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl bg-emerald-500/[0.06] space-y-1.5">
                  <div className="text-emerald-400 font-bold">{lang !== 'en' ? '+ إضافات:' : '+ Added:'}</div>
                  {(lang !== 'en' ? p.addedAr : p.addedEn).map((item, i) => (
                    <div key={i} className="text-slate-300">• {item}</div>
                  ))}
                </div>
                <div className="p-3.5 rounded-xl bg-rose-500/[0.06] space-y-1.5">
                  <div className="text-rose-400 font-bold">{lang !== 'en' ? '- تغييرات / إزالة:' : '- Removed / Changed:'}</div>
                  {(lang !== 'en' ? p.removedOrChangedAr : p.removedOrChangedEn).map((item, i) => (
                    <div key={i} className="text-slate-300">• {item}</div>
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

interface AgentDetailProps {
  agent: ValorantApiAgent;
  lang: Lang;
  curatedSetups: ValorantSetup[];
  onBack: () => void;
}

const AgentDetail: React.FC<AgentDetailProps> = ({ agent, lang, curatedSetups, onBack }) => {
  const [selectedAbilityIdx, setSelectedAbilityIdx] = useState(0);
  const [portraitSrc, setPortraitSrc] = useState(agent.fullPortrait || agent.displayIcon || '');
  const isEn = lang === 'en';
  const canonicalName = agentEnglishName(agent);
  const meta = VALORANT_HISTORY_META[canonicalName];
  const videos = VALORANT_VIDEOS[canonicalName];
  const matchedSetup = curatedSetups.find((s) => s.agent.toLowerCase() === canonicalName.toLowerCase());
  const abilities = agent.abilities || [];
  const currentAbility = abilities[selectedAbilityIdx] || abilities[0];
  const currentSlot = currentAbility ? abilitySlotInfo(currentAbility.slot, lang) : null;
  const roleLabel = agent.role
    ? isEn
      ? agent.role.displayName
      : VAL_ROLE_AR[agent.role.displayName] || agent.role.displayName
    : '';
  const releaseStatus = meta?.recentPatchStatus ? RELEASE_STATUS_META[meta.recentPatchStatus] : undefined;
  const sideFade = isEn
    ? 'linear-gradient(to right, #0b101b 0%, rgba(11,16,27,0.88) 25%, rgba(11,16,27,0.35) 45%, rgba(11,16,27,0) 66%)'
    : 'linear-gradient(to left, #0b101b 0%, rgba(11,16,27,0.88) 25%, rgba(11,16,27,0.35) 45%, rgba(11,16,27,0) 66%)';

  return (
    <section
      aria-labelledby="valorant-agent-title"
      className="animate-dropdown-in relative flex flex-col w-full overflow-hidden rounded-lg border border-white/10 bg-[#0b101b] text-white"
    >
        {/* Header. The extra mobile height keeps the back button clear of the
            role badge: at h-44 they overlapped by ~11px on a 390px screen. */}
        <div className="relative h-52 sm:h-60 shrink-0 overflow-hidden bg-[#0e1420]">
          {portraitSrc && (
            <img
              src={portraitSrc}
              alt={agent.displayName}
              loading="eager"
              decoding="async"
              onError={() => {
                if (agent.displayIcon && portraitSrc !== agent.displayIcon) setPortraitSrc(agent.displayIcon);
                else setPortraitSrc('');
              }}
              className="pointer-events-none select-none absolute bottom-0 end-0 h-full w-auto max-w-[58%] sm:max-w-[48%] object-contain object-bottom opacity-95 drop-shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b101b] via-[#0b101b]/35 to-transparent" />
          <div className="pointer-events-none absolute inset-0" style={{ background: sideFade }} />

          <a
            href="/valorant/agents"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onBack();
            }}
            aria-label={isEn ? 'Back to all agents' : 'رجوع لكل العملاء'}
            className="absolute top-3 start-3 z-20 inline-flex h-11 items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3.5 text-white transition-colors hover:bg-black/80 cursor-pointer"
          >
            <ArrowLeft className={`h-4 w-4 ${isEn ? '' : 'rotate-180'}`} />
            <span className="text-xs font-extrabold">{isEn ? 'All agents' : 'كل العملاء'}</span>
          </a>

          <div className="relative z-10 flex h-full flex-col justify-end p-5 pt-20 sm:p-6 sm:pt-16 pe-[46%] sm:pe-[36%]">
            <div className="flex flex-wrap items-center gap-2">
              {roleLabel && (
                <span className="px-3 py-1 rounded-full bg-[#9b1c28]/30 text-[#ff9aa3] text-[11px] sm:text-xs font-extrabold">
                  {roleLabel}
                </span>
              )}
              {releaseStatus && (
                <span className={`px-2.5 py-1 rounded-full border text-[10px] sm:text-[11px] font-extrabold ${releaseStatus.className}`}>
                  {isEn ? releaseStatus.en : releaseStatus.ar}
                </span>
              )}
            </div>
            <h2 id="valorant-agent-title" className="mt-2 text-xl sm:text-4xl font-black leading-tight text-white break-words">
              {agent.displayName}
            </h2>
            {meta && (
              <div className="mt-1.5 text-[11px] sm:text-xs text-slate-300 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-2 gap-y-0.5">
                <span>{releaseEpisodeLabel(meta.releaseEpisode, lang)}</span>
                <span className="hidden sm:inline text-slate-500">•</span>
                <span>{arabicReleaseDate(meta.releaseDate, lang)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
          {(isEn ? meta?.recentPatchNoteEn : meta?.recentPatchNoteAr) && (
            <p className="text-xs sm:text-sm leading-7 rounded-xl bg-white/[0.04] p-4 text-slate-200">
              <span className="font-extrabold text-[#ff9aa3]">{isEn ? 'Latest patch note: ' : 'ملاحظة آخر تحديث: '}</span>
              {isEn ? meta?.recentPatchNoteEn : meta?.recentPatchNoteAr}
            </p>
          )}
          {/* Abilities first: gameplay info is what visitors open an agent for */}
          {abilities.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#ff9aa3]" />
                <span>{isEn ? 'Abilities Breakdown' : 'شرح القدرات بالتفصيل'}</span>
              </h3>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                {abilities.map((ab, idx) => {
                  const active = currentAbility === ab;
                  const slotInfo = abilitySlotInfo(ab.slot, lang);
                  return (
                    <button
                      key={`${ab.slot}-${idx}`}
                      type="button"
                      onClick={() => setSelectedAbilityIdx(idx)}
                      aria-pressed={active}
                      className={`min-h-[52px] p-2.5 rounded-xl border flex items-center gap-2.5 text-start cursor-pointer transition-all ${
                        active
                          ? 'border-[#c93845] bg-[#9b1c28]/20'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                      }`}
                    >
                      {ab.displayIcon ? (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={ab.displayIcon}
                          alt=""
                          className="w-8 h-8 shrink-0 object-contain"
                        />
                      ) : (
                        <span className="w-8 h-8 shrink-0 rounded-lg bg-white/[0.06] inline-flex items-center justify-center text-slate-400">
                          <Shield className="w-4 h-4" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold text-slate-400 leading-tight">{slotInfo.label}</span>
                        <span className="block text-xs font-extrabold text-white truncate" title={ab.displayName}>{ab.displayName}</span>
                      </span>
                      {slotInfo.key && (
                        <kbd className="hidden sm:inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-md border border-white/15 bg-black/30 text-[10px] font-extrabold text-slate-300">
                          {slotInfo.key}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
              {currentAbility && currentSlot && (
                <div className="p-4 rounded-xl bg-white/[0.04] space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {currentSlot.key && (
                      <kbd className="inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded-md border border-[#c93845]/50 bg-[#9b1c28]/25 text-[11px] font-extrabold text-[#ffb3ba]">
                        {currentSlot.key}
                      </kbd>
                    )}
                    <span className="text-[11px] font-extrabold text-slate-400">{currentSlot.label}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#ff9aa3]">{currentAbility.displayName}</span>
                  </div>
                  <div className="space-y-2">
                    {abilityParagraphs(currentAbility.description).map((paragraph, idx) => (
                      <p key={idx} dir="auto" className="text-xs sm:text-sm text-slate-200 leading-7">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Curated Loadout & Lineups */}
          {matchedSetup && (
            <section className="space-y-3 pt-4 border-t border-white/[0.08]">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#ff9aa3]" />
                <span>{isEn ? 'Loadout & Lineups' : 'التسليح واللاين أبس'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.03]">
                  <div className="text-slate-400">{isEn ? 'Pistol' : 'مسدس'}</div>
                  <div className="font-bold text-white mt-1">{matchedSetup.weaponLoadout.pistol}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03]">
                  <div className="text-slate-400">{isEn ? 'Eco' : 'إيكو'}</div>
                  <div className="font-bold text-[var(--brand-gold)] mt-1">{matchedSetup.weaponLoadout.eco}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03]">
                  <div className="text-slate-400">{isEn ? 'Full Buy' : 'فُل باي'}</div>
                  <div className="font-bold text-emerald-400 mt-1">{matchedSetup.weaponLoadout.fullBuy}</div>
                </div>
              </div>
              <div className="space-y-2">
                {matchedSetup.lineups.map((ln, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-white/[0.03]">
                    <div className="text-xs font-bold text-[#ff9aa3] mb-1">
                      {ln.map} • {siteSideLabel(ln.site, ln.side, lang)}
                    </div>
                    <div className="text-sm font-bold text-white">
                      {isEn ? ln.titleEn : ln.titleAr}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {isEn ? ln.descriptionEn : ln.descriptionAr}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Biography */}
          <section className="space-y-2.5 pt-4 border-t border-white/[0.08]">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <span className="inline-block h-4 w-1 rounded-full bg-[#c93845]" />
              <span>{isEn ? 'Agent Biography' : 'قصة العميل'}</span>
            </h3>
            <p
              dir="auto"
              className="text-[13px] sm:text-sm text-slate-300 leading-7 bg-white/[0.03] p-4 rounded-xl"
            >
              {agent.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`قصة ${agent.displayName} فالورانت`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 min-h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Search Arabic Lore' : `بحث: قصة ${agent.displayName} بالعربي`}</span>
              </a>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${agent.displayName} valorant lore story`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 min-h-11 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Search English Lore' : `بحث: ${agent.displayName} Lore EN`}</span>
              </a>
            </div>
          </section>

          {/* Video Guides (zero-preload until clicked) */}
          <section className="space-y-3 pt-4 border-t border-white/[0.08]">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
              <span>{isEn ? `${agent.displayName} Video Guides` : `فيديوهات شرح ${agent.displayName}`}</span>
            </h3>
            {videos && (videos.ar || videos.en) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos.ar && (
                  <LazyYouTubePlayer
                    key={`${agent.uuid}-ar`}
                    videoId={videos.ar.videoId}
                    title={isEn ? videos.ar.titleEn : videos.ar.titleAr}
                    badgeText={isEn ? 'Arabic Guide' : 'شرح عربي'}
                    accentColor="#9b1c28"
                    accentTextColor="var(--game-val-text)"
                    lang={lang}
                  />
                )}
                {videos.en && (
                  <LazyYouTubePlayer
                    key={`${agent.uuid}-en`}
                    videoId={videos.en.videoId}
                    title={isEn ? videos.en.titleEn : videos.en.titleAr}
                    badgeText={isEn ? 'English Pro Guide' : 'شرح احترافي إنجليزي'}
                    accentColor="#0ac8b9"
                    accentTextColor="var(--game-wr-text)"
                    lang={lang}
                  />
                )}
              </div>
            )}
            <div
              className="p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
            >
              <span className="text-[11px] sm:text-xs font-bold text-slate-300">
                {isEn ? 'More guides on YouTube' : 'المزيد من الشروحات على يوتيوب'}
              </span>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`شرح ${agent.displayName} فالورانت`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 min-h-11 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'YouTube AR' : 'بحث يوتيوب عربي'}</span>
                </a>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${agent.displayName} valorant pro guide lineups`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 min-h-11 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'YouTube EN' : 'بحث يوتيوب إنجليزي'}</span>
                </a>
              </div>
            </div>
          </section>
        </div>
    </section>
  );
};
