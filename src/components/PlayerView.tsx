import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Trophy } from 'lucide-react';
import { valorantRosterFor } from '../data/valorantData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { teamAccent } from '../data/teamAccents';
import { stripYearFromTitle } from './CreatorsHubView';
import { crestUrlForTeam } from '../data/teamCrests';
import type { Lang } from '../types';

interface PlayerViewProps {
  lang: Lang;
}

type PlayerFacts = {
  name: string;
  team: string;
  game: 'lol-pc' | 'valorant' | 'wild-rift';
  photo?: string | null;
  captain?: boolean;
  streamUrl?: string;
  teammates: string[];
};

type Fixture = { id: string; team1: string; team2: string; timeLabel: string; event: string; game?: string };

const playerHash = (name: string, team: string, game: string) =>
  `/player?game=${encodeURIComponent(game)}&team=${encodeURIComponent(team)}&name=${encodeURIComponent(name)}`;

const teamProfileHash = (name: string, game: string) => {
  const clean = (name || '').trim();
  if (!clean) return '/esports/teams';
  return `/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

const GAME_LABEL: Record<string, { ar: string; en: string }> = {
  'lol-pc': { ar: 'ليج أوف ليجيندز', en: 'League of Legends' },
  valorant: { ar: 'فالورانت', en: 'VALORANT' },
  'wild-rift': { ar: 'وايلد ريفت', en: 'Wild Rift' },
};

const norm = (v: string) => (v || '').trim().toLowerCase();

// صفحة اللاعب: الصورة والاسم والفريق، وتحتها كل اللي عندنا فعلاً عن الفريق —
// زمايله في التشكيلة، مبارياته الجاية، وألقابه. أي حاجة مش عندنا مش بتظهر.
export const PlayerView: React.FC<PlayerViewProps> = ({ lang }) => {
  const ar = lang !== 'en';
  const [paramsKey, setParamsKey] = useState(0);
  useEffect(() => {
    const sync = () => setParamsKey((value) => value + 1);
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  const params = useMemo(() => {
    const hashQuery = window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '';
    return new URLSearchParams(hashQuery || window.location.search || '');
    // paramsKey resyncs the page when Back/Forward changes the query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);
  const game = (params.get('game') || 'lol-pc') as PlayerFacts['game'];
  const team = params.get('team') || '';
  const name = params.get('name') || '';

  const [facts, setFacts] = useState<PlayerFacts | null>(null);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFacts(null);

    const load = async () => {
      // A bare /player visit has no team/name: don't call the API with an
      // empty name (it answered 400 and logged a console error).
      if (!team.trim() || !name.trim()) {
        setFacts(null);
        setLoading(false);
        return;
      }
      if (game === 'valorant') {
        const roster = valorantRosterFor(team);
        const found = roster?.players.find((p) => norm(p.player) === norm(name));
        if (!active) return;
        setFacts(
          found
            ? {
                name: found.player,
                team,
                game,
                photo: found.photo || null,
                captain: found.captain,
                streamUrl: found.stream?.handle
                  ? found.stream.platform === 'Twitch'
                    ? `https://twitch.tv/${found.stream.handle}`
                    : found.stream.platform === 'Kick'
                    ? `https://kick.com/${found.stream.handle}`
                    : `https://youtube.com/@${found.stream.handle}`
                  : undefined,
                teammates: (roster?.players || [])
                  .map((p) => p.player)
                  .filter((p) => norm(p) !== norm(name)),
              }
            : null
        );
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/team-profile?name=${encodeURIComponent(team)}`);
        const json = await res.json();
        if (!active) return;
        const roster: Array<{ name?: string; image?: string }> = json?.roster || [];
        const found = roster.find((p) => norm(p.name || '') === norm(name));
        setFacts(
          found
            ? {
                name: found.name || name,
                team,
                game,
                photo: found.image || null,
                teammates: roster.map((p) => p.name || '').filter((p) => p && norm(p) !== norm(name)),
              }
            : null
        );
      } catch {
        if (active) setFacts(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [game, team, name]);

  // Next fixtures for this team, from the same feed the matches page reads.
  useEffect(() => {
    let active = true;
    setFixtures([]);
    fetch('/api/esports-matches')
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const upcoming: Fixture[] = (json?.upcoming || []).filter(
          (m: Fixture) => m.game === game && (norm(m.team1) === norm(team) || norm(m.team2) === norm(team))
        );
        setFixtures(upcoming.slice(0, 3));
      })
      .catch(() => {
        if (active) setFixtures([]);
      });
    return () => {
      active = false;
    };
  }, [team, game]);

  const trophies = useMemo(
    () =>
      team
        ? TOURNAMENTS_DATA.filter(
            (t) =>
              t.game === game &&
              (t.winner || '').split(/\s*(?:\/|&|\+)\s*/).some((winner) => norm(winner) === norm(team))
          )
        : [],
    [team, game]
  );

  if (loading) {
    return (
      <div className="page-wrap py-8 sm:py-10">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'جارٍ تجهيز الصفحة…' : 'Loading…'}
        </p>
      </div>
    );
  }

  if (!facts) {
    return (
      <div className="page-wrap py-10 sm:py-14 space-y-3">
        <div className="ed-kicker">{ar ? 'ملف اللاعب' : 'Player profile'}</div>
        <h1 className="page-head__title" style={{ marginTop: 0 }}>{ar ? 'اللاعب غير موجود' : 'Player not found'}</h1>
        <p className="text-sm max-w-[60ch]" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? 'تُفتح هذه الصفحة من صفحة الفريق، واللاعب المطلوب ليس ضمن التشكيلة الحالية.'
            : 'This page opens from a team page, and that player is not in the current roster.'}
        </p>
        <a href="/esports/teams" className="arrow-link">
          {ar ? 'تصفح الفرق' : 'Browse teams'}
        </a>
      </div>
    );
  }

  const tone = teamAccent(facts.team);

  return (
    <div className="page-wrap py-8 sm:py-10 space-y-8">
      <a href={teamProfileHash(facts.team, facts.game)} className="arrow-link">
        <ArrowLeft className="w-4 h-4" />
        <span>{ar ? `العودة إلى ${facts.team}` : `Back to ${facts.team}`}</span>
      </a>

      {/* Editorial player header with a team-colour edge rule. */}
      <section
        className="relative border overflow-hidden p-5 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--r-lg)',
          borderInlineStartWidth: 5,
          borderInlineStartColor: tone,
        }}
      >
        {crestUrlForTeam(facts.team) && (
          <img
            src={crestUrlForTeam(facts.team)}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-5 end-2 w-32 h-32 sm:w-44 sm:h-44 object-contain opacity-[0.07]"
          />
        )}
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-7">
          {facts.photo ? (
            <img
              src={facts.photo}
              alt={facts.name}
              className="w-32 h-32 sm:w-44 sm:h-44 object-cover object-top shrink-0 border"
              style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-md)' }}
            />
          ) : (
            <div
              className="w-32 h-32 sm:w-44 sm:h-44 shrink-0 flex items-center justify-center font-display font-black text-4xl"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)', borderRadius: 'var(--r-md)' }}
            >
              {facts.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="ed-kicker">{ar ? GAME_LABEL[facts.game]?.ar : GAME_LABEL[facts.game]?.en}</div>
            <h1 className="page-head__title" style={{ marginTop: 4 }}>{facts.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
              <a href={teamProfileHash(facts.team, facts.game)} className="hover:underline" style={{ color: 'var(--text-primary)' }}>
                {facts.team}
              </a>
              {facts.captain && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{ar ? 'قائد الفريق' : 'Captain'}</span>
                </>
              )}
            </div>
            {facts.streamUrl && (
              <a
                href={facts.streamUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-outline mt-4 min-h-11 px-3.5"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{ar ? 'قناته' : 'His channel'}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {facts.teammates.length > 0 && (
        <section className="space-y-4">
          <h2 className="section-head__title">{ar ? 'زملاؤه في التشكيلة' : 'In the roster with him'}</h2>
          <div className="flex flex-wrap gap-2">
            {facts.teammates.map((mate) => (
              <a
                key={mate}
                href={playerHash(mate, facts.team, facts.game)}
                className="border px-4 min-h-11 inline-flex items-center text-[13px] font-bold transition-colors" title={mate}
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', borderRadius: 'var(--r-sm)' }}
              >
                {mate}
              </a>
            ))}
          </div>
        </section>
      )}

      {fixtures.length > 0 && (
        <section className="space-y-4">
          <h2 className="section-head__title">{ar ? 'مباريات الفريق القادمة' : "The team's next matches"}</h2>
          <div className="border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', borderRadius: 'var(--r-md)', backgroundColor: 'var(--bg-surface)' }}>
            {fixtures.map((m) => (
              <div key={m.id} className="px-4 py-3.5 flex items-center justify-between gap-3 text-[13px] border-b last:border-b-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <bdi dir="auto" className="font-bold truncate" title={`${m.team1} ${ar ? 'ضد' : 'vs'} ${m.team2}`}>
                  {m.team1} <span style={{ color: 'var(--text-secondary)' }}>ضد</span> {m.team2}
                </bdi>
                <bdi dir="ltr" className="shrink-0 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  {m.timeLabel}
                </bdi>
              </div>
            ))}
          </div>
        </section>
      )}

      {trophies.length > 0 && (
        <section className="space-y-4">
          <h2 className="section-head__title flex items-center gap-2">
            <Trophy className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
            <span>{ar ? 'ألقاب الفريق' : "The team's titles"}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {trophies.map((t) => (
              <span
                key={`${t.id}-${t.year}`}
                className="border px-3.5 py-2 text-[13px] font-bold"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--brand-gold)', borderRadius: 'var(--r-sm)' }}
              >
                {t.year} · {stripYearFromTitle(ar ? t.nameAr : t.nameEn)}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
