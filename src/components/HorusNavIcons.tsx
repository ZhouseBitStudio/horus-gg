import React from 'react';

interface IconProps {
  className?: string;
}

/** Distinct HORUS GG Emblem: Geometric Falcon Wing + Eye of Horus (Teal-Cyan & Solar Amber) */
export const HorusBrandLogo: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="horusTealGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#14d8c4" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <linearGradient id="horusSolarGrad" x1="12" y1="10" x2="28" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="var(--amber-hover)" />
        <stop offset="100%" stopColor="var(--amber-text)" />
      </linearGradient>
    </defs>
    {/* Octagonal Shield Base */}
    <path
      d="M20 2.5L32.5 8.5L36.5 20L30.5 32.5L20 37.5L9.5 32.5L3.5 20L7.5 8.5L20 2.5Z"
      fill="#080e17"
      stroke="url(#horusTealGrad)"
      strokeWidth="2"
    />
    {/* Falcon Wings */}
    <path
      d="M8.5 16.5L16.5 13L13.5 21L8.5 16.5ZM31.5 16.5L23.5 13L26.5 21L31.5 16.5Z"
      fill="url(#horusTealGrad)"
      opacity="0.9"
    />
    {/* Eye of Horus Core */}
    <path
      d="M12.5 20C15 16.2 17.6 14.8 20 14.8C22.4 14.8 25 16.2 27.5 20C25 23.8 22.4 25.2 20 25.2C17.6 25.2 15 23.8 12.5 20Z"
      stroke="url(#horusSolarGrad)"
      strokeWidth="2"
      fill="#0c1524"
    />
    <circle cx="20" cy="20" r="2.6" fill="#14d8c4" />
    {/* Horus Brow & Drop Mark */}
    <path d="M18.5 25.5L16 31.5M21.5 25.5L24 29.5" stroke="url(#horusSolarGrad)" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** الرئيسية — Solar Pyramid + Eye of Horus */
export const HorusHomeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3L3 19h18L12 3z" />
    <path d="M8.2 14.2c1.2-1.5 2.5-2.2 3.8-2.2s2.6.7 3.8 2.2c-1.2 1.5-2.5 2.2-3.8 2.2s-2.6-.7-3.8-2.2z" />
    <circle cx="12" cy="14.2" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

/** المباريات — Horus Falcon-Eye Reticle */
export const HorusMatchesIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" />
    <circle cx="12" cy="12" r="2.7" />
    <path d="M12 3v2.2M12 18.8V21M3 12h2M19 12h2" />
  </svg>
);

/** البطولات — Winged Horus Trophy */
export const HorusTournamentsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
    <path d="M8 6H4l2 4h2M16 6h4l-2 4h-2" />
    <path d="M12 13v4M8.5 20h7M10 17h4" />
  </svg>
);

/** الفرق — Twin Horus Falcon Shield */
export const HorusTeamsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M12 3l7.5 3.5V12c0 4.6-3.2 7.8-7.5 9.5C7.7 19.8 4.5 16.6 4.5 12V6.5L12 3z" />
    <path d="M7.5 10l4.5 2 4.5-2M12 12v5.5" />
  </svg>
);

/** صناع المحتوى — Horus Broadcast Crest */
export const HorusCreatorsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <polygon points="12 3 21 8.5 18 19.5 6 19.5 3 8.5" />
    <polygon points="10.2 9.5 15.5 12.5 10.2 15.5" fill="currentColor" stroke="none" />
  </svg>
);
