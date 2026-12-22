import React from 'react';

export type BrandMarkName = 'wild-rift' | 'lol-pc' | 'valorant' | 'youtube' | 'facebook' | 'twitch' | 'kick' | 'tiktok' | 'website';

const BRAND_META: Record<BrandMarkName, { color: string }> = {
  'wild-rift': { color: '#58d9ef' },
  'lol-pc': { color: '#c8aa6e' },
  valorant: { color: '#ff4655' },
  youtube: { color: '#ff0033' },
  facebook: { color: '#1877f2' },
  twitch: { color: '#9146ff' },
  kick: { color: '#53fc18' },
  tiktok: { color: '#25f4ee' },
  website: { color: '#94a3b8' },
};

/** Small brand marks used in navigation and creator links. */
export const BrandMark: React.FC<{ brand: BrandMarkName; className?: string }> = ({ brand, className = 'w-4 h-4' }) => {
  const { color } = BRAND_META[brand];
  const common = { className, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true as const };

  if (brand === 'youtube') {
    return (
      <svg {...common}>
        <rect x="1" y="1" width="22" height="22" rx="5" fill={color} />
        <path fill="white" d="M18.6 9.1a1.8 1.8 0 0 0-1.26-1.27C16.2 7.5 12 7.5 12 7.5s-4.2 0-5.34.33A1.8 1.8 0 0 0 5.4 9.1C5.1 10.25 5.1 12 5.1 12s0 1.75.3 2.9a1.8 1.8 0 0 0 1.26 1.27C7.8 16.5 12 16.5 12 16.5s4.2 0 5.34-.33a1.8 1.8 0 0 0 1.26-1.27c.3-1.15.3-2.9.3-2.9s0-1.75-.3-2.9ZM10.6 14.1V9.9L14.25 12l-3.65 2.1Z" />
      </svg>
    );
  }
  if (brand === 'facebook') {
    return (
      <svg {...common}>
        <rect x="1" y="1" width="22" height="22" rx="5" fill={color} />
        <path fill="white" d="M13.6 22v-8.4h2.8l.4-3.3h-3.2V8.2c0-.95.26-1.6 1.63-1.6h1.74V3.65c-.3-.04-1.33-.13-2.53-.13-2.5 0-4.22 1.53-4.22 4.33v2.45H7.4v3.3h2.82V22h3.38z" />
      </svg>
    );
  }
  if (brand === 'lol-pc') {
    return <svg {...common}><image href="/brand/league-of-legends.svg" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" /></svg>;
  }
  if (brand === 'twitch') {
    return (
      <svg {...common}>
        <rect x="1" y="1" width="22" height="22" rx="5" fill={color} />
        <path fill="white" d="M7 5.5h11v7.3l-2.9 2.9h-2.3l-1.9 1.9v-1.9H8.2L7 14.5v-9Zm1.4 1.3v6.8h2.2v1.6l1.6-1.6h2.7l1.8-1.8V6.8H8.4Zm4.1 1.6h1.2v3.3h-1.2V8.4Zm2.6 0h1.2v3.3h-1.2V8.4Z" />
      </svg>
    );
  }
  if (brand === 'valorant') {
    return <svg {...common}><path fill={color} d="M23.8 2.2a.25.25 0 0 0-.1.08L13.55 14.97c-.1.1-.03.28.12.27h7.31a.66.66 0 0 0 .55-.25l2.33-2.9a.72.72 0 0 0 .14-.5c0-3.07 0-6.15-.01-9.23.02-.1-.1-.2-.2-.16ZM.08 2.17C0 2.2 0 2.3 0 2.37v9.23a.68.68 0 0 0 .16.46l7.64 9.55c.12.15.31.25.5.25h7.37c.14.02.22-.18.12-.27L.4 2.35c-.08-.1-.17-.27-.32-.18Z"/></svg>;
  }
  if (brand === 'wild-rift') {
    return <svg {...common}><image href="/brand/wild-rift-logo.png" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" /></svg>;
  }
  if (brand === 'tiktok') {
    return (
      <svg {...common}>
        <rect x="1" y="1" width="22" height="22" rx="5" fill="#111111" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
        <path fill="white" d="M16.1 8.9a3.9 3.9 0 0 1-2.3-.75v4.75a3.75 3.75 0 1 1-3.25-3.72v1.98a1.83 1.83 0 1 0 1.28 1.74V5.5h2a2.26 2.26 0 0 0 2.27 2.27v1.13Z" />
      </svg>
    );
  }
  if (brand === 'website') {
    return <svg {...common}><circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8"/><path d="M3.5 12h17M12 3c2.2 2.4 3.2 5.4 3.2 9s-1 6.6-3.2 9c-2.2-2.4-3.2-5.4-3.2-9S9.8 5.4 12 3Z" stroke={color} strokeWidth="1.5"/></svg>;
  }
  if (brand === 'kick') {
    return (
      <svg {...common}>
        <rect x="1" y="1" width="22" height="22" rx="5" fill="#0b0f0a" />
        <path fill={color} d="M6.5 5.5h4v3.4h2v-1.7h2V5.5h3.2v4h-2v2h-2v1.1h2v2h2v3.9h-3.2v-1.7h-2v-1.7h-2v3.4h-4v-13Z" />
      </svg>
    );
  }
  return <svg {...common}><path fill={color} d="M12 1.5 21 6v12l-9 4.5L3 18V6z" opacity=".18"/><circle cx="12" cy="12" r="6.5" stroke={color} strokeWidth="1.7"/></svg>;
};
