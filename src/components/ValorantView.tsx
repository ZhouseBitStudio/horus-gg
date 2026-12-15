import React, { useMemo, useState } from 'react';
import { getRouteParts, navigateRoute, replaceRoute } from '../utils/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Check, Copy, Crosshair, History, Layers, Lightbulb, Loader2, Map as MapIcon, MapPin, Play, Search, Shield, Swords, X } from 'lucide-react';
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

function safeDecodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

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

  React.useEffect(() => {
    if (activeAgent) {
      const img = activeAgent.fullPortrait || activeAgent.displayIcon;
      window.dispatchEvent(
        new CustomEvent('horus-backdrop-change', {
          detail: {
            img,
            glow: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255, 70, 85, 0.28), transparent 68%)',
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
  const [selectedAbilityIdx, setSelectedAbilityIdx] = useState<number>(0);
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
      const found = weapons.find((w) => w.displayName.toLowerCase() === slug || w.uuid.toLowerCase() === slug);
      if (found) setActiveWeapon(found);
    }
  }, [weapons]);

  React.useEffect(() => {
    const onPop = () => {
      const parts = getRouteParts();
      if (parts[0] !== 'valorant') return;
      if (parts[1] === 'weapons' && parts[2]) {
        const slug = safeDecodeSegment(parts[2]).toLowerCase();
        const found = weapons.find((w) => w.displayName.toLowerCase() === slug || w.uuid.toLowerCase() === slug);
        setActiveWeapon(found || null);
      } else {
        setActiveWeapon(null);
        if (parts[1] === 'agents' || parts[1] === 'weapons' || parts[1] === 'maps' || parts[1] === 'tricks' || parts[1] === 'crosshairs' || parts[1] === 'patches') {
          setSubTab(parts[1]);
        }
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [weapons]);

  React.useEffect(() => {
    const parts = getRouteParts();
    if (parts[0] === 'valorant' && parts[1] === 'weapons' && parts[2]) return;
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
      if (q && !a.displayName.toLowerCase().includes(q)) return false;
      const roleTarget = lang !== 'en' ? VAL_ROLE_AR[roleFilter] || roleFilter : roleFilter;
      if (roleFilter !== 'all' && a.role?.displayName !== roleTarget) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (agentSort === 'az') return a.displayName.localeCompare(b.displayName);
      if (agentSort === 'role') return (a.role?.displayName || '').localeCompare(b.role?.displayName || '');
      const metaA = VALORANT_HISTORY_META[a.displayName]?.releaseDate;
      const metaB = VALORANT_HISTORY_META[b.displayName]?.releaseDate;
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
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const matchedSetup = activeAgent
    ? curatedSetups.find((s) => s.agent.toLowerCase() === activeAgent.displayName.toLowerCase())
    : undefined;

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-black">
              {lang !== 'en'
                ? 'فالورانت — العملاء، الأسلحة، الخرائط، ومؤشرات التصويب'
                : 'Valorant — Agents, Weapons, Maps & Crosshairs'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'العملاء، القدرات، الأسلحة، الخرائط، وإعدادات التصويب.'
              : 'Agents, abilities, weapons, maps, and pro crosshair setups.'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 mt-3 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                navigateRoute('/esports/tournaments/valorant');
              }}
              className="horus-btn-chamfer inline-flex items-center gap-1.5 px-3.5 py-2 cursor-pointer"
              style={{
                backgroundColor: 'rgba(255, 70, 85, 0.14)',
                color: '#9b1c28',
                border: '1px solid rgba(255, 70, 85, 0.38)',
              }}
            >
              <HorusTournamentsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'بطولات وفرق VALORANT' : 'VALORANT Esports'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigateRoute('/streamers/valorant');
              }}
              className="horus-btn-angled inline-flex items-center gap-1.5 px-3.5 py-2 cursor-pointer border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <HorusCreatorsIcon className="w-4 h-4 shrink-0" />
              <span>{lang !== 'en' ? 'صناع محتوى VALORANT' : 'VALORANT Creators'}</span>
            </button>
          </div>
        </div>

        <DragScrollRow
          className="flex items-center gap-4 sm:gap-5 border-b w-full"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {[
            { id: 'agents', ar: `العملاء (${allAgents.length})`, en: `Agents (${allAgents.length})`, icon: <BookOpen className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'weapons', ar: `الأسلحة (${weapons.length})`, en: `Weapons (${weapons.length})`, icon: <Swords className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'maps', ar: `الخرائط (${maps.length})`, en: `Maps (${maps.length})`, icon: <MapIcon className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'tricks', ar: `الحيل (${tricks.length})`, en: `Tricks (${tricks.length})`, icon: <Lightbulb className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'crosshairs', ar: `التصويب (${crosshairs.length})`, en: `Crosshairs (${crosshairs.length})`, icon: <Crosshair className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'patches', ar: 'التحديثات', en: 'Patches', icon: <History className="w-3.5 h-3.5 shrink-0" /> },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className="pb-2.5 text-xs font-extrabold tracking-wide flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 transition-colors hover:text-[var(--text-primary)]"
                style={{
                  borderColor: active ? '#9b1c28' : 'transparent',
                  color: active ? '#9b1c28' : 'var(--text-secondary)',
                }}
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={localValSearch}
                onChange={(e) => setLocalValSearch(e.target.value)}
                placeholder={lang !== 'en' ? 'ابحث عن عميل بالاسم...' : 'Search agent by name...'}
                className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none bg-white/[0.04] text-white"
                style={{ borderColor: 'var(--border-subtle)' }}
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
                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  roleFilter === r
                    ? 'bg-[#9b1c28] text-white'
                    : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {r === 'all' ? (lang !== 'en' ? 'الكل' : 'All') : lang !== 'en' ? VAL_ROLE_AR[r] || r : r}
              </button>
            ))}
          </DragScrollRow>

          {loadingAgents ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 animate-spin text-[#9b1c28]" />
              <span className="text-sm">
                {lang !== 'en' ? 'جاري تحميل جميع عملاء فالورانت...' : 'Loading all Valorant agents...'}
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {filteredAgents.map((agent) => {
                const meta = VALORANT_HISTORY_META[agent.displayName];
                return (
                  <button
                    key={agent.uuid}
                    onClick={() => {
                      setSelectedAbilityIdx(0);
                      setActiveAgent(agent);
                    }}
                    className="group relative rounded-2xl overflow-hidden bg-[#0e1420] text-start transition-all cursor-pointer aspect-[3/4] shadow-lg hover:shadow-2xl hover:-translate-y-1"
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
                      <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-semibold text-slate-200">
                        {agent.role?.displayName}
                      </span>
                    </div>

                    <div className="absolute bottom-0 inset-x-0 p-3 z-10">
                      <div className="flex items-center justify-between gap-1">
                        <div className="font-extrabold text-base text-white break-words">{agent.displayName}</div>
                      </div>
                      {meta?.releaseEpisode && (
                        <div className="text-[10px] text-slate-400 mt-0.5">{meta.releaseEpisode}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* WEAPONS (Live from Valorant-API) */}
      {subTab === 'weapons' && (
        <div className="space-y-4">
          {loadingExtra && weapons.length === 0 ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-5 h-5 animate-spin text-[#9b1c28]" />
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
                    <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#9b1c28]/15 text-[#9b1c28]">
                      {activeWeapon.shopData?.cost ? `${activeWeapon.shopData.cost} Credits` : lang !== 'en' ? 'مجاني' : 'Free'}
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
                          <span className="text-[11px] font-extrabold uppercase text-[#9b1c28]">
                            {activeWeapon.shopData?.categoryText || activeWeapon.category.replace('EEquippableCategory::', '')}
                          </span>
                          <h2 className="text-2xl sm:text-3xl font-black">{activeWeapon.displayName}</h2>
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
                              <div className="text-xs font-black text-[#9b1c28]">
                                {dr.rangeStartMeters}m – {dr.rangeEndMeters}m
                              </div>
                              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                <div>
                                  <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'الرأس' : 'Head'}</div>
                                  <div className="font-black text-[#9b1c28]">{Math.round(dr.headDamage)}</div>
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
                  {skins.length > 0 && (
                    <div className="riot-card p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Layers className="w-5 h-5 text-[#9b1c28]" />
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
                            className="w-full py-2 ps-9 pe-3 rounded-full text-xs outline-none"
                            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                          />
                        </div>
                      </div>

                      {currentSkin && (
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
                                      className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors"
                                      style={{
                                        backgroundColor: selectedChromaIdx === idx ? '#0284c7' : 'var(--bg-muted)',
                                        color: selectedChromaIdx === idx ? '#ffffff' : 'var(--text-primary)',
                                      }}
                                    >
                                      {ch.swatch && <img loading="lazy" decoding="async" src={ch.swatch} alt={ch.displayName} className="w-4 h-4 rounded-full" />}
                                      <span>{ch.displayName.replace(currentSkin.displayName, '').trim() || `Variant ${idx + 1}`}</span>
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
                                          <span className="w-6 h-6 rounded-full bg-[#0284c7]/20 text-[#0284c7] font-black flex items-center justify-center text-[11px]">
                                            {idx + 1}
                                          </span>
                                          <div>
                                            <div className="font-bold">{lv.displayName}</div>
                                            {levelType && (
                                              <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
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
                                            className="px-3 py-1 rounded-full bg-[#9b1c28]/15 text-[#9b1c28] font-extrabold text-[11px] inline-flex items-center gap-1"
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
              {weapons
                .filter((w) => !q || w.displayName.toLowerCase().includes(q))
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
                          <div className="font-black text-base leading-5 line-clamp-2 min-h-10">{w.displayName}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {w.shopData?.categoryText || w.category.replace('EEquippableCategory::', '')}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#9b1c28]/15 text-[#9b1c28]">
                          {w.shopData?.cost ? `${w.shopData.cost} Credits` : lang !== 'en' ? 'مجاني' : 'Free'}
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
                            <div className="font-black text-[#9b1c28]">{firstRange ? Math.round(firstRange.headDamage) : '-'}</div>
                          </div>
                        </div>
                      )}

                      <div className="text-[11px] font-extrabold text-[#9b1c28]">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {maps
            .filter((m) => !q || m.displayName.toLowerCase().includes(q))
            .map((m) => (
              <div key={m.uuid} className="riot-card overflow-hidden flex flex-col justify-between">
                <div className="relative h-44 overflow-hidden">
                  <img src={m.listViewIcon || m.splash} alt={m.displayName} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f] via-transparent to-transparent" />
                  <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                    <div>
                      <div className="font-black text-lg text-white">{m.displayName}</div>
                      {m.tacticalDescription && (
                        <div className="text-xs font-bold text-[#c93845]">{m.tacticalDescription}</div>
                      )}
                    </div>
                    {m.coordinates && (
                      <span className="text-[10px] font-mono text-zinc-300 bg-black/50 px-2 py-0.5 rounded-full">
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
      )}

      {/* TRICKS */}
      {subTab === 'tricks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {tricks.map((t) => (
            <div key={t.id} className="riot-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#9b1c28]/15 text-xs font-bold text-[#c93845]">
                    {lang !== 'en' ? t.categoryAr : t.categoryEn}
                  </span>
                  <span className="text-xs text-slate-400">
                    {lang !== 'en' ? t.difficulty : t.difficultyEn}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-white">{lang !== 'en' ? t.titleAr : t.titleEn}</h3>
                <ol className="space-y-2 text-xs sm:text-sm text-slate-300">
                  {(lang !== 'en' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-display font-bold text-[#9b1c28]">0{idx + 1}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-500/10 text-xs text-emerald-300">
                <span className="font-bold">{lang !== 'en' ? 'تريكة المحترفين: ' : 'Pro Tip: '}</span>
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
            <div key={ch.id} className="riot-card p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-[#c93845] font-bold">{ch.player} • {ch.region}</div>
                  <h3 className="text-base font-extrabold text-white mt-0.5">{ch.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{lang !== 'en' ? ch.notesAr : ch.notesEn}</p>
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
                <code dir="ltr" className="flex-1 bg-[#070a10] rounded-xl px-3.5 py-2.5 text-[11px] text-slate-300 font-mono-code truncate text-left">
                  {ch.code}
                </code>
                <button
                  onClick={() => handleCopy(ch.id, ch.code)}
                  className="px-4 py-2.5 rounded-xl bg-[#9b1c28] hover:bg-[#7f1520] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiedId === ch.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === ch.id ? (lang !== 'en' ? 'اتنسخ!' : 'Copied!') : lang !== 'en' ? 'نسخ الكود' : 'Copy'}</span>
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
            <div key={p.id} className="riot-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#9b1c28]/20 text-[#c93845]">
                    {p.patch}
                  </span>
                  <span className="text-sm font-bold text-white">
                    {lang !== 'en' ? p.seasonAr : p.seasonEn}
                  </span>
                </div>
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {p.date}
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

      {/* FULL AGENT MODAL */}
      {activeAgent && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setActiveAgent(null)}
        >
          <div
            className="w-full max-w-4xl bg-[#0b101b] border border-white/10 rounded-2xl overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 shrink-0 bg-gradient-to-r from-[#9b1c28]/20 via-[#0e1420] to-[#0b101b] overflow-hidden flex items-end p-6">
              <img loading="lazy" decoding="async"
                src={activeAgent.fullPortrait || activeAgent.displayIcon}
                alt={activeAgent.displayName}
                className="absolute end-4 top-0 h-full object-contain opacity-90"
              />
              <button
                onClick={() => setActiveAgent(null)}
                className="absolute top-4 end-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative z-10 max-w-lg space-y-1">
                <span className="px-3 py-1 rounded-full bg-[#9b1c28]/25 text-[#c93845] text-xs font-bold">
                  {activeAgent.role?.displayName}
                </span>
                <h2 className="text-3xl font-black text-white">{activeAgent.displayName}</h2>
                {VALORANT_HISTORY_META[activeAgent.displayName] && (
                  <div className="text-xs text-slate-300">
                    {VALORANT_HISTORY_META[activeAgent.displayName].releaseEpisode} •{' '}
                    {VALORANT_HISTORY_META[activeAgent.displayName].releaseDate}
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              {/* Lore */}
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-white">
                  {lang !== 'en' ? 'قصة الإيجنت (Lore)' : 'Agent Biography'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-white/[0.03] p-4 rounded-xl">
                  {activeAgent.description}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`قصة ${activeAgent.displayName} فالورانت`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5"
                  >
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>{lang !== 'en' ? `بحث: قصة ${activeAgent.displayName} بالعربي` : 'Search Arabic Lore'}</span>
                  </a>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${activeAgent.displayName} valorant lore story`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-white inline-flex items-center gap-1.5"
                  >
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>{lang !== 'en' ? `بحث: ${activeAgent.displayName} Lore EN` : 'Search English Lore'}</span>
                  </a>
                </div>
              </div>

              {/* Video Guide Section (Zero-preload until clicked, Arabic & English) */}
              <div className="space-y-4">
                <div className="p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-muted)' }}>
                  <div className="text-xs font-extrabold text-[#c93845] flex items-center gap-1.5">
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    <span>{lang !== 'en' ? `فيديوهات شرح ${activeAgent.displayName}` : `${activeAgent.displayName} Video Guides`}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`شرح ${activeAgent.displayName} فالورانت`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                      <span>{lang !== 'en' ? 'بحث يوتيوب عربي' : 'YouTube AR'}</span>
                    </a>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${activeAgent.displayName} valorant pro guide lineups`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                      <span>{lang !== 'en' ? 'بحث يوتيوب إنجليزي' : 'YouTube EN'}</span>
                    </a>
                  </div>
                </div>

                {VALORANT_VIDEOS[activeAgent.displayName] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {VALORANT_VIDEOS[activeAgent.displayName].ar && (
                      <LazyYouTubePlayer
                        key={`${activeAgent.uuid}-ar`}
                        videoId={VALORANT_VIDEOS[activeAgent.displayName].ar!.videoId}
                        title={
                          lang !== 'en'
                            ? VALORANT_VIDEOS[activeAgent.displayName].ar!.titleAr
                            : VALORANT_VIDEOS[activeAgent.displayName].ar!.titleEn
                        }
                        badgeText={lang !== 'en' ? 'شرح عربي' : 'Arabic Guide'}
                        accentColor="#9b1c28"
                        lang={lang}
                      />
                    )}
                    {VALORANT_VIDEOS[activeAgent.displayName].en && (
                      <LazyYouTubePlayer
                        key={`${activeAgent.uuid}-en`}
                        videoId={VALORANT_VIDEOS[activeAgent.displayName].en!.videoId}
                        title={
                          lang !== 'en'
                            ? VALORANT_VIDEOS[activeAgent.displayName].en!.titleAr
                            : VALORANT_VIDEOS[activeAgent.displayName].en!.titleEn
                        }
                        badgeText="English Pro Guide"
                        accentColor="#0ac8b9"
                        lang={lang}
                      />
                    )}
                  </div>
                )}
              </div>

              {/* Abilities — Interactive Showcase */}
              {(() => {
                const activeAbilities = activeAgent.abilities.filter((ab) => ab.slot !== 'Passive');
                const currentAb = activeAbilities[selectedAbilityIdx] || activeAbilities[0];
                return (
                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#c93845]" />
                      <span>{lang !== 'en' ? 'شرح القدرات بالتفصيل (Abilities)' : 'Detailed Abilities Breakdown'}</span>
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {activeAbilities.map((ab, idx) => {
                        const active = selectedAbilityIdx === idx;
                        return (
                          <button
                            key={ab.slot}
                            type="button"
                            onClick={() => setSelectedAbilityIdx(idx)}
                            className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                              active ? 'border-[#9b1c28] bg-[#9b1c28]/15' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                            }`}
                          >
                            {ab.displayIcon && <img loading="lazy" decoding="async" src={ab.displayIcon} alt={ab.displayName} className="w-7 h-7" />}
                            <span className="text-xs font-bold text-white">{ab.displayName}</span>
                          </button>
                        );
                      })}
                    </div>
                    {currentAb && (
                      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5">
                        <div className="text-xs sm:text-sm font-extrabold text-[#c93845]">
                          {currentAb.slot} — {currentAb.displayName}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {currentAb.description.replace(/<[^>]+>/g, '')}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Curated Loadout & Lineups if available */}
              {matchedSetup && (
                <div className="space-y-4 pt-2 border-t border-white/[0.08]">
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#9b1c28]" />
                    <span>{lang !== 'en' ? 'التسليح واللاين أبس' : 'Loadout & Lineups'}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-slate-400">Pistol</div>
                      <div className="font-bold text-white mt-1">{matchedSetup.weaponLoadout.pistol}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-slate-400">Eco</div>
                      <div className="font-bold text-amber-300 mt-1">{matchedSetup.weaponLoadout.eco}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03]">
                      <div className="text-slate-400">Full Buy</div>
                      <div className="font-bold text-emerald-400 mt-1">{matchedSetup.weaponLoadout.fullBuy}</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {matchedSetup.lineups.map((ln, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white/[0.03]">
                        <div className="text-xs font-bold text-[#c93845] mb-1">
                          {ln.map} • {ln.site} ({ln.side})
                        </div>
                        <div className="text-sm font-bold text-white">
                          {lang !== 'en' ? ln.titleAr : ln.titleEn}
                        </div>
                        <p className="text-xs text-slate-300 mt-1">
                          {lang !== 'en' ? ln.descriptionAr : ln.descriptionEn}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
