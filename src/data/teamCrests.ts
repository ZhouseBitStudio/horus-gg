// Crest per team, from the same source the team page uses (the LoL feed logo the
// team-profile API returns), so a team with no curated crest file still shows its
// mark in the teams grid instead of two initials. Curated crests still win: the
// resolver checks MENA_CRESTS first and only then this map.
export const TEAM_CREST_URLS: Record<string, string> = {
  'kiwoom drx': 'https://static.lolesports.com/teams/1774247803537_horizontal_EN_Wh.png',
  'gen g': 'https://static.lolesports.com/teams/1773829250929_GENGLOGO_GOLD.png',
  'bilibili gaming blg': 'https://static.lolesports.com/teams/1682322954525_Bilibili_Gaming_logo_20211.png',
  'anubis gaming': 'https://static.lolesports.com/teams/1738571697908_logo.png',
  'geekay esports': 'https://static.lolesports.com/teams/1738571465354_GkLogo-Colored2x.png',
  'twisted minds': 'https://static.lolesports.com/teams/1675060104450_TwistedMinds_logo_v3_Colour02-ai.png',
  'nigma galaxy': 'https://static.lolesports.com/teams/1738571775793_Logo_mark.png',
  'los ratones': 'https://static.lolesports.com/teams/1736206905390_LR1.png',
  't1': 'https://static.lolesports.com/teams/1726801573959_539px-T1_2019_full_allmode.png',
  'g2 esports': 'https://static.lolesports.com/teams/G2-FullonDark.png',
  'fnatic': 'https://static.lolesports.com/teams/1631819669150_fnc-2021-worlds.png',
  'karmine corp': 'https://static.lolesports.com/teams/1704714951336_KC.png',
  'hanwha life esports': 'https://static.lolesports.com/teams/1631819564399_hle-2021-worlds.png',
  'sentinels': 'https://static.lolesports.com/teams/1767769784669_Sentinels_2020_Icon.png',
  'loud': 'https://static.lolesports.com/teams/Logo-LOUD-Esports_Original.png',
  'nrg': 'https://static.lolesports.com/teams/1772618316826_NRGWHT.png',
  'team heretics': 'https://static.lolesports.com/teams/1672933861879_Heretics-Full-Color.png',
  'nova esports': 'https://static.lolesports.com/teams/1592588738660_NovaEsportsNOV-01-FullonDark.png',
  'baam esports': 'https://static.lolesports.com/teams/1738571384294_.png',
  'disruptors': 'https://static.lolesports.com/teams/1783514963343_Logo_D_2.png',
  'gng amazigh': 'https://static.lolesports.com/teams/1738571853483_FullcolorforDarkBG.png',
  'pyramid iv esports': 'https://static.lolesports.com/teams/1783864745315_Full-Color-for-Dark-BG-removebg-preview.png',
};

const key = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const crestUrlForTeam = (teamName?: string): string | undefined => {
  if (!teamName) return undefined;
  return TEAM_CREST_URLS[key(teamName)];
};
