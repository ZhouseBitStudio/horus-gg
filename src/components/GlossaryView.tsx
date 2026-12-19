import React, { useEffect, useMemo, useState } from 'react';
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

  // /glossary/<term> lands on that term.
  useEffect(() => {
    const slug = window.location.pathname.match(/^\/glossary\/([a-z0-9-]+)\/?$/i)?.[1];
    if (slug) document.getElementById(slug)?.scrollIntoView({ block: 'start' });
  }, []);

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
      <header className="page-head" style={{ paddingTop: 0 }}>
        <div className="ed-kicker">{ar ? 'قاموس اللاعبين' : 'Player dictionary'}</div>
        <h1 className="page-head__title">
          {ar ? 'المصطلحات' : 'Glossary'}
        </h1>
        <p className="page-head__deck">
          {ar
            ? 'كل مصطلح يظهر في البطولات وفي المحادثات، مشروح بالعربية في سطرين. اكتب أي كلمة واقرأ معناها.'
            : 'Every term you meet in the broadcasts and in chat, explained in two lines. Type a word and read what it means.'}
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          className="flex flex-1 items-center gap-2 border px-3 py-2"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--r-md)' }}
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-secondary)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? 'ابحث عن مصطلح…' : 'Search a term…'}
            aria-label={ar ? 'بحث في المصطلحات' : 'Search the glossary'}
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={ar ? 'مسح البحث' : 'Clear search'}
              className="shrink-0 cursor-pointer min-h-11 min-w-11 flex items-center justify-center"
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
                className="cursor-pointer border px-3 min-h-11 text-xs font-bold transition-colors"
                style={{
                  borderRadius: 'var(--r-sm)',
                  borderColor: active ? 'var(--brand-gold)' : 'var(--border-subtle)',
                  color: active ? 'var(--on-brand)' : 'var(--text-secondary)',
                  backgroundColor: active ? 'var(--brand-gold)' : 'transparent',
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
          {ar ? 'لا يوجد مصطلح بهذا الاسم. جرّب كلمة أقصر.' : 'No term matches that. Try a shorter word.'}
        </p>
      ) : (
        grouped.map((group) => (
          <section key={group.id}>
            <div className="section-head">
              <h2 className="section-head__title">{ar ? group.ar : group.en}</h2>
            </div>
            <div className="divide-y border" style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-surface)' }}>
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
                    <span className="rounded-full border px-2 py-0.5 text-[10px] font-extrabold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      {!t.games
                        ? ar ? 'كل الألعاب' : 'All games'
                        : t.games.map((g) => (g === 'wild-rift' ? (ar ? 'وايلد ريفت' : 'Wild Rift') : g === 'lol-pc' ? (ar ? 'لول بي سي' : 'LoL PC') : ar ? 'فالورانت' : 'Valorant')).join(' · ')}
                    </span>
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
          ? `${GLOSSARY.length} مصطلحاً. إذا صادفت كلمة غير موجودة، أرسلها إلينا وستُضاف.`
          : `${GLOSSARY.length} terms. If you meet a word that is not here, send it in and it gets added.`}
      </p>
    </div>
  );
};
