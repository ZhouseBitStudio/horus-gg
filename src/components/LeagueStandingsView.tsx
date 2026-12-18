import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { TOURNAMENT_API_MAP } from '../data/tournamentApiMap';
import { TournamentLiveDetail } from './TournamentLiveDetail';
import type { Lang } from '../types';
import { navigateRoute } from '../utils/navigation';

const LEAGUES = [
  { id: 'lol-lck-2026', key: 'lck', ar: 'LCK • كوريا', en: 'LCK • Korea' },
  { id: 'lol-lec-2026', key: 'lec', ar: 'LEC • أوروبا', en: 'LEC • EMEA' },
  { id: 'lol-lpl-2026', key: 'lpl', ar: 'LPL • الصين', en: 'LPL • China' },
  { id: 'lol-al-2026', key: 'mena', ar: 'الدوري العربي • MENA', en: 'Arabian League • MENA' },
] as const;

export const LeagueStandingsView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const rtl = lang !== 'en';
  const routeKey = window.location.pathname.split('/')[2];
  const [active, setActive] = useState(LEAGUES.find((league) => league.key === routeKey)?.key || 'lck');
  const league = LEAGUES.find((item) => item.key === active) || LEAGUES[0];

  const selectLeague = (key: typeof LEAGUES[number]['key']) => {
    setActive(key);
    navigateRoute(`/standings/${key}`);
  };

  return (
    <main className="page-wrap py-8 sm:py-10 space-y-6" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="riot-panel p-5 sm:p-7">
        <div className="flex items-center gap-3 text-[var(--amber-text)]"><BarChart3 className="h-5 w-5" /><span className="text-xs font-extrabold tracking-widest">LEAGUE TABLES</span></div>
        <h1 className="mt-3 text-2xl sm:text-3xl font-black">{rtl ? 'ترتيب الدوريات' : 'League Standings'}</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'الترتيب والنتائج من بيانات البطولة المنشورة.' : 'Standings and results from the published tournament feed.'}</p>
      </header>
      <nav className="flex gap-2 overflow-x-auto pb-1" aria-label={rtl ? 'اختيار الدوري' : 'Choose a league'}>
        {LEAGUES.map((item) => (
          <button key={item.key} type="button" onClick={() => selectLeague(item.key)} aria-pressed={active === item.key} className="min-h-11 shrink-0 rounded-full border px-4 text-sm font-extrabold" style={{ borderColor: active === item.key ? 'var(--brand-gold)' : 'var(--border-subtle)', background: active === item.key ? 'rgba(205,174,110,.15)' : 'var(--bg-surface)', color: active === item.key ? 'var(--brand-gold)' : 'var(--text-secondary)' }}>
            {rtl ? item.ar : item.en}
          </button>
        ))}
      </nav>
      <section className="riot-panel p-4 sm:p-6 space-y-4">
        <h2 className="text-lg font-black">{rtl ? league.ar : league.en}</h2>
        <TournamentLiveDetail descriptor={TOURNAMENT_API_MAP[league.id]} lang={lang} gameColor="#cdae6e" />
      </section>
    </main>
  );
};
