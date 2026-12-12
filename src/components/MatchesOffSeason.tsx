import React from 'react';
import type { EsportsMatchEntry } from '../services/riotApi';
import type { Lang } from '../types';

type Props = {
  lang: Lang;
  gameLabel: string;
  nextFixture?: EsportsMatchEntry;
  lastResults: EsportsMatchEntry[];
  otherGame?: { label: string; count: number; game: string };
  onSelect?: (m: EsportsMatchEntry) => void;
};

/**
 * Between splits the calendar is genuinely empty at the source, so the page says
 * so plainly instead of showing an empty list under a heading that promises
 * fixtures. It carries the last results we hold, the next confirmed fixture with
 * its date, and a pointer to the other game when that one still has fixtures.
 */
export const MatchesOffSeason: React.FC<Props> = ({ lang, gameLabel, nextFixture, lastResults, otherGame, onSelect }) => {
  const ar = lang === 'ar';
  return (
    <div className="py-8 text-center">
      <div className="eyebrow-label" style={{ color: 'var(--text-secondary)' }}>
        {ar ? 'فترة توقف بين السبليتات' : 'Between splits'}
      </div>
      <p className="text-[13px] leading-6 max-w-xl mx-auto pt-2" style={{ color: 'var(--text-secondary)' }}>
        {ar
          ? `${gameLabel} في فترة توقف بين السبليتات، ومفيش مباريات متجدولة في الفترة الحالية.`
          : `${gameLabel} is between splits right now, with no fixtures scheduled in this period.`}
      </p>

      {nextFixture && (
        <div className="pt-5">
          <div className="eyebrow-label pb-1" style={{ color: 'var(--text-secondary)' }}>
            {ar ? 'أقرب مباراة مؤكدة' : 'Next confirmed fixture'}
          </div>
          <div className="text-[13px] font-bold" style={{ color: 'var(--text-primary)' }}>
            {nextFixture.team1}
            <span className="px-1.5 font-normal" style={{ color: 'var(--text-secondary)' }}>
              {ar ? 'ضد' : 'vs'}
            </span>
            {nextFixture.team2}
          </div>
          <div className="text-[12px] pt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {nextFixture.timeLabel}
          </div>
        </div>
      )}

      {lastResults.length > 0 && (
        <div className="pt-6">
          <div className="eyebrow-label pb-1.5" style={{ color: 'var(--text-secondary)' }}>
            {ar ? 'آخر النتائج' : 'Last results'}
          </div>
          <div className="divide-y max-w-lg mx-auto" style={{ borderColor: 'var(--border-subtle)' }}>
            {lastResults.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect?.(m)}
                className="w-full py-2 text-[13px] flex items-center justify-between gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                style={{ color: 'var(--text-primary)' }}
              >
                <span className="truncate">
                  {m.team1}
                  {m.score1 !== undefined && m.score2 !== undefined && (
                    <span className="px-1.5 font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {m.score1}–{m.score2}
                    </span>
                  )}
                  {m.score1 === undefined || m.score2 === undefined ? <span className="px-1.5" /> : null}
                  {m.team2}
                </span>
                <span className="text-[11px] shrink-0" style={{ color: 'var(--text-secondary)' }}>
                  {m.timeLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {otherGame && (
        <div className="text-[12px] pt-6" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? `وفي ${otherGame.label} ${otherGame.count} مباريات قادمة في نفس الفترة`
            : `${otherGame.label} has ${otherGame.count} upcoming matches in the same period`}
          <span className="px-1">—</span>
          <a href={`#/esports/matches/${otherGame.game}`} className="underline" style={{ color: 'var(--text-primary)' }}>
            {ar ? 'شوفها' : 'See them'}
          </a>
        </div>
      )}
    </div>
  );
};
