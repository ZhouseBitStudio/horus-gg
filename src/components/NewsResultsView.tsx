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
      const decided = (t.matches || []).filter((m) => m.winnerIndex && m.score1 !== undefined && m.score2 !== undefined);
      const byLatestDate = [...decided].sort((a, b) => b.date.localeCompare(a.date));
      // The final is the النهائي stage match, not the first decided match in
      // the list; without one, fall back to the latest dated decided match.
      const finalMatch =
        byLatestDate.find((m) => m.stageAr.includes('النهائي') || m.stageAr.startsWith('نهائي')) || byLatestDate[0];
      const date = finalMatch?.date || t.finalDate || t.windowEnd || t.windowStart;
      if (!date) return [];
      return [{
        id: t.id,
        date,
        game: t.game,
        hasFinal: Boolean(finalMatch),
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
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>
                  <Trophy className="h-4 w-4 shrink-0" />
                  <span title={item.title}>{item.title}</span>
                  <span className="rounded-full border px-2 py-0.5 text-[10px] font-extrabold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    {item.game === 'wild-rift' ? (rtl ? 'وايلد ريفت' : 'Wild Rift') : item.game === 'lol-pc' ? (rtl ? 'لول بي سي' : 'LoL PC') : rtl ? 'فالورانت' : 'Valorant'}
                  </span>
                  {!item.hasFinal && (
                    <span className="rounded-full border px-2 py-0.5 text-[10px] font-extrabold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      {rtl ? 'بدون مباراة نهائية موثقة' : 'No documented final match'}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-base font-bold break-words" dir="auto" title={item.result}>{item.result}</p>
                <p className="mt-2 text-sm leading-6 break-words whitespace-normal" style={{ color: 'var(--text-secondary)' }} dir="auto">{item.note}</p>
                <span className="mt-3 inline-flex min-h-11 items-center text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{rtl ? 'تفاصيل البطولة' : 'Tournament details'} <BackIcon className="ms-1 h-3.5 w-3.5" /></span>
              </a>
            ))}
          </div>
        </section>
      ))}
      {entries.length === 0 && <div className="riot-panel p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'لا توجد نتائج مؤرخة متاحة حاليًا.' : 'No dated results are available yet.'}</div>}
    </div>
  );
};
