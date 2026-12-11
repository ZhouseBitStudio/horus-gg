import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Coins, ExternalLink, GitBranch, LayoutGrid, List, Play, Search, Sparkles, Users, X } from 'lucide-react';
import { getItemIcon } from '../data/cdn';
import { WILD_RIFT_ITEMS_DB, type WildRiftItemMeta } from '../data/wildRiftItems';
import { WILD_RIFT_ALL_ITEMS } from '../data/wildRiftAllItems';
import type { DDragonItemInfo } from '../services/riotApi';
import type { Lang } from '../types';
import { SortDropdown } from './SortDropdown';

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
  gold: number;
  tags: string[];
  stats: string[];
  passive: string;
  iconUrl?: string;
  bestFor?: string;
  from: string[];
  into: string[];
}

const WR_STAT_AR_MAP: Array<[RegExp, string]> = [
  [/Base Mana Regeneration/gi, 'استعادة المانا الأساسية'],
  [/Mana Regeneration/gi, 'استعادة المانا'],
  [/Critical Strike Chance/gi, 'نسبة الضربة الحرجة'],
  [/Heal and Shield Power/gi, 'قوة العلاج والدرع'],
  [/Magic Penetration/gi, 'اختراق السحر'],
  [/Magic Resistance/gi, 'مقاومة السحر'],
  [/Armor Penetration/gi, 'اختراق الدروع'],
  [/Movement Speed/gi, 'سرعة الحركة'],
  [/Attack Damage/gi, 'قوة الهجوم'],
  [/Attack Speed/gi, 'سرعة الهجوم'],
  [/Ability Power/gi, 'قوة السحر'],
  [/Ability Haste/gi, 'تسريع المهارات'],
  [/Omnivamp/gi, 'امتصاص الصحة الشامل'],
  [/Lifesteal/gi, 'سرقة الحياة'],
  [/Tenacity/gi, 'الصمود'],
  [/Health/gi, 'الصحة'],
  [/Armor/gi, 'الدروع'],
  [/Mana/gi, 'المانا'],
];

function translateWrStatToAr(stat: string): string {
  let out = stat;
  for (const [re, ar] of WR_STAT_AR_MAP) {
    out = out.replace(re, ar);
  }
  return out;
}

const WR_PASSIVE_TERMS_AR: Array<[RegExp, string]> = [
  [/\bUNIQUE\s*-\s*/gi, 'ميزة فريدة — '],
  [/\bPassive:/gi, 'سلبي:'],
  [/\bActive:/gi, 'نشط:'],
  [/\bCooldown\b/gi, 'وقت التهدئة'],
  [/\bseconds\b/gi, 'ثوانٍ'],
  [/\bsecond\b/gi, 'ثانية'],
  [/\bmaximum Health\b/gi, 'أقصى صحة'],
  [/\bmax Health\b/gi, 'أقصى صحة'],
  [/\bcurrent Health\b/gi, 'الصحة الحالية'],
  [/\bbonus Health\b/gi, 'الصحة الإضافية'],
  [/\bAttack Damage\b/gi, 'قوة الهجوم'],
  [/\bAbility Power\b/gi, 'قوة السحر'],
  [/\bMagic Damage\b/gi, 'ضرر سحري'],
  [/\bPhysical Damage\b/gi, 'ضرر جسدي'],
  [/\bTrue Damage\b/gi, 'ضرر حقيقي'],
  [/\bMovement Speed\b/gi, 'سرعة الحركة'],
  [/\bAttack Speed\b/gi, 'سرعة الهجوم'],
  [/\bCritical strikes\b/gi, 'الضربات الحرجة'],
  [/\bCritical Strike\b/gi, 'ضربة حرجة'],
  [/\bMagic Resistance\b/gi, 'مقاومة السحر'],
  [/\bArmor\b/gi, 'الدروع'],
  [/\bHealth\b/gi, 'الصحة'],
  [/\bMana\b/gi, 'المانا'],
  [/\bShield\b/gi, 'درع'],
  [/\bon-hit\b/gi, 'عند الضرب'],
  [/\bon hit\b/gi, 'عند الضرب'],
  [/\bmelee champions\b/gi, 'أبطال القتال القريب'],
  [/\branged champions\b/gi, 'أبطال المدى البعيد'],
  [/\benemy champions\b/gi, 'أبطال الخصم'],
  [/\bnearby allies\b/gi, 'الحلفاء القريبين'],
];

function translateWrPassiveToAr(text: string): string {
  let out = text;
  for (const [re, ar] of WR_PASSIVE_TERMS_AR) {
    out = out.replace(re, ar);
  }
  return out;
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
      rolesAr: 'ماركسمان / رامي (ADC) + أبطال الضربات الحرجة',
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
  const [itemCatFilter, setItemCatFilter] = useState<string>('all');
  const [localItemSearch, setLocalItemSearch] = useState<string>('');
  const [itemSort, setItemSort] = useState<'gold-desc' | 'gold-asc' | 'az' | 'za'>('gold-desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItem, setSelectedItem] = useState<UnifiedItem | null>(null);
  const [inspectedComponent, setInspectedComponent] = useState<UnifiedItem | null>(null);
  const [liveWrPrices, setLiveWrPrices] = useState<Record<string, { price: number; iconPath: string }>>({});

  React.useEffect(() => {
    if (game !== 'wild-rift') return;
    let mounted = true;
    fetch('/api/wr-items')
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
      .then((d) => {
        if (mounted && d?.ok && d?.itemsById) {
          setLiveWrPrices(d.itemsById);
        }
      })
      .catch(() => {
        // fallback to bundled WILD_RIFT_ALL_ITEMS
      });
    return () => {
      mounted = false;
    };
  }, [game]);

  React.useEffect(() => {
    if (resetNonce > 0 && !initialItemKey) {
      setSelectedItem(null);
    }
  }, [resetNonce, initialItemKey]);

  const navigateToItem = (item: UnifiedItem) => {
    if (onNavigateItem) {
      onNavigateItem(item.id);
    } else {
      window.location.hash = `#/items/${game}/${encodeURIComponent(item.id)}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      window.location.hash = `#/items/${game}`;
    }
  };

  const goAllItems = () => {
    if (onNavigateItem) {
      onNavigateItem(null);
    } else {
      window.location.hash = `#/items/${game}`;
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
        map.set(it.id, {
          id: it.id,
          name: it.name,
          nameAr: matched?.nameAr,
          gold: it.gold,
          tags: it.stats,
          stats: lang === 'ar' ? (matched ? matched.statsAr : it.stats.map(translateWrStatToAr)) : it.stats,
          passive: lang === 'ar' ? (matched ? matched.passiveAr : translateWrPassiveToAr(it.passive)) : it.passive,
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
          map.set(m.id, {
            id: m.id,
            name: m.name,
            nameAr: m.nameAr,
            gold: m.gold,
            tags: m.statsEn,
            stats: lang === 'ar' ? m.statsAr : m.statsEn,
            passive: lang === 'ar' ? m.passiveAr : m.passiveEn,
            iconUrl: getItemIcon(m.id, liveVersion) || undefined,
            from: [],
            into: [],
          });
        }
      });
    } else {
      Object.entries(allItems).forEach(([id, it]) => {
        const parsed = parseDDragonStats(it.description || '');
        map.set(id, {
          id,
          name: it.name,
          gold: it.gold?.total || 0,
          tags: it.tags || [],
          stats: parsed.stats,
          passive: parsed.body || it.plaintext || '',
          iconUrl: getItemIcon(id, liveVersion) || undefined,
          from: it.from || [],
          into: it.into || [],
        });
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
            !it.name.toLowerCase().includes(q) &&
            !(matched?.nameAr?.toLowerCase().includes(q)) &&
            !it.shortDescription.toLowerCase().includes(q)
          ) {
            return false;
          }
          const statsJoined = it.stats.join(' ').toLowerCase();
          if (itemCatFilter === 'Completed') return it.category === 'completed';
          if (itemCatFilter === 'Boots') return it.category === 'boots';
          if (itemCatFilter === 'Basic') return it.category === 'basic';
          if (itemCatFilter === 'Damage') return statsJoined.includes('attack damage') || statsJoined.includes('armor penetration');
          if (itemCatFilter === 'SpellDamage') return statsJoined.includes('ability power') || statsJoined.includes('magic penetration');
          if (itemCatFilter === 'Armor') return statsJoined.includes('armor') || statsJoined.includes('magic resistance') || statsJoined.includes('health');
          if (itemCatFilter === 'AttackSpeed') return statsJoined.includes('attack speed') || statsJoined.includes('critical');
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
      .filter(([, it]) => {
        if (!it.gold?.purchasable && !it.tags?.includes('Trinket')) return false;
        if (it.maps && it.maps['11'] === false) return false;
        if (itemCatFilter === 'Basic') {
          if (it.gold.total > 1300 || it.tags?.includes('Consumable') || it.tags?.includes('Trinket')) return false;
        } else if (itemCatFilter === 'Consumable') {
          if (!it.tags?.includes('Consumable') && !it.tags?.includes('Trinket') && !it.tags?.includes('Vision')) return false;
        } else if (itemCatFilter !== 'all' && !it.tags?.includes(itemCatFilter)) {
          return false;
        }
        if (q && !it.name.toLowerCase().includes(q) && !it.plaintext?.toLowerCase().includes(q)) {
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

  const popularItems: UnifiedItem[] = useMemo(() => {
    const popularNames =
      game === 'wild-rift'
        ? [
            'infinity edge',
            "rabadon's deathcap",
            'blade of the ruined king',
            'trinity force',
            'guardian angel',
            'heartsteel',
            'riftmaker',
            'thornmail',
          ]
        : [
            'infinity edge',
            "rabadon's deathcap",
            "zhonya's hourglass",
            'blade of the ruined king',
            'trinity force',
            'black cleaver',
            'guardian angel',
            'kraken slayer',
          ];

    const matched: UnifiedItem[] = [];
    for (const target of popularNames) {
      for (const item of allItemsLookup.values()) {
        if (item.name.trim().toLowerCase() === target) {
          const liveWr = game === 'wild-rift' ? liveWrPrices[item.id] : undefined;
          matched.push(liveWr ? { ...item, gold: liveWr.price || item.gold } : item);
          break;
        }
      }
    }
    return matched;
  }, [game, allItemsLookup, liveWrPrices]);

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  if (initialItemKey) {
    if (!selectedItem) {
      return (
        <div className="riot-card p-8 sm:p-12 text-center space-y-4">
          <div className="text-lg font-black">
            {lang === 'ar' ? 'لم يتم العثور على هذه الأداة' : 'Item not found'}
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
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
              <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
            </button>
            <button
              onClick={goAllItems}
              className="px-5 py-2 rounded-full text-xs font-extrabold cursor-pointer"
              style={{ backgroundColor: accent, color: '#010a13' }}
            >
              {lang === 'ar' ? 'عرض كل الأدوات' : 'View All Items'}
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          >
            <BackIcon className="w-4 h-4" />
            <span>{lang === 'ar' ? 'رجوع' : 'Back'}</span>
          </button>

          <button
            onClick={goAllItems}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--bg-muted)', color: accent }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>
              {lang === 'ar'
                ? game === 'wild-rift' ? 'كل أدوات وايلد ريفت' : 'كل أدوات لول بي سي'
                : game === 'wild-rift' ? 'All Wild Rift Items' : 'All LoL PC Items'}
            </span>
          </button>
        </div>

        {/* Dedicated Item Hero Card */}
        <div
          className="riot-card p-5 sm:p-7 space-y-6"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            {(selectedItem.iconUrl || getItemIcon(selectedItem.id, liveVersion)) && (
              <img
                src={selectedItem.iconUrl || getItemIcon(selectedItem.id, liveVersion)!}
                alt={selectedItem.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl shrink-0 shadow-lg"
              />
            )}
            <div className="space-y-1.5 flex-1">
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider"
                style={{ backgroundColor: `${accent}20`, color: accent }}
              >
                {lang === 'ar'
                  ? game === 'wild-rift' ? 'أداة وايلد ريفت' : 'أداة لول بي سي'
                  : game === 'wild-rift' ? 'Wild Rift Item' : 'LoL PC Item'}
              </span>
              <h1 className="text-xl sm:text-2xl font-black leading-snug">
                {lang === 'ar' && selectedItem.nameAr
                  ? `${selectedItem.nameAr} • ${selectedItem.name}`
                  : selectedItem.name}
              </h1>
              <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-400">
                <Coins className="w-4 h-4" />
                <span>{selectedItem.gold} {lang === 'ar' ? 'ذهب' : 'Gold'}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          {selectedItem.stats.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold uppercase" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'الخصائص والمميزات' : 'Stats'}
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedItem.stats.map((st, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold"
                    style={{ backgroundColor: 'var(--bg-muted)' }}
                  >
                    {st}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* What it does */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? 'بتعمل إيه الأداة دي؟' : 'Item Effect & Passive'}
            </div>
            <p className="text-sm leading-relaxed p-4 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
              {selectedItem.passive ||
                (selectedItem.stats.length > 0
                  ? lang === 'ar'
                    ? `أداة أساسية تمنح: ${selectedItem.stats.join(' • ')}`
                    : `Component item granting: ${selectedItem.stats.join(' • ')}`
                  : lang === 'ar'
                  ? 'أداة أساسية لرفع القوة القتالية.'
                  : 'Core combat item.')}
            </p>
          </div>

          {/* Interactive In-Game Crafting Tree (Builds Into & Builds From) */}
          {(selectedItem.into.length > 0 || selectedItem.from.length > 0) && (
            <div
              className="p-4 sm:p-5 rounded-2xl space-y-4"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold uppercase flex items-center gap-1.5" style={{ color: accent }}>
                  <GitBranch className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'مكونات وتطويرات الأداة' : 'Item Components & Upgrades'}</span>
                </div>
                <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'ar' ? 'اضغط على أي قطعة صغيرة لعرض تفاصيلها هنا' : 'Click any component to preview its details inline'}
                </span>
              </div>

              {selectedItem.into.length > 0 && (
                <div className="space-y-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                    {lang === 'ar' ? 'تتطور إلى:' : 'Builds Into:'}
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
                          {up.iconUrl && <img src={up.iconUrl} alt={up.name} className="w-8 h-8 rounded-lg" />}
                          <div className="text-start">
                            <div className="text-xs font-bold leading-tight">{up.nameAr || up.name}</div>
                            <div className="text-[10px] font-bold text-amber-400">
                              {up.gold} {lang === 'ar' ? 'ذهب' : 'g'}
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
                    const children = selectedItem.from
                      .map((id) => allItemsLookup.get(id))
                      .filter((x): x is UnifiedItem => Boolean(x));
                    const childrenCost = children.reduce((sum, c) => sum + (c.gold || 0), 0);
                    const combineCost = Math.max(0, selectedItem.gold - childrenCost);

                    const renderNode = (node: UnifiedItem, depth: number, keySuffix: string): React.ReactNode => {
                      const subChildren = depth < 3
                        ? node.from.map((id) => allItemsLookup.get(id)).filter((x): x is UnifiedItem => Boolean(x))
                        : [];

                      return (
                        <div key={`${node.id}-${keySuffix}`} className="flex flex-col items-center">
                          <button
                            onClick={() => (node.id !== selectedItem.id ? setInspectedComponent(node) : undefined)}
                            title={
                              node.id !== selectedItem.id
                                ? lang === 'ar'
                                  ? `اضغط لعرض تفاصيل ${node.nameAr || node.name}`
                                  : `Click to preview ${node.name}`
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
                              <img
                                src={node.iconUrl}
                                alt={node.name}
                                className={depth === 0 ? 'w-12 h-12 rounded-lg' : depth === 1 ? 'w-10 h-10 rounded-lg' : 'w-8 h-8 rounded-md'}
                              />
                            )}
                            <span className="text-[10px] sm:text-[11px] font-bold max-w-[74px] sm:max-w-[100px] truncate text-center">
                              {node.nameAr || node.name}
                            </span>
                            <span className="text-[10px] font-extrabold text-amber-400">
                              {node.gold} {lang === 'ar' ? 'ذهب' : 'g'}
                            </span>
                            {node.stats[0] && (
                              <span className="text-[9px] font-semibold max-w-[78px] sm:max-w-[104px] truncate text-center" style={{ color: 'var(--text-secondary)' }}>
                                {node.stats[0]}
                              </span>
                            )}
                          </button>

                          {subChildren.length > 0 && (
                            <div className="flex flex-col items-center w-full">
                              <div className="w-px h-3 bg-white/25" />
                              <div className="flex items-start justify-center gap-1.5 sm:gap-3 relative pt-2 border-t border-white/25">
                                {subChildren.map((child, idx) => renderNode(child, depth + 1, `${depth}-${idx}`))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    };

                    return (
                      <>
                        <div className="flex items-center justify-between text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                          <span>{lang === 'ar' ? 'تتكون من:' : 'Builds From:'}</span>
                          <span className="text-amber-400">
                            {lang === 'ar' ? `تكلفة الدمج: ${combineCost} ذهب` : `Combine Cost: ${combineCost}g`}
                          </span>
                        </div>
                        <div className="w-full overflow-x-auto py-2">
                          <div className="mx-auto w-max px-2">
                            {renderNode(selectedItem, 0, 'root')}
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
                                  <img src={inspectedComponent.iconUrl} alt={inspectedComponent.name} className="w-10 h-10 rounded-lg" />
                                )}
                                <div>
                                  <div className="text-xs sm:text-sm font-black">
                                    {lang === 'ar' && inspectedComponent.nameAr
                                      ? `${inspectedComponent.nameAr} • ${inspectedComponent.name}`
                                      : inspectedComponent.name}
                                  </div>
                                  <div className="text-[11px] font-bold text-amber-400">
                                    {inspectedComponent.gold} {lang === 'ar' ? 'ذهب' : 'Gold'}
                                  </div>
                                </div>
                              </div>
                              <button
                                onClick={() => setInspectedComponent(null)}
                                className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
                                title={lang === 'ar' ? 'إغلاق' : 'Close'}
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
          <div className="p-4 rounded-2xl bg-amber-500/10 space-y-2.5">
            <div className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>{lang === 'ar' ? 'تنفع مع مين؟' : 'Best Used By'}</span>
            </div>
            <div className="text-xs sm:text-sm font-bold">
              {lang === 'ar' ? rec.rolesAr : selectedItem.bestFor || rec.rolesEn}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rec.champs.map((ch) => (
                <span key={ch} className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[11px] font-bold">
                  {ch}
                </span>
              ))}
            </div>
          </div>

          {/* Video Guide Links */}
          <div className="pt-2 flex flex-wrap gap-2.5">
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                `شرح ${selectedItem.name} ${game === 'wild-rift' ? 'وايلد ريفت' : 'ليج اوف ليجيندز'}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3 px-5 rounded-full font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2"
              style={{ backgroundColor: accent, color: '#010a13' }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{lang === 'ar' ? 'فيديو شرح الأداة بالعربي' : 'Arabic Item Guide'}</span>
            </a>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                `${selectedItem.name} ${game === 'wild-rift' ? 'Wild Rift' : 'LoL'} item guide`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="py-3 px-5 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
            >
              <ExternalLink className="w-4 h-4" />
              <span>{lang === 'ar' ? 'شرح EN' : 'EN Guide'}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Sort + Grid/List Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={localItemSearch}
            onChange={(e) => setLocalItemSearch(e.target.value)}
            placeholder={lang === 'ar' ? 'ابحث عن أداة بالاسم...' : 'Search item by name...'}
            className="w-full h-9 ps-10 pe-3 rounded-md border text-[13px] outline-none transition-colors"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          />
        </div>

        <div className="flex items-center gap-2">
          <SortDropdown
            value={itemSort}
            onChange={setItemSort}
            label={lang === 'ar' ? 'ترتيب حسب:' : 'Sort by:'}
            accent={accent}
            options={[
              { value: 'gold-desc', label: lang === 'ar' ? 'الأغلى سعراً' : 'Highest Gold' },
              { value: 'gold-asc', label: lang === 'ar' ? 'الأرخص سعراً' : 'Lowest Gold' },
              { value: 'az', label: lang === 'ar' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
              { value: 'za', label: lang === 'ar' ? 'الاسم (Z - A)' : 'Name (Z - A)' },
            ]}
          />

          <div
            className="flex items-center gap-0.5 p-0.5 rounded-md border h-9"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title={lang === 'ar' ? 'عرض شبكة' : 'Grid View'}
              className="h-7 px-2 rounded flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor: viewMode === 'grid' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'grid' ? accent : 'var(--text-secondary)',
              }}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title={lang === 'ar' ? 'عرض قائمة' : 'List View'}
              className="h-7 px-2 rounded flex items-center justify-center cursor-pointer transition-colors"
              style={{
                backgroundColor: viewMode === 'list' ? 'var(--bg-elevated)' : 'transparent',
                color: viewMode === 'list' ? accent : 'var(--text-secondary)',
              }}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Header & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
          {game === 'wild-rift'
            ? lang === 'ar'
              ? `أدوات وايلد ريفت (${itemsList.length}) — اضغط على أي أداة للتفاصيل والشرح`
              : `Wild Rift Items (${itemsList.length}) — Click any item for details`
            : lang === 'ar'
            ? `أدوات LoL PC — باتش ${liveVersion} (${itemsList.length}) — اضغط على أي أداة`
            : `LoL PC Items — Patch ${liveVersion} (${itemsList.length}) — Click any item`}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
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
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setItemCatFilter(cat.id)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer whitespace-nowrap transition-colors"
              style={{
                backgroundColor: itemCatFilter === cat.id ? accent : 'var(--bg-muted)',
                color: itemCatFilter === cat.id ? '#010a13' : 'var(--text-secondary)',
              }}
            >
              {lang === 'ar' ? cat.ar : cat.en}
            </button>
          ))}
        </div>
      </div>

      {/* Popular & Meta Items from Live Riot Data */}
      {!q && itemCatFilter === 'all' && popularItems.length > 0 && (
        <section className="riot-panel p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-black flex items-center gap-2" style={{ color: accent }}>
              <Sparkles className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? `الأدوات الأشهر في ${game === 'wild-rift' ? 'وايلد ريفت' : 'LoL PC'}`
                  : `Popular ${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} Items`}
              </span>
            </h3>
            <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar' ? `تحديث ${liveVersion}` : `Patch ${liveVersion}`}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {popularItems.map((it) => (
              <button
                key={`pop-${it.id}`}
                onClick={() => openItem(it, false)}
                className="p-2.5 rounded-xl border flex flex-col items-center text-center gap-1.5 cursor-pointer hover:border-[#38bdf8] transition-all"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
              >
                {(it.iconUrl || getItemIcon(it.id, liveVersion)) && (
                  <img
                    src={it.iconUrl || getItemIcon(it.id, liveVersion)!}
                    alt={it.name}
                    loading="lazy"
                    className="w-11 h-11 rounded-lg"
                  />
                )}
                <div className="text-[11px] font-extrabold line-clamp-1 w-full">
                  {lang === 'ar' && it.nameAr ? it.nameAr : it.name}
                </div>
                <div className="text-[10px] font-bold text-amber-400">{it.gold}g</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Items Display: Grid or List View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3.5">
          {itemsList.map((it) => (
            <button
              key={it.id}
              onClick={() => openItem(it, false)}
              className="cv-auto riot-card group p-3.5 flex flex-col items-center text-center gap-2 cursor-pointer transition-transform hover:-translate-y-1"
            >
              {(it.iconUrl || getItemIcon(it.id, liveVersion)) && (
                <img
                  src={it.iconUrl || getItemIcon(it.id, liveVersion)!}
                  alt={it.name}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl"
                />
              )}
              <div className="text-sm font-extrabold line-clamp-2 leading-snug">
                {lang === 'ar' && it.nameAr ? it.nameAr : it.name}
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 mt-auto">
                <Coins className="w-3.5 h-3.5" />
                <span>{it.gold} {lang === 'ar' ? 'ذهب' : 'g'}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {itemsList.map((it) => (
            <button
              key={it.id}
              onClick={() => openItem(it, false)}
              className="cv-auto riot-card w-full p-3.5 sm:p-4 flex items-center justify-between gap-4 text-start cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {(it.iconUrl || getItemIcon(it.id, liveVersion)) && (
                  <img
                    src={it.iconUrl || getItemIcon(it.id, liveVersion)!}
                    alt={it.name}
                    loading="lazy"
                    decoding="async"
                    className="w-12 h-12 rounded-xl shrink-0"
                  />
                )}
                <div className="min-w-0 space-y-1">
                  <div className="font-extrabold text-sm truncate">
                    {lang === 'ar' && it.nameAr ? `${it.nameAr} • ${it.name}` : it.name}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {it.stats.slice(0, 3).map((st, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 shrink-0">
                <Coins className="w-3.5 h-3.5" />
                <span>{it.gold} {lang === 'ar' ? 'ذهب' : 'g'}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
