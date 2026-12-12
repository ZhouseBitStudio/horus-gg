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
          accent: '#8a5000',
          activeText: '#ffffff',
          tintBg: 'rgba(138, 80, 0, 0.12)',
          glowRgba: 'rgba(138, 80, 0, 0.14)',
        }
      : {
          accent: '#c89b3c',
          activeText: '#1a1200',
          tintBg: 'rgba(200, 155, 60, 0.14)',
          glowRgba: 'rgba(200, 155, 60, 0.16)',
        };
  }

  if (game === 'valorant') {
    return theme === 'light'
      ? {
          accent: '#b42332',
          activeText: '#ffffff',
          tintBg: 'rgba(180, 35, 50, 0.11)',
          glowRgba: 'rgba(180, 35, 50, 0.14)',
        }
      : {
          accent: '#d92638',
          activeText: '#ffffff',
          tintBg: 'rgba(217, 38, 56, 0.15)',
          glowRgba: 'rgba(217, 38, 56, 0.18)',
        };
  }

  // wild-rift
  return theme === 'light'
    ? {
        accent: '#006c80',
        activeText: '#ffffff',
        tintBg: 'rgba(0, 108, 128, 0.12)',
        glowRgba: 'rgba(0, 108, 128, 0.14)',
      }
    : {
        accent: '#00b8d9',
        activeText: '#001f26',
        tintBg: 'rgba(0, 184, 217, 0.14)',
        glowRgba: 'rgba(0, 184, 217, 0.16)',
      };
}
