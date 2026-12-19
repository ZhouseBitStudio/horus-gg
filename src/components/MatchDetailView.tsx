import React from 'react';
import { ArrowRight, CalendarDays, Trophy } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import type { Lang } from '../types';

export const MatchDetailView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const rtl = lang !== 'en';
  const [, , tournamentId, matchId] = window.location.pathname.split('/');
  const tournament = TOURNAMENTS_DATA.find((item) => item.id === tournamentId);
  const match = tournament?.matches?.find((item) => item.id === matchId);
  if (!tournament || !match) {
    return (
      <div className="page-wrap py-16 text-center" dir={rtl ? 'rtl' : 'ltr'}>
        <h1 className="page-head__title">{rtl ? 'المباراة غير موجودة' : 'Match not found'}</h1>
        <a className="arrow-link mt-4 inline-flex" href="/news">
          {rtl ? 'العودة إلى الأخبار والنتائج' : 'Back to news & results'}
        </a>
      </div>
    );
  }
  const youtubeId = match.videoUrl?.match(/[?&]v=([\w-]{11})/)?.[1] || match.videoUrl?.match(/youtu\.be\/([\w-]{11})/)?.[1];
  const winner = match.winnerIndex === 1 ? match.team1 : match.winnerIndex === 2 ? match.team2 : null;
  const norm = (v: string) => v.trim().toLowerCase();
  const winnerIsPlaying = Boolean(tournament.winner) && [match.team1, match.team2].some((team) => norm(team) === norm(tournament.winner));
  const players = winnerIsPlaying ? tournament.roster : [];
  const hasScore = match.score1 !== undefined && match.score2 !== undefined;
  const roleAr: Record<string, string> = { Top: 'خط علوي', Jungle: 'أدغال', Mid: 'خط أوسط', Bot: 'خط سفلي', ADC: 'خط سفلي', Support: 'دعم', Coach: 'مدرب' };

  return (
    <main className="page-wrap py-8 sm:py-10 space-y-6" dir={rtl ? 'rtl' : 'ltr'}>
      <a href={`/esports/tournaments/${tournament.game}/${tournament.id}`} className="arrow-link self-start">
        <ArrowRight className="h-4 w-4" />
        {rtl ? 'صفحة البطولة' : 'Tournament page'}
      </a>

      <header className="page-head" style={{ paddingTop: 0 }}>
        <div className="ed-kicker">
          <span>{rtl ? tournament.nameAr : tournament.nameEn}</span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            <time dateTime={match.date}>{match.date}</time>
          </span>
        </div>
        <h1 className="page-head__title">{rtl ? match.stageAr : match.stageEn}</h1>
      </header>

      <section className="ui-panel overflow-hidden" style={{ padding: 0 }}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 p-4 sm:p-8 text-center">
          <div className="font-bold text-sm sm:text-xl break-words min-w-0" title={match.team1}>{match.team1}</div>
          <div
            className="px-3 py-2 sm:px-5 font-display font-black tabular-nums text-2xl sm:text-4xl"
            style={{ backgroundColor: 'var(--bg-muted)', borderRadius: 'var(--r-sm)', color: 'var(--text-primary)' }}
            dir={hasScore ? 'ltr' : rtl ? 'rtl' : 'ltr'}
          >
            {hasScore ? `${match.score1} : ${match.score2}` : rtl ? 'ضد' : 'vs'}
          </div>
          <div className="font-bold text-sm sm:text-xl break-words min-w-0" title={match.team2}>{match.team2}</div>
        </div>
        {winner && (
          <p
            className="flex items-center justify-center gap-2 border-t py-3 text-xs sm:text-sm font-bold"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--amber-text)' }}
          >
            <Trophy className="h-4 w-4" />
            {rtl ? `الفائز: ${winner}` : `Winner: ${winner}`}
          </p>
        )}
      </section>

      {youtubeId && (
        <section className="ui-panel p-3 sm:p-5 space-y-3">
          <h2 className="section-head__title">{rtl ? 'فيديو المباراة' : 'Match video'}</h2>
          <div className="aspect-video overflow-hidden bg-black" style={{ borderRadius: 'var(--r-md)' }}>
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
              title={`${match.team1} ${rtl ? 'ضد' : 'vs'} ${match.team2}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a className="arrow-link" href={match.videoUrl} target="_blank" rel="noreferrer">
            {rtl ? 'المصدر الرسمي للفيديو' : 'Official video source'}
          </a>
        </section>
      )}

      {players.length > 0 && (
        <section className="ui-panel p-4 sm:p-6 space-y-4">
          <h2 className="section-head__title">
            {rtl ? `تشكيلة ${tournament.winner}` : `${tournament.winner} roster`}
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {players.map((player) => (
              <div
                key={`${player.ign}-${player.role}`}
                className="border p-3.5"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-md)' }}
              >
                <div className="font-bold text-sm">
                  {player.ign}
                  {player.mvp ? (
                    <span className="ms-2 text-[11px] font-bold" style={{ color: 'var(--amber-text)' }}>
                      {rtl ? 'أفضل لاعب' : 'MVP'}
                    </span>
                  ) : null}
                </div>
                <div className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {rtl ? roleAr[player.role] || player.role : player.role}
                  {player.realName ? ` • ${player.realName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
