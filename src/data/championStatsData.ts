import { isChampionInWildRift } from './patchHistoryData';
import { LOL_CHAMPION_DATA, WR_CHAMPION_DATA, type LiveChampionData } from './championLiveData';

export function getLiveChampionData(
  champId: string,
  game: 'wild-rift' | 'lol-pc'
): LiveChampionData | undefined {
  return game === 'wild-rift' ? WR_CHAMPION_DATA[champId] : LOL_CHAMPION_DATA[champId];
}

/** Wrap a Latin or numeric run so it cannot reorder the Arabic around it. */
const iso = (v: string | number) => `\u2068${v}\u2069`;

function liveMatchupReason(live: LiveChampionData, _champId: string, game: 'wild-rift' | 'lol-pc'): { ar: string; en: string } {
  const best = live.strongAgainst[0];
  const worst = live.counteredBy[0];
  if (game === 'wild-rift') {
    return { ar: '', en: '' };
  }
  const partsEn: string[] = [];
  const partsAr: string[] = [];
  if (best && best.wr != null) {
    partsEn.push(`best matchup ${best.id} at ${best.wr.toFixed(1)}% (${best.games?.toLocaleString()} games)`);
    partsAr.push(`أفضل مواجهة ضد ${iso(best.id)} بنسبة فوز ${iso(`${best.wr.toFixed(1)}%`)} في ${iso(best.games?.toLocaleString() ?? '')} مباراة`);
  }
  if (worst && worst.wr != null) {
    partsEn.push(`hardest ${worst.id} at ${worst.wr.toFixed(1)}%`);
    partsAr.push(`أصعب مواجهة ضد ${iso(worst.id)} بنسبة فوز ${iso(`${worst.wr.toFixed(1)}%`)}`);
  }
  if (!partsAr.length) return { ar: '', en: '' };
  return {
    ar: `${partsAr.join('، ')}.`,
    en: `${partsEn.join(', ')}.`,
  };
}

// Live Wild Rift Win Rate, Pick Rate, Ban Rate & Counter Matchups
export interface ChampionLiveStat {
  winRate: number;
  pickRate: number;
  banRate: number;
  lane: string;
  date?: string;
}

export interface ChampionCounterData {
  strongAgainst: string[];
  counteredBy: string[];
  matchupRates?: Record<string, number>;
  reasonAr?: string;
  reasonEn?: string;
}

export const WR_CHAMPION_STATS: Record<string, ChampionLiveStat> = {
  "Orianna": {
    "winRate": 52.4,
    "pickRate": 6.03,
    "banRate": 0.76,
    "lane": "Mid",
    "date": "20261209"
  },
  "Vladimir": {
    "winRate": 52.28,
    "pickRate": 5.75,
    "banRate": 4.53,
    "lane": "Mid",
    "date": "20261209"
  },
  "Hwei": {
    "winRate": 52.1,
    "pickRate": 4.75,
    "banRate": 20.47,
    "lane": "Mid",
    "date": "20261209"
  },
  "Galio": {
    "winRate": 52.07,
    "pickRate": 10.56,
    "banRate": 5.15,
    "lane": "Mid",
    "date": "20261209"
  },
  "Brand": {
    "winRate": 52.01,
    "pickRate": 9.49,
    "banRate": 12.36,
    "lane": "Mid",
    "date": "20261209"
  },
  "Zyra": {
    "winRate": 51.15,
    "pickRate": 4.76,
    "banRate": 37.11,
    "lane": "Support",
    "date": "20261209"
  },
  "Viktor": {
    "winRate": 51.9,
    "pickRate": 4.91,
    "banRate": 1.1,
    "lane": "Mid",
    "date": "20261209"
  },
  "Morgana": {
    "winRate": 51.09,
    "pickRate": 6.3,
    "banRate": 40.13,
    "lane": "Support",
    "date": "20261209"
  },
  "Lissandra": {
    "winRate": 51.66,
    "pickRate": 4.01,
    "banRate": 6.15,
    "lane": "Mid",
    "date": "20261209"
  },
  "Ahri": {
    "winRate": 51.59,
    "pickRate": 5.92,
    "banRate": 0.33,
    "lane": "Mid",
    "date": "20261209"
  },
  "Taliyah": {
    "winRate": 51.23,
    "pickRate": 2.49,
    "banRate": 1.01,
    "lane": "Mid",
    "date": "20261209"
  },
  "Teemo": {
    "winRate": 53.08,
    "pickRate": 5.4,
    "banRate": 25.54,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Kassadin": {
    "winRate": 51.2,
    "pickRate": 1.57,
    "banRate": 0.46,
    "lane": "Mid",
    "date": "20261209"
  },
  "Ekko": {
    "winRate": 51.17,
    "pickRate": 3.2,
    "banRate": 0.78,
    "lane": "Mid",
    "date": "20261209"
  },
  "AurelionSol": {
    "winRate": 51.16,
    "pickRate": 4.85,
    "banRate": 2.17,
    "lane": "Mid",
    "date": "20261209"
  },
  "Veigar": {
    "winRate": 51.06,
    "pickRate": 9.7,
    "banRate": 15.09,
    "lane": "Mid",
    "date": "20261209"
  },
  "Syndra": {
    "winRate": 50.92,
    "pickRate": 7.17,
    "banRate": 19.08,
    "lane": "Mid",
    "date": "20261209"
  },
  "Swain": {
    "winRate": 47.61,
    "pickRate": 3.41,
    "banRate": 3.89,
    "lane": "Support",
    "date": "20261209"
  },
  "Annie": {
    "winRate": 50.51,
    "pickRate": 2.28,
    "banRate": 0.2,
    "lane": "Mid",
    "date": "20261209"
  },
  "Kennen": {
    "winRate": 49.85,
    "pickRate": 2.45,
    "banRate": 0.91,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Aurora": {
    "winRate": 50.39,
    "pickRate": 2.7,
    "banRate": 3.85,
    "lane": "Mid",
    "date": "20261209"
  },
  "Norra": {
    "winRate": 50.28,
    "pickRate": 1.01,
    "banRate": 5.14,
    "lane": "Mid",
    "date": "20261209"
  },
  "Velkoz": {
    "winRate": 50.19,
    "pickRate": 2.9,
    "banRate": 0.7,
    "lane": "Mid",
    "date": "20261209"
  },
  "Zed": {
    "winRate": 50.09,
    "pickRate": 3.7,
    "banRate": 2.51,
    "lane": "Mid",
    "date": "20261209"
  },
  "Vex": {
    "winRate": 49.97,
    "pickRate": 2.13,
    "banRate": 0.62,
    "lane": "Mid",
    "date": "20261209"
  },
  "TwistedFate": {
    "winRate": 49.71,
    "pickRate": 5.9,
    "banRate": 0.94,
    "lane": "Mid",
    "date": "20261209"
  },
  "Heimerdinger": {
    "winRate": 49.55,
    "pickRate": 1.62,
    "banRate": 1.92,
    "lane": "Mid",
    "date": "20261209"
  },
  "Lux": {
    "winRate": 50.22,
    "pickRate": 9.25,
    "banRate": 18.06,
    "lane": "Support",
    "date": "20261209"
  },
  "Ziggs": {
    "winRate": 48.75,
    "pickRate": 6.57,
    "banRate": 3.09,
    "lane": "Mid",
    "date": "20261209"
  },
  "Ryze": {
    "winRate": 48.64,
    "pickRate": 2.34,
    "banRate": 1.11,
    "lane": "Mid",
    "date": "20261209"
  },
  "Fizz": {
    "winRate": 48.31,
    "pickRate": 2.38,
    "banRate": 3.08,
    "lane": "Mid",
    "date": "20261209"
  },
  "Jayce": {
    "winRate": 49.28,
    "pickRate": 3.4,
    "banRate": 3.36,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Ezreal": {
    "winRate": 51.3,
    "pickRate": 15.51,
    "banRate": 1.12,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Katarina": {
    "winRate": 47.99,
    "pickRate": 1.27,
    "banRate": 0.47,
    "lane": "Mid",
    "date": "20261209"
  },
  "Yone": {
    "winRate": 48.6,
    "pickRate": 4.4,
    "banRate": 5.86,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Akali": {
    "winRate": 47.66,
    "pickRate": 5.75,
    "banRate": 3.08,
    "lane": "Mid",
    "date": "20261209"
  },
  "Sylas": {
    "winRate": 47.65,
    "pickRate": 6.59,
    "banRate": 62.78,
    "lane": "Mid",
    "date": "20261209"
  },
  "Yasuo": {
    "winRate": 47.49,
    "pickRate": 7.94,
    "banRate": 9.07,
    "lane": "Mid",
    "date": "20261209"
  },
  "Mel": {
    "winRate": 46.27,
    "pickRate": 6.82,
    "banRate": 18.67,
    "lane": "Mid",
    "date": "20261209"
  },
  "Shen": {
    "winRate": 53.52,
    "pickRate": 2.29,
    "banRate": 0.7,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Vayne": {
    "winRate": 49.23,
    "pickRate": 6.42,
    "banRate": 5.35,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Ambessa": {
    "winRate": 51.91,
    "pickRate": 2.59,
    "banRate": 1.36,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Malphite": {
    "winRate": 50.98,
    "pickRate": 9.99,
    "banRate": 33.46,
    "lane": "Support",
    "date": "20261209"
  },
  "KSante": {
    "winRate": 51.67,
    "pickRate": 7.76,
    "banRate": 21.34,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Kalista": {
    "winRate": 48.55,
    "pickRate": 5.19,
    "banRate": 13.32,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Mordekaiser": {
    "winRate": 51.46,
    "pickRate": 10.46,
    "banRate": 36.09,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Olaf": {
    "winRate": 51.68,
    "pickRate": 1.7,
    "banRate": 1.66,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Garen": {
    "winRate": 51.4,
    "pickRate": 14.78,
    "banRate": 2.87,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Chogath": {
    "winRate": 50.85,
    "pickRate": 7.75,
    "banRate": 24.97,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Smolder": {
    "winRate": 52.41,
    "pickRate": 9.07,
    "banRate": 6.68,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Jax": {
    "winRate": 50.66,
    "pickRate": 4.4,
    "banRate": 0.65,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Gnar": {
    "winRate": 50.53,
    "pickRate": 3.95,
    "banRate": 0.78,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Sett": {
    "winRate": 50.52,
    "pickRate": 7.46,
    "banRate": 1.43,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "DrMundo": {
    "winRate": 50.51,
    "pickRate": 6.5,
    "banRate": 2.39,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Nautilus": {
    "winRate": 49.04,
    "pickRate": 14.57,
    "banRate": 6.14,
    "lane": "Support",
    "date": "20261209"
  },
  "MonkeyKing": {
    "winRate": 50.1,
    "pickRate": 3.33,
    "banRate": 0.42,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Rumble": {
    "winRate": 50.13,
    "pickRate": 1.8,
    "banRate": 0.36,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Fiora": {
    "winRate": 49.99,
    "pickRate": 3.21,
    "banRate": 0.68,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Gwen": {
    "winRate": 49.96,
    "pickRate": 3.77,
    "banRate": 5.03,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Ornn": {
    "winRate": 49.94,
    "pickRate": 1.68,
    "banRate": 0.24,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Aatrox": {
    "winRate": 49.89,
    "pickRate": 6.79,
    "banRate": 9.5,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Camille": {
    "winRate": 49.88,
    "pickRate": 2.74,
    "banRate": 0.18,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Volibear": {
    "winRate": 49.82,
    "pickRate": 5.31,
    "banRate": 5.68,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Darius": {
    "winRate": 49.81,
    "pickRate": 15.59,
    "banRate": 14.26,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Kayle": {
    "winRate": 49.78,
    "pickRate": 1.95,
    "banRate": 0.25,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Sion": {
    "winRate": 49.43,
    "pickRate": 2.19,
    "banRate": 0.3,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Renekton": {
    "winRate": 49.41,
    "pickRate": 4.37,
    "banRate": 0.5,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Poppy": {
    "winRate": 49.4,
    "pickRate": 1.34,
    "banRate": 0.23,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Urgot": {
    "winRate": 49.01,
    "pickRate": 3.84,
    "banRate": 2.14,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Riven": {
    "winRate": 48.78,
    "pickRate": 1.79,
    "banRate": 0.36,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Irelia": {
    "winRate": 47.12,
    "pickRate": 1.6,
    "banRate": 0.9,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Nasus": {
    "winRate": 46.56,
    "pickRate": 6.72,
    "banRate": 2.54,
    "lane": "Baron (Top)",
    "date": "20261209"
  },
  "Tryndamere": {
    "winRate": 49.44,
    "pickRate": 6.29,
    "banRate": 19.89,
    "lane": "Jungle",
    "date": "20261209"
  },
  "KogMaw": {
    "winRate": 52.07,
    "pickRate": 2.06,
    "banRate": 0.15,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Sivir": {
    "winRate": 51.72,
    "pickRate": 7.17,
    "banRate": 0.24,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Ashe": {
    "winRate": 51.57,
    "pickRate": 7.1,
    "banRate": 0.18,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Xayah": {
    "winRate": 51.54,
    "pickRate": 5.26,
    "banRate": 0.34,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Corki": {
    "winRate": 50.76,
    "pickRate": 2.38,
    "banRate": 0.06,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Jhin": {
    "winRate": 50.75,
    "pickRate": 13.85,
    "banRate": 0.68,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Samira": {
    "winRate": 50.3,
    "pickRate": 7.99,
    "banRate": 6.84,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Twitch": {
    "winRate": 50.2,
    "pickRate": 7.59,
    "banRate": 2.78,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Varus": {
    "winRate": 49.93,
    "pickRate": 5.2,
    "banRate": 0.36,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "MissFortune": {
    "winRate": 49.87,
    "pickRate": 14.52,
    "banRate": 1.92,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Kaisa": {
    "winRate": 49.73,
    "pickRate": 16.83,
    "banRate": 1.29,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Caitlyn": {
    "winRate": 49.66,
    "pickRate": 18.25,
    "banRate": 4.07,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Jinx": {
    "winRate": 49.6,
    "pickRate": 11.72,
    "banRate": 0.55,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Lucian": {
    "winRate": 48.99,
    "pickRate": 3.97,
    "banRate": 0.08,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Zeri": {
    "winRate": 48.75,
    "pickRate": 1.07,
    "banRate": 0.03,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Yunara": {
    "winRate": 48.23,
    "pickRate": 5,
    "banRate": 2.98,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Tristana": {
    "winRate": 47.96,
    "pickRate": 8.13,
    "banRate": 0.28,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Draven": {
    "winRate": 47.94,
    "pickRate": 6.1,
    "banRate": 3.71,
    "lane": "Dragon (ADC)",
    "date": "20261209"
  },
  "Braum": {
    "winRate": 53.68,
    "pickRate": 4.87,
    "banRate": 2.03,
    "lane": "Support",
    "date": "20261209"
  },
  "Sona": {
    "winRate": 51.77,
    "pickRate": 3.34,
    "banRate": 0.27,
    "lane": "Support",
    "date": "20261209"
  },
  "Thresh": {
    "winRate": 51.65,
    "pickRate": 15.62,
    "banRate": 17.7,
    "lane": "Support",
    "date": "20261209"
  },
  "Rell": {
    "winRate": 51.51,
    "pickRate": 3.17,
    "banRate": 1.47,
    "lane": "Support",
    "date": "20261209"
  },
  "Soraka": {
    "winRate": 51.43,
    "pickRate": 4.46,
    "banRate": 1.81,
    "lane": "Support",
    "date": "20261209"
  },
  "Leona": {
    "winRate": 51.33,
    "pickRate": 10.96,
    "banRate": 8.52,
    "lane": "Support",
    "date": "20261209"
  },
  "Janna": {
    "winRate": 51.3,
    "pickRate": 1.8,
    "banRate": 0.16,
    "lane": "Support",
    "date": "20261209"
  },
  "Karma": {
    "winRate": 50.95,
    "pickRate": 4.43,
    "banRate": 0.56,
    "lane": "Support",
    "date": "20261209"
  },
  "Senna": {
    "winRate": 50.94,
    "pickRate": 5.58,
    "banRate": 2.58,
    "lane": "Support",
    "date": "20261209"
  },
  "Nami": {
    "winRate": 50.44,
    "pickRate": 4.08,
    "banRate": 0.13,
    "lane": "Support",
    "date": "20261209"
  },
  "Maokai": {
    "winRate": 50.38,
    "pickRate": 4.71,
    "banRate": 0.7,
    "lane": "Support",
    "date": "20261209"
  },
  "Zilean": {
    "winRate": 50.19,
    "pickRate": 1.01,
    "banRate": 0.79,
    "lane": "Support",
    "date": "20261209"
  },
  "Seraphine": {
    "winRate": 49.54,
    "pickRate": 7.61,
    "banRate": 1.83,
    "lane": "Support",
    "date": "20261209"
  },
  "Pyke": {
    "winRate": 49.35,
    "pickRate": 3.74,
    "banRate": 2.99,
    "lane": "Support",
    "date": "20261209"
  },
  "Rakan": {
    "winRate": 49.3,
    "pickRate": 3.33,
    "banRate": 0.47,
    "lane": "Support",
    "date": "20261209"
  },
  "Blitzcrank": {
    "winRate": 49.21,
    "pickRate": 7.42,
    "banRate": 2.74,
    "lane": "Support",
    "date": "20261209"
  },
  "Alistar": {
    "winRate": 48.62,
    "pickRate": 4.78,
    "banRate": 0.74,
    "lane": "Support",
    "date": "20261209"
  },
  "Milio": {
    "winRate": 48.5,
    "pickRate": 2.27,
    "banRate": 2.6,
    "lane": "Support",
    "date": "20261209"
  },
  "Lulu": {
    "winRate": 47.51,
    "pickRate": 7.41,
    "banRate": 8.51,
    "lane": "Support",
    "date": "20261209"
  },
  "Yuumi": {
    "winRate": 47.37,
    "pickRate": 7.51,
    "banRate": 32.6,
    "lane": "Support",
    "date": "20261209"
  },
  "Amumu": {
    "winRate": 55.72,
    "pickRate": 3.38,
    "banRate": 0.1,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Skarner": {
    "winRate": 55.45,
    "pickRate": 1.92,
    "banRate": 0.7,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Rammus": {
    "winRate": 55.24,
    "pickRate": 4.05,
    "banRate": 5.21,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Nunu": {
    "winRate": 54.36,
    "pickRate": 1.67,
    "banRate": 0.67,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Shyvana": {
    "winRate": 53.51,
    "pickRate": 7.81,
    "banRate": 1.72,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Nocturne": {
    "winRate": 52.8,
    "pickRate": 6.34,
    "banRate": 59.11,
    "lane": "Jungle",
    "date": "20261209"
  },
  "JarvanIV": {
    "winRate": 52.74,
    "pickRate": 7.14,
    "banRate": 0.54,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Fiddlesticks": {
    "winRate": 51.9,
    "pickRate": 1.39,
    "banRate": 0.54,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Lillia": {
    "winRate": 51.83,
    "pickRate": 2.21,
    "banRate": 0.74,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Kayn": {
    "winRate": 51.33,
    "pickRate": 5.17,
    "banRate": 1.99,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Kindred": {
    "winRate": 50.57,
    "pickRate": 1.88,
    "banRate": 0.31,
    "lane": "Jungle",
    "date": "20261209"
  },
  "XinZhao": {
    "winRate": 50.47,
    "pickRate": 8.33,
    "banRate": 1.55,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Pantheon": {
    "winRate": 50.43,
    "pickRate": 6.48,
    "banRate": 4.18,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Nidalee": {
    "winRate": 50.22,
    "pickRate": 2.05,
    "banRate": 2.53,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Talon": {
    "winRate": 50.04,
    "pickRate": 2.21,
    "banRate": 1.04,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Evelynn": {
    "winRate": 49.95,
    "pickRate": 1.91,
    "banRate": 0.95,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Vi": {
    "winRate": 49.74,
    "pickRate": 4.52,
    "banRate": 0.49,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Rengar": {
    "winRate": 49.38,
    "pickRate": 1.82,
    "banRate": 1.52,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Khazix": {
    "winRate": 49.19,
    "pickRate": 4.92,
    "banRate": 0.37,
    "lane": "Jungle",
    "date": "20261209"
  },
  "LeeSin": {
    "winRate": 49.04,
    "pickRate": 15.05,
    "banRate": 12.6,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Hecarim": {
    "winRate": 48.81,
    "pickRate": 1.98,
    "banRate": 0.98,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Warwick": {
    "winRate": 48.71,
    "pickRate": 1.71,
    "banRate": 0.4,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Graves": {
    "winRate": 48.65,
    "pickRate": 7.75,
    "banRate": 0.87,
    "lane": "Jungle",
    "date": "20261209"
  },
  "Viego": {
    "winRate": 47.06,
    "pickRate": 3.58,
    "banRate": 2.04,
    "lane": "Jungle",
    "date": "20261209"
  },
  "MasterYi": {
    "winRate": 46.12,
    "pickRate": 9.52,
    "banRate": 43.02,
    "lane": "Jungle",
    "date": "20261209"
  },
  "RekSai": {
    "winRate": 39.36,
    "pickRate": 3.9,
    "banRate": 7.12,
    "lane": "Jungle",
    "date": "20261209"
  }
};

const WR_STAT_KEY_ALIASES: Record<string, string> = {
  ksante: 'KSante',
  kogmaw: 'KogMaw',
  reksai: 'RekSai',
};

/**
 * Merge the fresher bootstrap stats over the bundled snapshot. Bootstrap keys
 * have shipped mis-cased (Ksante/Kogmaw/Reksai), which silently dropped those
 * champions' stats, and the snapshot covers champions the fresher set misses.
 * Champions absent from both (e.g. Bard, Diana) stay absent so the UI can
 * show an honest empty state instead of invented numbers.
 */
export function mergeWrChampionStats(
  remote: Record<string, ChampionLiveStat> | undefined | null
): Record<string, ChampionLiveStat> {
  if (!remote || Object.keys(remote).length === 0) return WR_CHAMPION_STATS;
  const byLower = new Map(Object.keys(WR_CHAMPION_STATS).map((k) => [k.toLowerCase(), k]));
  const merged: Record<string, ChampionLiveStat> = { ...WR_CHAMPION_STATS };
  for (const [rawKey, stat] of Object.entries(remote)) {
    if (!stat || typeof stat.winRate !== 'number') continue;
    const key = WR_STAT_KEY_ALIASES[rawKey.toLowerCase()] || byLower.get(rawKey.toLowerCase()) || rawKey;
    merged[key] = stat;
  }
  return merged;
}

export const CHAMPION_COUNTERS: Record<string, ChampionCounterData> = {
  Yasuo: {
    strongAgainst: ['Lux', 'Ahri', 'Syndra', 'Jinx'],
    counteredBy: ['Darius', 'Renekton', 'Malphite', 'Annie'],
    reasonAr: 'جدار الريح (W) يوقف مهارات المدى الطويل، لكنه ضعيف ضد التحكم المباشر والقتال القريب القوي.',
    reasonEn: 'Wind Wall shuts down projectile mages, while point-click CC and bruisers punish his melee commits.',
  },
  Yone: {
    strongAgainst: ['Lux', 'Syndra', 'Viktor', 'Ashe'],
    counteredBy: ['Renekton', 'Akali', 'Zed', 'Pantheon'],
    reasonAr: 'يتفوق على السحرة ثابتي الحركة عبر اندفاعاته، لكنه يعاني ضد القتلة والمقاتلين في المراحل المبكرة.',
    reasonEn: 'Punishes immobile mages with long-range engages, but struggles against early-game bruisers and assassins.',
  },
  Zed: {
    strongAgainst: ['Lux', 'Jhin', 'Syndra', 'Viktor'],
    counteredBy: ['Lissandra', 'Malphite', 'Kayle', 'Lulu'],
    reasonAr: 'ينهي السحرة والرماة بسرعة عالية، لكن دروع الحماية و R ليساندرا ولولو توقف انفجاره.',
    reasonEn: 'Deletes squishy mages and ADCs, but stasis, armor stacking, and Lulu/Lissandra peel shut down his ult.',
  },
  Ahri: {
    strongAgainst: ['Lux', 'Veigar', 'Viktor', 'TwistedFate'],
    counteredBy: ['Yasuo', 'Zed', 'Kassadin', 'Syndra'],
    reasonAr: 'تسيطر على الخط بحركتها السريعة و Charm، لكنها تتأثر بجدار ياسو وضغط كاسادين في الليت جيم.',
    reasonEn: 'Controls waves and picks off immobile mages with Charm, but struggles into Yasuo Wind Wall and Kassadin scaling.',
  },
  Lux: {
    strongAgainst: ['Veigar', 'Orianna', 'Seraphine', 'MissFortune'],
    counteredBy: ['Yasuo', 'Zed', 'Fizz', 'Nautilus'],
    reasonAr: 'تتفوق بالمدى البعيد والضرر المفاجئ، لكنها هشة جداً أمام القتلة أصحاب الاندفاع السريع.',
    reasonEn: 'Dominates long-range poke lanes, but lacks mobility against assassins and hard-engage supports.',
  },
  Darius: {
    strongAgainst: ['Garen', 'Nasus', 'Yasuo', 'Riven'],
    counteredBy: ['Vayne', 'Kayle', 'Kennen', 'Quinn'],
    reasonAr: 'يسحق المقاتلين القريبين بتراكم النزيف، لكنه يعاني ضد الأبطال بعيدي المدى أصحاب الحركة المستمرة.',
    reasonEn: 'Wins extended melee duels with Hemorrhage stacks, but gets kited by ranged top laners.',
  },
  LeeSin: {
    strongAgainst: ['MasterYi', 'Evelynn', 'Amumu', 'Khazix'],
    counteredBy: ['Rammus', 'Warwick', 'Graves', 'Poppy'],
    reasonAr: 'يفرض سيطرة مبكرة في الأدغال والغزوات، لكن الدروع العالية و W بوبي تمنع اندفاعه.',
    reasonEn: 'Dominates early skirmishes and invades, but armor stackers and anti-dash kits shut him down.',
  },
  Jinx: {
    strongAgainst: ['Vayne', 'Sivir', 'Kaisa', 'KogMaw'],
    counteredBy: ['Draven', 'Lucian', 'Zed', 'Nautilus'],
    reasonAr: 'تتفوق في القتال الجماعي بمدى الصواريخ، لكنها تحتاج حماية لأنها بلا مهارات هروب في البداية.',
    reasonEn: 'Outranges scaling ADCs in teamfights, but is vulnerable to early lane bullies and dive assassins.',
  },
  Kaisa: {
    strongAgainst: ['Ezreal', 'Vayne', 'Sivir', 'Jhin'],
    counteredBy: ['Caitlyn', 'Draven', 'MissFortune', 'Leona'],
    reasonAr: 'تتفوق في القتال القصير وانفجار الباسيف، لكنها تعاني في الخط أمام الرماة طويلي المدى.',
    reasonEn: 'Excels in burst skirmishes and dive follow-up, but gets bullied early by long-range lane ADCs.',
  },
  Viego: {
    strongAgainst: ['MasterYi', 'Kayn', 'Khazix', 'Ekko'],
    counteredBy: ['Rammus', 'Kindred', 'Jax', 'LeeSin'],
    reasonAr: 'يقلب القتال الجماعي بالاستحواذ على الأرواح، لكنه يضعف أمام تعطيل الضربات الأساسية (Jax E / Rammus).',
    reasonEn: 'Snowballs teamfights with possession resets, but struggles into auto-attack denial and early duelists.',
  },
  Aatrox: {
    strongAgainst: ['Sion', 'Mordekaiser', 'Garen', 'Nasus'],
    counteredBy: ['Irelia', 'Fiora', 'Vayne', 'Kled'],
    reasonAr: 'يتفوق على التانكات الثقيلة بشفائه العالي، لكن الأبطال أصحاب الاندفاع المتكرر يتفادون ضرباته.',
    reasonEn: 'Sustains through heavy tanks with sweetspot Qs, but mobile duelists dodge his Q edges easily.',
  },
  Akali: {
    strongAgainst: ['Yasuo', 'Yone', 'Irelia', 'Viktor'],
    counteredBy: ['Galio', 'LeeSin', 'Lissandra', 'TwistedFate'],
    reasonAr: 'تستغل القناع والاندفاعات لهزيمة المقاتلين، لكن الكشف عن الاختفاء و R جاليو يوقفانها.',
    reasonEn: 'Outplays melee carries inside Shroud, but true-sight reveals and AoE magic CC shut her down.',
  },
  Irelia: {
    strongAgainst: ['Aatrox', 'Yasuo', 'Lux', 'Gnar'],
    counteredBy: ['Jax', 'Warwick', 'Sett', 'Malphite'],
    reasonAr: 'تتفوق على الرماة والسحرة بالاندفاع على المينيونز، لكنها تخسر المواجهة المباشرة أمام جاكس وسيت.',
    reasonEn: 'Dashes through waves to punish ranged champions, but loses straight melee duels to Jax and Sett.',
  },
  Garen: {
    strongAgainst: ['Riven', 'Nasus', 'Jax', 'Yasuo'],
    counteredBy: ['Darius', 'Vayne', 'Camille', 'Mordekaiser'],
    reasonAr: 'صامت (Silence) وصموده يربكان القتلة، لكنه يتضرر بشدة من الضرر الحقيقي (True Damage) وداريوس.',
    reasonEn: 'Silences combo-reliant fighters and sustains well, but struggles into true damage and extended duels.',
  },
  Thresh: {
    strongAgainst: ['Leona', 'Jinx', 'MissFortune', 'Nautilus'],
    counteredBy: ['Morgana', 'Sivir', 'Lulu', 'Braum'],
    reasonAr: 'يقطع اندفاع الخصوم بـ E وينقذ فريقه بالفانوس، لكن درع مورجانا الأسود يبطل خطافه.',
    reasonEn: 'Peels divers with Flay and saves allies with Lantern, while spellshields negate his Death Sentence.',
  },
  Caitlyn: {
    strongAgainst: ['Vayne', 'Kaisa', 'Sivir', 'Lucian'],
    counteredBy: ['Jhin', 'Ashe', 'MissFortune', 'Blitzcrank'],
    reasonAr: 'أطول مدى في بداية الجيم للضغط تحت البرج، لكنها حساسة جداً للخطافات والالتحام المفاجئ.',
    reasonEn: 'Abuses massive attack range to bully short-range ADCs, but is fragile against hard hook engages.',
  },
  Ezreal: {
    strongAgainst: ['Ashe', 'Jhin', 'MissFortune', 'Varus'],
    counteredBy: ['Kaisa', 'Draven', 'Vayne', 'Sivir'],
    reasonAr: 'آمن جداً بفضل E والرمي من بعيد، لكنه يفتقر للضرر المستمر مقارنة برماة الكريت في الليت جيم.',
    reasonEn: 'Plays safely with Arcane Shift and poke, but gets out-DPSed by hypercarries in late-game fights.',
  },
  Varus: {
    strongAgainst: ['Ashe', 'Caitlyn', 'Jhin', 'MissFortune'],
    counteredBy: ['Lucian', 'Tristana', 'Sivir', 'Nautilus'],
    reasonAr: 'يضغط بمدى Q ويبدأ القتال بـ R، لكنه بلا مهارة هروب أمام الاندفاع المباشر.',
    reasonEn: 'Controls lanes with piercing poke and R lockdown, but lacks escapes against dive lanes.',
  },
  Ambessa: {
    strongAgainst: ['Aatrox', 'Sion', 'Garen', 'Yasuo'],
    counteredBy: ['Renekton', 'Jax', 'Fiora', 'Poppy'],
    reasonAr: 'تتفوق بالحركة المستمرة وكسر الدروع، لكن W بوبي وإغلاق جاكس يحدان من اندفاعاتها.',
    reasonEn: 'Weaves constant dashes around slow bruisers, but struggles into anti-dash kits and duelists.',
  },
  Aurora: {
    strongAgainst: ['Ahri', 'Viktor', 'Orianna', 'Sylas'],
    counteredBy: ['Syndra', 'Zed', 'Kassadin', 'Galio'],
    reasonAr: 'تراوغ المهارات بحركتها وتحبس الخصوم في R، لكن سحرة الانفجار والقتلة يضغطون عليها.',
    reasonEn: 'Skirmishes cleanly with resets and realm trap, but burst assassins and long-range stunners punish her.',
  },
  Viktor: {
    strongAgainst: ['Azir', 'Orianna', 'Syndra', 'Veigar'],
    counteredBy: ['Zed', 'Fizz', 'Yone', 'Akali'],
    reasonAr: 'يسيطر على المينيونز والقتال الجماعي بـ E، لكنه ضعيف أمام القتلة أصحاب الحركة العالية.',
    reasonEn: 'Controls waves and teamfight zones with laser poke, but struggles against mobile gap-closing assassins.',
  },
  Mordekaiser: {
    strongAgainst: ['Garen', 'Malphite', 'Sion', 'Yasuo'],
    counteredBy: ['Fiora', 'Vayne', 'Olaf', 'Aatrox'],
    reasonAr: 'يعزل الأهداف بـ R ويسحق التانكات، لكن أولاف يكسر الـ R وفيورا تتفوق عليه في المبارزة.',
    reasonEn: 'Stat-checks tanks inside Death Realm, while Olaf R and percent-health duelists beat him.',
  },
  MasterYi: {
    strongAgainst: ['Amumu', 'Karthus', 'Evelynn', 'Kayn'],
    counteredBy: ['Rammus', 'Jax', 'LeeSin', 'Leona'],
    reasonAr: 'يدمر الفرق قليلة الـ CC في الليت جيم، لكن راموس وليونا يوقفانه بسهولة.',
    reasonEn: 'Shreds low-CC teams once scaled, but hard point-click CC and Rammus taunt shut him down.',
  },
  Malphite: {
    strongAgainst: ['Yasuo', 'Jax', 'Tryndamere', 'Irelia'],
    counteredBy: ['Sylas', 'Mordekaiser', 'Darius', 'Rumble'],
    reasonAr: 'يقلل سرعة الهجوم ويصمد أمام أبطال الـ AD، لكنه يضعف أمام الضرر السحري المستمر.',
    reasonEn: 'Stacks armor to neutralize AD auto-attackers, but struggles into sustained magic damage.',
  },
  Syndra: {
    strongAgainst: ['Ahri', 'Aurora', 'Orianna', 'Lux'],
    counteredBy: ['Fizz', 'Zed', 'Yasuo', 'Ekko'],
    reasonAr: 'تقطع اندفاعات الخط بـ E وتنفجر على هدف واحد، لكن فيز وزيد يتفادون الكرة بسهولة.',
    reasonEn: 'Disrupts mid lanes with Scatter the Weak and burst, but untargetable assassins dodge her combo.',
  },
  Riven: {
    strongAgainst: ['Yasuo', 'Yone', 'Irelia', 'Camille'],
    counteredBy: ['Renekton', 'Garen', 'Poppy', 'Malphite'],
    reasonAr: 'تتفوق في الاشتباكات القصيرة بالـ Combos، لكن رينيكتون وبوبي يقطعان اندفاعها.',
    reasonEn: 'Wins short trades with animation cancels, but Renekton stun and Poppy W shut down her dashes.',
  },
  Orianna: {
    strongAgainst: ['Veigar', 'Viktor', 'Ahri', 'Annie'],
    counteredBy: ['Syndra', 'Zed', 'Fizz', 'Yone'],
    reasonAr: 'تفرض مسافة آمنة بالكرة وتقلب القتال بـ R، لكنها تحتاج حذراً أمام القتلة المفاجئين.',
    reasonEn: 'Zones lanes with Command: Attack and game-changing Shockwaves, but fears high-burst divers.',
  },
  Draven: {
    strongAgainst: ['Jinx', 'Kaisa', 'Ezreal', 'Vayne'],
    counteredBy: ['Caitlyn', 'Ashe', 'Leona', 'Nautilus'],
    reasonAr: 'أقوى ضرر مبكر في مسار الدراجون لتحقيق التقدم السريع، لكنه هدف رئيسي للـ CC.',
    reasonEn: 'Bullies scaling ADCs with massive early axe damage, but struggles when locked down by hard CC.',
  },
  Fiora: {
    strongAgainst: ['Mordekaiser', 'Aatrox', 'Sion', 'Garen'],
    counteredBy: ['Malphite', 'Jax', 'Kennen', 'Renekton'],
    reasonAr: 'تصد الـ CC بـ W وتذيب التانكات بالضرر الحقيقي، لكنها تواجه صعوبة أمام هجمات مالفايت السريعة.',
    reasonEn: 'Parries predictable CC and melts tanks with true damage, but struggles into Malphite attack-speed slow.',
  },
  Jax: {
    strongAgainst: ['Irelia', 'MasterYi', 'Camille', 'Yasuo'],
    counteredBy: ['Malphite', 'Garen', 'Kennen', 'Gragas'],
    reasonAr: 'E تمنع الضربات الأساسية وتجعله ملك المبارزات، لكنه يتأثر بالضرر السحري والـ Poke.',
    reasonEn: 'Counter Strike nullifies auto-attackers in duels, while ranged magic poke punishes his lane.',
  },
  Morgana: {
    strongAgainst: ['Thresh', 'Blitzcrank', 'Leona', 'Nautilus'],
    counteredBy: ['Karma', 'Lulu', 'Zyra', 'Sivir'],
    reasonAr: 'الدرع الأسود (E) يحمي الرامي من أي خطاف أو تثبيت، لكنها تخسر أمام الدعم أصحاب الـ Poke المستمر.',
    reasonEn: 'Black Shield completely negates hook and engage supports, but enchanter/mage poke outtrades her.',
  },
  Leona: {
    strongAgainst: ['Jinx', 'Lux', 'Sona', 'Yuumi'],
    counteredBy: ['Morgana', 'Thresh', 'Braum', 'Alistar'],
    reasonAr: 'تثبيت متواصل مثالي لبدء القتال، لكن مورجانا وثريش يبطلان دخولها.',
    reasonEn: 'Chains heavy CC onto immobile squishies, but Black Shield and Flay interrupt her Zenith Blade.',
  },
  Vayne: {
    strongAgainst: ['Darius', 'Garen', 'Mordekaiser', 'Sion'],
    counteredBy: ['Caitlyn', 'Draven', 'Jinx', 'MissFortune'],
    reasonAr: 'تذيب التانكات بضرر W الحقيقي، لكنها تعاني في البداية أمام الرماة طويلي المدى.',
    reasonEn: 'Shreds high-HP tanks with Silver Bolts true damage, but suffers early against long-range ADCs.',
  },
  Ziggs: {
    strongAgainst: ['Orianna', 'Lux', 'Veigar', 'Caitlyn'],
    counteredBy: ['Zed', 'Fizz', 'Yasuo', 'Katarina'],
    reasonAr: 'يمسح الموجات ويدمر الأبراج بسرعة، لكنه مكشوف تماماً أمام القتلة.',
    reasonEn: 'Clears waves and melts towers from afar, but is very vulnerable to dive assassins.',
  },
  Katarina: {
    strongAgainst: ['Veigar', 'Lux', 'Ziggs', 'Velkoz'],
    counteredBy: ['Galio', 'Lissandra', 'Yasuo', 'Diana'],
    reasonAr: 'تتنقل بين الخناجر وتنهي القتال بسرعة، لكن أي CC فوري يوقف الـ R الخاص بها.',
    reasonEn: 'Resets rapidly in messy fights, while instant point-click CC cancels Death Lotus immediately.',
  },
  Samira: {
    strongAgainst: ['Ezreal', 'Ashe', 'Lux', 'Jhin'],
    counteredBy: ['Leona', 'Nautilus', 'Alistar', 'Caitlyn'],
    reasonAr: 'توقف المقذوفات بـ W وتدخل بقوة في القتال، لكنها تنكسر فوراً أمام الـ CC الثقيل.',
    reasonEn: 'Blocks projectiles with Blade Whirl, but heavy stun chains stop her Inferno Trigger.',
  },
  Teemo: {
    strongAgainst: ['Garen', 'Nasus', 'Darius', 'Tryndamere'],
    counteredBy: ['Olaf', 'Aatrox', 'Mordekaiser', 'Kennen'],
    reasonAr: 'يعمي المقاتلين المعتمدين على الضربات الأساسية بـ Q، لكنه ضعيف أمام المهارات السحرية والاندفاع.',
    reasonEn: 'Blinds auto-attacking melee tops, but struggles against spell-reliant bruisers and mages.',
  },
  Kayle: {
    strongAgainst: ['Garen', 'Darius', 'Singed', 'Sion'],
    counteredBy: ['Irelia', 'Jax', 'Kennen', 'Tryndamere'],
    reasonAr: 'تتسيد الليت جيم بالمدى والضرر المختلط و R الحماية، لكنها هشة جداً في المراحل المبكرة.',
    reasonEn: 'Outscales slow bruisers in late game, but gets punished early by gap-closing divers.',
  },
  Sett: {
    strongAgainst: ['Irelia', 'Yasuo', 'Yone', 'Sion'],
    counteredBy: ['Vayne', 'Kennen', 'Darius', 'Jax'],
    reasonAr: 'يسحق المقاتلين القريبين بلكمة W الحقيقية، لكنه يعاني ضد الأبطال بعيدي المدى.',
    reasonEn: 'Punishes melee divers with Haymaker true damage, but gets kited by ranged top laners.',
  },
  Renekton: {
    strongAgainst: ['Yasuo', 'Yone', 'Riven', 'Irelia'],
    counteredBy: ['Garen', 'Darius', 'Vayne', 'Kennen'],
    reasonAr: 'W يكسر الدروع ويثبت الأهداف الرشيقة فوراً، لكنه يضعف في الليت جيم أمام التانكات.',
    reasonEn: 'Breaks shields and locks down mobile carries early, but gets outscaled by tanky juggernauts.',
  },
  Nasus: {
    strongAgainst: ['Kayle', 'Malphite', 'Yasuo', 'Tryndamere'],
    counteredBy: ['Darius', 'Garen', 'Vayne', 'Olaf'],
    reasonAr: 'يبطئ سرعة الهجوم بـ W ويزيد ضرره بلا حدود، لكنه ضعيف في البداية أمام الضغط القوي.',
    reasonEn: 'Cripples attack-speed carries with Wither, but struggles early into lane bullies.',
  },
  Lucian: {
    strongAgainst: ['Vayne', 'Kaisa', 'Ezreal', 'Ashe'],
    counteredBy: ['Caitlyn', 'Draven', 'Leona', 'Nautilus'],
    reasonAr: 'أقوى تريدات مبكرة في مسار الدراجون مع Nami أو Braum، لكن مداه القصير يعرضه للخطر.',
    reasonEn: 'Dominates early short trades with double-shot passive, but has short range.',
  },
  Ashe: {
    strongAgainst: ['Caitlyn', 'Ezreal', 'Kalista', 'Jhin'],
    counteredBy: ['Draven', 'Samira', 'Nautilus', 'Blitzcrank'],
    reasonAr: 'تبطئ الخصوم بكل ضربة وتفتح الفايت بـ R، لكنها بلا مهارات هروب أمام الالتحام المباشر.',
    reasonEn: 'Kites with passive slows and global R stun, but lacks mobility against hard engage.',
  },
  Sivir: {
    strongAgainst: ['Caitlyn', 'Blitzcrank', 'Thresh', 'Morgana'],
    counteredBy: ['Vayne', 'Draven', 'Jinx', 'Lucian'],
    reasonAr: 'درع السحر (E) يبطل الخطافات وتدفع الموجات بسرعة، لكنها أضعف في القتال الفردي 1v1.',
    reasonEn: 'Spellshield negates hooks and clears waves fast, but loses straight 1v1 duels.',
  },
  Lulu: {
    strongAgainst: ['Zed', 'Katarina', 'Talon', 'Rengar'],
    counteredBy: ['Zyra', 'Brand', 'Lux', 'Blitzcrank'],
    reasonAr: 'تحول القتلة بسحر التحويل (Polymorph) وتنقذ الـ Carry بـ R، لكنها تضعف أمام الـ Poke البعيد.',
    reasonEn: 'Polymorph shuts down dive assassins, while long-range mage supports out-poke her.',
  },
  Blitzcrank: {
    strongAgainst: ['Lux', 'Jinx', 'Caitlyn', 'Sona'],
    counteredBy: ['Morgana', 'Alistar', 'Leona', 'Sivir'],
    reasonAr: 'خطاف واحد يقلب الجيم على الأهداف الهشة، لكنه يعاني لو سحب تانكاً أو قابل درع مورجانا.',
    reasonEn: 'One Rocket Grab deletes squishies, but Black Shield and tank supports punish his hooks.',
  },
  Nautilus: {
    strongAgainst: ['Jinx', 'Varus', 'Lux', 'Lucian'],
    counteredBy: ['Morgana', 'Braum', 'Thresh', 'Lulu'],
    reasonAr: 'أكثر بطل يمتلك CC مضمون بالـ R والخطاف، لكن مورجانا تبطل دخوله بسهولة.',
    reasonEn: 'Point-click R and anchor hooks lock down carries, while Black Shield blocks his CC.',
  },
  Veigar: {
    strongAgainst: ['Ahri', 'TwistedFate', 'Ryze', 'Viktor'],
    counteredBy: ['Fizz', 'Zed', 'Kassadin', 'Katarina'],
    reasonAr: 'القفص (E) يوقف الاندفاعات وضرره يتضاعف للنهاية، لكن الأبطال القافزين يتخطون القفص.',
    reasonEn: 'Event Horizon traps dashless carries and scales infinitely, while blink assassins bypass his cage.',
  },
  Fizz: {
    strongAgainst: ['Lux', 'Veigar', 'Syndra', 'TwistedFate'],
    counteredBy: ['Galio', 'Lissandra', 'Yasuo', 'Diana'],
    reasonAr: 'E يتفادى كل مهارات السحرة ويدمرهم، لكن الأبطال أصحاب الدروع والمقاومة يوقفونه.',
    reasonEn: 'Playful/Trickster dodges mage bursts, while Galio and Lissandra lock him down.',
  },
  Diana: {
    strongAgainst: ['Katarina', 'Yasuo', 'Ahri', 'Lux'],
    counteredBy: ['Galio', 'Mordekaiser', 'Jax', 'LeeSin'],
    reasonAr: 'تندفع بقوة وتجمع الخصوم بـ R مع ضرر سحري عالي، لكنها تضعف أمام المقاتلين الصامدين.',
    reasonEn: 'Explosive Moonfall teamfight engages, but struggles into sustained duelists.',
  },
  Khazix: {
    strongAgainst: ['Evelynn', 'MasterYi', 'Kindred', 'Lux'],
    counteredBy: ['LeeSin', 'Rammus', 'Warwick', 'Vi'],
    reasonAr: 'يدمر الأهداف المعزولة في الأدغال بضرر Q الهائل، لكنه يضعف عند تجمع الفريق.',
    reasonEn: 'Deletes isolated targets in jungle skirmishes, but loses damage when enemies group.',
  },
  Rammus: {
    strongAgainst: ['MasterYi', 'Yasuo', 'Yone', 'Viego'],
    counteredBy: ['Lillia', 'Evelynn', 'Brand', 'Mordekaiser'],
    reasonAr: 'يعكس ضرر ضاربي السرعة (AD) ويوقفهم تماماً، لكنه ينهار أمام الضرر السحري المستمر.',
    reasonEn: 'Hard-counters auto-attacking AD teams, but melts against sustained magic damage.',
  },
  Galio: {
    strongAgainst: ['Akali', 'Katarina', 'Fizz', 'Evelynn'],
    counteredBy: ['Yasuo', 'Yone', 'Lucian', 'Tristana'],
    reasonAr: 'يمتص الضرر السحري ويحمي فريقه بـ R، لكنه ضعيف أمام أبطال الـ AD المستمر.',
    reasonEn: 'Anti-magic shield and AoE taunt crush AP assassins, but AD carries shred him.',
  },
  Swain: {
    strongAgainst: ['Alistar', 'Leona', 'Galio', 'Vladimir'],
    counteredBy: ['Lux', 'Viktor', 'Syndra', 'Caitlyn'],
    reasonAr: 'يتغذى على القتال القريب الطويل بشفاء الـ R، لكنه يعاني ضد المدى الطويل جداً.',
    reasonEn: 'Drains tanky melee teams in R, but gets outranged by artillery mages and ADCs.',
  },
  AurelionSol: {
    strongAgainst: ['Veigar', 'Orianna', 'Viktor', 'Lux'],
    counteredBy: ['Fizz', 'Zed', 'Yone', 'Kassadin'],
    reasonAr: 'يمسح الموجات ويتحول لوحش في الليت جيم، لكن أي CC أو قاتل يقطع طيرانه.',
    reasonEn: 'Scales infinitely for late-game teamfights, but mobile assassins interrupt his Q/W.',
  },
  Braum: {
    strongAgainst: ['Jinx', 'MissFortune', 'Lucian', 'Leona'],
    counteredBy: ['Morgana', 'Zyra', 'Brand', 'Lulu'],
    reasonAr: 'درعه (E) يصد مقذوفات الرماة وR توقف الاندفاع، لكنه يعاني أمام سبورتات السحر البعيدة والدرع الأسود.',
    reasonEn: 'Unbreakable blocks projectile ultimates and peels divers, while mage poke and Black Shield punish him.',
  },
};

const ROLE_MATCHUP_REASONS: Record<string, { ar: string; en: string }> = {
  Marksman: {
    ar: 'يتفوق بالضرر المستمر من مسافة آمنة ضد التانكات، لكنه يحتاج حماية من القتلة وداعمي الاشتباك المباشر.',
    en: 'Out-DPSes tanks from range, but needs peel against burst assassins and hard-engage supports.',
  },
  Mage: {
    ar: 'يسيطر على القتال الجماعي بالضرر السحري والـ CC، لكنه يضعف أمام القتلة أصحاب الاندفاع السريع.',
    en: 'Controls teamfights with AoE magic damage and CC, while struggling into mobile assassins.',
  },
  Assassin: {
    ar: 'يصطاد الأهداف الهشة في الخط الخلفي بسرعة، لكنه يعاني أمام الدروع والتثبيت المباشر.',
    en: 'Deletes squishy backline carries, but loses value against armor stackers and point-click CC.',
  },
  Tank: {
    ar: 'يصمد أمام الانفجار ويحمي فريقه بالـ CC، لكنه يتأثر بالضرر الحقيقي والنسبة المئوية للصحة.',
    en: 'Absorbs burst and locks down divers, but gets melted by true damage and percent-HP carries.',
  },
  Support: {
    ar: 'يحمي الرامي ويعطل اندفاعات الخصوم، لكنه يحتاج حذراً أمام الخطافات المباشرة في الخط.',
    en: 'Enables carries and peels threats, but must respect hook and all-in engage lanes.',
  },
  Fighter: {
    ar: 'يفوز في المواجهات القريبة المستمرة، لكنه يعاني ضد الأبطال بعيدي المدى أصحاب الحركة المستمرة.',
    en: 'Wins extended melee skirmishes, but gets kited by ranged champions with peel.',
  },
};

const FALLBACK_LANE_COUNTERS: Record<string, { strong: string[]; weak: string[] }> = {
  'Mid': { strong: ['Lux', 'Veigar', 'Orianna', 'Ahri', 'Viktor'], weak: ['Zed', 'Yasuo', 'Galio', 'Syndra', 'Fizz'] },
  'Baron (Top)': { strong: ['Garen', 'Nasus', 'Sion', 'Malphite', 'Aatrox'], weak: ['Darius', 'Fiora', 'Vayne', 'Jax', 'Kennen'] },
  'Dragon (ADC)': { strong: ['Ezreal', 'Vayne', 'Sivir', 'Ashe', 'Jinx'], weak: ['Caitlyn', 'Draven', 'Lucian', 'MissFortune', 'Kaisa'] },
  'Support': { strong: ['Leona', 'Nautilus', 'Jinx', 'Thresh', 'Lux'], weak: ['Morgana', 'Lulu', 'Zyra', 'Braum', 'Karma'] },
  'Jungle': { strong: ['MasterYi', 'Evelynn', 'Amumu', 'Viego', 'Khazix'], weak: ['LeeSin', 'Rammus', 'Warwick', 'Graves', 'Vi'] },
};

export function getChampionMatchups(
  champId: string,
  tags: string[],
  game: 'wild-rift' | 'lol-pc' = 'lol-pc',
  statsMap: Record<string, ChampionLiveStat> = WR_CHAMPION_STATS
): ChampionCounterData {
  const live = getLiveChampionData(champId, game);
  if (live && (live.strongAgainst.length > 0 || live.counteredBy.length > 0)) {
    const reason = liveMatchupReason(live, champId, game);
    const matchupRates: Record<string, number> = {};
    for (const m of [...live.strongAgainst, ...live.counteredBy]) {
      if (typeof m.wr === 'number') matchupRates[m.id] = m.wr;
    }
    return {
      strongAgainst: live.strongAgainst.map((m) => m.id),
      counteredBy: live.counteredBy.map((m) => m.id),
      matchupRates,
      reasonAr: reason.ar,
      reasonEn: reason.en,
    };
  }
  const filterPool = (list: string[], fallbackPool: string[]): string[] => {
    const valid = list.filter((cid) => cid !== champId && (game !== 'wild-rift' || isChampionInWildRift(cid)));
    for (const fb of fallbackPool) {
      if (valid.length >= 4) break;
      if (fb !== champId && !valid.includes(fb) && (game !== 'wild-rift' || isChampionInWildRift(fb))) {
        valid.push(fb);
      }
    }
    return valid.slice(0, 4);
  };

  const lane = statsMap[champId]?.lane || '';
  const primaryRole = tags[0] || 'Fighter';
  const laneFallback = FALLBACK_LANE_COUNTERS[lane] ||
    (primaryRole === 'Marksman'
      ? FALLBACK_LANE_COUNTERS['Dragon (ADC)']
      : primaryRole === 'Mage'
      ? FALLBACK_LANE_COUNTERS['Mid']
      : primaryRole === 'Support'
      ? FALLBACK_LANE_COUNTERS['Support']
      : primaryRole === 'Assassin'
      ? FALLBACK_LANE_COUNTERS['Mid']
      : FALLBACK_LANE_COUNTERS['Baron (Top)']);

  const lanePeers = Object.entries(statsMap)
    .filter(([id, st]) => id !== champId && (!lane || st.lane === lane) && (game !== 'wild-rift' || isChampionInWildRift(id)))
    .sort((a, b) => b[1].winRate - a[1].winRate)
    .map(([id]) => id);

  const explicit = CHAMPION_COUNTERS[champId];
  if (explicit && explicit.strongAgainst.length > 0) {
    return {
      strongAgainst: filterPool(explicit.strongAgainst, [...laneFallback.strong, ...lanePeers.slice(-6)]),
      counteredBy: filterPool(explicit.counteredBy, [...laneFallback.weak, ...lanePeers.slice(0, 6)]),
      reasonAr: explicit.reasonAr || ROLE_MATCHUP_REASONS[primaryRole]?.ar,
      reasonEn: explicit.reasonEn || ROLE_MATCHUP_REASONS[primaryRole]?.en,
    };
  }

  return {
    strongAgainst: filterPool([...lanePeers.slice(-4).reverse(), ...laneFallback.strong], laneFallback.strong),
    counteredBy: filterPool([...lanePeers.slice(0, 4), ...laneFallback.weak], laneFallback.weak),
    reasonAr: ROLE_MATCHUP_REASONS[primaryRole]?.ar || ROLE_MATCHUP_REASONS.Fighter.ar,
    reasonEn: ROLE_MATCHUP_REASONS[primaryRole]?.en || ROLE_MATCHUP_REASONS.Fighter.en,
  };
}

export interface WildRiftRuneEntry {
  name: string;
  keystone: boolean;
  champions: string[];
}

// Wild Rift has its own rune set (some runes do not exist in LoL PC and vice
// versa), so the PC rune tree must not be shown on Wild Rift pages. This
// catalog is derived from the runes actually used by Wild Rift champions.
export function getWildRiftRunesCatalog(): WildRiftRuneEntry[] {
  const map = new Map<string, { keystone: boolean; champions: Set<string> }>();
  const add = (name: string, keystone: boolean, champId: string) => {
    if (!name) return;
    const entry = map.get(name) || { keystone: false, champions: new Set<string>() };
    entry.keystone = entry.keystone || keystone;
    entry.champions.add(champId);
    map.set(name, entry);
  };
  for (const [id, data] of Object.entries(WR_CHAMPION_DATA)) {
    if (data.keystone) add(data.keystone, true, id);
    for (const rune of data.runes || []) add(rune, false, id);
  }
  return [...map.entries()]
    .map(([name, entry]) => ({ name, keystone: entry.keystone, champions: [...entry.champions].sort() }))
    .sort((a, b) => b.champions.length - a.champions.length || a.name.localeCompare(b.name));
}
