import React, { useEffect, useState } from 'react';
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
  const [routeKeyState, setRouteKeyState] = useState(routeKey);
  const league = LEAGUES.find((item) => item.key === active) || LEAGUES[0];
  const badSlug = Boolean(routeKeyState) && !LEAGUES.some((item) => item.key === routeKeyState);

  useEffect(() => {
    const sync = () => {
      const key = window.location.pathname.split('/')[2];
      setRouteKeyState(key);
      const found = LEAGUES.find((item) => item.key === key);
      if (found) setActive(found.key);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const selectLeague = (key: typeof LEAGUES[number]['key']) => {
    setActive(key);
    setRouteKeyState(key);
    navigateRoute(`/standings/${key}`);
  };

  return (
    <main className="page-wrap py-8 sm:py-10 space-y-6" dir={rtl ? 'rtl' : 'ltr'}>
      <header className="page-head" style={{ paddingTop: 0 }}>
        <div className="ed-kicker">
          <BarChart3 className="h-4 w-4" />
          <span>{rtl ? 'جداول الدوري — لول بي سي' : 'League tables — LoL PC'}</span>
        </div>
        <h1 className="page-head__title">{rtl ? 'ترتيب دوريات لول بي سي' : 'LoL PC League Standings'}</h1>
        <p className="page-head__deck">{rtl ? 'الترتيب والنتائج من بيانات البطولة المنشورة.' : 'Standings and results from the published tournament feed.'}</p>
      </header>
      <nav className="flex gap-4 overflow-x-auto border-b" style={{ borderColor: 'var(--border-subtle)' }} aria-label={rtl ? 'اختيار الدوري' : 'Choose a league'}>
        {LEAGUES.map((item) => (
          <button key={item.key} type="button" onClick={() => selectLeague(item.key)} aria-pressed={active === item.key} className="ed-tab shrink-0">
            {rtl ? item.ar : item.en}
          </button>
        ))}
      </nav>
      {badSlug ? (
        <section className="ui-panel p-6 text-center space-y-3">
          <h2>{rtl ? 'الدوري مش موجود' : 'League not found'}</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{rtl ? 'اختر دوري من اللي فوق عشان تشوف ترتيبه.' : 'Pick a league above to see its standings.'}</p>
        </section>
      ) : (
        <section className="ui-panel space-y-4">
          <h2>{rtl ? league.ar : league.en} — {rtl ? 'لول بي سي' : 'LoL PC'}</h2>
          <TournamentLiveDetail descriptor={TOURNAMENT_API_MAP[league.id]} lang={lang} gameColor="var(--brand-gold)" />
        </section>
      )}
    </main>
  );
};
