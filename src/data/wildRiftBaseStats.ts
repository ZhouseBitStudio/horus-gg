export interface WildRiftChampionBaseStats {
  hp: [number, number];
  mana: [number, number] | null;
  ad: [number, number];
  armor: [number, number];
  mr: [number, number];
  ms: number;
}

type WildRiftStatsPayload = { champions: Array<{ heroId: number; hp: [number, number]; mana: [number, number] | null; ad: [number, number]; armor: [number, number]; mr: [number, number]; ms: number }> };
type WildRiftChampionPayload = { champions: Array<{ heroId: number; name: string }> };

const WILD_RIFT_DATA_BASE = 'https://timlindeijer.github.io/wildrift-stats/data';
let cachedWildRiftStats: Promise<Record<string, WildRiftChampionBaseStats>> | undefined;

const normalizeChampionName = (name: string) => name.replace(/[^a-z0-9]/gi, '').toLowerCase();

export function getWildRiftBaseStats(): Promise<Record<string, WildRiftChampionBaseStats>> {
  if (!cachedWildRiftStats) {
    cachedWildRiftStats = Promise.all([
      fetch(`${WILD_RIFT_DATA_BASE}/champions.json`).then((response) => {
        if (!response.ok) throw new Error('Wild Rift champion list unavailable');
        return response.json() as Promise<WildRiftChampionPayload>;
      }),
      fetch(`${WILD_RIFT_DATA_BASE}/base-stats.json`).then((response) => {
        if (!response.ok) throw new Error('Wild Rift base stats unavailable');
        return response.json() as Promise<WildRiftStatsPayload>;
      }),
    ]).then(([champions, stats]) => {
      const byHeroId = new Map(stats.champions.map((item) => [item.heroId, item]));
      const result: Record<string, WildRiftChampionBaseStats> = {};
      for (const champion of champions.champions) {
        const stat = byHeroId.get(champion.heroId);
        if (!stat) continue;
        const key = normalizeChampionName(champion.name);
        result[key] = { hp: stat.hp, mana: stat.mana, ad: stat.ad, armor: stat.armor, mr: stat.mr, ms: stat.ms };
      }
      return result;
    }).catch((error) => {
      cachedWildRiftStats = undefined;
      throw error;
    });
  }
  return cachedWildRiftStats;
}

export function findWildRiftBaseStats(stats: Record<string, WildRiftChampionBaseStats>, championId: string) {
  const aliases: Record<string, string> = { monkeyking: 'wukong', wukong: 'monkeyking', kaisa: 'kaisa', chogath: 'chogath', drmundo: 'drmundo' };
  const key = normalizeChampionName(championId);
  return stats[key] || stats[aliases[key] || ''];
}
