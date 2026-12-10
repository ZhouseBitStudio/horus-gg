// 100% Free Public CDNs (Zero API Key, Zero Cost)
const DDRAGON_VERSION = '16.24.1';

export function getChampIcon(championKey: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/${DDRAGON_VERSION}/img/champion/${championKey}.png`;
}

export function getChampSplash(championKey: string): string {
  return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${championKey}_0.jpg`;
}

export function getItemIcon(itemId?: string, version = DDRAGON_VERSION): string | null {
  if (!itemId) return null;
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
