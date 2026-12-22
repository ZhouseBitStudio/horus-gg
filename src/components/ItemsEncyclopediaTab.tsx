import React, { useMemo, useState } from 'react';
import { navigateRoute } from '../utils/navigation';
import { ArrowLeft, ArrowRight, ChevronDown, Coins, GitBranch, LayoutGrid, List, Search, Users, X } from 'lucide-react';
import { getItemIcon } from '../data/cdn';
import { WILD_RIFT_ITEMS_DB, WR_ITEM_AR_NAMES, type WildRiftItemMeta } from '../data/wildRiftItems';
import { WILD_RIFT_ALL_ITEMS } from '../data/wildRiftAllItems';
import { LOL_ITEMS_AR, WR_ITEMS_AR } from '../data/itemDescriptionsAr';
import { getItemProTip } from '../data/itemProTips';
import type { DDragonItemInfo } from '../services/riotApi';
import type { Lang } from '../types';
import { SortDropdown } from './SortDropdown';
import { DragScrollRow } from './DragScrollRow';
import { ItemTooltip } from './ItemTooltip';
import { matchesSearch } from '../utils/searchMatch';

// --- Item description rendering -------------------------------------------
// Values are coloured the way the game's own tooltips colour them: one colour
// per stat or damage type, so a stat block reads at a glance.
const STAT_COLORS: Array<[RegExp, string]> = [
  [/القوى السحرية|قوة المهارات|ability power|\bap\b/i, 'var(--stat-ap)'],
  [/اختراق السحر|magic pen/i, 'var(--stat-mpen)'],
  [/مقاومة السحر|مقاومة سحر|magic resist/i, 'var(--stat-mr)'],
  [/ضرر الهجوم|ضرر هجوم|attack damage|\bad\b/i, 'var(--stat-ad)'],
  [/اختراق الدروع|اختراق دروع|فتك|armor pen|lethality/i, 'var(--stat-arpen)'],
  [/سرعة الهجوم|attack speed/i, 'var(--stat-as)'],
  [/الضربة الحرجة|ضربة حرجة|crit/i, 'var(--stat-crit)'],
  [/الصحة|صحة|health|\bhp\b/i, 'var(--stat-hp)'],
  [/استعادة المانا|استعادة مانا|mana regen/i, 'var(--stat-manaregen)'],
  [/المانا|مانا|mana/i, 'var(--stat-mana)'],
  [/الدروع|دروع|armor/i, 'var(--stat-armor)'],
  [/تسريع المهارات|تسارع|ability haste/i, 'var(--stat-haste)'],
  [/سرعة الحركة|move(?:ment)? speed/i, 'var(--stat-ms)'],
  [/سرقة الحياة|الامتصاص الشامل|life ?steal|omnivamp/i, 'var(--stat-lifesteal)'],
  [/الصلابة|مقاومة الإبطاء|tenacity|slow resist/i, 'var(--stat-tenacity)'],
  [/علاج|درع|heal|shield/i, 'var(--stat-heal)'],
  [/ذهب|gold/i, 'var(--stat-gold)'],
];

function statColor(label: string): string {
  for (const [re, color] of STAT_COLORS) {
    if (re.test(label)) return color;
  }
  return 'var(--text-primary)';
}

function normalizeStatLabel(raw: string, lang: Lang): string {
  const s = raw.trim();
  if (lang === 'en') return s;
  const low = s.toLowerCase();
  if (/ability power|قوة المهارات|قوى سحرية|\bap\b/.test(low)) return 'القوى السحرية';
  if (/magic pen|اختراق السحر|اختراق سحر/.test(low)) return 'اختراق السحر';
  if (/magic resist|مقاومة السحر|مقاومة سحر/.test(low)) return 'مقاومة السحر';
  if (/armor pen|lethality|اختراق الدروع|اختراق دروع|فتك/.test(low)) return 'اختراق الدروع';
  if (/attack damage|ضرر الهجوم|ضرر هجوم|\bad\b/.test(low)) return 'ضرر الهجوم';
  if (/attack speed|سرعة الهجوم/.test(low)) return 'سرعة الهجوم';
  if (/crit(?:ical)?\s*(?:strike\s*)?damage|ضرر الضربة الحرجة|ضرر ضربة حرجة/.test(low)) return 'ضرر الضربة الحرجة';
  if (/crit|نسبة الضربة الحرجة|الضربة الحرجة|ضربة حرجة/.test(low)) return 'نسبة الضربة الحرجة';
  if (/health regen|استعادة الصحة/.test(low)) return 'استعادة الصحة';
  if (/health|\bhp\b|الصحة|صحة/.test(low)) return 'الصحة';
  if (/mana regen|استعادة المانا|استعادة مانا/.test(low)) return 'استعادة المانا';
  if (/mana|المانا|مانا/.test(low)) return 'المانا';
  if (/armor|الدروع|دروع/.test(low)) return 'الدروع';
  if (/ability haste|تسريع المهارات|تسارع/.test(low)) return 'تسريع المهارات';
  if (/move|سرعة الحركة/.test(low)) return 'سرعة الحركة';
  if (/omnivamp|الامتصاص الشامل/.test(low)) return 'الامتصاص الشامل';
  if (/life ?steal|سرقة الحياة/.test(low)) return 'سرقة الحياة';
  if (/heal and shield|قوة العلاج والدرع/.test(low)) return 'قوة العلاج والدرع';
  if (/tenacity|الصلابة/.test(low)) return 'الصلابة';
  return s;
}

function splitStatChip(chip: string, lang: Lang = 'ar'): { value: string; label: string } {
  const m = chip.match(/^([+\-]?[\d.,]+%?)\s+(.*)$/);
  if (!m) return { value: '', label: normalizeStatLabel(chip, lang) };
  return { value: m[1], label: normalizeStatLabel(m[2], lang) };
}

// A description is one entry per passive ("النحت: ... الحماس: ..."), so split it
// into a named block per passive instead of one wall of text.
export function splitPassiveSections(text: string): Array<{ name: string; text: string }> {
  const t = (text || '').trim();
  if (!t) return [];
  const re = /(?:^|[.؟!]\s+)([^.،:؛\n]{2,45}):\s+/g;
  const marks: Array<{ start: number; bodyStart: number; name: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(t)) !== null) {
    marks.push({ start: m.index, bodyStart: m.index + m[0].length, name: m[1].trim() });
    if (re.lastIndex === m.index) re.lastIndex += 1;
  }
  if (marks.length === 0) return [{ name: '', text: t }];
  const out: Array<{ name: string; text: string }> = [];
  if (marks[0].start > 0) {
    const lead = t.slice(0, marks[0].start).trim().replace(/[.،]$/, '');
    if (lead) out.push({ name: '', text: lead });
  }
  marks.forEach((mark, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].start : t.length;
    out.push({ name: mark.name, text: t.slice(mark.bodyStart, end).trim().replace(/[.،]$/, '') });
  });
  return out;
}

// Colour the numbers in a passive by what they describe, like the game does.
const DAMAGE_COLORS: Record<'phys' | 'magic' | 'true', string> = {
  phys: 'var(--stat-ad)',
  magic: 'var(--stat-ap)',
  true: 'var(--stat-true)',
};

function damageTypeOf(word: string): 'phys' | 'magic' | 'true' | null {
  if (/سحري/.test(word)) return 'magic';
  if (/حقيقي/.test(word)) return 'true';
  if (/فيزيائي|مادي|عادي/.test(word)) return 'phys';
  return null;
}

function RichText({ text }: { text: string }) {
  const tokenRe = /(\d+(?:[.,]\d+)?%?)|(ضرر\s+(?:فيزيائي|فيزيائية|مادي|مادية|سحري|سحرية|حقيقي|حقيقية))|((?:فيزيائي|فيزيائية|مادي|مادية|سحري|سحرية|حقيقي|حقيقية))/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  let lastType: 'phys' | 'magic' | 'true' | null = null;
  let lastTypeIndex = -1;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > lastIndex) nodes.push(<span key={key++}>{text.slice(lastIndex, m.index)}</span>);
    if (m[1]) {
      const near = lastType && m.index - lastTypeIndex <= 90 ? lastType : null;
      const before = text.slice(Math.max(0, m.index - 70), m.index);
      let color = near ? DAMAGE_COLORS[near] : 'var(--stat-default)';
      if (!near) {
        if (/القوى السحرية|قوة المهارات|سحري/.test(before)) color = DAMAGE_COLORS.magic;
        else if (/ضرر الهجوم|ضرر هجوم|فيزيائي/.test(before)) color = DAMAGE_COLORS.phys;
        else if (/علاج|يعالج|تعالج|معاودة/.test(before)) color = 'var(--stat-hp)';
        else if (/درع|تدريع|الدروع/.test(before)) color = 'var(--stat-shield)';
        else if (/ذهب/.test(before)) color = 'var(--stat-gold)';
        else if (/ثانية|ثواني/.test(before)) color = 'var(--stat-tenacity)';
      }
      nodes.push(
        <span key={key++} dir="ltr" className="font-bold tabular-nums inline-block" style={{ color }}>
          {m[1]}
        </span>
      );
    } else {
      const word = m[2] || m[3] || '';
      const t = damageTypeOf(word);
      if (t) {
        lastType = t;
        lastTypeIndex = m.index;
      }
      nodes.push(
        <span key={key++} className="font-extrabold" style={{ color: t ? DAMAGE_COLORS[t] : undefined }}>
          {word}
        </span>
      );
    }
    lastIndex = tokenRe.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(<span key={key++}>{text.slice(lastIndex)}</span>);
  return <>{nodes}</>;
}

interface ItemsEncyclopediaTabProps {
  game: 'wild-rift' | 'lol-pc';
  lang: Lang;
  liveVersion: string;
  allItems: Record<string, DDragonItemInfo>;
  searchQuery: string;
  accent: string;
  resetNonce?: number;
  initialItemKey?: string;
  onNavigateItem?: (itemIdOrName: string | null) => void;
}

interface UnifiedItem {
  id: string;
  name: string;
  nameAr?: string;
  /** Honest availability tag, e.g. a PC item sitting in the Wild Rift list. */
  noteAr?: string;
  noteEn?: string;
  gold: number;
  tags: string[];
  stats: string[];
  passive: string;
  iconUrl?: string;
  bestFor?: string;
  from: string[];
  into: string[];
}

function parseDDragonStats(html: string): { stats: string[]; body: string } {
  const statsMatch = html.match(/<stats>([\s\S]*?)<\/stats>/i);
  const statsRaw = statsMatch ? statsMatch[1] : '';
  const stats = statsRaw
    .split(/<br\s*\/?>/i)
    .map((s) => s.replace(/<[^>]+>/g, '').trim())
    .filter(Boolean);

  const withoutStats = html.replace(/<stats>[\s\S]*?<\/stats>/gi, '');
  const body = withoutStats
    .replace(/<br\s*\/?>/gi, ' • ')
    .replace(/<[^>]+>/g, '')
    .replace(/(\s*•\s*)+/g, ' • ')
    .replace(/^\s*•\s*|\s*•\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return { stats, body };
}

function getBestForMeta(tags: string[], name: string, stats: string[] = []): {
  rolesAr: string;
  rolesEn: string;
  champs: string[];
} {
  const n = name.toLowerCase();
  const joined = `${tags.join(' ')} ${stats.join(' ')} ${n}`.toLowerCase();

  if (
    tags.includes('Boots') ||
    n.includes('greaves') ||
    n.includes('boots') ||
    n.includes('steelcaps') ||
    n.includes('treads') ||
    n.includes('stasis') ||
    n.includes('quicksilver') ||
    n.includes('protobelt') ||
    n.includes('gargoyle') ||
    n.includes('magnetron') ||
    n.includes('repulsor') ||
    n.includes('teleport')
  ) {
    return {
      rolesAr: 'كل الأدوار حسب الخصم والمباراة',
      rolesEn: 'All roles depending on enemy matchup',
      champs: ['All Champions'],
    };
  }
  if (
    joined.includes('heal and shield') ||
    joined.includes('mana regeneration') ||
    n.includes('ardent') ||
    n.includes('flowing water') ||
    n.includes('harmonic echo') ||
    n.includes('imperial mandate') ||
    n.includes('moonstone') ||
    n.includes('shurelya') ||
    n.includes('mikael') ||
    n.includes('redemption') ||
    n.includes('relic shield') ||
    n.includes('spectral sickle') ||
    n.includes('locket')
  ) {
    return {
      rolesAr: 'سبورت (داعم / معالج) ومساعدي الفريق',
      rolesEn: 'Enchanter & Utility Supports',
      champs: ['Lulu', 'Janna', 'Nami', 'Soraka', 'Milio', 'Karma'],
    };
  }
  if (
    tags.includes('SpellDamage') ||
    joined.includes('ability power') ||
    joined.includes('magic penetration') ||
    n.includes('rabadon') ||
    n.includes('luden') ||
    n.includes('zhonya') ||
    n.includes('infinity orb') ||
    n.includes('liandry') ||
    n.includes('riftmaker') ||
    n.includes('shadowflame') ||
    n.includes('void staff') ||
    n.includes('archangel') ||
    n.includes('seraph') ||
    n.includes('rod of ages') ||
    n.includes('amplifying tome') ||
    n.includes('blasting wand') ||
    n.includes('needlessly large') ||
    n.includes('horizon focus') ||
    n.includes('cosmic drive') ||
    n.includes('morellonomicon') ||
    n.includes('crystal scepter') ||
    n.includes('banshee') ||
    n.includes('lich bane')
  ) {
    return {
      rolesAr: 'ميج (ساحر) + أساسين سحر (AP)',
      rolesEn: 'Mages & AP Assassins',
      champs: ['Ahri', 'Lux', 'Syndra', 'Viktor', 'Aurora', 'Akali'],
    };
  }
  if (
    tags.includes('CriticalStrike') ||
    joined.includes('critical strike') ||
    n.includes('infinity edge') ||
    n.includes('runaan') ||
    n.includes('stormrazor') ||
    n.includes('yun tal') ||
    n.includes('collector') ||
    n.includes('navori') ||
    n.includes('phantom dancer') ||
    n.includes('rapid firecannon') ||
    n.includes('magnetic blaster') ||
    n.includes('shieldbow') ||
    n.includes("brawler's gloves")
  ) {
    return {
      rolesAr: 'الرماة وأبطال الضربات الحرجة',
      rolesEn: 'Marksmen (ADC) & Crit Melee Carries',
      champs: ['Jinx', "Kai'Sa", 'Caitlyn', 'Yasuo', 'Yone', 'Tristana'],
    };
  }
  if (
    tags.includes('AttackSpeed') ||
    joined.includes('attack speed') ||
    n.includes('ruined king') ||
    n.includes('kraken') ||
    n.includes('guinsoo') ||
    n.includes("wit's end") ||
    n.includes('recurve bow') ||
    n.includes('dagger')
  ) {
    return {
      rolesAr: 'أبطال سرعة الهجوم و On-Hit (رامي / مقاتل)',
      rolesEn: 'Attack Speed & On-Hit Carries / Fighters',
      champs: ["Kai'Sa", 'Vayne', 'Irelia', 'Master Yi', 'Viego', 'Jax'],
    };
  }
  if (
    tags.includes('Armor') ||
    tags.includes('SpellBlock') ||
    tags.includes('Health') ||
    joined.includes('armor') && !joined.includes('armor penetration') ||
    joined.includes('magic resistance') ||
    joined.includes('health') && !joined.includes('attack damage') ||
    n.includes('heartsteel') ||
    n.includes('sunfire') ||
    n.includes('thornmail') ||
    n.includes('warmog') ||
    n.includes('randuin') ||
    n.includes('frozen heart') ||
    n.includes('spirit visage') ||
    n.includes('force of nature') ||
    n.includes('amaranth') ||
    n.includes('ruby crystal') ||
    n.includes('cloth armor') ||
    n.includes('null-magic')
  ) {
    return {
      rolesAr: 'تانك (مدافع) + فرونت لاين + سبورت تانك',
      rolesEn: 'Tanks, Frontline Fighters & Tank Supports',
      champs: ['Ornn', 'Leona', 'Thresh', 'Mordekaiser', 'Darius', "K'Sante"],
    };
  }
  if (
    joined.includes('armor penetration') ||
    joined.includes('lethality') ||
    n.includes('youmuu') ||
    n.includes('duskblade') ||
    n.includes('eclipse') ||
    n.includes('edge of night') ||
    n.includes('serpent') ||
    n.includes('serylda') ||
    n.includes('serrated dirk') ||
    n.includes('last whisper')
  ) {
    return {
      rolesAr: 'أساسين هجوم جسدي (AD Assassin / Lethality)',
      rolesEn: 'AD Assassins & Lethality Carries',
      champs: ['Zed', 'Talon', 'Kayn', "Kha'Zix", 'Pyke', 'Qiyana'],
    };
  }
  if (
    joined.includes('attack damage') ||
    tags.includes('Damage') ||
    n.includes('long sword') ||
    n.includes('pickaxe') ||
    n.includes('b.f. sword') ||
    n.includes('black cleaver') ||
    n.includes('trinity') ||
    n.includes("death's dance") ||
    n.includes('sterak') ||
    n.includes('sunderer') ||
    n.includes('shojin') ||
    n.includes('sundered sky') ||
    n.includes('hullbreaker') ||
    n.includes('phage')
  ) {
    return {
      rolesAr: 'فايتر (مقاتل / Bruiser) + جانجل هجوم جسدي',
      rolesEn: 'AD Fighters, Bruisers & Junglers',
      champs: ['Lee Sin', 'Aatrox', 'Darius', 'Vi', 'Jax', 'Riven'],
    };
  }
  return {
    rolesAr: 'متعدد الاستخدامات حسب الموقف وبيلد البطل',
    rolesEn: 'Situational / Utility across multiple roles',
    champs: ['All Champions'],
  };
}

function getItemCardStyle(it: UnifiedItem, lang: Lang) {
  const joined = `${it.tags.join(' ')} ${it.stats.join(' ')} ${it.name}`.toLowerCase();
  const isBoot =
    it.tags.includes('Boots') ||
    /\b(boots|greaves|steelcaps|treads|lucidity|shoes|crushers|advance|swiftmarch|zephyr|synchronized soles|symbiotic soles)\b/i.test(it.name);
  const isSupport =
    !isBoot &&
    (it.tags.includes('GoldPer') ||
      /قوة العلاج والدرع|heal and shield power|ardent|flowing water|mikael|redemption|imperial mandate|moonstone|shurelya|dawncore|echoes of helia|harmonic echo|dream maker|bloodsong|celestial opposition|solstice sleigh|zaz'zak|black mist scythe|bulwark of the mountain|relic shield|spectral sickle|ancient coin|knight's vow|locket of the iron|diadem of songs|yordle trap|world atlas|runic compass|bounty of worlds/i.test(joined));
  const isMagic =
    !isBoot &&
    !isSupport &&
    (it.tags.includes('SpellDamage') || /القوى السحرية|قوة المهارات|ability power|\bap\b|magic pen|اختراق السحر/.test(joined));
  const isPhysical =
    !isBoot &&
    !isSupport &&
    !isMagic &&
    (it.tags.some((t) => ['Damage', 'CriticalStrike', 'AttackSpeed', 'ArmorPenetration', 'LifeSteal'].includes(t)) ||
      /ضرر الهجوم|ضرر هجوم|attack damage|سرعة الهجوم|attack speed|ضربة حرجة|crit|اختراق الدروع|armor pen|lethality|سرقة الحياة|life steal/.test(joined));

  const cat: 'ad' | 'ap' | 'tank' | 'support' | 'boots' = isBoot
    ? 'boots'
    : isSupport
    ? 'support'
    : isMagic
    ? 'ap'
    : isPhysical
    ? 'ad'
    : 'tank';

  const tagMap = {
    ad: { labelAr: 'هجوم جسدي', labelEn: 'Physical • AD', color: 'var(--stat-ad)' },
    ap: { labelAr: 'قوة السحر', labelEn: 'Magic • AP', color: 'var(--stat-ap)' },
    tank: { labelAr: 'دفاع', labelEn: 'Defense • Tank', color: 'var(--stat-hp)' },
    support: { labelAr: 'دعم', labelEn: 'Support • Utility', color: 'var(--stat-mr)' },
    boots: { labelAr: 'أحذية', labelEn: 'Boots • Speed', color: 'var(--stat-tenacity)' },
  };
  const badge = tagMap[cat];
  const coloredStats = it.stats.slice(0, 3).map((st) => {
    const { value, label } = splitStatChip(st, lang);
    const color = statColor(label);
    return {
      text: value ? `${value} ${label}` : label,
      color,
    };
  });
  const statSummary = it.stats
    .slice(0, 3)
    .map((st) => splitStatChip(st, lang).label)
    .filter((v, i, a) => Boolean(v) && a.indexOf(v) === i)
    .join(' + ');
  // First sentence of the passive, never split inside a decimal ("2.5") and never
  // cut on an Arabic comma ("،") which only separates clauses mid-sentence. Long
  // sentences are capped at a word boundary with an ellipsis so the card stays tidy.
  const rawPassive = (it.passive || '')
    .replace(/\s+/g, ' ')
    .replace(/(\d)\.(\d)/g, '$1\u0001$2')
    .split(/[.•\n]/)[0]
    .replace(/\u0001/g, '.')
    .trim();
  let passiveFirst = rawPassive;
  if (passiveFirst.length > 78) {
    const cut = passiveFirst.slice(0, 78);
    const lastSpace = cut.lastIndexOf(' ');
    passiveFirst = `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
  }
  const shortSummary =
    statSummary && passiveFirst
      ? `${statSummary} — ${passiveFirst}`
      : statSummary || passiveFirst;

  const tip = getItemProTip(it.name, lang, it.bestFor, it.from.length, it.into.length, it.id);

  return { badge, coloredStats, shortSummary, tip };
}

// Arabic names in the data often repeat the English name in parentheses
// ("الساطور الأسود (Black Cleaver)"); the English name is shown separately,
// so strip the parenthetical everywhere the Arabic name is displayed.
function cleanArName(nameAr: string | undefined, nameEn?: string): string | undefined {
  if (!nameAr) return nameAr;
  const cleaned = nameAr.replace(/\s*\([^)]*[A-Za-z][^)]*\)\s*$/, '').trim();
  return cleaned || nameEn || nameAr;
}

// Items in the Wild Rift catalog that are LoL PC items (tier-3 boot upgrades,
// removed PC items, PC support-quest line). They stay visible but tagged as
// unconfirmed for Wild Rift instead of being presented as current WR items
// or silently deleted.
const WR_UNCONFIRMED_PC_ITEMS = new Set([
  'armored-advance', 'armorcrusher-boots', 'chainlaced-crushers', 'crimson-lucidity',
  'gunmetal-greaves', 'immortal-treads', 'spellslingers-shoes',
  'divine-sunderer', 'goredrinker', 'galeforce', 'duskblade-of-draktharr',
  'radiant-virtue', 'hullbreaker', 'experimental-hexplate', 'hexoptics-c44',
  'fiendhunter-bolts', 'yun-tal-wildarrows', 'dusk-and-dawn', 'bloodletters-curse',
  'overlords-bloodmail', 'black-mist-scythe', 'bulwark-of-the-mountain',
  'whispering-circlet', 'diadem-of-songs', 'bandleglass-mirror', 'verdant-barrier',
  'hearthbound-axe', 'winged-moonplate', 'fated-ashes',
]);

export const ItemsEncyclopediaTab: React.FC<ItemsEncyclopediaTabProps> = ({
  game,
  lang,
  liveVersion,
  allItems,
  searchQuery,
  accent,
  resetNonce = 0,
  initialItemKey,
  onNavigateItem,
}) => {
  // `accent` is tuned for filled buttons/borders; text needs the lighter
  // theme-aware game token so it stays readable on dark and light surfaces.
  const accentText = game === 'lol-pc' ? 'var(--game-lol)' : 'var(--game-wr)';
  const [itemCatFilter, setItemCatFilter] = useState<string>('all');
  const [localItemSearch, setLocalItemSearch] = useState<string>('');
  const [itemSort, setItemSort] = useState<'gold-desc' | 'gold-asc' | 'az' | 'za'>('gold-desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItem, setSelectedItem] = useState<UnifiedItem | null>(null);
  const [inspectedComponent, setInspectedComponent] = useState<UnifiedItem | null>(null);
  const [fullTree, setFullTree] = useState<boolean>(false);
  const scrollBeforeItemRef = React.useRef<number>(0);
  const prevInitialItemKeyRef = React.useRef<string | undefined>(initialItemKey);

  React.useEffect(() => {
    if (resetNonce > 0 && !initialItemKey) {
      setSelectedItem(null);
    }
  }, [resetNonce, initialItemKey]);

  React.useLayoutEffect(() => {
    const prev = prevInitialItemKeyRef.current;
    prevInitialItemKeyRef.current = initialItemKey;
    if (prev && !initialItemKey && scrollBeforeItemRef.current > 0) {
      const targetY = scrollBeforeItemRef.current;
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [initialItemKey]);

  const navigateToItem = (item: UnifiedItem) => {
    if (!initialItemKey) {
      scrollBeforeItemRef.current = window.scrollY;
    }
    if (onNavigateItem) {
      onNavigateItem(item.id);
    } else {
      navigateRoute(`/items/${game}/${encodeURIComponent(item.id)}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openItem = (item: UnifiedItem, _pushHistory = false) => {
    navigateToItem(item);
  };

  const goBackPage = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else if (onNavigateItem) {
      onNavigateItem(null);
    } else {
      navigateRoute(`/items/${game}`);
    }
  };

  const goAllItems = () => {
    if (onNavigateItem) {
      onNavigateItem(null);
    } else {
      navigateRoute(`/items/${game}`);
    }
  };

  const q = (localItemSearch || searchQuery).trim().toLowerCase();

  // Full lookup map of ALL items (unfiltered) so crafting tree nodes always resolve
  const allItemsLookup = useMemo(() => {
    const map = new Map<string, UnifiedItem>();
    if (game === 'wild-rift') {
      const dbByName = new Map<string, WildRiftItemMeta>();
      Object.values(WILD_RIFT_ITEMS_DB).forEach((m) => {
        dbByName.set(m.name.trim().toLowerCase(), m);
      });
      WILD_RIFT_ALL_ITEMS.forEach((it) => {
        const matched = dbByName.get(it.name.trim().toLowerCase());
        const ar = WR_ITEMS_AR[it.id];
        map.set(it.id, {
          id: it.id,
          name: it.name,
          nameAr: cleanArName(WR_ITEM_AR_NAMES[it.id] || matched?.nameAr, it.name),
          noteAr: WR_UNCONFIRMED_PC_ITEMS.has(it.id) ? 'غير مؤكدة في وايلد ريفت — أصلها LoL PC' : undefined,
          noteEn: WR_UNCONFIRMED_PC_ITEMS.has(it.id) ? 'Unconfirmed in Wild Rift — LoL PC item' : undefined,
          gold: it.gold,
          tags: it.stats,
          stats: lang !== 'en' && ar ? ar.statsAr : it.stats,
          passive: lang !== 'en' && ar ? ar.descAr : it.passive,
          iconUrl: it.iconUrl,
          bestFor: it.bestFor,
          from: it.from || [],
          into: it.into || [],
        });
      });
      // Ensure every item in WILD_RIFT_ITEMS_DB (e.g. Crown of the Shattered Queen, Spirit Visage) is also resolvable
      const existingNames = new Set(Array.from(map.values()).map((v) => v.name.trim().toLowerCase()));
      Object.values(WILD_RIFT_ITEMS_DB).forEach((m) => {
        if (!existingNames.has(m.name.trim().toLowerCase()) && !map.has(m.id)) {
          const arDb = WR_ITEMS_AR[m.id];
          map.set(m.id, {
            id: m.id,
            name: m.name,
            nameAr: cleanArName(m.nameAr, m.name),
            gold: m.gold,
            tags: m.statsEn,
            stats: lang !== 'en' ? (arDb ? arDb.statsAr : m.statsAr) : m.statsEn,
            passive: lang !== 'en' ? (arDb ? arDb.descAr : m.passiveAr) : m.passiveEn,
            iconUrl: getItemIcon(m.id, liveVersion) || undefined,
            from: [],
            into: [],
          });
        }
      });
    } else {
      // Riot's data ships extra duplicates that share a name with the real item
      // (Ornn masterworks such as 323504 next to 3504). Only the base id is a
      // normal purchase, so it is the only one that belongs in the tree.
      const isVariantDuplicate = (id: string, name: string) => {
        if (!/^(32|66)/.test(id) || id.length < 5) return false;
        const base = allItems[id.slice(2)];
        return Boolean(base) && base.name === name;
      };
      const displayIds = new Set<string>();
      const seenName = new Set<string>();
      Object.entries(allItems).forEach(([id, it]) => {
        if (!it.gold?.purchasable && !it.tags?.includes('Trinket')) return;
        if (it.maps && it.maps['11'] === false) return;
        if (isVariantDuplicate(id, it.name)) return;
        const key = it.name.trim().toLowerCase();
        if (seenName.has(key)) return;
        seenName.add(key);
        displayIds.add(id);
      });
      Object.entries(allItems).forEach(([id, it]) => {
        const parsed = parseDDragonStats(it.description || '');
        const ar = lang !== 'en' ? LOL_ITEMS_AR[id] : undefined;
        map.set(id, {
          id,
          // Keep the English name as the canonical key (for pro tips, icons and
          // search) and the Riot Arabic name as the localized subtitle.
          name: lang !== 'en' ? it.nameEn || it.name : it.name,
          nameAr: lang !== 'en' ? cleanArName(it.name, it.nameEn) : undefined,
          gold: it.gold?.total || 0,
          tags: it.tags || [],
          stats: ar ? ar.statsAr : parsed.stats,
          passive: ar ? ar.descAr : parsed.body || it.plaintext || '',
          iconUrl: getItemIcon(id, liveVersion) || undefined,
          from: it.from || [],
          into: [],
        });
      });
      // The support quest chain is missing from Riot's component arrays, so the
      // starter line rendered as if those items had no components at all.
      const recipeFix: Record<string, string[]> = {
        '3866': ['3865'], // Runic Compass <- World Atlas
        '3867': ['3866'], // Bounty of Worlds <- Runic Compass
      };
      const upgrades = new Map<string, string[]>();
      map.forEach((item) => {
        const canonical = (fid: string) => {
          const target = map.get(fid);
          return target && isVariantDuplicate(fid, target.name) ? fid.slice(2) : fid;
        };
        const raw = recipeFix[item.id] ?? item.from;
        const seen = new Set<string>();
        item.from = (raw || [])
          .map(canonical)
          .filter((fid) => {
            if (!map.has(fid) || fid === item.id || seen.has(fid)) return false;
            seen.add(fid);
            return true;
          });
        if (!displayIds.has(item.id)) return;
        item.from.forEach((fid) => {
          const list = upgrades.get(fid) || [];
          list.push(item.id);
          upgrades.set(fid, list);
        });
      });
      // Derive "builds into" from real components so retired and off-mode items
      // never show up as upgrades.
      map.forEach((item) => {
        item.into = upgrades.get(item.id) || [];
      });
    }
    return map;
  }, [game, allItems, lang, liveVersion]);

  React.useEffect(() => {
    if (!initialItemKey) {
      setSelectedItem(null);
      return;
    }
    const rawKey = initialItemKey.trim();
    const key = rawKey.toLowerCase();
    const baseKey = key.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    const normalizedKey = baseKey.replace(/-/g, ' ');
    const candidates = [key, baseKey, normalizedKey, `${normalizedKey}s`, normalizedKey.replace(/s$/, '')];
    const byId = allItemsLookup.get(rawKey) || allItemsLookup.get(key);
    if (byId) {
      setSelectedItem(byId);
      setInspectedComponent(null);
      return;
    }
    for (const item of allItemsLookup.values()) {
      const itemName = item.name.trim().toLowerCase();
      const itemNameAr = item.nameAr?.trim().toLowerCase();
      if (
        candidates.includes(itemName) ||
        (itemNameAr && candidates.includes(itemNameAr))
      ) {
        setSelectedItem(item);
        setInspectedComponent(null);
        return;
      }
    }
    setSelectedItem(null);
    setInspectedComponent(null);
  }, [initialItemKey, allItemsLookup]);

  const itemsList: UnifiedItem[] = useMemo(() => {
    if (game === 'wild-rift') {
      const dbByName = new Map<string, WildRiftItemMeta>();
      Object.values(WILD_RIFT_ITEMS_DB).forEach((m) => {
        dbByName.set(m.name.trim().toLowerCase(), m);
      });

      return WILD_RIFT_ALL_ITEMS
        .filter((it) => {
          const matched = dbByName.get(it.name.trim().toLowerCase());
          if (
            q &&
            !matchesSearch(it.name, q) &&
            !matchesSearch(matched?.nameAr || allItemsLookup.get(it.id)?.nameAr || '', q) &&
            !matchesSearch(it.shortDescription, q)
          ) {
            return false;
          }
          const statsJoined = it.stats.join(' ').toLowerCase();
          if (itemCatFilter === 'Completed') return it.category === 'completed';
          if (itemCatFilter === 'Boots') return it.category === 'boots';
          if (itemCatFilter === 'Basic') return it.category === 'basic';
          if (itemCatFilter === 'Damage') return it.category !== 'boots' && (statsJoined.includes('attack damage') || statsJoined.includes('armor penetration'));
          if (itemCatFilter === 'SpellDamage') return it.category !== 'boots' && (statsJoined.includes('ability power') || statsJoined.includes('magic penetration'));
          // Tank means actual defenses; health alone pulled in half the shop.
          if (itemCatFilter === 'Armor') return it.category !== 'boots' && (statsJoined.includes('armor') || statsJoined.includes('magic resistance'));
          if (itemCatFilter === 'AttackSpeed') return it.category !== 'boots' && (statsJoined.includes('attack speed') || statsJoined.includes('critical'));
          return true;
        })
        .sort((a, b) => {
          if (itemSort === 'az') return a.name.localeCompare(b.name);
          if (itemSort === 'za') return b.name.localeCompare(a.name);
          if (itemSort === 'gold-asc') return a.gold - b.gold;
          const rank = (c: string) => (c === 'completed' ? 0 : c === 'boots' ? 1 : 2);
          if (rank(a.category) !== rank(b.category)) return rank(a.category) - rank(b.category);
          return b.gold - a.gold;
        })
        .map((it) => allItemsLookup.get(it.id)!);
    }

    const seenNames = new Set<string>();
    return Object.entries(allItems)
      .filter(([id, it]) => {
        if (!it.gold?.purchasable && !it.tags?.includes('Trinket')) return false;
        if (it.maps && it.maps['11'] === false) return false;
        if (itemCatFilter === 'Basic') {
          if (
            it.gold.total > 1300 ||
            it.tags?.includes('Consumable') ||
            it.tags?.includes('Trinket') ||
            it.tags?.includes('Boots') ||
            it.tags?.includes('Jungle') ||
            it.tags?.includes('GoldPer')
          ) return false;
        } else if (itemCatFilter === 'Consumable') {
          if (!it.tags?.includes('Consumable') && !it.tags?.includes('Trinket') && !it.tags?.includes('Vision')) return false;
          if (it.tags?.includes('Boots') || it.tags?.includes('Damage') || it.tags?.includes('SpellDamage')) return false;
        } else if (itemCatFilter === 'Armor') {
          // Tank tab: armor/MR items, not every health component.
          if (!it.tags?.includes('Armor') && !it.tags?.includes('SpellBlock')) return false;
        } else if (itemCatFilter !== 'all' && !it.tags?.includes(itemCatFilter)) {
          return false;
        }
        if (
          q &&
          !matchesSearch(it.name, q) &&
          !matchesSearch(it.nameEn || '', q) &&
          !matchesSearch(allItemsLookup.get(id)?.nameAr || '', q) &&
          !matchesSearch(it.plaintext || '', q)
        ) {
          return false;
        }
        const key = it.name.trim().toLowerCase();
        if (seenNames.has(key)) return false;
        seenNames.add(key);
        return true;
      })
      .sort((a, b) => {
        if (itemSort === 'az') return a[1].name.localeCompare(b[1].name);
        if (itemSort === 'za') return b[1].name.localeCompare(a[1].name);
        if (itemSort === 'gold-asc') return a[1].gold.total - b[1].gold.total;
        return b[1].gold.total - a[1].gold.total;
      })
      .map(([id]) => allItemsLookup.get(id)!);
  }, [game, allItems, itemCatFilter, q, itemSort, allItemsLookup]);

  const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;

  if (initialItemKey) {
    if (!selectedItem) {
      return (
        <div className="riot-card p-8 sm:p-12 text-center space-y-4">
          <div className="text-lg font-black">
            {lang !== 'en' ? 'لم يتم العثور على هذه الأداة' : 'Item not found'}
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'قد تكون الأداة تابعة للعبة أخرى أو تم تعديل اسمها في التحديث الجديد.'
              : 'This item may belong to the other game or was updated in the latest patch.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={goBackPage}
              className="px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
            >
              <BackIcon className="w-4 h-4" />
              <span>{lang !== 'en' ? 'رجوع' : 'Back'}</span>
            </button>
            <button
              onClick={goAllItems}
              className="px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: accent, color: game === 'lol-pc' ? '#ffffff' : '#030406' }}
            >
              {lang !== 'en' ? 'عرض كل الأدوات' : 'View All Items'}
            </button>
          </div>
        </div>
      );
    }

    const rec = getBestForMeta(selectedItem.tags, selectedItem.name, selectedItem.stats);

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={goBackPage}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold cursor-pointer transition-colors hover:opacity-90"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <BackIcon className="w-4 h-4" />
            <span>{lang !== 'en' ? 'رجوع' : 'Back'}</span>
          </button>

          <button
            onClick={goAllItems}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-muted)', color: accentText }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>
              {lang !== 'en'
                ? game === 'wild-rift' ? 'كل أدوات وايلد ريفت' : 'كل أدوات لول بي سي'
                : game === 'wild-rift' ? 'All Wild Rift Items' : 'All LoL PC Items'}
            </span>
          </button>
        </div>

        {/* Dedicated Item Hero Card */}
        <div
          className="riot-card p-5 sm:p-7 space-y-8"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        >
          <div className="flex items-start gap-4 sm:gap-5 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            {(selectedItem.iconUrl || getItemIcon(selectedItem.id, liveVersion)) && (
              <div
                className="shrink-0 rounded-2xl p-1 border"
                style={{
                  borderColor: 'var(--brand-gold)',
                  backgroundColor: 'color-mix(in srgb, var(--brand-gold) 12%, transparent)',
                }}
              >
                <img loading="lazy" decoding="async"
                  src={selectedItem.iconUrl || getItemIcon(selectedItem.id, liveVersion)!}
                  alt={selectedItem.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: `${accent}1f`, color: accentText }}
                >
                  {lang !== 'en'
                    ? game === 'wild-rift' ? 'أداة وايلد ريفت' : 'أداة لول بي سي'
                    : game === 'wild-rift' ? 'Wild Rift Item' : 'LoL PC Item'}
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-extrabold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--brand-gold) 14%, transparent)',
                    color: 'var(--brand-gold)',
                  }}
                >
                  <Coins className="w-3 h-3" />
                  <span>{selectedItem.gold}</span>
                </span>
                {(lang !== 'en' ? selectedItem.noteAr : selectedItem.noteEn) && (
                  <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/15 text-amber-400">
                    {lang !== 'en' ? selectedItem.noteAr : selectedItem.noteEn}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-black leading-snug">
                {lang !== 'en' && selectedItem.nameAr ? selectedItem.nameAr : selectedItem.name}
              </h1>
              {lang !== 'en' && selectedItem.nameAr && (
                <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                  {selectedItem.name}
                </div>
              )}
            </div>
          </div>

          {/* Stats: one row per stat, the value coloured like the in-game tooltip */}
          {selectedItem.stats.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-extrabold uppercase" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? 'الخصائص' : 'Stats'}
              </div>
              <div className="ui-card overflow-hidden max-w-md">
                {selectedItem.stats.map((st, idx) => {
                  const { value, label } = splitStatChip(st, lang);
                  const c = statColor(label);
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4 px-3 py-2 border-b last:border-b-0"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    >
                      <span
                        className="text-[11px] sm:text-xs font-bold leading-tight"
                        style={{ color: c }}
                      >
                        {label}
                      </span>
                      {value && (
                        <span
                          dir="ltr"
                          className="text-sm font-black tabular-nums shrink-0"
                          style={{ color: c }}
                        >
                          {value}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Prominent Pro Tip inside item details */}
          <div
            className="p-4 sm:p-5 rounded-2xl border space-y-2.5"
            style={{
              borderColor: 'color-mix(in srgb, var(--brand-gold) 45%, transparent)',
              backgroundColor: 'color-mix(in srgb, var(--brand-gold) 8%, var(--bg-muted))',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-black" style={{ color: 'var(--brand-gold)' }}>
                {lang !== 'en' ? 'تريكة الأداة — متى تشتريها؟' : 'Pro Tip — When & Why to Buy'}
              </span>
              <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                {lang !== 'en' ? rec.rolesAr : rec.rolesEn}
              </span>
            </div>
            <p className="text-sm leading-relaxed font-semibold" style={{ color: 'var(--text-primary)' }}>
              {getItemProTip(selectedItem.name, lang, selectedItem.bestFor, selectedItem.from.length, selectedItem.into.length, selectedItem.id)}
            </p>
            {rec.champs.length > 0 && rec.champs[0] !== 'All Champions' && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                  {lang !== 'en' ? 'ممتازة مع:' : 'Best on:'}
                </span>
                {rec.champs.map((ch) => (
                  <span
                    key={ch}
                    className="px-2 py-0.5 rounded-full text-[11px] font-bold border"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  >
                    {ch}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* What it does: one block per passive, so long items stay readable */}
          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en' ? 'بتعمل إيه الأداة دي؟' : 'Item Effect & Passive'}
            </div>
            <div>
              <div className="space-y-4 max-w-[68ch]">
                {(selectedItem.passive
                  ? splitPassiveSections(selectedItem.passive)
                  : [
                      {
                        name: '',
                        text: selectedItem.stats.length > 0
                          ? lang !== 'en'
                            ? `أداة أساسية تمنح: ${selectedItem.stats.join(' • ')}`
                            : `Component item granting: ${selectedItem.stats.join(' • ')}`
                          : lang !== 'en'
                          ? 'أداة أساسية لرفع القوة القتالية.'
                          : 'Core combat item.',
                      },
                    ]
                ).map((section, idx) => (
                  <div
                    key={idx}
                    className={idx > 0 ? 'pt-4 border-t' : ''}
                    style={idx > 0 ? { borderColor: 'var(--border-subtle)' } : undefined}
                  >
                    {section.name && (
                      <div className="text-[13px] font-black mb-1.5" style={{ color: accentText }}>
                        {section.name}
                      </div>
                    )}
                    <p className="text-[13px] sm:text-sm leading-7" style={{ color: 'var(--text-primary)' }}>
                      <RichText text={section.text} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive In-Game Crafting Tree (Builds Into & Builds From) */}
          {(selectedItem.into.length > 0 || selectedItem.from.length > 0) && (
            <div
              className="p-4 sm:p-5 rounded-2xl space-y-4"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <div
                className="text-xs font-extrabold uppercase flex items-center gap-1.5"
                style={{ color: game === 'lol-pc' ? 'var(--brand-gold)' : 'var(--game-wr)' }}
              >
                <GitBranch className="w-4 h-4" />
                <span>{lang !== 'en' ? 'المكونات والتطويرات' : 'Components & Upgrades'}</span>
              </div>

              {selectedItem.into.length > 0 && (
                <div className="space-y-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {lang !== 'en' ? 'تتطور إلى:' : 'Builds Into:'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.into
                      .map((id) => allItemsLookup.get(id))
                      .filter((x): x is UnifiedItem => Boolean(x))
                      .map((up, idx) => (
                        <button
                          key={`${up.id}-${idx}`}
                          onClick={() => openItem(up)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-transform hover:-translate-y-0.5"
                          style={{ backgroundColor: 'var(--bg-surface)' }}
                        >
                          {up.iconUrl && <img loading="lazy" decoding="async" src={up.iconUrl} alt={up.name} className="w-8 h-8 rounded-lg" />}
                          <div className="text-start">
                            <div className="text-xs font-bold leading-tight">{lang !== 'en' ? up.nameAr || up.name : up.name}</div>
                            <div className="text-[10px] font-bold text-[var(--amber-text)]">
                              {up.gold} {lang !== 'en' ? 'ذهب' : 'g'}
                              {up.stats[0] ? ` • ${up.stats[0]}` : ''}
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {selectedItem.from.length > 0 && (
                <div className="space-y-2">
                  {(() => {
                    const renderNode = (node: UnifiedItem, depth: number, keySuffix: string): React.ReactNode => {
                      const subChildren = depth < (fullTree ? 5 : 1)
                        ? node.from.map((id) => allItemsLookup.get(id)).filter((x): x is UnifiedItem => Boolean(x))
                        : [];

                      return (
                        <div key={`${node.id}-${keySuffix}`} className="hidden sm:flex flex-col items-center">
                          <button
                            onClick={() => (node.id !== selectedItem.id ? setInspectedComponent(node) : undefined)}
                            title={
                              node.id !== selectedItem.id
                                ? lang !== 'en'
                                  ? `${node.nameAr || node.name}`
                                  : node.name
                                : undefined
                            }
                            className={`flex flex-col items-center gap-1 p-1.5 sm:p-2.5 rounded-xl transition-all ${
                              node.id !== selectedItem.id ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default'
                            }`}
                            style={{
                              backgroundColor:
                                node.id === selectedItem.id || inspectedComponent?.id === node.id
                                  ? `${accent}22`
                                  : 'var(--bg-surface)',
                            }}
                          >
                            {node.iconUrl && (
                              <img loading="lazy" decoding="async"
                                src={node.iconUrl}
                                alt={node.name}
                                className={depth === 0 ? 'w-12 h-12 rounded-lg' : depth === 1 ? 'w-10 h-10 rounded-lg' : 'w-8 h-8 rounded-md'}
                              />
                            )}
                            <bdi dir="auto" className="text-[10px] sm:text-[11px] font-bold max-w-[68px] sm:max-w-[100px] leading-tight text-center">
                              {lang !== 'en' ? node.nameAr || node.name : node.name}
                            </bdi>
                            <span className="text-[10px] font-extrabold text-[var(--amber-text)]">
                              {node.gold} {lang !== 'en' ? 'ذهب' : 'g'}
                            </span>
                            {node.stats[0] && (
                              <span className="hidden sm:block text-[9px] font-semibold max-w-[104px] truncate text-center" style={{ color: 'var(--text-secondary)' }}>
                                {node.stats[0]}
                              </span>
                            )}
                          </button>

                          {subChildren.length > 0 && (
                            <div className="flex flex-col items-center w-full">
                              <div className="w-px h-3 bg-white/25" />
                              <div className="flex flex-wrap sm:flex-nowrap items-start justify-center gap-1 sm:gap-3 relative pt-2 border-t border-white/25">
                                {subChildren.map((child, idx) => renderNode(child, depth + 1, `${depth}-${idx}`))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    };

                    // Mobile: indented vertical tree. Cannot overlap at any depth or width.
                    const renderRow = (node: UnifiedItem, depth: number, keySuffix: string): React.ReactNode => {
                      const subChildren = depth < (fullTree ? 5 : 1)
                        ? node.from.map((id) => allItemsLookup.get(id)).filter((x): x is UnifiedItem => Boolean(x))
                        : [];
                      const isActive = node.id === selectedItem.id || inspectedComponent?.id === node.id;
                      return (
                        <div
                          key={`${node.id}-${keySuffix}`}
                          style={{
                            marginInlineStart: depth === 0 ? 0 : 18,
                            borderInlineStart: depth === 0 ? undefined : `1.5px solid ${accent}55`,
                            paddingInlineStart: depth === 0 ? 0 : 10,
                          }}
                        >
                          <button
                            onClick={() => (node.id !== selectedItem.id ? setInspectedComponent(node) : undefined)}
                            className={`relative w-full flex items-center gap-2.5 rounded-xl px-2 ${
                              depth === 0 ? 'py-2.5' : 'py-1.5'
                            } text-start transition-colors ${
                              node.id !== selectedItem.id ? 'cursor-pointer hover:-translate-y-0.5' : 'cursor-default'
                            }`}
                            style={{ backgroundColor: isActive ? `${accent}22` : 'var(--bg-surface)' }}
                          >
                            {depth > 0 && (
                              <span
                                aria-hidden
                                style={{
                                  position: 'absolute',
                                  insetInlineStart: -10,
                                  top: '50%',
                                  width: 10,
                                  borderTop: `1.5px solid ${accent}55`,
                                }}
                              />
                            )}
                            {node.iconUrl && (
                              <img
                                loading="lazy"
                                decoding="async"
                                width={40}
                                height={40}
                                src={node.iconUrl}
                                alt={node.name}
                                className="w-10 h-10 rounded-lg shrink-0 object-cover"
                              />
                            )}
                            <span className="min-w-0 flex-1">
                              <bdi
                                dir="auto"
                                className={`block font-bold leading-snug break-words ${
                                  depth === 0 ? 'text-xs' : depth === 1 ? 'text-[11px]' : 'text-[10.5px]'
                                }`}
                              >
                                {lang !== 'en' ? node.nameAr || node.name : node.name}
                              </bdi>
                              <span
                                className={`block font-extrabold text-[var(--amber-text)] ${
                                  depth === 0 ? 'text-[11px]' : 'text-[10px]'
                                }`}
                              >
                                {node.gold} {lang !== 'en' ? 'ذهب' : 'g'}
                              </span>
                            </span>
                          </button>
                          {subChildren.length > 0 && (
                            <div className="mt-1 space-y-1">
                              {subChildren.map((child, idx) => renderRow(child, depth + 1, `${depth}-${idx}`))}
                            </div>
                          )}
                        </div>
                      );
                    };

                    return (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                            {lang !== 'en' ? 'بتتكون من:' : 'Builds From:'}
                          </div>
                          {selectedItem.from.some((id) => (allItemsLookup.get(id)?.from.length ?? 0) > 0) && (
                            <button
                              type="button"
                              onClick={() => setFullTree((v) => !v)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer border"
                              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                            >
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${fullTree ? 'rotate-180' : ''}`} />
                              <span>
                                {fullTree
                                  ? lang !== 'en' ? 'عرض أقل' : 'Show less'
                                  : lang !== 'en' ? 'عرض كل المستويات' : 'Show all levels'}
                              </span>
                            </button>
                          )}
                        </div>
                        <div className="w-full py-2">
                          <div className="mx-auto w-full max-w-full px-1 hidden sm:flex justify-center overflow-x-auto">
                            {renderNode(selectedItem, 0, 'root')}
                          </div>
                          <div className="w-full sm:hidden">
                            {renderRow(selectedItem, 0, 'root')}
                          </div>
                        </div>

                        {inspectedComponent && (
                          <div
                            className="mt-3 p-4 rounded-xl space-y-2.5"
                            style={{ backgroundColor: 'var(--bg-surface)' }}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {inspectedComponent.iconUrl && (
                                  <img loading="lazy" decoding="async" src={inspectedComponent.iconUrl} alt={inspectedComponent.name} className="w-10 h-10 rounded-lg" />
                                )}
                                <div>
                                  <div className="text-xs sm:text-sm font-black">
                                    {lang !== 'en' && inspectedComponent.nameAr
                                      ? `${inspectedComponent.nameAr} • ${inspectedComponent.name}`
                                      : inspectedComponent.name}
                                  </div>
                                  <div className="text-[11px] font-bold text-[var(--amber-text)]">
                                    {inspectedComponent.gold} {lang !== 'en' ? 'ذهب' : 'Gold'}
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => setInspectedComponent(null)}
                                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                                title={lang !== 'en' ? 'إغلاق' : 'Close'}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                            {inspectedComponent.stats.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {inspectedComponent.stats.map((st, i) => (
                                  <span key={i} className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold" style={{ backgroundColor: 'var(--bg-muted)' }}>
                                    {st}
                                  </span>
                                ))}
                              </div>
                            )}
                            {inspectedComponent.passive && (
                              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                {inspectedComponent.passive}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Best With (Who uses it) */}
          <div
            className="p-4 rounded-xl space-y-2.5 border"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'color-mix(in srgb, var(--brand-gold) 8%, transparent)',
              borderInlineStart: '3px solid var(--brand-gold)',
            }}
          >
            <div className="text-xs font-extrabold flex items-center gap-1.5" style={{ color: 'var(--brand-gold)' }}>
              <Users className="w-4 h-4" />
              <span>{lang !== 'en' ? 'تنفع مع مين؟' : 'Best Used By'}</span>
            </div>
            <div className="text-xs sm:text-sm font-bold">
              {lang !== 'en' ? rec.rolesAr : selectedItem.bestFor || rec.rolesEn}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rec.champs.map((ch) => (
                <span
                  key={ch}
                  className="px-2.5 py-1 rounded-md text-[11px] font-bold"
                  style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    );
  }

  const visibleItems = itemsList;
  const sortLabels: Record<string, { ar: string; en: string }> = {
    'gold-desc': { ar: 'الأغلى سعراً', en: 'Highest gold' },
    'gold-asc': { ar: 'الأرخص سعراً', en: 'Lowest gold' },
    az: { ar: 'الاسم (A - Z)', en: 'Name (A - Z)' },
    za: { ar: 'الاسم (Z - A)', en: 'Name (Z - A)' },
  };

  return (
    <div className="page-stack">
      {/* Toolbar: search, sort and view mode read as one instrument bar */}
      <div className="ui-panel flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={localItemSearch}
            onChange={(e) => setLocalItemSearch(e.target.value)}
            aria-label={lang !== 'en' ? 'ابحث عن أداة بالاسم' : 'Search items by name'}
            placeholder={lang !== 'en' ? 'ابحث عن أداة بالاسم...' : 'Search item by name...'}
            className="w-full h-10 ps-10 pe-3 rounded-lg border text-[13px] outline-none transition-colors"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>

        <div className="flex items-center gap-2">
          <SortDropdown
            value={itemSort}
            onChange={setItemSort}
            label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
            accent={accent}
            options={[
              { value: 'gold-desc', label: lang !== 'en' ? 'الأغلى سعراً' : 'Highest Gold' },
              { value: 'gold-asc', label: lang !== 'en' ? 'الأرخص سعراً' : 'Lowest Gold' },
              { value: 'az', label: lang !== 'en' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
              { value: 'za', label: lang !== 'en' ? 'الاسم (Z - A)' : 'Name (Z - A)' },
            ]}
          />

          <div
            className="flex items-center gap-0.5 p-0.5 rounded-lg border h-10"
            style={{ backgroundColor: 'var(--bg-base)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title={lang !== 'en' ? 'عرض شبكة' : 'Grid View'}
              aria-pressed={viewMode === 'grid'}
              className="h-8 px-2.5 rounded-md flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor: viewMode === 'grid' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'grid' ? accentText : 'var(--text-secondary)',
              }}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title={lang !== 'en' ? 'عرض قائمة' : 'List View'}
              aria-pressed={viewMode === 'list'}
              className="h-8 px-2.5 rounded-md flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor: viewMode === 'list' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'list' ? accentText : 'var(--text-secondary)',
              }}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Esports Underline Category Tabs + meta line */}
      <div className="space-y-3">
        <DragScrollRow
          className="flex items-center gap-4 sm:gap-5 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {[
            { id: 'all', ar: 'الكل', en: 'All' },
            ...(game === 'wild-rift' ? [{ id: 'Completed', ar: 'أدوات كاملة', en: 'Completed' }] : []),
            { id: 'Damage', ar: 'هجوم جسدي', en: 'AD' },
            { id: 'SpellDamage', ar: 'قوة السحر', en: 'AP' },
            { id: 'Armor', ar: 'دروع وصحة', en: 'Tank' },
            { id: 'AttackSpeed', ar: 'سرعة هجوم وحرجة', en: 'AS / Crit' },
            ...(game === 'wild-rift'
              ? [
                  { id: 'Boots', ar: 'أحذية وتطويرات', en: 'Boots & Enchants' },
                  { id: 'Basic', ar: 'أدوات صغيرة وأساسية', en: 'Basic & Starter' },
                ]
              : [
                  { id: 'Boots', ar: 'أحذية', en: 'Boots' },
                  { id: 'Basic', ar: 'أدوات صغيرة وأساسية', en: 'Basic & Starter' },
                  { id: 'Consumable', ar: 'الجرعات والكاشفات', en: 'Potions & Wards' },
                ]),
          ].map((cat) => {
            const active = itemCatFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setItemCatFilter(cat.id)}
                aria-pressed={active}
                className="pb-2 text-xs font-extrabold cursor-pointer whitespace-nowrap border-b-2 transition-colors hover:text-[var(--text-primary)]"
                style={{
                  borderColor: active ? accent : 'transparent',
                  color: active ? accentText : 'var(--text-secondary)',
                }}
              >
                {lang !== 'en' ? cat.ar : cat.en}
              </button>
            );
          })}
        </DragScrollRow>

        <div
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-semibold"
          style={{ color: 'var(--text-secondary)' }}
        >
          <span>
            <span style={{ color: 'var(--text-primary)' }}>{itemsList.length}</span>{' '}
            {lang !== 'en' ? 'أداة' : 'items'}
          </span>
          <span style={{ color: 'var(--border-subtle)' }}>|</span>
          <span>
            {lang !== 'en' ? 'مرتبة حسب: ' : 'Sorted by: '}
            {sortLabels[itemSort] ? (lang !== 'en' ? sortLabels[itemSort].ar : sortLabels[itemSort].en) : ''}
          </span>
        </div>
      </div>

      {/* Items Display: Grid or List View */}
      {viewMode === 'grid' ? (
        // Icon-only square grid: every detail (name, price, stats, tip) lives in
        // the hover tooltip, which is portaled so no card can clip it.
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))' }}
        >
          {visibleItems.map((it) => {
            const { badge, tip } = getItemCardStyle(it, lang);
            const iconSrc = it.iconUrl || getItemIcon(it.id, liveVersion);
            // The tooltip already prints the English name, so drop the
            // parenthetical from the Arabic one to avoid "X (Y) • Y".
            const arName = cleanArName(it.nameAr, it.name);
            return (
              <ItemTooltip
                key={it.id}
                game={game}
                itemId={it.id}
                name={it.name}
                nameAr={arName}
                itemData={game === 'lol-pc' ? allItems[it.id] : undefined}
                wrItemData={game === 'wild-rift' ? WILD_RIFT_ITEMS_DB[it.id] : undefined}
                customNoteAr={tip}
                customNoteEn={tip}
                categoryLabel={lang !== 'en' ? badge.labelAr : badge.labelEn}
                lang={lang}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    // The wrapper pins the tooltip on click; here a click should
                    // just open the item page.
                    e.stopPropagation();
                    openItem(it, false);
                  }}
                  aria-label={lang !== 'en' && arName ? `${arName} (${it.name})` : it.name}
                  className="cv-auto w-full rounded-lg border overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg flex flex-col items-center gap-1 p-2"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                >
                  {iconSrc ? (
                    <img src={iconSrc} alt="" loading="lazy" decoding="async" className="w-12 h-12 rounded-md object-cover" />
                  ) : (
                    <span
                      className="flex h-12 w-12 items-center justify-center text-[10px] font-bold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {it.name.slice(0, 2)}
                    </span>
                  )}
                  <span className="text-[11px] font-bold leading-tight text-center break-words">
                    {lang !== 'en' && arName ? arName : it.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[var(--amber-text)]">
                    <Coins className="w-3 h-3" />
                    {it.gold}
                  </span>
                  {(lang !== 'en' ? it.noteAr : it.noteEn) && (
                    <span className="text-[9px] font-bold text-amber-400 text-center leading-tight">
                      {lang !== 'en' ? 'غير مؤكدة في وايلد ريفت' : 'Unconfirmed in WR'}
                    </span>
                  )}
                </button>
              </ItemTooltip>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {visibleItems.map((it) => (
            <button
              key={it.id}
              onClick={() => openItem(it, false)}
              className="cv-auto ui-card w-full p-2.5 sm:p-3 flex items-center justify-between gap-3 text-start cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {(it.iconUrl || getItemIcon(it.id, liveVersion)) && (
                  <img
                    src={it.iconUrl || getItemIcon(it.id, liveVersion)!}
                    alt={it.name}
                    loading="lazy"
                    decoding="async"
                    className="w-10 h-10 rounded-lg shrink-0"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <div className="font-bold text-[13px] leading-tight">
                    {lang !== 'en' && it.nameAr ? it.nameAr : it.name}
                    {(lang !== 'en' ? it.noteAr : it.noteEn) && (
                      <span className="ms-2 text-[10px] font-bold text-amber-400">
                        {lang !== 'en' ? it.noteAr : it.noteEn}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {it.stats.slice(0, 3).map((st, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                        style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div
                className="inline-flex items-center gap-1 text-xs font-bold shrink-0"
                style={{ color: 'var(--brand-gold)' }}
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{it.gold}</span>
              </div>
            </button>
          ))}
        </div>
      )}

    </div>
  );
};
