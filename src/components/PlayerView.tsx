import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { valorantRosterFor } from '../data/valorantData';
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
};

const teamProfileHash = (name: string, game: string) => {
  const clean = (name || '').trim();
  if (!clean) return '#/esports/teams';
  return `#/esports/teams/${game}/profile/${encodeURIComponent(clean.toLowerCase().replace(/\s+/g, '-'))}?n=${encodeURIComponent(clean)}`;
};

const GAME_LABEL: Record<string, { ar: string; en: string }> = {
  'lol-pc': { ar: 'ليج أوف ليجيندز', en: 'League of Legends' },
  valorant: { ar: 'فالورانت', en: 'VALORANT' },
  'wild-rift': { ar: 'وايلد ريفت', en: 'Wild Rift' },
};

// صفحة اللاعب: الاسم والصورة والفريق واللعبة، وكلها من بياناتنا. مفيش أرقام
// مخترعة: أي حاجة مش عندنا مش بتظهر.
export const PlayerView: React.FC<PlayerViewProps> = ({ lang }) => {
  const ar = lang === 'ar';
  const params = useMemo(() => {
    const q = window.location.hash.split('?')[1] || '';
    return new URLSearchParams(q);
  }, []);
  const game = (params.get('game') || 'lol-pc') as PlayerFacts['game'];
  const team = params.get('team') || '';
  const name = params.get('name') || '';

  const [facts, setFacts] = useState<PlayerFacts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const normalise = (v: string) => (v || '').trim().toLowerCase();

    if (game === 'valorant') {
      const roster = valorantRosterFor(team);
      const found = roster?.players.find((p) => normalise(p.player) === normalise(name));
      if (active) {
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
              }
            : null
        );
        setLoading(false);
      }
      return () => {
        active = false;
      };
    }

    fetch(`/api/team-profile?name=${encodeURIComponent(team)}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const found = (json?.roster || []).find(
          (p: { name?: string }) => normalise(p.name || '') === normalise(name)
        );
        setFacts(
          found
            ? { name: found.name, team, game, photo: found.image || null }
            : null
        );
      })
      .catch(() => {
        if (active) setFacts(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [game, team, name]);

  if (loading) {
    return (
      <div className="page-wrap py-10">
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar ? 'بنجهز الصفحة…' : 'Loading…'}
        </p>
      </div>
    );
  }

  if (!facts) {
    return (
      <div className="page-wrap py-10 space-y-3">
        <h1 className="text-2xl font-black">{ar ? 'اللاعب مش موجود' : 'Player not found'}</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {ar
            ? 'الصفحة دي بتفتح من صفحة الفريق، واللاعب اللي طلبته مش في التشكيلة الحالية.'
            : 'This page opens from a team page, and that player is not in the current roster.'}
        </p>
        <a href="#/esports/teams" className="text-sm font-bold" style={{ color: 'var(--accent-blue)' }}>
          {ar ? 'تصفح الفرق' : 'Browse teams'}
        </a>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8 space-y-6">
      <a
        href={teamProfileHash(facts.team, facts.game)}
        className="inline-flex items-center gap-2 text-[13px] font-bold"
        style={{ color: 'var(--text-secondary)' }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{ar ? `رجوع لـ ${facts.team}` : `Back to ${facts.team}`}</span>
      </a>

      <header className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {facts.photo ? (
          <img
            src={facts.photo}
            alt={facts.name}
            className="w-24 h-24 rounded-2xl object-cover shrink-0"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          />
        ) : (
          <div
            className="w-24 h-24 rounded-2xl shrink-0 flex items-center justify-center font-display font-black text-2xl"
            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
          >
            {facts.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="font-black leading-tight">{facts.name}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <a href={teamProfileHash(facts.team, facts.game)} className="font-bold hover:underline">
              {facts.team}
            </a>
            <span>{ar ? GAME_LABEL[facts.game]?.ar : GAME_LABEL[facts.game]?.en}</span>
            {facts.captain && <span className="font-bold" style={{ color: 'var(--brand-gold)' }}>{ar ? 'قائد الفريق' : 'Captain'}</span>}
          </div>
        </div>
      </header>

      {facts.streamUrl && (
        <a
          href={facts.streamUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        >
          <ExternalLink className="w-4 h-4" />
          <span>{ar ? 'قناته' : 'His channel'}</span>
        </a>
      )}
    </div>
  );
};
