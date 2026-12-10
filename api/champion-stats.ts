// Vercel Serverless Function: Live Champion Win Rate, Pick Rate & Ban Rate (100% Free)
interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

export default async function handler(_req: unknown, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');

  try {
    const [heroRaw, rankRes] = await Promise.all([
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/heroList/hero_list.js').then((r) => r.text()),
      fetch('https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_list_v2').then((r) => r.json()),
    ]);

    const heroList = JSON.parse(heroRaw).heroList || {};
    const tier1 = rankRes.data?.['1'] || {};
    const posLabel: Record<string, string> = {
      '1': 'Mid',
      '2': 'Baron (Top)',
      '3': 'Dragon (ADC)',
      '4': 'Support',
      '5': 'Jungle',
    };

    const stats: Record<string, { winRate: number; pickRate: number; banRate: number; lane: string; date: string }> = {};
    for (const [pos, arr] of Object.entries(tier1)) {
      if (!Array.isArray(arr)) continue;
      for (const row of arr) {
        const hero = heroList[row.hero_id];
        const posterFile = hero?.poster ? String(hero.poster).split('/').pop() : '';
        const key = posterFile ? posterFile.split('_')[0].replace(/[^a-zA-Z0-9]/g, '') : '';
        if (!key) continue;
        const wr = Number(row.win_rate_percent || 0);
        const pr = Number(row.appear_rate_percent || 0);
        const br = Number(row.forbid_rate_percent || 0);
        if (!stats[key] || pr > stats[key].pickRate) {
          stats[key] = {
            winRate: wr,
            pickRate: pr,
            banRate: br,
            lane: posLabel[pos] || 'Flex',
            date: row.dtstatdate || '',
          };
        }
      }
    }

    res.status(200).json({ ok: true, count: Object.keys(stats).length, stats, updatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(200).json({ ok: false, error: err instanceof Error ? err.message : 'Failed', stats: {} });
  }
}
