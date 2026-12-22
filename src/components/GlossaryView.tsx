import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { GLOSSARY, GLOSSARY_CATEGORIES, searchGlossary, type GlossaryCategory } from '../data/glossary';
import type { Lang } from '../types';

interface GlossaryViewProps {
  lang: Lang;
}

// خانة المصطلحات: كل مصطلح في سطر، الاسم الإنجليزي زي ما الناس بتكتبه، والشرح
// العربي تحته. البحث بيشتغل عربي وإنجليزي.
export const GlossaryView: React.FC<GlossaryViewProps> = ({ lang }) => {
  const ar = lang !== 'en';
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');

  const results = useMemo(() => {
    const searched = searchGlossary(query);
    return category === 'all' ? searched : searched.filter((t) => t.category === category);
  }, [query, category]);

  const grouped = useMemo(
    () =>
      GLOSSARY_CATEGORIES.map((c) => ({
        ...c,
        terms: results.filter((t) => t.category === c.id),
      })).filter((g) => g.terms.length > 0),
    [results]
  );

  return (
    <div className="page-wrap page-stack pb-16">
      <header className="pt-6 sm:pt-8">
        <h1 style={{ color: 'var(--text-primary)' }}>
          {ar ? 'المصطلحات' : 'Glossary'}
        </h1>
        <p className="mt-2 text-sm max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? 'كل مصطلح هتشوفه في البطولات وفي الشات، مشروح بالعربي في سطرين. اكتب أي كلمة واقرأ معناها.'
            : 'Every term you meet in the broadcasts and in chat, explained in two lines. Type a word and read what it means.'}
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className="flex flex-1 items-center gap-2 rounded-lg border px-3 py-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? 'دوّر على مصطلح…' : 'Search a term…'}
            aria-label={ar ? 'بحث في المصطلحات' : 'Search the glossary'}
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={ar ? 'مسح البحث' : 'Clear search'}
              className="shrink-0 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {[{ id: 'all' as const, ar: 'الكل', en: 'All' }, ...GLOSSARY_CATEGORIES].map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className="cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors"
                style={{
                  borderColor: active ? 'var(--accent-blue)' : 'var(--border-subtle)',
                  color: active ? 'var(--accent-blue)' : 'var(--text-secondary)',
                  backgroundColor: active ? 'rgba(56, 189, 248, 0.10)' : 'transparent',
                }}
              >
                {ar ? c.ar : c.en}
              </button>
            );
          })}
        </div>
      </div>

      {grouped.length === 0 ? (
        <p className="py-12 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'مفيش مصطلح بالاسم ده. جرّب كلمة أقصر.' : 'No term matches that. Try a shorter word.'}
        </p>
      ) : (
        grouped.map((group) => (
          <section key={group.id}>
            <div className="section-head">
              <h2 className="section-head__title">{ar ? group.ar : group.en}</h2>
            </div>
            <div className="divide-y rounded-lg border" style={{ borderColor: 'var(--border-subtle)' }}>
              {group.terms.map((t) => (
                <article key={t.id} id={t.id} className="px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <bdi dir="ltr" className="font-display text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      {t.term}
                    </bdi>
                    {ar && t.ar && (
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                        {t.ar}
                      </span>
                    )}
                    {(t.category === 'valorant' || t.category === 'ingame') && (
                      <span
                        className="rounded-full border px-2 py-0.5 text-[10px] font-bold"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                      >
                        {t.category === 'valorant' ? 'VALORANT' : 'LoL PC / Wild Rift'}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {ar ? t.short : t.shortEn}
                  </p>
                  {(ar ? t.detail : t.detailEn) && (
                    <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {ar ? t.detail : t.detailEn}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))
      )}

      <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
        {ar
          ? `${GLOSSARY.length} مصطلح. لو فيه كلمة شفتها ومش موجودة، ابعتلنا وهي هتتضاف.`
          : `${GLOSSARY.length} terms. If you meet a word that is not here, send it in and it gets added.`}
      </p>
    </div>
  );
};
