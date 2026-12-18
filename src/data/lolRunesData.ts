/**
 * Official League of Legends PC rune trees, generated from Riot's Data
 * Dragon runesReforged.json (patch 16.24.1). Each tree lists its keystones
 * and its three rows of minor runes, so the browser can show the real
 * in-game structure instead of one flat list.
 * Arabic names and explanations come from runeIcons.ts where available.
 */
import { getRuneDesc, getRuneIcon, getRuneNameAr } from './runeIcons';

export interface RuneSlotDef {
  labelAr: string;
  labelEn: string;
  runes: string[];
}

export interface RuneTreeDef {
  id: string;
  nameEn: string;
  nameAr: string;
  descAr: string;
  descEn: string;
  color: string;
  icon: string;
  slots: RuneSlotDef[];
}

/** Extra explanations for runes Riot added after our older description map. */
export const LOL_RUNE_EXTRA: Record<string, { nameAr: string; descAr: string; descEn: string; icon: string }> = {
  unsealedspellbook: {
    nameAr: 'كتاب التعاويذ المفتوح',
    descAr: 'يسمح بتبديل تعويذة الاستدعاء لأي تعويذة تانية، وبيقلل وقت إعادة استخدامها.',
    descEn: 'Lets you swap one Summoner Spell for another and lowers its cooldown.',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Inspiration/UnsealedSpellbook/UnsealedSpellbook.png',
  },
  timewarptonic: {
    nameAr: 'جرعة تسريع الوقت',
    descAr: 'الجرعات والحلويات بتشتغل فورًا وبتديك سرعة حركة مؤقتة، وتقدر تتحرك وهي شغالة.',
    descEn: 'Potions and Biscuits take effect instantly and grant a burst of movement speed.',
    icon: 'https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/Inspiration/TimeWarpTonic/TimeWarpTonic.png',
  },
};

const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function getLolRuneNameAr(name: string): string {
  const extra = LOL_RUNE_EXTRA[norm(name)];
  return extra ? extra.nameAr : getRuneNameAr(name);
}

export function getLolRuneDesc(name: string, lang: 'ar' | 'en' | 'eg'): string {
  const extra = LOL_RUNE_EXTRA[norm(name)];
  if (extra) return lang === 'en' ? extra.descEn : extra.descAr;
  return getRuneDesc(name, lang);
}

export function getLolRuneIcon(name: string): string | undefined {
  const extra = LOL_RUNE_EXTRA[norm(name)];
  return extra ? extra.icon : getRuneIcon(name);
}

export const LOL_RUNE_TREES: RuneTreeDef[] = [
  {
    id: 'precision',
    nameEn: 'Precision',
    nameAr: 'الدقة',
    descAr: 'ضربات أقوى وضرر هجوم مستمر — مناسبة للمحاربين والرماة.',
    descEn: "Stronger attacks and sustained damage - for fighters and marksmen.",
    color: '#c79a4b',
    icon: '/runes/trees/precision.png',
    slots: [
      {
        labelAr: 'المفاتيح (Keystones)',
        labelEn: 'Keystones',
        runes: ['Press the Attack', 'Lethal Tempo', 'Fleet Footwork', 'Conqueror'],
      },
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Absorb Life', 'Triumph', 'Presence of Mind'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Legend: Alacrity', 'Legend: Haste', 'Legend: Bloodline'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Coup de Grace', 'Cut Down', 'Last Stand'],
      },
    ],
  },
  {
    id: 'domination',
    nameEn: 'Domination',
    nameAr: 'الهيمنة',
    descAr: 'ضرر انفجاري سريع وصيد الأهداف الضعيفة — مناسبة للقتلة والسحرة.',
    descEn: "Burst damage and hunting down weakened targets - for assassins and mages.",
    color: '#ef4444',
    icon: '/runes/trees/domination.png',
    slots: [
      {
        labelAr: 'المفاتيح (Keystones)',
        labelEn: 'Keystones',
        runes: ['Electrocute', 'Dark Harvest', 'Hail of Blades'],
      },
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Cheap Shot', 'Taste of Blood', 'Sudden Impact'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Sixth Sense', 'Grisly Mementos', 'Deep Ward'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Treasure Hunter', 'Relentless Hunter', 'Ultimate Hunter'],
      },
    ],
  },
  {
    id: 'sorcery',
    nameEn: 'Sorcery',
    nameAr: 'السحر',
    descAr: 'تقوية المهارات والتحكم في الطاقة — مناسبة للسحرة.',
    descEn: "Empowered abilities and resource control - for mages.",
    color: '#60a5fa',
    icon: '/runes/trees/sorcery.png',
    slots: [
      {
        labelAr: 'المفاتيح (Keystones)',
        labelEn: 'Keystones',
        runes: ['Summon Aery', 'Arcane Comet', 'Stormraider\'s Surge', 'Deathfire Touch'],
      },
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Axiom Arcanist', 'Manaflow Band', 'Nimbus Cloak'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Transcendence', 'Celerity', 'Absolute Focus'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Scorch', 'Waterwalking', 'Gathering Storm'],
      },
    ],
  },
  {
    id: 'resolve',
    nameEn: 'Resolve',
    nameAr: 'العزيمة',
    descAr: 'صمود ودفاع وشفاء — مناسبة للدبابات والدعم.',
    descEn: "Durability, defense and healing - for tanks and supports.",
    color: '#34d399',
    icon: '/runes/trees/resolve.png',
    slots: [
      {
        labelAr: 'المفاتيح (Keystones)',
        labelEn: 'Keystones',
        runes: ['Grasp of the Undying', 'Aftershock', 'Guardian'],
      },
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Demolish', 'Font of Life', 'Shield Bash'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Conditioning', 'Second Wind', 'Bone Plating'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Overgrowth', 'Revitalize', 'Unflinching'],
      },
    ],
  },
  {
    id: 'inspiration',
    nameEn: 'Inspiration',
    nameAr: 'الإلهام',
    descAr: 'حيل وأدوات غير تقليدية بتفتح طرق لعب مختلفة، زي فلاش أسرع أو أحذية مجانية.',
    descEn: "Unconventional tricks and tools such as faster flashes or free boots.",
    color: '#38bdf8',
    icon: '/runes/trees/inspiration.png',
    slots: [
      {
        labelAr: 'المفاتيح (Keystones)',
        labelEn: 'Keystones',
        runes: ['Glacial Augment', 'Unsealed Spellbook', 'First Strike'],
      },
      {
        labelAr: 'الصف الأول',
        labelEn: 'Row 1',
        runes: ['Hextech Flashtraption', 'Magical Footwear', 'Cash Back'],
      },
      {
        labelAr: 'الصف الثاني',
        labelEn: 'Row 2',
        runes: ['Triple Tonic', 'Time Warp Tonic', 'Biscuit Delivery'],
      },
      {
        labelAr: 'الصف الثالث',
        labelEn: 'Row 3',
        runes: ['Cosmic Insight', 'Approach Velocity', 'Jack Of All Trades'],
      },
    ],
  },
];

// Keep the imported helper referenced so bundlers never tree-shake it away
// when a tree has no keystones listed.
export const LOL_RUNE_TREE_IDS = LOL_RUNE_TREES.map((t) => t.id);
