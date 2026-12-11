export type GameKey = 'wild-rift' | 'lol-pc' | 'valorant';

export interface GameColorPalette {
  accent: string;
  activeText: string;
  tintBg: string;
  glowRgba: string;
}

export function getGameColors(game: GameKey, theme: 'dark' | 'light' = 'dark'): GameColorPalette {
  if (game === 'lol-pc') {
    return theme === 'light'
      ? {
          accent: '#9a7b3c',
          activeText: '#ffffff',
          tintBg: 'rgba(154, 123, 60, 0.14)',
          glowRgba: 'rgba(200, 170, 110, 0.22)',
        }
      : {
          accent: '#c8aa6e',
          activeText: '#030406',
          tintBg: 'rgba(200, 170, 110, 0.15)',
          glowRgba: 'rgba(200, 170, 110, 0.22)',
        };
  }

  if (game === 'valorant') {
    return theme === 'light'
      ? {
          accent: '#e11d48',
          activeText: '#ffffff',
          tintBg: 'rgba(225, 29, 72, 0.12)',
          glowRgba: 'rgba(255, 70, 85, 0.20)',
        }
      : {
          accent: '#ff4655',
          activeText: '#ffffff',
          tintBg: 'rgba(255, 70, 85, 0.15)',
          glowRgba: 'rgba(255, 70, 85, 0.22)',
        };
  }

  // wild-rift
  return theme === 'light'
    ? {
        accent: '#0284c7',
        activeText: '#ffffff',
        tintBg: 'rgba(2, 132, 199, 0.12)',
        glowRgba: 'rgba(56, 189, 248, 0.20)',
      }
    : {
        accent: '#38bdf8',
        activeText: '#030406',
        tintBg: 'rgba(56, 189, 248, 0.15)',
        glowRgba: 'rgba(56, 189, 248, 0.22)',
      };
}
