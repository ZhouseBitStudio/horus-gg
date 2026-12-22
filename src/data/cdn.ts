// 100% Free Public CDNs (Zero API Key, Zero Cost)
export const DDRAGON_VERSION = '16.24.1';

const DDRAGON_KEY_ALIASES: Record<string, string> = {
  reksai: 'RekSai',
  ksante: 'KSante',
  kogmaw: 'KogMaw',
  leesin: 'LeeSin',
  masteryi: 'MasterYi',
  missfortune: 'MissFortune',
  twistedfate: 'TwistedFate',
  xinzhao: 'XinZhao',
  tahmkench: 'TahmKench',
  aurelionsol: 'AurelionSol',
  drmundo: 'DrMundo',
  jarvaniv: 'JarvanIV',
  monkeyking: 'MonkeyKing',
  wukong: 'MonkeyKing',
  kaisa: 'Kaisa',
  belveth: 'Belveth',
  chogath: 'Chogath',
  khazix: 'Khazix',
  velkoz: 'Velkoz',
  leblanc: 'Leblanc',
  fiddlesticks: 'Fiddlesticks',
  nunu: 'Nunu',
};

function normalizeDDragonChampKey(championKey: string): string {
  const cleaned = championKey.replace(/[^a-zA-Z0-9]/g, '');
  return DDRAGON_KEY_ALIASES[cleaned.toLowerCase()] || championKey;
}

export function getChampIcon(championKey: string): string {
  const key = normalizeDDragonChampKey(championKey);
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${key}.png`;
}

export function getChampSplash(championKey: string): string {
  const key = normalizeDDragonChampKey(championKey);
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${key}_0.jpg`;
}

export function getItemIcon(itemId?: string, version = DDRAGON_VERSION): string | null {
  if (!itemId) return null;
  // Wild Rift item ids are slugs (e.g. "infinity-orb"); their art ships with the site.
  if (!/^\d+$/.test(itemId)) return `/wr-items/${itemId}.png`;
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/item/${itemId}.png`;
}

const WR_SPELL_ICON_MAP: Record<string, string> = {
  SummonerFlash: '/wr-spells/flash.png',
  SummonerDot: '/wr-spells/ignite.png',
  SummonerHeal: '/wr-spells/heal.png',
  SummonerBarrier: '/wr-spells/barrier.png',
  SummonerSmite: '/wr-spells/smite.png',
  SummonerHaste: '/wr-spells/ghost.png',
  SummonerExhaust: '/wr-spells/exhaust.png',
  SummonerBoost: '/wr-spells/cleanse.png',
};

export function getSpellIcon(
  spellKey: string,
  version = DDRAGON_VERSION,
  game?: 'wild-rift' | 'lol-pc'
): string {
  if (game === 'wild-rift' && WR_SPELL_ICON_MAP[spellKey]) {
    return WR_SPELL_ICON_MAP[spellKey];
  }
  return `https://ddragon.leagueoflegends.com/cdn/${version}/img/spell/${spellKey}.png`;
}

export function getValorantAgentIcon(uuid: string): string {
  return `https://media.valorant-api.com/agents/${uuid}/displayicon.png`;
}

export function getValorantAgentBust(uuid: string): string {
  return `https://media.valorant-api.com/agents/${uuid}/fullportrait.png`;
}
