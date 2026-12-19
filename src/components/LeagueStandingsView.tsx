import React, { useEffect, useState } from 'react';
import { TOURNAMENT_API_MAP } from '../data/tournamentApiMap';
import { TournamentLiveDetail } from './TournamentLiveDetail';
import type { Lang } from '../types';
import { navigateRoute } from '../utils/navigation';

const LEAGUES = [
  { id: 'lol-lck-2026', key: 'lck', ar: 'LCK · كوريا', en: 'LCK · Korea' },
  { id: 'lol-lec-2026', key: 'lec', ar: 'LEC · أوروبا والشرق الأوسط', en: 'LEC · EMEA' },
  { id: 'lol-lpl-2026', key: 'lpl', ar: 'LPL · الصين', en: 'LPL · China' },
  { id: 'lol-al-2026', key: 'mena', ar: 'الدوري العربي · MENA', en: 'Arabian League · MENA' },
] as const;

type LeagueKey = (typeof LEAGUES)[number]['key'];

const leagueFromRoute = (): LeagueKey => {
  const routeKey = window.location.pathname.split('/')[2];
  return LEAGUES.find((league) => league.key === routeKey)?.key || 'lck';
};

export const LeagueStandingsView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const rtl = lang !== 'en';
  const [active, setActive] = useState<LeagueKey>(leagueFromRoute);
  const league = LEAGUES.find((item) => item.key === active) || LEAGUES[0];

  // Back/forward must move the tab with the URL, not leave the old league open.
  useEffect(() => {
    const sync = () => setActive(leagueFromRoute());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const selectLeague = (key: LeagueKey) => {
    setActive(key);
    navigateRoute(`/standings/${key}`);
  };

  return (
    <main className="page-wrap py-8 sm:py-10 space-y-6" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <h1>{rtl ? 'ترتيب الدوريات' : 'League standings'}</h1>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {rtl
            ? 'ترتيب الفرق ونتائجها زي ما المصدر الرسمي ناشرها، دوري دوري.'
            : 'Team standings and results as published by the official source, league by league.'}
        </p>
      </header>
      <nav className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" aria-label={rtl ? 'اختيار الدوري' : 'Choose a league'}>
        {LEAGUES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => selectLeague(item.key)}
            aria-pressed={active === item.key}
            className="hg-chip min-h-[40px] shrink-0 px-4 text-sm"
          >
            {rtl ? item.ar : item.en}
          </button>
        ))}
      </nav>
      <section className="hg-card p-4 sm:p-6 space-y-4 min-w-0">
        <h2 className="hg-section-title">{rtl ? league.ar : league.en}</h2>
        <TournamentLiveDetail descriptor={TOURNAMENT_API_MAP[league.id]} lang={lang} gameColor="var(--brand-gold)" />
      </section>
    </main>
  );
};
