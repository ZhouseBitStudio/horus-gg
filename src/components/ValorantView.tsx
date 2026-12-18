import React, { useMemo, useState } from 'react';
import { getRouteParts, navigateRoute, replaceRoute } from '../utils/navigation';
import { patchDateLabel, patchLabel } from '../utils/i18n';
import { ArrowLeft, ArrowRight, Calendar, Check, Copy, Loader2, Play, Search, Shield } from 'lucide-react';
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
  Melee: '',
};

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
  NEW: { ar: 'جديد', en: 'New', className: 'text-[var(--green-text)] border-[var(--green-text)]' },
  BUFF: { ar: 'تعزيز', en: 'Buff', className: 'text-[var(--green-text)] border-[var(--green-text)]' },
  NERF: { ar: 'تضعيف', en: 'Nerf', className: 'text-[var(--red-text)] border-[var(--red-text)]' },
  ADJUST: { ar: 'تعديل', en: 'Adjust', className: 'text-[var(--amber-text)] border-[var(--amber-text)]' },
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

  // Flat identity: no decorative artwork backdrop behind the page.
  React.useEffect(() => {
    window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
  }, [activeAgent]);
  const [weapons, setWeapons] = useState<ValorantApiWeapon[]>([]);
  const [activeWeapon, setActiveWeapon] = useState<ValorantApiWeapon | null>(null);
  const [selectedSkinIdx, setSelectedSkinIdx] = useState<number>(0);
  const [selectedChromaIdx, setSelectedChromaIdx] = useState<number>(0);
  const [skinSearch, setSkinSearch] = useState<string>('');
  const [maps, setMaps] = useState<ValorantApiMap[]>([]);
  const [loadingExtra, setLoadingExtra] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollBeforeWeaponRef = React.useRef<number>(0);
  const prevActiveWeaponRef = React.useRef<ValorantApiWeapon | null>(activeWeapon);

  const openWeapon = (weapon: ValorantApiWeapon) => {
    scrollBeforeWeaponRef.current = window.scrollY;
    setActiveWeapon(weapon);
    setSelectedSkinIdx(0);
    setSelectedChromaIdx(0);
    setSkinSearch('');
    window.history.pushState(null, '', `/valorant/weapons/${encodeURIComponent(weapon.displayName)}`);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeWeapon = () => {
    setActiveWeapon(null);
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
          w.uuid.toLowerCase() === slug
      );
      if (found) setActiveWeapon(found);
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
            w.uuid.toLowerCase() === slug
        );
        setActiveWeapon(found || null);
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
  const extraQ = searchQuery.trim().toLowerCase();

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
      setCopiedId(id);
    } catch {
      setCopiedId(`error:${id}`);
    }
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-mono-code font-bold tabular-nums">
              {lang !== 'en'
                ? 'فالورانت'
                : 'Valorant — Agents, Weapons, Maps & Crosshairs'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'العملاء وقدراتهم، الأسلحة والسكينات، الخرائط، وإعدادات التصويب.'
              : 'Agents and abilities, weapons and skins, maps, and crosshair setups.'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 mt-3 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                navigateRoute('/esports/tournaments/valorant');
              }}
              className="hg-btn-quiet text-xs"
            >
              <HorusTournamentsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'بطولات وفرق فالورانت' : 'VALORANT Esports'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigateRoute('/streamers/valorant');
              }}
              className="hg-btn-quiet text-xs"
            >
              <HorusCreatorsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'صنّاع محتوى فالورانت' : 'VALORANT Creators'}</span>
            </button>
          </div>
        </div>

        <DragScrollRow
          className="flex items-center gap-4 sm:gap-5 border-b w-full"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {[
            { id: 'agents', ar: allAgents.length ? `العملاء (${allAgents.length})` : 'العملاء', en: allAgents.length ? `Agents (${allAgents.length})` : 'Agents', },
            // Counts appear once the lazy lists have loaded; "(0)" would read as
            // "no weapons/maps" while the request is still in flight.
            { id: 'weapons', ar: weapons.length ? `الأسلحة (${weapons.length})` : 'الأسلحة', en: weapons.length ? `Weapons (${weapons.length})` : 'Weapons', },
            { id: 'maps', ar: maps.length ? `الخرائط (${maps.length})` : 'الخرائط', en: maps.length ? `Maps (${maps.length})` : 'Maps', },
            { id: 'tricks', ar: `الحيل (${tricks.length})`, en: `Tricks (${tricks.length})`, },
            { id: 'crosshairs', ar: `التصويب (${crosshairs.length})`, en: `Crosshairs (${crosshairs.length})`, },
            { id: 'patches', ar: 'التحديثات', en: 'Patches', },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveAgent(null);
                  setAgentRouteSlug('');
                  setSubTab(tab.id as typeof subTab);
                  navigateRoute(`/valorant/${tab.id}`);
                }}
                className="min-h-10 px-1 text-[13px] font-bold flex items-center whitespace-nowrap cursor-pointer border-b-2 transition-colors hover:text-[var(--text-primary)]"
                style={{
                  borderColor: active ? 'var(--game-val-text)' : 'transparent',
                  color: active ? 'var(--game-val-text)' : 'var(--text-secondary)',
                }}
              >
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
              className="py-16 px-4 rounded-md border border-dashed flex flex-col items-center justify-center gap-3 text-center"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <Search className="w-7 h-7" style={{ color: 'var(--text-secondary)' }} />
              <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {lang !== 'en' ? 'العميل مش موجود' : 'Agent not found'}
              </div>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? 'الرابط قد يكون قديم أو اسم العميل مكتوب غلط.' : 'The link may be old or the name is wrong.'}
              </p>
              <button
                type="button"
                onClick={closeAgent}
                className="hg-btn-primary mt-1 text-xs"
              >
                {lang !== 'en' ? 'كل العملاء' : 'All agents'}
              </button>
            </div>
          ) : (
            <>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="relative w-full sm:w-56 md:w-64 shrink-0">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[var(--text-secondary)] pointer-events-none" />
              <input
                type="text"
                value={localValSearch}
                onChange={(e) => setLocalValSearch(e.target.value)}
                aria-label={lang !== 'en' ? 'دوّر على عميل بالاسم' : 'Search agents by name'}
                placeholder={lang !== 'en' ? 'دوّر على عميل بالاسم…' : 'Search agents by name…'}
                className="w-full h-10 ps-10 pe-3 rounded border text-[13px] outline-none transition-colors focus:border-[var(--brand-gold)]"
                style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderColor: 'var(--border-subtle)' }}
              />
            </div>

<DragScrollRow className="flex items-center gap-2 min-w-0 flex-1 order-3 sm:order-none w-full sm:w-auto">
            {roles.map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                aria-pressed={roleFilter === r}
                className={`hg-chip min-h-10 px-3.5 text-xs font-bold whitespace-nowrap ${roleFilter === r ? 'is-active' : ''}`}
              >
                {r === 'all' ? (lang !== 'en' ? 'الكل' : 'All') : lang !== 'en' ? VAL_ROLE_AR[r] || r : r}
              </button>
            ))}
          </DragScrollRow>

            <SortDropdown
              value={agentSort}
              onChange={setAgentSort}
              label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
              accent="var(--brand-gold)"
              options={[
                { value: 'newest', label: lang !== 'en' ? 'الأحدث إصدارًا' : 'Newest Release' },
                { value: 'az', label: lang !== 'en' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
                { value: 'role', label: lang !== 'en' ? 'حسب الدور' : 'By Role' },
              ]}
            />
          </div>


          {loadingAgents ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-[var(--text-secondary)]">
              <Loader2 className="w-7 h-7 animate-spin text-[var(--game-val-text)]" />
              <span className="text-sm">
                {lang !== 'en' ? 'بنحمّل عملاء فالورانت…' : 'Loading Valorant agents…'}
              </span>
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="py-16 px-4 rounded-md border border-dashed flex flex-col items-center justify-center gap-3 text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <Search className="w-7 h-7" style={{ color: 'var(--text-secondary)' }} />
              <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {allAgents.length === 0
                  ? lang !== 'en' ? 'قائمة العملاء ما اتحمّلتش دلوقتي' : 'Could not load the agents list right now'
                  : lang !== 'en' ? 'مفيش عملاء مطابقين لبحثك' : 'No agents match your search'}
              </div>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                {allAgents.length === 0
                  ? lang !== 'en' ? 'اتأكد من النت وجرّب تاني.' : 'Check your connection and refresh the page.'
                  : lang !== 'en' ? 'جرّب اسم عميل آخر أو غيّر فلتر الدور.' : 'Try another agent name or change the role filter.'}
              </p>
              {allAgents.length === 0 ? (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="hg-btn-primary mt-1 text-xs"
                >
                  {lang !== 'en' ? 'جرّب تاني' : 'Retry'}
                </button>
              ) : (
                (localValSearch || roleFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalValSearch('');
                      setRoleFilter('all');
                    }}
                    className="hg-btn-primary mt-1 text-xs"
                  >
                    {lang !== 'en' ? 'مسح البحث والفلاتر' : 'Clear search & filters'}
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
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
                    className="hg-card group block overflow-hidden text-start transition-colors hover:border-[var(--border-strong)] cursor-pointer"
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
                      className="block w-full aspect-[4/5] object-contain object-bottom pt-3"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    />
                    <div className="px-3 py-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="font-display font-extrabold text-base leading-tight break-words" style={{ color: 'var(--text-primary)' }}>{agent.displayName}</div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-tight" style={{ color: 'var(--text-secondary)' }}>
                        <span aria-hidden className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: 'var(--game-val)' }} />
                        <span>{lang !== 'en' ? VAL_ROLE_AR[agent.role?.displayName || ''] || agent.role?.displayName : agent.role?.displayName}</span>
                        {meta?.releaseEpisode && <span>• {releaseEpisodeLabel(meta.releaseEpisode, lang)}</span>}
                      </div>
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
              <span>{lang !== 'en' ? 'بنحمّل الأسلحة…' : 'Loading weapons…'}</span>
            </div>
          ) : weapons.length === 0 ? (
            <div className="py-16 px-4 hg-card flex flex-col items-center justify-center gap-3 text-center">
              <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
                {lang !== 'en' ? 'الأسلحة ما اتحمّلتش دلوقتي' : 'Could not load weapons right now'}
              </div>
              <p className="text-xs max-w-sm" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? 'تأكد من اتصالك بالإنترنت وجرّب تاني.' : 'Check your connection and try again.'}
              </p>
              <button type="button" onClick={() => window.location.reload()} className="hg-btn-primary text-xs">
                {lang !== 'en' ? 'جرّب تاني' : 'Retry'}
              </button>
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
className="hg-btn-quiet text-xs"
                    >
                      <BackIcon className="w-4 h-4" />
                      <span>{lang !== 'en' ? 'كل الأسلحة' : 'All weapons'}</span>
                    </button>
                    <span className="px-2.5 py-1 rounded border text-xs font-mono-code font-bold shrink-0" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                      {activeWeapon.shopData?.cost
                        ? `${activeWeapon.shopData.cost} ${lang !== 'en' ? 'كريدتس' : 'Credits'}`
                        : lang !== 'en'
                        ? 'مجاني'
                        : 'Free'}
                    </span>
                  </div>

                  {/* Weapon Hero & Core Stats */}
                  <div className="hg-card p-4 sm:p-6 space-y-6">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      {activeWeapon.displayIcon && (
                        <div
                          className="w-full md:w-80 h-36 rounded-md flex items-center justify-center p-5 shrink-0"
                          style={{ backgroundColor: 'var(--bg-muted)' }}
                        >
                          <img loading="lazy" decoding="async" src={activeWeapon.displayIcon} alt={activeWeapon.displayName} className="max-h-24 object-contain" />
                        </div>
                      )}
                      <div className="flex-1 w-full space-y-4">
                        <div>
                          {weaponCategoryLabel(activeWeapon, lang) && (
                            <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                              {weaponCategoryLabel(activeWeapon, lang)}
                            </span>
                          )}
                          <h2 className="text-2xl sm:text-3xl font-extrabold">{weaponDisplayName(activeWeapon, lang)}</h2>
                        </div>

                        {activeWeapon.weaponStats && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-center text-xs">
                            <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'معدل إطلاق النار' : 'Fire Rate'}
                              </div>
                              <div className="font-mono-code font-bold text-sm mt-0.5 tabular-nums">{activeWeapon.weaponStats.fireRate}/s</div>
                            </div>
                            <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'المخزن' : 'Magazine'}
                              </div>
                              <div className="font-mono-code font-bold text-sm mt-0.5 tabular-nums">{activeWeapon.weaponStats.magazineSize}</div>
                            </div>
                            <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'إعادة التلقيم' : 'Reload'}
                              </div>
                              <div className="font-mono-code font-bold text-sm mt-0.5 tabular-nums">{activeWeapon.weaponStats.reloadTimeSeconds}s</div>
                            </div>
                            <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'اختراق الحوائط' : 'Penetration'}
                              </div>
                              <div className="font-mono-code font-bold text-sm mt-0.5 tabular-nums">{lang !== 'en' ? wallPenAr || '-' : wallPen || '-'}</div>
                            </div>
                            <div className="p-3 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? 'سرعة التجهيز' : 'Equip'}
                              </div>
                              <div className="font-mono-code font-bold text-sm mt-0.5 tabular-nums">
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
                        <div className="text-xs font-extrabold" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en' ? 'الضرر حسب المسافة' : 'Damage Ranges'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {activeWeapon.weaponStats.damageRanges.map((dr, idx) => (
                            <div key={idx} className="p-3.5 rounded-md space-y-2" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div dir="ltr" className="text-xs font-mono-code font-bold tabular-nums text-start" style={{ color: 'var(--text-primary)' }}>
                                {dr.rangeStartMeters}m – {dr.rangeEndMeters}m
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                <div>
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الرأس' : 'Head'}</div>
                                  <div className="font-mono-code font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{Math.round(dr.headDamage)}</div>
                                </div>
                                <div>
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الجسم' : 'Body'}</div>
                                  <div className="font-mono-code font-bold tabular-nums">{Math.round(dr.bodyDamage)}</div>
                                </div>
                                <div>
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الأرجل' : 'Leg'}</div>
                                  <div className="font-mono-code font-bold tabular-nums">{Math.round(dr.legDamage)}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Skins & Upgrades Section */}
                  {skins.length > 0 && (
                    <div className="hg-card p-4 sm:p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base sm:text-lg font-extrabold">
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
                            placeholder={lang !== 'en' ? 'دوّر على سكين…' : 'Search skins…'}
                            className="w-full h-10 ps-9 pe-3 rounded border text-[13px] outline-none transition-colors focus:border-[var(--brand-gold)]"
                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                          />
                        </div>
                      </div>

                      {currentSkin && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                          <div className="lg:col-span-7 space-y-4">
                            <div className="p-5 rounded-md flex flex-col items-center justify-center min-h-[200px] gap-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              {(currentChroma?.fullRender || currentChroma?.displayIcon || currentSkin.displayIcon || activeWeapon.displayIcon) && (
                                <img loading="lazy" decoding="async"
                                  src={currentChroma?.fullRender || currentChroma?.displayIcon || currentSkin.displayIcon || activeWeapon.displayIcon}
                                  alt={currentSkin.displayName}
                                  className="max-h-36 object-contain"
                                />
                              )}
                              <div className="text-sm font-extrabold text-center">{currentChroma?.displayName || currentSkin.displayName}</div>
                            </div>

                            {/* Chromas */}
                            {chromas.length > 1 && (
                              <div className="space-y-2">
                                <div className="text-xs font-extrabold" style={{ color: 'var(--text-secondary)' }}>
                                  {lang !== 'en' ? 'الألوان' : 'Chromas'}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {chromas.map((ch, idx) => (
                                    <button
                                      key={ch.uuid}
                                      onClick={() => setSelectedChromaIdx(idx)}
                                      aria-pressed={selectedChromaIdx === idx}
                                      className="hg-chip min-h-10 px-3 text-xs font-bold"
                                      style={selectedChromaIdx === idx ? { borderColor: 'var(--brand-gold)', color: 'var(--brand-gold)', backgroundColor: 'var(--bg-elevated)' } : undefined}
                                    >
                                      {ch.swatch && <img loading="lazy" decoding="async" src={ch.swatch} alt={ch.displayName} className="w-4 h-4 rounded-full" />}
                                      <span>{ch.displayName.replace(currentSkin.displayName, '').trim() || lang !== 'en' ? `لون ${idx + 1}` : `Variant ${idx + 1}`}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Upgrade Levels */}
                            {levels.length > 0 && (
                              <div className="space-y-2">
                                <div className="text-xs font-extrabold" style={{ color: 'var(--text-secondary)' }}>
                                  {lang !== 'en' ? 'مستويات الترقية' : 'Upgrade Levels'}
                                </div>
                                <div className="space-y-2">
                                  {levels.map((lv, idx) => {
                                    const levelType = lv.levelItem ? lv.levelItem.replace('EEquippableSkinLevelItem::', '') : '';
                                    return (
                                      <div
                                        key={lv.uuid}
                                        className="p-3 rounded-md flex items-center justify-between gap-3 text-xs"
                                        style={{ backgroundColor: 'var(--bg-muted)' }}
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <span className="w-6 h-6 rounded border font-mono-code font-bold flex items-center justify-center text-[11px] shrink-0" style={{ borderColor: 'var(--border-subtle)', color: 'var(--brand-gold)' }}>
                                            {idx + 1}
                                          </span>
                                          <div>
                                            <div className="font-bold">{lv.displayName}</div>
                                            {levelType && (
                                              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                                                {levelType}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        {lv.streamedVideo && (
                                          <a
                                            href={lv.streamedVideo}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="hg-btn-quiet min-h-10 text-[11px]"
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
                                className="w-full min-h-10 p-2.5 rounded-md flex items-center gap-3 text-start cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: selectedSkinIdx === idx ? 'var(--bg-elevated)' : 'var(--bg-muted)',
                                  border: `1px solid ${selectedSkinIdx === idx ? 'var(--brand-gold)' : 'transparent'}`,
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
                                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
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
              {weapons
                .filter(
                  (w) =>
                    !extraQ ||
                    w.displayName.toLowerCase().includes(extraQ) ||
                    (w.displayNameEn || '').toLowerCase().includes(extraQ)
                )
                .sort((a, b) => (b.shopData?.cost || 0) - (a.shopData?.cost || 0))
                .map((w) => {
                  const firstRange = w.weaponStats?.damageRanges?.[0];
                  return (
                    <button
                      key={w.uuid}
                      onClick={() => openWeapon(w)}
                      className="hg-card h-full min-h-[280px] p-4 sm:p-5 flex flex-col justify-between gap-4 text-start cursor-pointer transition-colors hover:border-[var(--border-strong)]"
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <div>
                          <div className="font-extrabold text-base leading-5 line-clamp-2 min-h-10">{weaponDisplayName(w, lang)}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {weaponCategoryLabel(w, lang)}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded border text-xs font-mono-code font-bold shrink-0" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                          {w.shopData?.cost
                            ? `${w.shopData.cost} ${lang !== 'en' ? 'كريدتس' : 'Credits'}`
                            : lang !== 'en'
                            ? 'مجاني'
                            : 'Free'}
                        </span>
                      </div>

                      {w.displayIcon && (
                        <div className="h-20 w-full flex items-center justify-center rounded-md p-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
                          <img src={w.displayIcon} alt={w.displayName} loading="lazy" className="max-h-14 object-contain" />
                        </div>
                      )}

                      {w.weaponStats && (
                        <div className="grid grid-cols-3 gap-2 text-center text-xs w-full">
                          <div className="p-2 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'معدل إطلاق النار' : 'Fire Rate'}
                            </div>
                            <div className="font-mono-code font-bold tabular-nums">{w.weaponStats.fireRate}</div>
                          </div>
                          <div className="p-2 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'المخزن' : 'Mag'}
                            </div>
                            <div className="font-mono-code font-bold tabular-nums">{w.weaponStats.magazineSize}</div>
                          </div>
                          <div className="p-2 rounded-md" style={{ backgroundColor: 'var(--bg-muted)' }}>
                            <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'ضرر الرأس' : 'Head DMG'}
                            </div>
                            <div className="font-mono-code font-bold tabular-nums" style={{ color: 'var(--text-primary)' }}>{firstRange ? Math.round(firstRange.headDamage) : '-'}</div>
                          </div>
                        </div>
                      )}

                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en'
                          ? `عرض السكينات والترقيات (${(w.skins || []).filter((sk) => !sk.displayName.toLowerCase().includes('random favorite')).length}) ←`
                          : `View skins & upgrades (${(w.skins || []).filter((sk) => !sk.displayName.toLowerCase().includes('random favorite')).length}) →`}
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* MAPS (Live from Valorant-API) */}
      {subTab === 'maps' && (loadingExtra && maps.length === 0 ? (
        <div className="py-16 flex items-center justify-center gap-2 text-sm" role="status" style={{ color: 'var(--text-secondary)' }}>
          <Loader2 className="w-5 h-5 animate-spin text-[var(--game-val-text)]" />
          <span>{lang !== 'en' ? 'بنحمّل الخرائط…' : 'Loading maps…'}</span>
        </div>
      ) : maps.length === 0 ? (
        <div className="py-16 px-4 hg-card flex flex-col items-center justify-center gap-3 text-center">
          <div className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {lang !== 'en' ? 'الخرائط ما اتحمّلتش دلوقتي' : 'Could not load maps right now'}
          </div>
          <button type="button" onClick={() => window.location.reload()} className="hg-btn-primary text-xs">
            {lang !== 'en' ? 'جرّب تاني' : 'Retry'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {maps
            .filter((m, i, arr) => arr.findIndex((x) => x.displayName === m.displayName) === i)
            .filter(
              (m) =>
                !extraQ ||
                m.displayName.toLowerCase().includes(extraQ) ||
                (m.displayNameEn || '').toLowerCase().includes(extraQ)
            )
            .map((m) => (
              <div key={m.uuid} className="hg-card overflow-hidden flex flex-col justify-between">
                <div className="h-40 overflow-hidden" style={{ backgroundColor: 'var(--bg-muted)' }}>
                  <img src={m.listViewIcon || m.splash} alt={m.displayName} loading="lazy" decoding="async" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                </div>
                <div className="flex items-start justify-between gap-3 px-4 py-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="min-w-0">
                    <div className="font-display font-extrabold text-lg leading-tight" style={{ color: 'var(--text-primary)' }}>{mapDisplayName(m.displayName, lang)}</div>
                    {m.tacticalDescription && (
                      <div className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-secondary)' }}>{m.tacticalDescription}</div>
                    )}
                  </div>
                  {/* The Arabic API returns localized placeholder coordinates
                      ("45°26'BF'N"), so only show them while the UI is English. */}
                  {m.coordinates && lang === 'en' && (
                    <span dir="ltr" className="text-[11px] font-mono-code shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {m.coordinates}
                    </span>
                  )}
                </div>
                {m.callouts && m.callouts.length > 0 && (
                  <div className="p-4 flex flex-wrap gap-1.5">
                    {Array.from(new Set(m.callouts.map((c) => c.regionName)))
                      .slice(0, 8)
                      .map((region) => (
                        <span
                          key={region}
                          className="px-2.5 py-1 rounded text-[11px] font-bold border"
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
      ))}

      {/* TRICKS */}
      {subTab === 'tricks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tricks.map((t) => (
            <div key={t.id} className="hg-card p-4 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded border text-[11px] font-bold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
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
                      <span dir="ltr" className="font-mono-code font-bold text-[var(--brand-gold)]">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div
                className="p-3.5 rounded-md text-xs"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
              >
                <span className="font-bold">{lang !== 'en' ? 'الخلاصة: ' : 'Summary: '}</span>
                {lang !== 'en' ? t.proNoteAr : t.proNoteEn}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CROSSHAIRS */}
      {subTab === 'crosshairs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {crosshairs.map((ch) => (
            <div key={ch.id} className="hg-card p-4 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>{ch.player} • {ch.region}</div>
                  <h2 className="text-base font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>{ch.name}</h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? ch.notesAr : ch.notesEn}</p>
                </div>

                <div className="w-16 h-16 rounded-md border flex items-center justify-center shrink-0" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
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
                <code dir="ltr" className="flex-1 min-w-0 rounded border px-3.5 py-2.5 text-[11px] font-mono-code truncate text-left" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  {ch.code}
                </code>
                <button
                  onClick={() => handleCopy(ch.id, ch.code)}
                  className="hg-btn-primary text-xs shrink-0"
                >
                  {copiedId === ch.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === ch.id ? (lang !== 'en' ? 'اتنسخ!' : 'Copied!') : copiedId === `error:${ch.id}` ? (lang !== 'en' ? 'النسخ فشل، انسخه يدويًا' : 'Copy failed') : lang !== 'en' ? 'نسخ الكود' : 'Copy code'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PATCH HISTORY */}
      {subTab === 'patches' && (
        <div className="space-y-4">
          {valPatches.map((p) => (
            <div key={p.id} className="hg-card p-4 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded border text-xs font-mono-code font-bold shrink-0" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}>
                    {patchLabel(p.patch)}
                  </span>
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {lang !== 'en' ? p.seasonAr : p.seasonEn}
                  </span>
                </div>
                <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {patchDateLabel(p.date, lang)}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{lang !== 'en' ? p.headlineAr : p.headlineEn}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-3.5 rounded-md border space-y-1.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                  <div className="text-[var(--green-text)] font-bold">{lang !== 'en' ? 'إضافات' : 'Added'}</div>
                  {(lang !== 'en' ? p.addedAr : p.addedEn).map((item, i) => (
                    <div key={i} className="text-[var(--text-secondary)]">• {item}</div>
                  ))}
                </div>
                <div className="p-3.5 rounded-md border space-y-1.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
                  <div className="text-[var(--red-text)] font-bold">{lang !== 'en' ? 'تغييرات وإزالة' : 'Removed / changed'}</div>
                  {(lang !== 'en' ? p.removedOrChangedAr : p.removedOrChangedEn).map((item, i) => (
                    <div key={i} className="text-[var(--text-secondary)]">• {item}</div>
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

  return (
    <section
      aria-labelledby="valorant-agent-title"
      className="hg-card flex flex-col w-full overflow-hidden"
    >
        {/* Flat header: back row, portrait well, solid title bar. Nothing
            is overlaid on the artwork. */}
        <div className="flex items-center px-4 sm:px-6 py-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <a
            href="/valorant/agents"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onBack();
            }}
            aria-label={isEn ? 'Back to all agents' : 'رجوع لكل العملاء'}
            className="hg-btn-quiet text-xs"
          >
            <ArrowLeft className={`h-4 w-4 ${isEn ? '' : 'rotate-180'}`} />
            <span>{isEn ? 'All agents' : 'كل العملاء'}</span>
          </a>
        </div>
        {portraitSrc && (
          <div className="h-56 sm:h-72 overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}>
            <img
              src={portraitSrc}
              alt={agent.displayName}
              loading="eager"
              decoding="async"
              onError={() => {
                if (agent.displayIcon && portraitSrc !== agent.displayIcon) setPortraitSrc(agent.displayIcon);
                else setPortraitSrc('');
              }}
              className="block h-full w-full object-contain object-bottom pt-4"
            />
          </div>
        )}
        <div className="px-4 sm:px-6 py-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex flex-wrap items-center gap-2">
            {roleLabel && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--game-val)' }} />
                {roleLabel}
              </span>
            )}
            {releaseStatus && (
              <span className={`px-2.5 py-1 rounded border text-[11px] font-bold ${releaseStatus.className}`}>
                {isEn ? releaseStatus.en : releaseStatus.ar}
              </span>
            )}
          </div>
          <h2 id="valorant-agent-title" className="mt-2 font-display text-2xl sm:text-4xl font-extrabold leading-tight break-words" style={{ color: 'var(--text-primary)' }}>
            {agent.displayName}
          </h2>
          {meta && (
            <div className="mt-1.5 text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5" style={{ color: 'var(--text-secondary)' }}>
              <span>{releaseEpisodeLabel(meta.releaseEpisode, lang)}</span>
              <span aria-hidden>•</span>
              <span dir="ltr" className="font-mono-code tabular-nums">{meta.releaseDate}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-6">
          {/* Abilities first: gameplay info is what visitors open an agent for */}
          {abilities.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <span>{isEn ? 'Abilities' : 'القدرات'}</span>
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
                      className={`min-h-[52px] p-2.5 rounded-md border flex items-center gap-2.5 text-start cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--brand-gold)] bg-[var(--bg-elevated)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-muted)] hover:bg-[var(--bg-muted)]'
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
                        <span className="w-8 h-8 shrink-0 rounded-md bg-[var(--bg-muted)] inline-flex items-center justify-center text-[var(--text-secondary)]">
                          <Shield className="w-4 h-4" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold text-[var(--text-secondary)] leading-tight">{slotInfo.label}</span>
                        <span className="block text-xs font-extrabold text-[var(--text-primary)] leading-snug break-words">{ab.displayName}</span>
                      </span>
                      {slotInfo.key && (
                        <kbd className="hidden sm:inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded border border-[var(--border-subtle)] text-[11px] font-mono-code font-bold text-[var(--text-secondary)]">
                          {slotInfo.key}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
              {currentAbility && currentSlot && (
                <div className="p-4 rounded-md bg-[var(--bg-muted)] space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    {currentSlot.key && (
                      <kbd className="inline-flex h-6 min-w-6 px-1.5 items-center justify-center rounded border text-[11px] font-mono-code font-bold" style={{ borderColor: 'var(--brand-gold)', color: 'var(--brand-gold)' }}>
                        {currentSlot.key}
                      </kbd>
                    )}
                    <span className="text-[11px] font-extrabold text-[var(--text-secondary)]">{currentSlot.label}</span>
                    <span className="text-[var(--text-secondary)]">•</span>
                    <span className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>{currentAbility.displayName}</span>
                  </div>
                  <div className="space-y-2">
                    {abilityParagraphs(currentAbility.description).map((paragraph, idx) => (
                      <p key={idx} dir="auto" className="text-[13px] sm:text-sm leading-7" style={{ color: 'var(--text-secondary)' }}>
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
            <section className="space-y-3 pt-5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <span>{isEn ? 'Loadout & lineups' : 'التسليح واللاين-أبس'}</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-md bg-[var(--bg-muted)]">
                  <div className="text-[var(--text-secondary)]">{isEn ? 'Pistol' : 'مسدس'}</div>
                  <div className="font-bold text-[var(--text-primary)] mt-1">{matchedSetup.weaponLoadout.pistol}</div>
                </div>
                <div className="p-3 rounded-md bg-[var(--bg-muted)]">
                  <div className="text-[var(--text-secondary)]">{isEn ? 'Eco' : 'إيكو'}</div>
                  <div className="font-bold mt-1" style={{ color: 'var(--text-primary)' }}>{matchedSetup.weaponLoadout.eco}</div>
                </div>
                <div className="p-3 rounded-md bg-[var(--bg-muted)]">
                  <div className="text-[var(--text-secondary)]">{isEn ? 'Full Buy' : 'فُل باي'}</div>
                  <div className="font-bold mt-1" style={{ color: 'var(--text-primary)' }}>{matchedSetup.weaponLoadout.fullBuy}</div>
                </div>
              </div>
              <div className="space-y-2">
                {matchedSetup.lineups.map((ln, idx) => (
                  <div key={idx} className="p-3.5 rounded-md bg-[var(--bg-muted)]">
                    <div className="text-xs font-bold mb-1" style={{ color: 'var(--text-secondary)' }}>
                      {ln.map} • {ln.site} ({ln.side})
                    </div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">
                      {isEn ? ln.titleEn : ln.titleAr}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {isEn ? ln.descriptionEn : ln.descriptionAr}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Biography */}
          <section className="space-y-2.5 pt-5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <span>{isEn ? 'Biography' : 'القصة'}</span>
            </h3>
            <p
              dir="auto"
              className="text-[13px] sm:text-sm text-[var(--text-secondary)] leading-7 bg-[var(--bg-muted)] p-4 rounded-md"
            >
              {agent.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`قصة ${agent.displayName} فالورانت`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-md bg-[var(--bg-muted)] hover:bg-white/[0.12] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5"
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Search Arabic Lore' : `بحث: قصة ${agent.displayName} بالعربي`}</span>
              </a>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${agent.displayName} valorant lore story`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-md bg-[var(--bg-muted)] hover:bg-white/[0.12] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5"
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Search English Lore' : `بحث: ${agent.displayName} Lore EN`}</span>
              </a>
            </div>
          </section>

          {/* Video Guides (zero-preload until clicked) */}
          <section className="space-y-3 pt-5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <h3 className="text-sm font-extrabold text-[var(--text-primary)] flex items-center gap-2">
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
                    accentColor="var(--brand-gold)"
                    accentTextColor="var(--game-val-text)"
                    lang={lang}
                  />
                )}
                {videos.en && (
                  <LazyYouTubePlayer
                    key={`${agent.uuid}-en`}
                    videoId={videos.en.videoId}
                    title={isEn ? videos.en.titleEn : videos.en.titleAr}
                    badgeText={isEn ? 'English Pro Guide' : 'شرح إنجليزي'}
                    accentColor="var(--brand-gold)"
                    accentTextColor="var(--brand-gold)"
                    lang={lang}
                  />
                )}
              </div>
            )}
            <div
              className="p-3.5 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <span className="text-[11px] sm:text-xs font-bold text-[var(--text-secondary)]">
                {isEn ? 'More guides on YouTube' : 'شروحات أكتر على يوتيوب'}
              </span>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`شرح ${agent.displayName} فالورانت`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-md bg-[var(--bg-muted)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'YouTube AR' : 'شرح عربي على يوتيوب'}</span>
                </a>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${agent.displayName} valorant pro guide lineups`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-md bg-[var(--bg-muted)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'YouTube EN' : 'شرح إنجليزي على يوتيوب'}</span>
                </a>
              </div>
            </div>
          </section>
        </div>
    </section>
  );
};
