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
          accent: '#734200',
          activeText: '#ffffff',
          tintBg: 'rgba(115, 66, 0, 0.14)',
          glowRgba: 'rgba(115, 66, 0, 0.16)',
        }
      : {
          accent: '#8c661c',
          activeText: '#ffffff',
          tintBg: 'rgba(140, 102, 28, 0.16)',
          glowRgba: 'rgba(140, 102, 28, 0.18)',
        };
  }

  if (game === 'valorant') {
    return theme === 'light'
      ? {
          accent: '#8f1926',
          activeText: '#ffffff',
          tintBg: 'rgba(143, 25, 38, 0.13)',
          glowRgba: 'rgba(143, 25, 38, 0.16)',
        }
      : {
          accent: '#9b1c28',
          activeText: '#ffffff',
          tintBg: 'rgba(155, 28, 40, 0.18)',
          glowRgba: 'rgba(155, 28, 40, 0.2)',
        };
  }

  // wild-rift
  return theme === 'light'
    ? {
        accent: '#005666',
        activeText: '#ffffff',
        tintBg: 'rgba(0, 86, 102, 0.14)',
        glowRgba: 'rgba(0, 86, 102, 0.16)',
      }
    : {
        accent: '#0284c7',
        activeText: '#ffffff',
        tintBg: 'rgba(2, 132, 199, 0.16)',
        glowRgba: 'rgba(2, 132, 199, 0.18)',
      };
}
