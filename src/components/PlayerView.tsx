import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink, Trophy } from 'lucide-react';
import { valorantRosterFor } from '../data/valorantData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { teamAccent } from '../data/teamAccents';
import { stripYearFromTitle } from './CreatorsHubView';
import { crestUrlForTeam } from '../data/teamCrests';
import { accentGradient } from '../data/crestAccent';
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

type Fixture = { id: string; team1: string; team2: string; timeLabel: string; event: string };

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
  const params = useMemo(() => {
    const hashQuery = window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '';
    return new URLSearchParams(hashQuery || window.location.search || '');
  }, []);
  const game = (params.get('game') || 'lol-pc') as PlayerFacts['game'];
  const team = params.get('team') || '';
  const name = params.get('name') || '';

  const [facts, setFacts] = useState<PlayerFacts | null>(null);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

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
    fetch('/api/esports-matches')
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const upcoming: Fixture[] = (json?.upcoming || []).filter(
          (m: Fixture) => norm(m.team1) === norm(team) || norm(m.team2) === norm(team)
        );
        setFixtures(upcoming.slice(0, 3));
      })
      .catch(() => {
        if (active) setFixtures([]);
      });
    return () => {
      active = false;
    };
  }, [team]);

  const trophies = useMemo(
    () => (team ? TOURNAMENTS_DATA.filter((t) => norm(t.winner || '').includes(norm(team))) : []),
    [team]
  );

  if (loading) {
    return (
      <div className="page-wrap py-8 sm:py-10">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'بنجهز الصفحة…' : 'Loading…'}
        </p>
      </div>
    );
  }

  if (!facts) {
    return (
      <div className="page-wrap py-8 sm:py-10 space-y-3">
        <h1 className="text-2xl font-black">{ar ? 'اللاعب مش موجود' : 'Player not found'}</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? 'الصفحة دي بتفتح من صفحة الفريق، واللاعب اللي طلبته مش في التشكيلة الحالية.'
            : 'This page opens from a team page, and that player is not in the current roster.'}
        </p>
        <a href="/esports/teams" className="text-sm font-bold" style={{ color: 'var(--accent-blue)' }}>
          {ar ? 'تصفح الفرق' : 'Browse teams'}
        </a>
      </div>
    );
  }

  const tone = teamAccent(facts.team);

  return (
    <div className="page-wrap py-6 sm:py-8 space-y-6">
      <a
        href={teamProfileHash(facts.team, facts.game)}
        className="inline-flex items-center gap-2 text-[13px] font-bold"
        style={{ color: 'var(--text-secondary)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{ar ? `رجوع لـ ${facts.team}` : `Back to ${facts.team}`}</span>
      </a>

      {/* The identity block is the page's hero, in the team's own colour. */}
      <section
        className="relative overflow-hidden rounded-2xl p-5 sm:p-7 w-full sm:w-fit sm:max-w-full"
        style={{ backgroundColor: tone, backgroundImage: accentGradient(tone) }}
      >
        {crestUrlForTeam(facts.team) && (
          <img
            src={crestUrlForTeam(facts.team)}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 end-2 w-28 h-28 sm:w-36 sm:h-36 object-contain opacity-[0.12]"
          />
        )}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          {facts.photo ? (
            <img
              src={facts.photo}
              alt={facts.name}
              className="w-32 h-32 sm:w-48 sm:h-48 rounded-2xl object-cover object-top shrink-0"
            />
          ) : (
            <div className="w-32 h-32 sm:w-48 sm:h-48 rounded-2xl shrink-0 flex items-center justify-center font-display font-black text-4xl bg-black/25">
              {facts.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-black leading-none text-3xl sm:text-4xl">{facts.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2 text-sm font-semibold">
              <a href={teamProfileHash(facts.team, facts.game)} className="hover:underline">
                {facts.team}
              </a>
              <span className="opacity-80">{ar ? GAME_LABEL[facts.game]?.ar : GAME_LABEL[facts.game]?.en}</span>
              {facts.captain && <span className="opacity-90">{ar ? 'قائد الفريق' : 'Captain'}</span>}
            </div>
            {facts.streamUrl && (
              <a
                href={facts.streamUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 mt-3 rounded-full bg-black/25 px-4 py-2 text-[13px] font-bold"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{ar ? 'قناته' : 'His channel'}</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {facts.teammates.length > 0 && (
        <section className="space-y-3">
          <h2 className="section-head__title">{ar ? 'زمايله في التشكيلة' : 'In the roster with him'}</h2>
          <div className="flex flex-wrap gap-2">
            {facts.teammates.map((mate) => (
              <a
                key={mate}
                href={playerHash(mate, facts.team, facts.game)}
                className="rounded-full border px-4 py-2 text-[13px] font-bold transition-colors hover:border-[#0284c7]"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {mate}
              </a>
            ))}
          </div>
        </section>
      )}

      {fixtures.length > 0 && (
        <section className="space-y-3">
          <h2 className="section-head__title">{ar ? 'مباريات الفريق الجاية' : "The team's next matches"}</h2>
          <div className="divide-y rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
            {fixtures.map((m) => (
              <div key={m.id} className="px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
                <bdi dir="auto" className="font-bold truncate">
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
        <section className="space-y-3">
          <h2 className="section-head__title flex items-center gap-2">
            <Trophy className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
            <span>{ar ? 'ألقاب الفريق' : "The team's titles"}</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {trophies.map((t) => (
              <span
                key={`${t.id}-${t.year}`}
                className="rounded-xl border px-3.5 py-2 text-[13px] font-bold"
                style={{ borderColor: 'rgba(245,158,11,0.35)', color: 'var(--brand-gold)' }}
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
