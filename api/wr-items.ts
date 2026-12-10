// Vercel Serverless Function: Live Wild Rift Items Sync (100% Free Official Riot/Tencent CN Feed)
interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

interface RawWrEquip {
  equipId?: string;
  name?: string;
  iconPath?: string;
  price?: string;
  type?: string;
  level?: string;
}

export default async function handler(_req: unknown, res: VercelResponseLike) {
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');

  try {
    const raw = await fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js').then((r) => r.text());
    const parsed = JSON.parse(raw) as { equipList?: RawWrEquip[] };
    const list = parsed.equipList || [];

    const itemsById: Record<string, { price: number; iconPath: string }> = {};
    for (const eq of list) {
      if (!eq.equipId) continue;
      const price = Number(eq.price || 0);
      if (price > 0) {
        itemsById[eq.equipId] = {
          price,
          iconPath: eq.iconPath || '',
        };
      }
    }

    res.status(200).json({
      ok: true,
      count: Object.keys(itemsById).length,
      itemsById,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(200).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed',
      itemsById: {},
    });
  }
}
