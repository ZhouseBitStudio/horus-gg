/**
 * Wild Rift's own rune system, kept separate from LoL PC.
 *
 * Source: League of Legends Wiki (Wild Rift Runes page) - Wild Rift splits its
 * runes into a Keystone path (pick one) plus four minor paths (Domination,
 * Precision, Resolve, Sorcery), each with three rows of runes. The Keystone
 * path is chosen on its own, then one primary path (3 runes) and one secondary
 * path (1 rune) are added to the build.
 *
 * Names and explanations reuse the shared rune dictionaries in runeIcons.ts,
 * with local entries for the two Wild Rift runes that only exist there.
 */
import { getRuneDesc, getRuneIcon, getRuneNameAr } from './runeIcons';
import { getWildRiftRunesCatalog } from './championStatsData';

export interface WrRuneSlot {
  labelAr: string;
  labelEn: string;
  runes: string[];
}

export interface WrRunePath {
  id: 'keystone' | 'domination' | 'precision' | 'resolve' | 'sorcery';
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  color: string;
  icon?: string;
  isKeystonePath?: boolean;
  slots: WrRuneSlot[];
}

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const WR_RUNE_EXTRA: Record<string, { nameAr: string; descAr: string; descEn: string; icon?: string }> = {
  nullifyingorb: {
    nameAr: 'كرة الإبطال (Nullifying Orb)',
    descAr: 'لما ضرر سحري خطير يوصلك لآخر صحة، بتظهرلك درع مؤقت يمتص الضرر السحري.',
    descEn: 'When heavy magic damage would drop you low, you gain a temporary shield that absorbs magic damage.',
  },
  ixtaliseedjar: {
    nameAr: 'بذور إيكستال (Ixtali Seedjar)',
    descAr: 'لما أنت أو حليفك تضربوا نبات قريب، بينزل بذرة بتجمعها تلقائيًا وتحل مكان الكشاف بتاعك مؤقتًا. لو زرعتها بترجع تنبت النبات تاني.',
    descEn: 'When you or an ally hit a nearby plant, it drops a seed you collect and that temporarily replaces your trinket. Deploying it grows the plant again.',
  },
};

// Spellings that appear in live champion data vs. the official rune names.
const RUNE_ALIASES: Record<string, string> = {
  aery: 'Summon Aery',
  summonaery: 'Summon Aery',
  grasp: 'Grasp of the Undying',
  graspofundying: 'Grasp of the Undying',
  graspoftheundying: 'Grasp of the Undying',
  hexflash: 'Hextech Flashtraption',
  hextechflashtraption: 'Hextech Flashtraption',
  firststrike: 'First Strike',
  iceoverlord: 'Ice Overlord',
  empowerment: 'Empowerment',
};

export function getWrRuneIcon(name: string): string | undefined {
  const n = norm(name);
  if (WR_RUNE_EXTRA[n]?.icon) return WR_RUNE_EXTRA[n].icon;
  const aliased = RUNE_ALIASES[n] || name;
  return getRuneIcon(aliased);
}

export function getWrRuneNameAr(name: string): string {
  const n = norm(name);
  if (WR_RUNE_EXTRA[n]) return WR_RUNE_EXTRA[n].nameAr;
  return getRuneNameAr(RUNE_ALIASES[n] || name);
}

export function getWrRuneDesc(name: string, lang: 'ar' | 'en' | 'eg'): string {
  const n = norm(name);
  if (WR_RUNE_EXTRA[n]) return lang === 'en' ? WR_RUNE_EXTRA[n].descEn : WR_RUNE_EXTRA[n].descAr;
  return getRuneDesc(RUNE_ALIASES[n] || name, lang);
}

/** Canonical key used to link official rune entries to live champion usage. */
export function wrRuneMatchKey(name: string): string {
  return norm(RUNE_ALIASES[norm(name)] || name);
}

export const WILD_RIFT_RUNE_PATHS: WrRunePath[] = [
  {
    id: 'keystone',
    nameAr: 'المفاتيح (Keystones)',
    nameEn: 'Keystones',
    descAr: 'أقوى رونة في البيلد وبتحدد شكل اللعب. بتختار مفتاح واحد بس من دول قبل ما تختار المسار الرئيسي والثانوي.',
    descEn: 'The strongest rune in a build. You pick exactly one keystone, then add a primary and a secondary path.',
    color: '#f5c451',
    isKeystonePath: true,
    slots: [
      {
        labelAr: 'اختر مفتاحًا واحدًا',
        labelEn: 'Pick one keystone',
        runes: [
          'Electrocute',
          'Dark Harvest',
          'Empowerment',
          'Lethal Tempo',
          'Fleet Footwork',
          'Conqueror',
          'Grasp of the Undying',
          'Guardian',
          'Aery',
          'Arcane Comet',
          'Phase Rush',
          'First Strike',
          'Ice Overlord',
        ],
      },
    ],
  },
  {
    id: 'domination',
    nameAr: 'الهيمنة',
    nameEn: 'Domination',
    descAr: 'صيد وقتل: ضرر انفجاري سريع على هدف واحد — مناسبة للقتلة والسحرة.',
    descEn: 'Hunt and eliminate prey: burst damage and target access - for assassins and mages.',
    color: '#ef4444',
    icon: '/runes/trees/domination.png',
    slots: [
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Cheap Shot', 'Sudden Impact', 'Empowered Attack'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Chain Assault', 'Tyrant', 'Hubris'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Eyeball Collection', 'Relentless Hunter', 'Zombie Ward'],
      },
    ],
  },
  {
    id: 'precision',
    nameAr: 'الدقة',
    nameEn: 'Precision',
    descAr: 'تبقى أسطورة: ضرر هجوم مستمر وقوة ضربات — مناسبة للمحاربين والرماة.',
    descEn: 'Become a legend: improved attacks and sustained damage - for fighters and marksmen.',
    color: '#c79a4b',
    icon: '/runes/trees/precision.png',
    slots: [
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Brutal', 'Triumph', 'Battle Zeal'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Last Stand', 'Cut Down', 'Coup de Grace'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Legend: Alacrity', 'Legend: Haste', 'Legend: Bloodline'],
      },
    ],
  },
  {
    id: 'resolve',
    nameAr: 'العزيمة',
    nameEn: 'Resolve',
    descAr: 'تعيش للأبد: صمود ودفاع وشفاء — مناسبة للدبابات والدعم.',
    descEn: 'Live forever: durability, crowd control and healing - for tanks and supports.',
    color: '#34d399',
    icon: '/runes/trees/resolve.png',
    slots: [
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Demolish', 'Font of Life', 'Courage of the Colossus', 'Unshakeable'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Second Wind', 'Nullifying Orb', 'Bone Plating'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Overgrowth', 'Revitalize', 'Perseverance'],
      },
    ],
  },
  {
    id: 'sorcery',
    nameAr: 'السحر',
    nameEn: 'Sorcery',
    descAr: 'أطلق الدمار: تقوية المهارات والتحكم في الموارد — مناسبة للسحرة.',
    descEn: 'Unleash destruction: empowered abilities and resource manipulation - for mages.',
    color: '#60a5fa',
    icon: '/runes/trees/sorcery.png',
    slots: [
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Axiom Arcanist', 'Manaflow Band', 'Botanist', 'Hexflash'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Transcendence', 'Celerity', 'Absolute Focus'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Scorch', 'Nimbus Cloak', 'Gathering Storm', 'Ixtali Seedjar'],
      },
    ],
  },
];

/**
 * Which Wild Rift champions use each rune, keyed by wrRuneMatchKey(name).
 * Derived from the live champion builds already shipped with the site.
 */
export function getWrRuneChampionMap(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const entry of getWildRiftRunesCatalog()) {
    const key = wrRuneMatchKey(entry.name);
    const list = map[key] || (map[key] = []);
    for (const champId of entry.champions) {
      if (!list.includes(champId)) list.push(champId);
    }
  }
  return map;
}
