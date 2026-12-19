import React from 'react';
import { getChampIcon } from '../data/cdn';
import type { StoryRelationshipEntry } from '../utils/storyRelationshipEntries';

interface StoryRelationshipCardsProps {
  entries: StoryRelationshipEntry[];
  lang: 'ar' | 'en';
  onOpen: (championId: string) => void;
  accentColor?: string;
}

export const StoryRelationshipCards: React.FC<StoryRelationshipCardsProps> = ({
  entries,
  lang,
  onOpen,
  accentColor = 'var(--brand-gold)',
}) => {
  if (!entries.length) return null;
  const visibleEntries = entries.slice(0, 4);
  const arabic = lang !== 'en';

  return (
    <article className="rounded-xl p-4 border space-y-3" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
      <h3 className="text-xs font-black" style={{ color: accentColor }}>
        {arabic ? 'شخصيات ليها دور في الحكاية' : 'Characters in this story'}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {visibleEntries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onOpen(entry.id)}
            aria-label={arabic ? 'افتح قصة ' + entry.name : 'Open ' + entry.name + '’s story'}
            className="flex items-start gap-2.5 rounded-xl border p-2.5 text-start cursor-pointer transition-colors hover:border-opacity-80"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <span className="relative grid w-10 h-10 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-black" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
              {entry.name.slice(0, 1)}
              <img
                src={getChampIcon(entry.id)}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(event) => { event.currentTarget.style.display = 'none'; }}
                className="absolute inset-0 h-full w-full rounded-full object-cover"
              />
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="block text-xs font-black" style={{ color: 'var(--text-primary)' }}>{entry.name}</span>
              <span className="block text-[11px] leading-5 line-clamp-3" style={{ color: 'var(--text-secondary)' }}>{entry.reason}</span>
            </span>
          </button>
        ))}
      </div>
    </article>
  );
};
