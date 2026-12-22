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
    return <svg {...common}><path fill={color} d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8Z"/><path fill="white" d="m9.6 15.5 6.3-3.5-6.3-3.5z"/></svg>;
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
    return <svg {...common}><path fill={color} d="M4 2h18v13l-5 5h-4l-3 3v-3H5v-4H2V5zm1.7 2.2v10.5h3.1v3.1l3.1-3.1h4.8l3.1-3.1V4.2z"/><path fill={color} d="M12 6h1.8v5H12zm4.2 0H18v5h-1.8z"/></svg>;
  }
  if (brand === 'valorant') {
    return <svg {...common}><path fill={color} d="M23.8 2.2a.25.25 0 0 0-.1.08L13.55 14.97c-.1.1-.03.28.12.27h7.31a.66.66 0 0 0 .55-.25l2.33-2.9a.72.72 0 0 0 .14-.5c0-3.07 0-6.15-.01-9.23.02-.1-.1-.2-.2-.16ZM.08 2.17C0 2.2 0 2.3 0 2.37v9.23a.68.68 0 0 0 .16.46l7.64 9.55c.12.15.31.25.5.25h7.37c.14.02.22-.18.12-.27L.4 2.35c-.08-.1-.17-.27-.32-.18Z"/></svg>;
  }
  if (brand === 'wild-rift') {
    return <svg {...common}><image href="/brand/wild-rift-logo.png" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" /></svg>;
  }
  if (brand === 'tiktok') {
    return <svg {...common}><path fill={color} d="M19.6 7.2a6.8 6.8 0 0 1-4-1.3v8.3a6.6 6.6 0 1 1-5.7-6.5v3.5a3.2 3.2 0 1 0 2.2 3V0h3.5c.2 2.1 1.6 3.9 3.6 4.5.5.2 1 .3 1.5.3v2.4z"/></svg>;
  }
  if (brand === 'website') {
    return <svg {...common}><circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8"/><path d="M3.5 12h17M12 3c2.2 2.4 3.2 5.4 3.2 9s-1 6.6-3.2 9c-2.2-2.4-3.2-5.4-3.2-9S9.8 5.4 12 3Z" stroke={color} strokeWidth="1.5"/></svg>;
  }
  if (brand === 'kick') {
    return (
      <svg {...common}>
        <path fill={color} d="M3 2h6v5h3V4h3V2h6v6h-3v3h-3v2h3v3h3v6h-6v-2h-3v-3H9v5H3V2z" />
      </svg>
    );
  }
  return <svg {...common}><path fill={color} d="M12 1.5 21 6v12l-9 4.5L3 18V6z" opacity=".18"/><circle cx="12" cy="12" r="6.5" stroke={color} strokeWidth="1.7"/></svg>;
};
