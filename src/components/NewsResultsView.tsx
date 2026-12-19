import React, { useMemo } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import type { Lang } from '../types';

interface NewsResultsViewProps {
  lang: Lang;
}

export const NewsResultsView: React.FC<NewsResultsViewProps> = ({ lang }) => {
  const rtl = lang !== 'en';
  const BackIcon = rtl ? ChevronRight : ChevronLeft;
  const entries = useMemo(() => TOURNAMENTS_DATA
    .filter((t) => !t.teamAchievement && (t.finalDate || t.matches?.length))
    .flatMap((t) => {
      const finalMatch = t.matches?.find((m) => m.winnerIndex && m.score1 !== undefined && m.score2 !== undefined);
      const date = finalMatch?.date || t.finalDate || t.windowEnd || t.windowStart;
      if (!date) return [];
      return [{
        id: t.id,
        date,
        title: rtl ? t.nameAr : t.nameEn,
        result: finalMatch
          ? `${finalMatch.team1} ${finalMatch.score1}–${finalMatch.score2} ${finalMatch.team2}`
          : t.score ? `${t.winner} ${t.score} ${t.runnerUp || ''}`.trim() : (rtl ? `البطل: ${t.winner}` : `Winner: ${t.winner}`),
        note: rtl ? t.notesAr : t.notesEn,
        href: finalMatch && t.officialSourceUrl?.includes('youtube.com/watch?v=')
          ? `/match/${t.id}/${finalMatch.id}`
          : `/esports/tournaments/${t.game}/${t.id}`,
      }];
    })
    .sort((a, b) => b.date.localeCompare(a.date)), [rtl]);

  const grouped = entries.reduce<Record<string, typeof entries>>((groups, entry) => {
    (groups[entry.date] ||= []).push(entry);
    return groups;
  }, {});

  return (
    <div className="page-wrap py-8 sm:py-10 space-y-8" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="page-head" style={{ paddingTop: 0 }}>
        <div>
          <a href="/esports/tournaments/all" className="arrow-link">
            <BackIcon className="h-4 w-4" />{rtl ? 'البطولات' : 'Tournaments'}
          </a>
          <div className="ed-kicker mt-6">HORUS GG — {rtl ? 'الإيسبورتس' : 'ESPORTS'}</div>
          <h1 className="page-head__title">{rtl ? 'أخبار ونتائج البطولات' : 'Esports News & Results'}</h1>
          <p className="page-head__deck">{rtl ? 'نتائج موثقة من بيانات البطولات، مرتبة حسب تاريخ المباراة.' : 'Tournament results from the published competition data, grouped by match date.'}</p>
        </div>
      </header>
      {Object.entries(grouped).map(([date, items]) => (
        <section key={date} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--text-secondary)' }}>
            <CalendarDays className="h-4 w-4 text-[var(--amber-text)]" />
            <time dateTime={date}>{new Intl.DateTimeFormat(rtl ? 'ar-EG' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))}</time>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <a key={item.id} href={item.href} className="ed-card block p-4">
                <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--brand-gold)' }}><Trophy className="h-4 w-4" />{item.title}</div>
                <p className="mt-3 text-base font-bold" dir="auto">{item.result}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6" style={{ color: 'var(--text-secondary)' }} dir="auto">{item.note}</p>
                <span className="mt-3 inline-flex min-h-9 items-center text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{rtl ? 'تفاصيل البطولة' : 'Tournament details'} <BackIcon className="ms-1 h-3.5 w-3.5" /></span>
              </a>
            ))}
          </div>
        </section>
      ))}
      {entries.length === 0 && <div className="riot-panel p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'لا توجد نتائج مؤرخة متاحة حاليًا.' : 'No dated results are available yet.'}</div>}
    </div>
  );
};
