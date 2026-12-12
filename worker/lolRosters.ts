// Current League of Legends sides the public feeds do not carry, so the team
// page can show the real five instead of nothing. Liquipedia blocks hotlinking
// for the portraits, so each one is embedded. A player with no published photo
// is listed without an image and the card falls back to initials.
// Key: team name lowercased. Values are the current starting five, staff excluded.
import { LOL_PORTRAITS_1 } from './lolPortraits1';
import { LOL_PORTRAITS_2 } from './lolPortraits2';

const LOL_PORTRAITS: Record<string, string> = { ...LOL_PORTRAITS_1, ...LOL_PORTRAITS_2 };

export type CuratedLolPlayer = { name: string; image?: string };
export const CURATED_LOL_ROSTERS: Record<string, CuratedLolPlayer[]> = {
  'anubis gaming': [
    { name: 'maged', image: LOL_PORTRAITS['maged'] },
    { name: 'Theocacs' },
    { name: 'Giyuu', image: LOL_PORTRAITS['giyuu'] },
    { name: 'Shy Carry', image: LOL_PORTRAITS['shy-carry'] },
    { name: 'Bloody Butcher', image: LOL_PORTRAITS['bloody-butcher'] },
  ],
  '3bl esports': [
    { name: 'CPM', image: LOL_PORTRAITS['cpm'] },
    { name: 'Santa' },
    { name: 'Deceiving' },
    { name: 'Antonio' },
    { name: 'Biskoo' },
  ],
  'baam esports': [
    { name: 'Handm' },
    { name: 'ShizuOo' },
    { name: 'Koussay3', image: LOL_PORTRAITS['koussay3'] },
    { name: 'Choego', image: LOL_PORTRAITS['choego'] },
    { name: 'Seneca' },
  ],
  'disruptors': [
    { name: 'Chakroun' },
    { name: 'Owlonsky', image: LOL_PORTRAITS['owlonsky'] },
    { name: 'Random', image: LOL_PORTRAITS['random'] },
    { name: 'Skream' },
    { name: 'sas' },
  ],
  'one more esports': [
    { name: 'Zero0o' },
    { name: 'Blueboar', image: LOL_PORTRAITS['blueboar'] },
    { name: 'Robenong' },
    { name: 'Mune' },
    { name: 'Frozen', image: LOL_PORTRAITS['frozen'] },
  ],
  'jsk esports': [
    { name: 'Dionelux' },
    { name: 'Exan' },
    { name: 'VAEII' },
    { name: 'Aeru' },
    { name: 'marlon' },
  ],
  'gng amazigh': [
    { name: 'Tayron' },
    { name: 'Dean' },
    { name: 'Juggernaut', image: LOL_PORTRAITS['juggernaut'] },
    { name: 'Lelouch' },
    { name: 'Ihebic' },
  ],
  'pyramid iv esports': [
    { name: 'StarScreen', image: LOL_PORTRAITS['starscreen'] },
    { name: 'moe' },
    { name: 'Akashi', image: LOL_PORTRAITS['akashi'] },
    { name: 'Jalleba' },
    { name: 'Mahonix', image: LOL_PORTRAITS['mahonix'] },
  ],
};
