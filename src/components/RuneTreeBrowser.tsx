import React, { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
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

const RuneIconBubble: React.FC<{ rune: RuneItem; size: 'sm' | 'md' | 'lg' }> = ({ rune, size }) => {
  const dims =
    size === 'lg' ? 'w-16 h-16 text-xl' : size === 'md' ? 'w-11 h-11 text-sm' : 'w-8 h-8 text-[11px]';
  return (
    <span
      className={`${dims} shrink-0 flex items-center justify-center overflow-hidden`}
      style={{
        borderRadius: size === 'md' ? 14 : 12,
        background: `linear-gradient(145deg, ${rune.tree.color}55, var(--bg-muted))`,
        border: `1.5px solid ${rune.tree.color}`,
        color: 'var(--text-primary)',
        fontWeight: 900,
      }}
    >
      {rune.icon ? (
        <img
          loading="lazy"
          decoding="async"
          src={rune.icon}
          alt=""
          className="w-full h-full object-contain p-0.5"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        />
      ) : (
        <span aria-hidden="true">{(rune.nameEn || '?').slice(0, 1).toUpperCase()}</span>
      )}
    </span>
  );
};

const RuneDetail: React.FC<{
  rune: RuneItem;
  ar: boolean;
  game: 'lol-pc' | 'wild-rift';
  champName: (id: string) => string;
  accentText: string;
}> = ({ rune, ar, game, champName, accentText }) => {
  const desc = ar ? rune.descAr || rune.descEn : rune.descEn || rune.descAr;
  const champs = rune.champions || [];
  const keystoneTip =
    game === 'wild-rift'
      ? ar
        ? 'المفتاح هو أهم رونة في البيلد. تختار مفتاح واحد بس، وبعدها تضيف مسار رئيسي فيه 3 رونات فرعية ومسار ثانوي فيه رونة واحدة.'
        : 'The keystone is the core rune of a build. Pick one, then add a primary path (3 runes) and a secondary path (1 rune).'
      : ar
        ? 'المفتاح هو أقوى رونة في المسار؛ بتختار مفتاح واحد بس في البيلد، وهو اللي بيحدد أسلوبك في اللعب.'
        : 'A keystone is the strongest rune of its path; you pick exactly one per build.';
  const minorTip =
    game === 'wild-rift'
      ? ar
        ? 'الرونز الفرعية بتدعم المفتاح: بتختار رونة واحدة من كل صف في المسار الرئيسي، ورونة واحدة بس من المسار الثانوي.'
        : 'Minor runes support the keystone: pick one rune from each row of the primary path, and one from the secondary path.'
      : ar
        ? 'الرونات الفرعية بتدعم المفتاح: بتختار رونة من كل صف في المسار الرئيسي (3 رونات فرعية)، ورونتين فرعيتين من المسار الثانوي.'
        : 'Minor runes support the keystone: pick one from each row of the primary path (3 runes) and two from the secondary path.';

  return (
    <div
      className="rounded-2xl border p-4 space-y-3.5"
      style={{
        borderColor: `${rune.tree.color}88`,
        background: `linear-gradient(160deg, ${rune.tree.color}20, var(--bg-surface) 55%)`,
      }}
    >
      <div className="flex items-center gap-3">
        <RuneIconBubble rune={rune} size="lg" />
        <div className="min-w-0">
          <div className="text-base font-black leading-tight" style={{ color: 'var(--text-primary)' }}>
            {ar ? rune.nameAr : rune.nameEn}
          </div>
          <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
            {ar ? rune.nameEn : rune.nameAr}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span
              className="px-2 py-0.5 rounded-full text-[9px] font-black border"
              style={{
                borderColor: `${rune.tree.color}88`,
                color: accentText,
                backgroundColor: `${rune.tree.color}1c`,
              }}
            >
              {rune.isKeystone
                ? ar
                  ? 'مفتاح (Keystone)'
                  : 'Keystone'
                : ar
                  ? 'رون فرعية'
                  : 'Minor rune'}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-[9px] font-black border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {ar ? rune.tree.nameAr : rune.tree.nameEn}
            </span>
          </div>
        </div>
      </div>

      <div>
        <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'إيه تأثيرها؟' : 'What does it do?'}
        </div>
        <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--text-primary)' }}>
          {desc || (ar ? 'مفيش شرح متاح للرونة دي لسه.' : 'No explanation is available for this rune yet.')}
        </p>
      </div>

      {game === 'wild-rift' && champs.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            {ar
              ? `${champs.length} بطل في وايلد ريفت بيستخدموها`
              : `${champs.length} Wild Rift champion${champs.length === 1 ? '' : 's'} use it`}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {champs.slice(0, 10).map((id) => (
              <span
                key={id}
                className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
              >
                {champName(id)}
              </span>
            ))}
            {champs.length > 10 && (
              <span className="text-[9px] font-bold self-center" style={{ color: 'var(--text-secondary)' }}>
                +{champs.length - 10}
              </span>
            )}
          </div>
        </div>
      )}

      <p
        className="text-[10px] leading-relaxed pt-2.5 border-t"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        {rune.isKeystone ? keystoneTip : minorTip}
      </p>
    </div>
  );
};

/**
 * Rune trees for both games, fully separated:
 * - LoL PC: the five official paths with their keystones and three rows of
 *   minor runes (generated from Riot's runesReforged data).
 * - Wild Rift: the Keystone pool plus its four minor paths (Domination,
 *   Precision, Resolve, Sorcery), with champion usage from Wild Rift builds.
 * Tapping any rune opens its full explanation in the detail panel.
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
  const allRunes = useMemo(() => groups.flatMap((g) => g.slots.flatMap((s) => s.items)), [groups]);

  const [treeFilter, setTreeFilter] = useState<'all' | string>('all');
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const champName = (id: string): string => {
    const found = allChampions.find((c) => c.id.toLowerCase() === id.toLowerCase());
    return found ? found.name : id;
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

  const visibleGroups = useMemo(
    () =>
      groups
        .filter((g) => treeFilter === 'all' || g.tree.id === treeFilter)
        .map((g) => ({
          tree: g.tree,
          slots: g.slots
            .map((s) => ({ ...s, items: s.items.filter(matches) }))
            .filter((s) => s.items.length > 0),
        }))
        .filter((g) => g.slots.length > 0),
    [groups, treeFilter, query, allChampions]
  );

  const visibleRunes = useMemo(
    () => visibleGroups.flatMap((g) => g.slots.flatMap((s) => s.items)),
    [visibleGroups]
  );

  // Keep a rune selected at all times: the last tapped one, or the first rune
  // currently visible (so the panel is never empty).
  const activeRune = visibleRunes.find((r) => r.key === selectedKey) || visibleRunes[0] || null;
  const activeKey = activeRune?.key || null;

  const title = ar
    ? game === 'wild-rift'
      ? 'شجرة الرونز في وايلد ريفت'
      : 'شجرة الرونز في ليج أوف ليجيندز'
    : game === 'wild-rift'
      ? 'Wild Rift Rune Trees'
      : 'League of Legends Rune Trees';

  const subtitle = ar
    ? game === 'wild-rift'
      ? 'المفاتيح (Keystones) لوحدها، وبعدها كل مسار من مسارات وايلد ريفت برونز صفوفه. اضغط على أي رونة تقرأ شرحها.'
      : 'كل مسار بروناته: المفاتيح في الأول، وبعدها 3 صفوف من الرونات الفرعية. اضغط على أي رونة تقرأ شرحها.'
    : game === 'wild-rift'
      ? 'The keystone pool first, then every Wild Rift path with its rune rows. Tap any rune to read its explanation.'
      : 'Each path with its keystones first, then three rows of minor runes. Tap any rune to read its explanation.';

  const quickGuide = ar
    ? game === 'wild-rift'
      ? 'إزاي البيلد بيتكوّن في وايلد ريفت؟ مفتاح واحد (Keystone) + مسار رئيسي فيه 3 رونات فرعية + مسار ثانوي فيه رونة واحدة.'
      : 'إزاي البيلد بيتكوّن في الكمبيوتر؟ مسار رئيسي فيه مفتاح واحد (Keystone) و3 رونات فرعية + مسار ثانوي فيه رونتين فرعيتين.'
    : game === 'wild-rift'
      ? 'How a Wild Rift build is made: one keystone + a primary path with 3 minor runes + a secondary path with 1 rune.'
      : 'How a PC build is made: a primary path with one keystone and 3 minor runes + a secondary path with 2 runes.';

  return (
    <div className="space-y-4 keep-round">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black" style={{ color: accentText }}>
            {title}
          </h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        </div>
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={
              ar
                ? game === 'wild-rift'
                  ? 'ابحث في رونز وايلد ريفت بالاسم أو التأثير أو البطل'
                  : 'ابحث في رونز ليج أوف ليجيندز بالاسم أو التأثير'
                : 'Search runes by name or effect'
            }
            placeholder={ar ? 'ابحث باسم الرونة أو تأثيرها...' : 'Search runes...'}
            className="w-full ps-9 pe-3 py-2 rounded-xl border text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {/* Plain-language guide: how a rune build is put together */}
      <div
        className="flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5"
        style={{ borderColor: `${accent}55`, backgroundColor: `${accent}12` }}
      >
        <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: accentText }} />
        <p className="text-[11px] sm:text-xs leading-relaxed font-semibold" style={{ color: 'var(--text-primary)' }}>
          {quickGuide}
        </p>
      </div>

      {/* Path selector */}
      <DragScrollRow className="flex items-center gap-2 w-full" style={{ scrollbarWidth: 'none' }}>
        <button
          type="button"
          onClick={() => setTreeFilter('all')}
          aria-pressed={treeFilter === 'all'}
          className="px-3.5 py-2 rounded-full text-[11px] font-extrabold border whitespace-nowrap cursor-pointer transition-colors"
          style={{
            borderColor: treeFilter === 'all' ? accent : 'var(--border-subtle)',
            color: treeFilter === 'all' ? accentText : 'var(--text-secondary)',
            backgroundColor: treeFilter === 'all' ? `${accent}1a` : 'var(--bg-surface)',
          }}
        >
          {ar ? `كل المسارات (${allRunes.length})` : `All paths (${allRunes.length})`}
        </button>
        {trees.map((tree) => {
          const count = allRunes.filter((r) => r.tree.id === tree.id).length;
          const active = treeFilter === tree.id;
          return (
            <button
              key={tree.id}
              type="button"
              onClick={() => setTreeFilter(active ? 'all' : tree.id)}
              aria-pressed={active}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] font-extrabold border whitespace-nowrap cursor-pointer transition-colors"
              style={{
                borderColor: active ? tree.color : 'var(--border-subtle)',
                color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: active ? `${tree.color}26` : 'var(--bg-surface)',
              }}
            >
              {tree.icon ? (
                <img src={tree.icon} alt="" className="w-4 h-4 object-contain" />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tree.color }} />
              )}
              {ar ? tree.nameAr : tree.nameEn} ({count})
            </button>
          );
        })}
      </DragScrollRow>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
        <div className="space-y-4 min-w-0">
          {/* Mobile / tablet detail panel (desktop shows it in the sticky aside) */}
          {activeRune && (
            <div className="lg:hidden sticky top-2 z-20 pb-1" style={{ backgroundColor: 'var(--bg-base)' }}>
              <RuneDetail rune={activeRune} ar={ar} game={game} champName={champName} accentText={accentText} />
            </div>
          )}

          {visibleGroups.map((group) => {
            const tree = group.tree;
            return (
              <section
                key={tree.id}
                className="rounded-2xl border overflow-hidden"
                style={{ borderColor: `${tree.color}55`, backgroundColor: 'var(--bg-surface)' }}
              >
                <header
                  className="flex items-start gap-3 px-3.5 py-3"
                  style={{
                    background: `linear-gradient(90deg, ${tree.color}24, transparent)`,
                    borderBottom: `1px solid ${tree.color}30`,
                  }}
                >
                  {tree.icon ? (
                    <img src={tree.icon} alt="" className="w-7 h-7 object-contain shrink-0 mt-0.5" />
                  ) : (
                    <span
                      className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: `${tree.color}26`, color: tree.color }}
                    >
                      <Sparkles className="w-4 h-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-black" style={{ color: 'var(--text-primary)' }}>
                        {ar ? tree.nameAr : tree.nameEn}
                      </h3>
                      <span
                        className="text-[9px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {ar ? tree.nameEn : tree.nameAr}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? tree.descAr : tree.descEn}
                    </p>
                  </div>
                </header>

                <div className="p-3 sm:p-4 space-y-4">
                  {group.slots.map((slot) => (
                    <div key={slot.labelEn} className="space-y-2">
                      <div
                        className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span className="w-4 h-[2px] rounded-full shrink-0" style={{ backgroundColor: 'rgba(205,174,110,0.8)' }} />
                        {ar ? slot.labelAr : slot.labelEn}
                      </div>
                      {slot.items[0]?.isKeystone ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
                          {slot.items.map((r) => {
                            const selected = r.key === activeKey;
                            return (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() => setSelectedKey(r.key)}
                                aria-pressed={selected}
                                title={ar ? r.nameAr : r.nameEn}
                                className="flex flex-col items-center text-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all hover:-translate-y-0.5"
                                style={{
                                  borderColor: selected ? tree.color : 'var(--border-subtle)',
                                  background: selected
                                    ? `linear-gradient(160deg, ${tree.color}2e, var(--bg-muted))`
                                    : 'var(--bg-muted)',
                                  boxShadow: selected ? `0 0 0 1px ${tree.color}55` : 'none',
                                }}
                              >
                                <RuneIconBubble rune={r} size="md" />
                                <span
                                  className="block text-[11px] font-extrabold leading-tight line-clamp-2"
                                  style={{ color: 'var(--text-primary)' }}
                                >
                                  {ar ? r.nameAr : r.nameEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                          {slot.items.map((r) => {
                            const selected = r.key === activeKey;
                            return (
                              <button
                                key={r.key}
                                type="button"
                                onClick={() => setSelectedKey(r.key)}
                                aria-pressed={selected}
                                title={ar ? r.nameAr : r.nameEn}
                                className="flex items-center gap-2.5 p-2 rounded-xl border text-start cursor-pointer transition-colors hover:bg-[var(--bg-elevated)]"
                                style={{
                                  borderColor: selected ? tree.color : 'var(--border-subtle)',
                                  backgroundColor: selected ? `${tree.color}20` : 'var(--bg-muted)',
                                }}
                              >
                                <RuneIconBubble rune={r} size="sm" />
                                <span
                                  className="min-w-0 flex-1 text-[11px] font-extrabold leading-tight line-clamp-2"
                                  style={{ color: 'var(--text-primary)' }}
                                >
                                  {ar ? r.nameAr : r.nameEn}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          {visibleRunes.length === 0 && (
            <div className="py-12 text-center text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'مفيش رونز مطابقة للبحث.' : 'No runes match your search.'}
            </div>
          )}
        </div>

        {/* Desktop sticky detail panel */}
        <aside className="hidden lg:block lg:sticky lg:top-24">
          {activeRune ? (
            <RuneDetail rune={activeRune} ar={ar} game={game} champName={champName} accentText={accentText} />
          ) : (
            <div
              className="rounded-2xl border p-5 text-center text-xs font-bold"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {ar ? 'اختار رونة من الشجرة عشان تقرأ شرحها.' : 'Pick a rune from the tree to read its explanation.'}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
