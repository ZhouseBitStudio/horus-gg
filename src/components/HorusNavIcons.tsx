import React from 'react';

interface IconProps {
  className?: string;
}

/* Flat line icons, one stroke weight, currentColor throughout so the nav
   decides the color (neutral, or gold when active). No gradients. */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** HORUS GG mark: the Eye of Horus, drawn as a single gold line. */
export const HorusBrandLogo: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" className={className} {...base} stroke="var(--brand-gold)" strokeWidth="2">
    {/* Brow */}
    <path d="M6 15.5C10.5 10.5 15 8 20 8s9.5 2.5 14 7.5" />
    {/* Eye */}
    <path d="M7 20c3.8-4.6 8.2-7 13-7s9.2 2.4 13 7c-3.8 4.6-8.2 7-13 7s-9.2-2.4-13-7z" />
    <circle cx="20" cy="20" r="3" fill="var(--brand-gold)" stroke="none" />
    {/* Tear line and curl */}
    <path d="M16.5 26.5V33M24 26.2c.4 2.6 2 4.3 4.5 4.8" />
  </svg>
);

/** الرئيسية */
export const HorusHomeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M4 11.5 12 4l8 7.5" />
    <path d="M6.5 9.5V20h11V9.5" />
    <path d="M10 20v-5h4v5" />
  </svg>
);

/** المباريات */
export const HorusMatchesIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M3 12s3.6-6 9-6 9 6 9 6-3.6 6-9 6-9-6-9-6z" />
    <circle cx="12" cy="12" r="2.6" />
  </svg>
);

/** البطولات */
export const HorusTournamentsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
    <path d="M8 6H4.5a3.5 3.5 0 0 0 3.6 3.5M16 6h3.5a3.5 3.5 0 0 1-3.6 3.5" />
    <path d="M12 13v3.5M8.5 20.5h7M10 16.5h4v4h-4z" />
  </svg>
);

/** الفرق */
export const HorusTeamsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
    <path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.9M17.8 15.3c1.5.7 2.5 2.1 2.9 4.2" />
  </svg>
);

/** صنّاع المحتوى */
export const HorusCreatorsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} {...base}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m10.5 9.5 4.5 2.5-4.5 2.5z" fill="currentColor" stroke="none" />
  </svg>
);
