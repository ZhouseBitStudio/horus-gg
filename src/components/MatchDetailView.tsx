import React from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import type { Lang } from '../types';

export const MatchDetailView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const rtl = lang !== 'en';
  const BackIcon = rtl ? ArrowRight : ArrowLeft;
  const [, , tournamentId, matchId] = window.location.pathname.split('/');
  const tournament = TOURNAMENTS_DATA.find((item) => item.id === tournamentId);
  const match = tournament?.matches?.find((item) => item.id === matchId);

  if (!tournament || !match) {
    return (
      <main className="page-wrap py-16 space-y-3" dir={rtl ? 'rtl' : 'ltr'}>
        <h1>{rtl ? 'المباراة دي مش موجودة' : 'Match not found'}</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {rtl ? 'يمكن الرابط قديم أو المباراة اتشالت من السجل.' : 'The link may be old, or the match was removed from the record.'}
        </p>
        <a className="hg-btn-quiet" href="/news">
          <BackIcon className="h-4 w-4" />
          {rtl ? 'ارجع للأخبار والنتائج' : 'Back to news and results'}
        </a>
      </main>
    );
  }

  const youtubeId = tournament.officialSourceUrl?.match(/[?&]v=([\w-]{11})/)?.[1];
  const winner = match.winnerIndex === 1 ? match.team1 : match.winnerIndex === 2 ? match.team2 : null;
  const hasScore = match.score1 !== undefined && match.score2 !== undefined;
  const players = tournament.roster;
  const dateLabel = new Intl.DateTimeFormat(rtl ? 'ar-EG-u-nu-latn' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${match.date}T12:00:00Z`));

  return (
    <main className="page-wrap py-8 sm:py-10 space-y-6" dir={rtl ? 'rtl' : 'ltr'}>
      <a href={`/esports/tournaments/${tournament.game}/${tournament.id}`} className="hg-btn-quiet">
        <BackIcon className="h-4 w-4" />
        {rtl ? 'صفحة البطولة' : 'Tournament page'}
      </a>

      <header className="hg-card p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <span>{rtl ? tournament.nameAr : tournament.nameEn}</span>
          <time dateTime={match.date} className="tabular-nums">{dateLabel}</time>
          {match.timeCairo && (
            <span className="tabular-nums">
              <bdi dir="ltr">{match.timeCairo}</bdi> {rtl ? 'بتوقيت القاهرة' : 'Cairo time'}
            </span>
          )}
        </div>
        <h1>{rtl ? match.stageAr : match.stageEn}</h1>
        <div
          className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5 rounded-md border px-4 py-5 sm:px-6 text-center"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="min-w-0">
            <bdi dir="auto" className="font-display font-bold text-sm sm:text-lg leading-snug break-words" style={{ color: winner === match.team1 ? 'var(--brand-gold)' : 'var(--text-primary)' }}>
              {match.team1}
            </bdi>
          </div>
          <div className="font-num text-2xl sm:text-4xl font-bold whitespace-nowrap" dir="ltr">
            {hasScore ? `${match.score1} – ${match.score2}` : rtl ? 'ضد' : 'vs'}
          </div>
          <div className="min-w-0">
            <bdi dir="auto" className="font-display font-bold text-sm sm:text-lg leading-snug break-words" style={{ color: winner === match.team2 ? 'var(--brand-gold)' : 'var(--text-primary)' }}>
              {match.team2}
            </bdi>
          </div>
        </div>
        {winner ? (
          <p className="text-center text-sm font-semibold">
            {rtl ? 'الفائز: ' : 'Winner: '}
            <bdi dir="auto" style={{ color: 'var(--brand-gold)' }}>{winner}</bdi>
          </p>
        ) : (
          <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
            {rtl ? 'النتيجة لسه مش مسجلة للمباراة دي.' : 'No result is recorded for this match yet.'}
          </p>
        )}
      </header>

      {youtubeId && (
        <section className="hg-card p-4 sm:p-5 space-y-3">
          <h2 className="hg-section-title">{rtl ? 'فيديو المباراة' : 'Match video'}</h2>
          <div className="aspect-video overflow-hidden rounded-md bg-black">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
              title={`${match.team1} vs ${match.team2}`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold"
            style={{ color: 'var(--brand-gold)' }}
            href={tournament.officialSourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            {rtl ? 'المصدر الرسمي للفيديو' : 'Official video source'}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      )}

      {players.length > 0 && (
        <section className="hg-card p-4 sm:p-6 space-y-3">
          <h2 className="hg-section-title">
            {rtl ? `تشكيلة البطل · ${tournament.winner}` : `Champions' roster · ${tournament.winner}`}
          </h2>
          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {players.map((player) => (
              <div key={`${player.ign}-${player.role}`} className="hg-row justify-between">
                <span className="min-w-0">
                  <bdi dir="auto" className="font-semibold">{player.ign}</bdi>
                  {player.mvp && (
                    <span className="ms-2 text-[11px] font-bold" style={{ color: 'var(--brand-gold)' }}>
                      {rtl ? 'أفضل لاعب في النهائي' : 'Finals MVP'}
                    </span>
                  )}
                  {player.realName && (
                    <span className="block text-xs" style={{ color: 'var(--text-secondary)' }}>{player.realName}</span>
                  )}
                </span>
                <span className="shrink-0 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{player.role}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
