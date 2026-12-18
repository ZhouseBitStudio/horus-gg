import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import type { Lang } from '../types';

interface NewsResultsViewProps {
  lang: Lang;
}

export const NewsResultsView: React.FC<NewsResultsViewProps> = ({ lang }) => {
  const rtl = lang !== 'en';
  const BackIcon = rtl ? ChevronRight : ChevronLeft;
  const ForwardIcon = rtl ? ChevronLeft : ChevronRight;
  const entries = useMemo(() => TOURNAMENTS_DATA
    .filter((t) => !t.teamAchievement && (t.finalDate || t.matches?.length))
    .flatMap((t) => {
      // The final, not the first recorded win: prefer a Final stage, then the
      // latest dated decided match.
      const decided = (t.matches || []).filter((m) => m.winnerIndex && m.score1 !== undefined && m.score2 !== undefined);
      const finalMatch = [...decided].sort((a, b) => {
        const finalRank = (m: typeof a) => (/final/i.test(m.stageEn) ? 0 : 1);
        return finalRank(a) - finalRank(b) || b.date.localeCompare(a.date);
      })[0];
      const date = finalMatch?.date || t.finalDate || t.windowEnd || t.windowStart;
      if (!date) return [];
      return [{
        id: t.id,
        date,
        title: rtl ? t.nameAr : t.nameEn,
        result: finalMatch
          ? `${finalMatch.team1} ${finalMatch.score1}–${finalMatch.score2} ${finalMatch.team2}`
          : t.score ? `${t.winner} ${t.score.replace(/\s*-\s*/, '–')} ${t.runnerUp || ''}`.trim() : (rtl ? `البطل: ${t.winner}` : `Winner: ${t.winner}`),
        note: rtl ? t.notesAr : t.notesEn,
        href: finalMatch && t.officialSourceUrl?.includes('youtube.com/watch?v=')
          ? `/match/${t.id}/${finalMatch.id}`
          : `/esports/tournaments/${t.game}/${t.id}`,
      }];
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    // News is what already happened, once: drop future-dated rows and exact
    // duplicate results recorded under two tournament ids.
    .filter((entry, index, all) => {
      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
      if (entry.date > today) return false;
      const key = `${entry.date}|${entry.result.toLowerCase()}`;
      return all.findIndex((other) => `${other.date}|${other.result.toLowerCase()}` === key) === index;
    }), [rtl]);

  const grouped = entries.reduce<Record<string, typeof entries>>((groups, entry) => {
    (groups[entry.date] ||= []).push(entry);
    return groups;
  }, {});

  return (
    <div className="page-wrap py-8 sm:py-10 space-y-8" dir={rtl ? 'rtl' : 'ltr'}>
      <a href="/esports/tournaments/all" className="hg-btn-quiet">
        <BackIcon className="h-4 w-4" />{rtl ? 'البطولات' : 'Tournaments'}
      </a>
      <header className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <h1>{rtl ? 'أخبار ونتائج البطولات' : 'Tournament news and results'}</h1>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'آخر النتائج المسجلة عندنا، مرتبة من الأحدث للأقدم حسب تاريخ النهائي.' : 'The latest results we have on record, newest final first.'}</p>
      </header>
      {Object.entries(grouped).map(([date, items]) => (
        <section key={date} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            
            <time dateTime={date}>{new Intl.DateTimeFormat(rtl ? 'ar-EG-u-nu-latn' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`))}</time>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <a key={item.id} href={item.href} className="hg-card block p-4 sm:p-5 transition-colors hover:border-[var(--brand-gold)] hover:bg-[var(--bg-elevated)]">
                <div className="text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{item.title}</div>
                <p className="mt-3 text-base font-bold" dir="auto">{item.result}</p>
                <p className="mt-2 line-clamp-3 text-sm leading-6" style={{ color: 'var(--text-secondary)' }} dir="auto">{item.note}</p>
                <span className="mt-3 inline-flex min-h-[40px] items-center text-xs font-bold" style={{ color: 'var(--brand-gold)' }}>{rtl ? 'تفاصيل البطولة' : 'Tournament details'} <ForwardIcon className="ms-1 h-3.5 w-3.5" /></span>
              </a>
            ))}
          </div>
        </section>
      ))}
      {entries.length === 0 && <div className="hg-card p-6 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'لسه مفيش نتائج مؤرخة مسجلة عندنا.' : 'No dated results are on record yet.'}</div>}
    </div>
  );
};
