import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DragScrollRow } from './DragScrollRow';
import { getAllRunesCatalog, type RuneCatalogEntry, type RuneTreeMeta } from '../data/runeIcons';
import { matchesSearch } from '../utils/searchMatch';
import type { Lang } from '../types';

interface RuneTreeBrowserProps {
  lang: Lang;
  accent: string;
  accentText: string;
}

const RuneTile: React.FC<{
  rune: RuneCatalogEntry;
  ar: boolean;
  open: boolean;
  onToggle: () => void;
}> = ({ rune, ar, open, onToggle }) => {
  const desc = ar ? rune.descAr || rune.descEn : rune.descEn || rune.descAr;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`text-start rounded-xl border p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors hover:bg-[var(--bg-elevated)] ${
        open ? 'sm:col-span-2' : ''
      }`}
      style={{
        borderColor: open ? `${rune.tree.color}88` : 'var(--border-subtle)',
        background: open ? `linear-gradient(135deg, ${rune.tree.color}16, var(--bg-surface))` : 'var(--bg-surface)',
      }}
    >
      <span
        className="w-9 h-9 horus-icon-hex p-[1.5px] shrink-0 flex items-center justify-center"
        style={{ backgroundColor: `${rune.tree.color}99` }}
      >
        <img
          loading="lazy"
          decoding="async"
          src={rune.icon}
          alt=""
          className="w-full h-full horus-icon-hex object-cover"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-extrabold truncate" style={{ color: 'var(--text-primary)' }}>
          {ar ? rune.nameAr : rune.nameEn}
        </span>
        {desc ? (
          <span
            className={`block text-[10px] leading-relaxed ${open ? '' : 'line-clamp-2'}`}
            style={{ color: 'var(--text-secondary)' }}
          >
            {desc}
          </span>
        ) : (
          <span className="block text-[10px] italic" style={{ color: 'var(--text-secondary)' }}>
            {ar ? 'مفيش شرح متاح لسه' : 'No description yet'}
          </span>
        )}
      </span>
    </button>
  );
};

/**
 * Full rune trees for LoL PC: every path with its keystones and minor runes,
 * each rune expandable for its explanation. One layout that works down to
 * 360px (single column) and grows into columns on desktop.
 */
export const RuneTreeBrowser: React.FC<RuneTreeBrowserProps> = ({ lang, accent, accentText }) => {
  const ar = lang !== 'en';
  const allRunes = useMemo(() => getAllRunesCatalog(), []);
  const trees = useMemo(() => {
    const map = new Map<string, RuneTreeMeta>();
    for (const r of allRunes) if (!map.has(r.tree.id)) map.set(r.tree.id, r.tree);
    return [...map.values()];
  }, [allRunes]);
  const [treeFilter, setTreeFilter] = useState<'all' | string>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      allRunes.filter((r) => {
        if (treeFilter !== 'all' && r.tree.id !== treeFilter) return false;
        if (!query.trim()) return true;
        return (
          matchesSearch(r.nameEn, query) ||
          matchesSearch(r.nameAr, query) ||
          matchesSearch(r.descAr, query) ||
          matchesSearch(r.descEn, query)
        );
      }),
    [allRunes, treeFilter, query]
  );

  const visibleTrees = trees.filter((t) => treeFilter === 'all' || t.id === treeFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black" style={{ color: accentText }}>
            {ar ? 'شجرة الرونز والشرح الكامل' : 'Rune Trees & Full Explanations'}
          </h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {ar
              ? 'كل شجرة رونز لوحدها: المفاتيح (Keystones) والرونز الفرعية، ودوس على أي رونة تقرأ شرحها'
              : 'Each rune path with its keystones and minor runes; tap any rune for its explanation'}
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3" style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={ar ? 'ابحث باسم الرونة أو تأثيرها' : 'Search runes by name or effect'}
            placeholder={ar ? 'ابحث باسم الرونة أو تأثيرها...' : 'Search runes...'}
            className="w-full ps-9 pe-3 py-2 rounded-xl border text-xs font-medium"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {/* Path selector */}
      <DragScrollRow className="flex items-center gap-2 w-full" style={{ scrollbarWidth: 'none' }}>
        <button
          type="button"
          onClick={() => setTreeFilter('all')}
          className="px-3.5 py-2 rounded-full text-[11px] font-extrabold border whitespace-nowrap cursor-pointer transition-colors"
          style={{
            borderColor: treeFilter === 'all' ? accent : 'var(--border-subtle)',
            color: treeFilter === 'all' ? accentText : 'var(--text-secondary)',
            backgroundColor: treeFilter === 'all' ? `${accent}1a` : 'var(--bg-surface)',
          }}
        >
          {ar ? `كل الشجر (${allRunes.length})` : `All paths (${allRunes.length})`}
        </button>
        {trees.map((tree) => {
          const count = allRunes.filter((r) => r.tree.id === tree.id).length;
          const active = treeFilter === tree.id;
          return (
            <button
              key={tree.id}
              type="button"
              onClick={() => setTreeFilter(active ? 'all' : tree.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] font-extrabold border whitespace-nowrap cursor-pointer transition-colors"
              style={{
                borderColor: active ? tree.color : 'var(--border-subtle)',
                color: active ? tree.color : 'var(--text-secondary)',
                backgroundColor: active ? `${tree.color}1a` : 'var(--bg-surface)',
              }}
            >
              <img src={tree.icon} alt="" className="w-4 h-4 object-contain" />
              {ar ? tree.nameAr : tree.nameEn} ({count})
            </button>
          );
        })}
      </DragScrollRow>

      {visibleTrees.map((tree) => {
        const treeRunes = filtered.filter((r) => r.tree.id === tree.id);
        if (treeRunes.length === 0) return null;
        const keystones = treeRunes.filter((r) => r.isKeystone);
        const minors = treeRunes.filter((r) => !r.isKeystone);
        return (
          <section key={tree.id} className="rounded-2xl border overflow-hidden" style={{ borderColor: `${tree.color}55` }}>
            <header
              className="flex items-center gap-2.5 px-3.5 py-3"
              style={{ background: `linear-gradient(90deg, ${tree.color}26, transparent)`, borderBottom: `1px solid ${tree.color}33` }}
            >
              <img src={tree.icon} alt="" className="w-6 h-6 object-contain" />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-black">{ar ? tree.nameAr : tree.nameEn}</h3>
                <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {ar
                    ? `${keystones.length} مفاتيح • ${minors.length} رون فرعي`
                    : `${keystones.length} keystones • ${minors.length} minor runes`}
                </div>
              </div>
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: tree.color }} />
            </header>
            <div className="p-3 sm:p-4 space-y-4">
              {keystones.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5" style={{ color: 'var(--text-primary)' }}>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tree.color }} />
                    {ar ? 'الرونز الأساسية (Keystones)' : 'Keystones'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                    {keystones.map((r) => (
                      <RuneTile
                        key={r.key}
                        rune={r}
                        ar={ar}
                        open={expanded === r.key}
                        onToggle={() => setExpanded(expanded === r.key ? null : r.key)}
                      />
                    ))}
                  </div>
                </div>
              )}
              {minors.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                    {ar ? 'الرونز الفرعية' : 'Minor runes'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                    {minors.map((r) => (
                      <RuneTile
                        key={r.key}
                        rune={r}
                        ar={ar}
                        open={expanded === r.key}
                        onToggle={() => setExpanded(expanded === r.key ? null : r.key)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="py-12 text-center text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'مفيش رونز مطابقة للبحث.' : 'No runes match your search.'}
        </div>
      )}
    </div>
  );
};
