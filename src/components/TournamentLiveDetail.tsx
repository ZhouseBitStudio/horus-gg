import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ExternalLink, Globe2, Radio, Trophy, Users } from 'lucide-react';
import type { Lang } from '../types';
import {
  fetchLiveTournamentsFeed,
  type LiveTournamentFeedItem,
} from '../services/riotApi';
import {
  fetchTournamentLiveDetail,
  liveDetailEndpointMissing,
  tournamentDetailKey,
  type LiveMatchRow,
  type LiveSection,
  type LiveStage,
  type LiveStandingRow,
  type LiveTournamentDetail,
  type TournamentApiDescriptor,
} from '../services/tournamentLive';

interface TournamentLiveDetailProps {
  descriptor?: TournamentApiDescriptor;
  lang: Lang;
  gameColor: string;
  curatedPrizePool?: string;
  curatedTeamCount?: number;
}

const MAX_MATCH_ROWS = 16;

function sectionHasContent(section: LiveSection): boolean {
  return section.standings.length > 0 || section.matches.length > 0;
}

function stageHasContent(stage: LiveStage): boolean {
  return stage.sections.some(sectionHasContent);
}

function scoreLabel(match: LiveMatchRow): string {
  if (match.score1 === null || match.score1 === undefined || match.score2 === null || match.score2 === undefined) {
    return 'vs';
  }
  return `${match.score1} - ${match.score2}`;
}

function MatchRow({ match, gameColor }: { match: LiveMatchRow; gameColor: string }) {
  const team1Won = match.winnerIndex === 1;
  const team2Won = match.winnerIndex === 2;
  const hasScore = match.score1 !== null && match.score1 !== undefined && match.score2 !== null && match.score2 !== undefined;
  // Each score sits in its own element so it stays beside its own team under RTL:
  // DOM order team1, score1, dash, score2, team2 flips to team1 on the right.
  return (
    <div className="px-4 py-2 min-h-[40px] flex items-center gap-2">
      <div className="flex-1 min-w-0 text-end">
        <bdi
          dir="ltr"
          className="text-xs font-semibold break-words inline-block max-w-full leading-tight"
          style={{ color: team1Won ? gameColor : 'var(--text-primary)' }}
        >
          {match.team1}
        </bdi>
      </div>
      <div className="shrink-0 min-w-[64px] text-center">
        {hasScore ? (
          <div className="flex items-center justify-center gap-1.5 font-display font-semibold text-sm tabular-nums">
            <bdi dir="ltr" style={{ color: team1Won ? gameColor : 'var(--text-primary)' }}>
              {match.score1}
            </bdi>
            <span style={{ color: 'var(--text-secondary)' }}>-</span>
            <bdi dir="ltr" style={{ color: team2Won ? gameColor : 'var(--text-primary)' }}>
              {match.score2}
            </bdi>
          </div>
        ) : (
          <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {scoreLabel(match)}
          </span>
        )}
        {match.date && (
          <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            <bdi dir="ltr">{match.date}</bdi>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0 text-start">
        <bdi
          dir="ltr"
          className="text-xs font-semibold break-words inline-block max-w-full leading-tight"
          style={{ color: team2Won ? gameColor : 'var(--text-primary)' }}
        >
          {match.team2}
        </bdi>
      </div>
    </div>
  );
}

function StandingsRows({ rows, gameColor }: { rows: LiveStandingRow[]; gameColor: string }) {
  return (
    <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
      {rows.map((row) => (
        <div
          key={`${row.rank}-${row.name}`}
          className="px-4 py-1.5 grid grid-cols-[24px_1fr_52px] items-center gap-2"
        >
          <span className="text-[11px] font-bold tabular-nums" style={{ color: row.rank === 1 ? gameColor : 'var(--text-secondary)' }}>
            {row.rank}
          </span>
          <span className="flex items-center gap-2 min-w-0">
            {row.logo && (
              <img src={row.logo} alt="" loading="lazy" decoding="async" className="w-4 h-4 rounded object-cover shrink-0" />
            )}
            <bdi dir="ltr" className="text-xs font-semibold truncate">
              {row.name}
            </bdi>
          </span>
          <bdi dir="ltr" className="text-[11px] font-bold tabular-nums text-end" style={{ color: 'var(--text-secondary)' }}>
            {row.wins ?? '-'}-{row.losses ?? '-'}
          </bdi>
        </div>
      ))}
    </div>
  );
}

const REGION_AR: Record<string, string> = {
  INTERNATIONAL: 'دولي',
  GLOBAL: 'عالمي',
  WORLD: 'عالمي',
  KOREA: 'كوريا',
  CHINA: 'الصين',
  EMEA: 'أوروبا والشرق الأوسط',
  EUROPE: 'أوروبا',
  AMERICAS: 'الأمريكتان',
  NORTH_AMERICA: 'أمريكا الشمالية',
  PACIFIC: 'المحيط الهادئ',
  APAC: 'آسيا والمحيط الهادئ',
  MENA: 'مينا',
  BRAZIL: 'البرازيل',
  LATAM: 'أمريكا اللاتينية',
  JAPAN: 'اليابان',
  SEA: 'جنوب شرق آسيا',
  OCEANIA: 'أوقيانوسيا',
  VIETNAM: 'فيتنام',
  TURKEY: 'تركيا',
  EGYPT: 'مصر',
};

function regionAr(region: string): string {
  const key = region.trim().toUpperCase().replace(/[\s-]+/g, '_');
  return REGION_AR[key] || region;
}

export const TournamentLiveDetail: React.FC<TournamentLiveDetailProps> = ({
  descriptor,
  lang,
  gameColor,
  curatedPrizePool,
  curatedTeamCount,
}) => {
  const key = tournamentDetailKey(descriptor);
  const [detail, setDetail] = useState<LiveTournamentDetail | null>(null);
  const [feedItem, setFeedItem] = useState<LiveTournamentFeedItem | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'empty'>('idle');

  useEffect(() => {
    if (!descriptor || !key) {
      setDetail(null);
      setFeedItem(null);
      setStatus('idle');
      return;
    }

    let cancelled = false;
    setStatus('loading');
    setDetail(null);
    setFeedItem(null);

    fetchTournamentLiveDetail(descriptor).then((result) => {
      if (cancelled) return;
      setDetail(result);
      setStatus(result ? 'ready' : 'empty');
    });

    if (descriptor.game === 'valorant' && descriptor.eventId) {
      fetchLiveTournamentsFeed()
        .then((items) => {
          if (cancelled) return;
          setFeedItem(items.find((item) => item.eventId === descriptor.eventId) ?? null);
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
    };
  }, [key, descriptor]);

  const stages = useMemo(() => (detail?.stages ?? []).filter(stageHasContent), [detail]);
  const hasStandings = useMemo(
    () => stages.some((stage) => stage.sections.some((section) => section.standings.length > 0)),
    [stages],
  );

  if (!descriptor) return null;

  const liveTitle = feedItem?.title || detail?.title || descriptor.label || '';
  const prize = feedItem?.prize || curatedPrizePool;
  const prizeIsLive = Boolean(feedItem?.prize);
  const region = feedItem?.region && feedItem.region !== 'un' ? feedItem.region : detail?.region;
  const startDate = detail?.startDate;
  const endDate = detail?.endDate;
  const dateLabel = startDate && endDate ? `${startDate} → ${endDate}` : startDate || feedItem?.dates;
  const teamCount = detail?.teamCount || curatedTeamCount || 0;
  const sourceUrl = detail?.sourceUrl || feedItem?.url;
  const sourceLabel = detail?.sourceLabel || (descriptor.source === 'lolesports' ? 'Riot Esports' : 'VLR.gg');

  if (status === 'idle') return null;

  if (status === 'loading') {
    return (
      <div className="text-[11px] flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
        <Radio className="w-3.5 h-3.5" />
        <span>{lang === 'ar' ? 'بيانات حية من المصدر...' : 'Loading live data...'}</span>
      </div>
    );
  }

  if (status === 'empty' || !detail) {
    if (liveDetailEndpointMissing()) return null;
    return (
      <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
        {lang === 'ar'
          ? 'المصدر الحي مش راجع بيانات للنسخة دي دلوقتي، فالمعروض تحت من الداتا الموثقة.'
          : 'The live source returned nothing for this edition right now, so the curated data below stands.'}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: gameColor }}>
          <Radio className="w-3.5 h-3.5" />
          <span>{lang === 'ar' ? 'بيانات حية' : 'Live data'}</span>
          <span style={{ color: 'var(--text-secondary)' }}>·</span>
          <span style={{ color: 'var(--text-secondary)' }}>{sourceLabel}</span>
          {feedItem?.status && (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{ backgroundColor: 'var(--bg-muted)', color: gameColor }}
            >
              {feedItem.status === 'ongoing'
                ? lang === 'ar'
                  ? 'جارية'
                  : 'Ongoing'
                : feedItem.status === 'upcoming'
                  ? lang === 'ar'
                    ? 'قادمة'
                    : 'Upcoming'
                  : lang === 'ar'
                    ? 'منتهية'
                    : 'Completed'}
            </span>
          )}
        </div>
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[11px] inline-flex items-center gap-1"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>{lang === 'ar' ? 'المصدر' : 'Source'}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      {liveTitle && (
        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          {lang === 'ar' ? 'النسخة على المصدر: ' : 'Edition at source: '}
          <bdi dir="ltr" className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            {liveTitle}
          </bdi>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {prize && (
          <div className="px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
            <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'مجموع الجوائز' : 'Prize pool'}
              {!prizeIsLive && <span> ({lang === 'ar' ? 'موثّق' : 'curated'})</span>}
            </div>
            <div className="text-xs font-black text-amber-400 mt-0.5">
              <bdi dir="ltr">{prize}</bdi>
            </div>
          </div>
        )}
        {teamCount > 0 && (
          <div className="px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
            <div className="text-[10px] font-bold flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              <Users className="w-3 h-3" />
              <span>{lang === 'ar' ? 'الفرق' : 'Teams'}</span>
            </div>
            <div className="text-xs font-black mt-0.5 tabular-nums">{teamCount}</div>
          </div>
        )}
        {region && (
          <div className="px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
            <div className="text-[10px] font-bold flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              <Globe2 className="w-3 h-3" />
              <span>{lang === 'ar' ? 'المنطقة' : 'Region'}</span>
            </div>
            <div className="text-xs font-black mt-0.5 uppercase">
              {lang === 'ar' ? <span>{regionAr(region)}</span> : <bdi dir="ltr">{region}</bdi>}
            </div>
          </div>
        )}
        {dateLabel && (
          <div className="px-3 py-2 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
            <div className="text-[10px] font-bold flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              <Calendar className="w-3 h-3" />
              <span>{lang === 'ar' ? 'التواريخ' : 'Dates'}</span>
            </div>
            <div className="text-xs font-black mt-0.5 tabular-nums whitespace-nowrap">
              <bdi dir="ltr">{dateLabel}</bdi>
            </div>
          </div>
        )}
      </div>

      {stages.map((stage) => (
        <div key={stage.name || 'stage'} className="space-y-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Trophy className="w-3 h-3" />
            <bdi dir="ltr">{stage.name || '—'}</bdi>
          </div>

          {stage.sections.filter(sectionHasContent).map((section) => {
            const shown = section.matches.slice(0, MAX_MATCH_ROWS);
            const hidden = section.matches.length - shown.length;
            return (
              <div key={`${stage.name}-${section.name}`} className="riot-panel overflow-hidden">
                <div
                  className="px-4 py-2 text-[11px] font-bold flex items-center justify-between gap-2 border-b"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  <bdi dir="ltr">{section.name || '—'}</bdi>
                  <span className="tabular-nums">
                    {section.standings.length > 0 && (
                      <>
                        {section.standings.length} {lang === 'ar' ? 'فريق' : 'teams'}
                        {section.matches.length > 0 ? ' · ' : ''}
                      </>
                    )}
                    {section.matches.length > 0 && (
                      <>
                        {section.matches.length} {lang === 'ar' ? 'مباراة' : 'matches'}
                      </>
                    )}
                  </span>
                </div>
                {section.standings.length > 0 && <StandingsRows rows={section.standings} gameColor={gameColor} />}
                {shown.length > 0 && (
                  <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {shown.map((match) => (
                      <MatchRow key={match.id} match={match} gameColor={gameColor} />
                    ))}
                  </div>
                )}
                {hidden > 0 && (
                  <div className="px-4 py-2 text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? `+${hidden} مباراة كمان في المصدر` : `+${hidden} more matches at the source`}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}

      {!hasStandings && detail.teams.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-extrabold" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar' ? 'الفرق المشاركة' : 'Participating teams'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {detail.teams.map((team) => (
              <span
                key={team.name}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-semibold"
                style={{ backgroundColor: 'var(--bg-muted)' }}
              >
                {team.logo && (
                  <img src={team.logo} alt="" loading="lazy" decoding="async" className="w-4 h-4 rounded object-cover" />
                )}
                <bdi dir="ltr">{team.name}</bdi>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
