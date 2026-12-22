import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { DragScrollRow } from './DragScrollRow';
import { matchesSearch } from '../utils/searchMatch';
import {
  LOL_RUNE_TREES,
  getLolRuneDesc,
  getLolRuneIcon,
  getLolRuneNameAr,
} from '../data/lolRunesData';
import {
  WILD_RIFT_RUNE_PATHS,
  getWrRuneChampionMap,
  getWrRuneDesc,
  getWrRuneIcon,
  getWrRuneNameAr,
  wrRuneMatchKey,
} from '../data/wildRiftRunesData';
import type { Lang } from '../types';

interface RuneTreeBrowserProps {
  lang: Lang;
  accent: string;
  accentText: string;
  game: 'lol-pc' | 'wild-rift';
  allChampions?: { id: string; name: string }[];
}

interface RuneTreeView {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  color: string;
  icon?: string;
  isKeystonePath?: boolean;
}

interface RuneItem {
  key: string;
  nameEn: string;
  nameAr: string;
  descAr: string;
  descEn: string;
  icon?: string;
  tree: RuneTreeView;
  isKeystone: boolean;
  slotLabelAr: string;
  slotLabelEn: string;
  champions?: string[];
}

interface RuneTreeGroup {
  tree: RuneTreeView;
  slots: { labelAr: string; labelEn: string; items: RuneItem[] }[];
}

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function buildLolGroups(): RuneTreeGroup[] {
  return LOL_RUNE_TREES.map((tree) => {
    const treeView: RuneTreeView = {
      id: tree.id,
      nameAr: tree.nameAr,
      nameEn: tree.nameEn,
      descAr: tree.descAr,
      descEn: tree.descEn,
      color: tree.color,
      icon: tree.icon,
    };
    return {
      tree: treeView,
      slots: tree.slots.map((slot, slotIndex) => ({
        labelAr: slot.labelAr,
        labelEn: slot.labelEn,
        items: slot.runes.map((name) => ({
          key: `${tree.id}:${norm(name)}`,
          nameEn: name,
          nameAr: getLolRuneNameAr(name),
          descAr: getLolRuneDesc(name, 'ar'),
          descEn: getLolRuneDesc(name, 'en'),
          icon: getLolRuneIcon(name) || tree.icon,
          tree: treeView,
          isKeystone: slotIndex === 0,
          slotLabelAr: slot.labelAr,
          slotLabelEn: slot.labelEn,
        })),
      })),
    };
  });
}

function buildWildRiftGroups(): RuneTreeGroup[] {
  const championMap = getWrRuneChampionMap();
  return WILD_RIFT_RUNE_PATHS.map((path) => {
    const treeView: RuneTreeView = {
      id: path.id,
      nameAr: path.nameAr,
      nameEn: path.nameEn,
      descAr: path.descAr,
      descEn: path.descEn,
      color: path.color,
      icon: path.icon,
      isKeystonePath: path.isKeystonePath,
    };
    return {
      tree: treeView,
      slots: path.slots.map((slot) => ({
        labelAr: slot.labelAr,
        labelEn: slot.labelEn,
        items: slot.runes.map((name) => ({
          key: `${path.id}:${wrRuneMatchKey(name)}`,
          nameEn: name,
          nameAr: getWrRuneNameAr(name),
          descAr: getWrRuneDesc(name, 'ar'),
          descEn: getWrRuneDesc(name, 'en'),
          icon: getWrRuneIcon(name),
          tree: treeView,
          isKeystone: Boolean(path.isKeystonePath),
          slotLabelAr: slot.labelAr,
          slotLabelEn: slot.labelEn,
          champions: championMap[wrRuneMatchKey(name)] || [],
        })),
      })),
    };
  });
}

/**
 * Clean LoL-PC-style Rune Browser:
 * Underline path tabs + compact hairline accordion rows.
 * Tapping any rune expands its explanation directly underneath it — no giant box wall,
 * no detached left sidebar, no sticky top panel.
 */
export const RuneTreeBrowser: React.FC<RuneTreeBrowserProps> = ({
  lang,
  accent,
  accentText,
  game,
  allChampions = [],
}) => {
  const ar = lang !== 'en';
  const groups = useMemo<RuneTreeGroup[]>(
    () => (game === 'wild-rift' ? buildWildRiftGroups() : buildLolGroups()),
    [game]
  );
  const trees = useMemo(() => groups.map((g) => g.tree), [groups]);

  const [selectedTreeId, setSelectedTreeId] = useState<string>(() => groups[0]?.tree.id || 'all');
  const [query, setQuery] = useState('');
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set());

  const champName = (id: string): string => {
    const found = allChampions.find((c) => c.id.toLowerCase() === id.toLowerCase());
    return found ? found.name : id;
  };

  const toggleRow = (key: string) => {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const matches = (r: RuneItem): boolean => {
    if (!query.trim()) return true;
    if (
      matchesSearch(r.nameEn, query) ||
      matchesSearch(r.nameAr, query) ||
      matchesSearch(r.descAr, query) ||
      matchesSearch(r.descEn, query)
    ) {
      return true;
    }
    return (r.champions || []).some((id) => matchesSearch(id, query) || matchesSearch(champName(id), query));
  };

  const isSearching = query.trim().length > 0;
  const visibleGroups = useMemo(
    () =>
      groups
        .filter((g) => isSearching || selectedTreeId === 'all' || g.tree.id === selectedTreeId)
        .map((g) => ({
          tree: g.tree,
          slots: g.slots
            .map((s) => ({ ...s, items: s.items.filter(matches) }))
            .filter((s) => s.items.length > 0),
        }))
        .filter((g) => g.slots.length > 0),
    [groups, selectedTreeId, query, isSearching, allChampions]
  );

  const allVisibleKeys = useMemo(
    () => visibleGroups.flatMap((g) => g.slots.flatMap((s) => s.items.map((r) => r.key))),
    [visibleGroups]
  );
  const allExpanded = allVisibleKeys.length > 0 && allVisibleKeys.every((k) => openKeys.has(k));

  const toggleAll = () => {
    if (allExpanded) setOpenKeys(new Set());
    else setOpenKeys(new Set(allVisibleKeys));
  };

  const title = ar
    ? game === 'wild-rift'
      ? 'الرونز — وايلد ريفت'
      : 'الرونز — ليج أوف ليجيندز'
    : game === 'wild-rift'
      ? 'Wild Rift Runes'
      : 'League of Legends Runes';

  const quickGuide = ar
    ? game === 'wild-rift'
      ? 'مفتاح واحد + 3 فرعية رئيسية + 1 ثانوية. اضغط على أي رونة لفتح شرحها تحتها.'
      : 'مسار رئيسي (مفتاح + 3 فرعية) + مسار ثانوي (2 فرعية). اضغط على أي رونة لفتح شرحها تحتها.'
    : game === 'wild-rift'
      ? '1 Keystone + 3 primary + 1 secondary. Click any rune to expand its effect inline.'
      : 'Primary (1 Keystone + 3 minor) + secondary (2 minor). Click any rune to expand its effect inline.';

  return (
    <div className="space-y-4">
      {/* Slim clean header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-black" style={{ color: 'var(--text-primary)' }}>
            {title}
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {quickGuide}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={ar ? 'بحث في الرونز' : 'Search runes'}
              placeholder={ar ? 'ابحث باسم الرونة أو تأثيرها...' : 'Search rune...'}
              className="w-full h-9 ps-8 pe-7 rounded-md border text-xs outline-none bg-transparent"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={ar ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-2 cursor-pointer"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {!isSearching && allVisibleKeys.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="h-9 px-3 rounded-md border text-[11px] font-bold whitespace-nowrap cursor-pointer hover:bg-white/[0.04] transition-colors"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {allExpanded ? (ar ? 'طي الكل' : 'Collapse') : (ar ? 'فتح الكل' : 'Expand')}
            </button>
          )}
        </div>
      </div>

      {/* LoL-client underline path tabs (no chunky pills/boxes) */}
      <DragScrollRow
        className="flex items-center gap-5 border-b"
        style={{ borderColor: 'var(--border-subtle)', scrollbarWidth: 'none' }}
      >
        {trees.map((tree) => {
          const active = !isSearching && selectedTreeId === tree.id;
          return (
            <button
              key={tree.id}
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTreeId(tree.id);
              }}
              aria-pressed={active}
              className="inline-flex items-center gap-2 pb-2.5 text-xs font-extrabold whitespace-nowrap border-b-2 cursor-pointer transition-colors"
              style={{
                borderColor: active ? tree.color : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {tree.icon ? (
                <img src={tree.icon} alt="" className="w-4 h-4 object-contain" />
              ) : null}
              <span>{ar ? tree.nameAr : tree.nameEn}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            setQuery('');
            setSelectedTreeId('all');
          }}
          aria-pressed={!isSearching && selectedTreeId === 'all'}
          className="pb-2.5 text-xs font-extrabold whitespace-nowrap border-b-2 cursor-pointer transition-colors"
          style={{
            borderColor: !isSearching && selectedTreeId === 'all' ? accent : 'transparent',
            color: !isSearching && selectedTreeId === 'all' ? accentText : 'var(--text-secondary)',
          }}
        >
          {ar ? 'الكل' : 'All'}
        </button>
      </DragScrollRow>

      {/* Clean hairline accordion list — zero bulky box clutter */}
      <div className="space-y-7">
        {visibleGroups.map((group) => {
          const tree = group.tree;
          return (
            <section key={tree.id} className="space-y-4">
              {(isSearching || selectedTreeId === 'all') && (
                <div className="flex items-center gap-2.5">
                  {tree.icon ? (
                    <img src={tree.icon} alt="" className="w-5 h-5 object-contain shrink-0" />
                  ) : null}
                  <h3 className="text-sm font-black" style={{ color: tree.color }}>
                    {ar ? tree.nameAr : tree.nameEn}
                  </h3>
                  <bdi dir="ltr" className="text-[11px] opacity-60" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? tree.nameEn : tree.nameAr}
                  </bdi>
                </div>
              )}

              {selectedTreeId === tree.id && !isSearching && (
                <p className="text-xs leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
                  {ar ? tree.descAr : tree.descEn}
                </p>
              )}

              {group.slots.map((slot) => (
                <div key={slot.labelEn} className="space-y-1">
                  <div
                    className="text-[11px] font-bold pb-1.5 border-b"
                    style={{ color: tree.color, borderColor: `${tree.color}35` }}
                  >
                    {ar ? slot.labelAr : slot.labelEn}
                  </div>
                  <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                    {slot.items.map((r) => {
                      const isOpen = isSearching || openKeys.has(r.key);
                      const desc = ar ? r.descAr || r.descEn : r.descEn || r.descAr;
                      const champs = r.champions || [];
                      return (
                        <div key={r.key}>
                          <button
                            type="button"
                            onClick={() => toggleRow(r.key)}
                            aria-expanded={isOpen}
                            className="w-full py-2.5 px-2 flex items-center justify-between gap-3 text-start cursor-pointer transition-colors hover:bg-white/[0.03] rounded-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`${r.isKeystone ? 'w-9 h-9' : 'w-8 h-8'} rounded-full shrink-0 flex items-center justify-center overflow-hidden border`}
                                style={{
                                  borderColor: isOpen ? tree.color : `${tree.color}55`,
                                  backgroundColor: `${tree.color}14`,
                                }}
                              >
                                {r.icon ? (
                                  <img
                                    src={r.icon}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-contain p-0.5"
                                  />
                                ) : (
                                  <span className="text-[10px] font-black">{r.nameEn.slice(0, 1)}</span>
                                )}
                              </span>
                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                                <span
                                  className="text-[13.5px] font-bold"
                                  style={{ color: isOpen ? '#fff' : 'var(--text-primary)' }}
                                >
                                  {ar ? r.nameAr : r.nameEn}
                                </span>
                                <bdi
                                  dir="ltr"
                                  className="text-[11px] font-medium"
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {ar ? r.nameEn : r.nameAr}
                                </bdi>
                              </div>
                            </div>

                            <ChevronDown
                              className={`w-4 h-4 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                              style={{ color: isOpen ? tree.color : 'var(--text-secondary)' }}
                            />
                          </button>

                          {isOpen && (
                            <div className="pb-3.5 ps-14 pe-4 space-y-2">
                              <p
                                className="text-[13px] leading-relaxed max-w-3xl"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {desc || (ar ? 'مفيش شرح متاح للرونة دي حالياً.' : 'No description available yet.')}
                              </p>
                              {game === 'wild-rift' && champs.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                                  <span className="font-bold" style={{ color: tree.color }}>
                                    {ar ? 'أبطال بيستخدموها:' : 'Used by:'}
                                  </span>
                                  {champs.slice(0, 8).map((id) => (
                                    <span key={id} style={{ color: 'var(--text-secondary)' }}>
                                      {champName(id)}
                                    </span>
                                  ))}
                                  {champs.length > 8 && (
                                    <span style={{ color: 'var(--text-secondary)' }}>+{champs.length - 8}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          );
        })}

        {visibleGroups.length === 0 && (
          <p className="py-10 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {ar ? 'مفيش رونز مطابقة للبحث.' : 'No runes match your search.'}
          </p>
        )}
      </div>
    </div>
  );
};
