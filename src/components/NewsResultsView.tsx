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
    <div className="page-wrap py-8 sm:py-10 space-y-7" dir={rtl ? 'rtl' : 'ltr'}>
      <a href="/esports/tournaments/all" className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
        <BackIcon className="h-4 w-4" />{rtl ? 'البطولات' : 'Tournaments'}
      </a>
      <header className="riot-panel p-5 sm:p-7">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--amber-text)]">HORUS GG • ESPORTS</p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-black">{rtl ? 'أخبار ونتائج البطولات' : 'Esports News & Results'}</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'نتائج موثقة من بيانات البطولات، مرتبة حسب تاريخ المباراة.' : 'Tournament results from the published competition data, grouped by match date.'}</p>
      </header>
      {Object.entries(grouped).map(([date, items]) => (
        <section key={date} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--text-secondary)' }}>
            <CalendarDays className="h-4 w-4 text-[var(--amber-text)]" />
            <time dateTime={date}>{new Intl.DateTimeFormat(rtl ? 'ar-EG' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))}</time>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <a key={item.id} href={item.href} className="riot-panel block p-4 transition-colors hover:border-[var(--amber-text)]">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--amber-text)]"><Trophy className="h-4 w-4" />{item.title}</div>
                <p className="mt-3 text-base font-black" dir="auto">{item.result}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6" style={{ color: 'var(--text-secondary)' }} dir="auto">{item.note}</p>
                <span className="mt-3 inline-flex min-h-9 items-center text-xs font-extrabold text-[var(--amber-text)]">{rtl ? 'تفاصيل البطولة' : 'Tournament details'} <BackIcon className="ms-1 h-3.5 w-3.5" /></span>
              </a>
            ))}
          </div>
        </section>
      ))}
      {entries.length === 0 && <div className="riot-panel p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'لا توجد نتائج مؤرخة متاحة حاليًا.' : 'No dated results are available yet.'}</div>}
    </div>
  );
};
