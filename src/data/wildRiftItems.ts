import type { MultiBuildPreset } from './patchHistoryData';
import { CHAMPION_DATA_META, WR_CHAMPION_DATA } from './championLiveData';

export interface WildRiftItemMeta {
  id: string; // DDragon icon ID where shared, or fallback icon
  name: string;
  nameAr: string;
  gold: number;
  statsAr: string[];
  statsEn: string[];
  passiveAr: string;
  passiveEn: string;
}

export const WILD_RIFT_ITEMS_DB: Record<string, WildRiftItemMeta> = {
  '3142': {
    id: '3142',
    name: "Youmuu's Ghostblade",
    nameAr: 'يوموز (شبح يومو)',
    gold: 2900,
    statsAr: ['+55 هجوم (AD)', '+15 اختراق دروع (Armor Pen)', '+15 تسريع مهارات'],
    statsEn: ['+55 Attack Damage', '+15 Armor Penetration', '+15 Ability Haste'],
    passiveAr: 'Momentum: يجمع سرعة حركة مع المشي، وعند أقصى شحنة يديك +25% سرعة هجوم لأول ضربة.',
    passiveEn: 'Momentum: Builds Move Speed while moving; max stacks grant +25% Attack Speed on hit.',
  },
  '6692': {
    id: '6692',
    name: 'Eclipse',
    nameAr: 'إيكليبس (الكسوف)',
    gold: 2900,
    statsAr: ['+55 هجوم (AD)', '+20 تسريع مهارات'],
    statsEn: ['+55 Attack Damage', '+20 Ability Haste'],
    passiveAr: 'Ever Rising Moon: ضربتين متتاليتين في 1.8 ثانية يدوك Shield ودمج % من HP الخصم.',
    passiveEn: 'Ever Rising Moon: 2 hits within 1.8s grant a Shield and deal % max HP bonus damage.',
  },
  '3071': {
    id: '3071',
    name: 'Black Cleaver',
    nameAr: 'بلاك كليفر (الساطور الأسود)',
    gold: 3000,
    statsAr: ['+400 صحة (HP)', '+40 هجوم (AD)', '+20 تسريع مهارات'],
    statsEn: ['+400 Max Health', '+40 Attack Damage', '+20 Ability Haste'],
    passiveAr: 'Sunder: كل ضربة فيزيائية بتقلل دروع الخصم حتى 24% وتديك سرعة حركة.',
    passiveEn: 'Sunder: Physical damage shreds up to 24% Armor and grants Move Speed.',
  },
  '6333': {
    id: '6333',
    name: "Death's Dance",
    nameAr: 'ديثس دانس (رقصة الموت)',
    gold: 3000,
    statsAr: ['+35 هجوم (AD)', '+40 دروع (Armor)', '+15 تسريع مهارات'],
    statsEn: ['+35 Attack Damage', '+40 Armor', '+15 Ability Haste'],
    passiveAr: 'Cauterize: يحول 30% من الدمج الفيزيائي لدمج تدريجي، والقتل يهيلك 10% من صحتك.',
    passiveEn: 'Cauterize: Stores 30% physical damage as bleed; takedowns cleanse it and heal 10% max HP.',
  },
  '3026': {
    id: '3026',
    name: 'Guardian Angel',
    nameAr: 'جي إيه (الملاك الحارس)',
    gold: 3400,
    statsAr: ['+40 هجوم (AD)', '+40 دروع (Armor)'],
    statsEn: ['+40 Attack Damage', '+40 Armor'],
    passiveAr: 'Resurrect: عند الموت، ترجع للحياة بـ 50% HP و 30% Mana بعد 4 ثواني.',
    passiveEn: 'Resurrect: Revives with 50% base HP and 30% Mana on lethal damage.',
  },
  '3078': {
    id: '3078',
    name: 'Trinity Force',
    nameAr: 'ترينيتي فورس (قوة الثالوث)',
    gold: 3333,
    statsAr: ['+250 صحة (HP)', '+30 هجوم (AD)', '+30% سرعة هجوم', '+25 تسريع مهارات'],
    statsEn: ['+250 Health', '+30 AD', '+30% Attack Speed', '+25 Ability Haste'],
    passiveAr: 'Spellblade: بعد أي مهارة، ضربتك العادية الجاية بتعمل 200% دمج إضافي.',
    passiveEn: 'Spellblade: Next attack after an ability deals 200% base AD bonus physical damage.',
  },
  '3053': {
    id: '3053',
    name: "Sterak's Gage",
    nameAr: 'ستيراكس (مقياس ستيراك)',
    gold: 3000,
    statsAr: ['+400 صحة (HP)', '+50% Base AD'],
    statsEn: ['+400 Health', '+50% Base AD'],
    passiveAr: 'Lifeline: لما دمك ينزل تحت 35%، تاخد Shield ضخم وحجم أكبر وTenacity.',
    passiveEn: 'Lifeline: Grants a massive decaying shield and Tenacity below 35% HP.',
  },
  '3153': {
    id: '3153',
    name: 'Blade of the Ruined King',
    nameAr: 'بورك / بليد (نصل الملك المهزوم)',
    gold: 3200,
    statsAr: ['+20 هجوم (AD)', '+35% سرعة هجوم', '+10% Physical Vamp'],
    statsEn: ['+20 AD', '+35% Attack Speed', '+10% Physical Vamp'],
    passiveAr: 'Ruined Strikes: ضرباتك تدمج نسبة % من HP الخصم الحالي وتسرق سرعة حركته.',
    passiveEn: 'Ruined Strikes: Attacks deal % current HP bonus damage and steal Move Speed.',
  },
  '3031': {
    id: '3031',
    name: 'Infinity Edge',
    nameAr: 'إنفينيتي إيدج (حد اللانهاية)',
    gold: 3400,
    statsAr: ['+55 هجوم (AD)', '+25% نسبة كريت'],
    statsEn: ['+55 Attack Damage', '+25% Critical Rate'],
    passiveAr: 'Infinity: يزود دمج ضربات الـ Critical Strike بنسبة كبيرة.',
    passiveEn: 'Infinity: Amplifies Critical Strike bonus damage.',
  },
  '3095': {
    id: '3095',
    name: 'Stormrazor',
    nameAr: 'ستورم ريزور (نصل العاصفة)',
    gold: 2900,
    statsAr: ['+40 هجوم (AD)', '+20% سرعة هجوم', '+25% كريت'],
    statsEn: ['+40 AD', '+20% Attack Speed', '+25% Crit Rate'],
    passiveAr: 'Paralyze: الضربة المشحونة بتعمل دمج سحري وتبطأ الخصم وتزود سرعتك.',
    passiveEn: 'Paralyze: Energized attacks deal bonus magic damage and slow enemies.',
  },
  '3085': {
    id: '3085',
    name: "Runaan's Hurricane",
    nameAr: 'رونانز (إعصار رونان)',
    gold: 2900,
    statsAr: ['+45% سرعة هجوم', '+25% كريت'],
    statsEn: ['+45% Attack Speed', '+25% Crit Rate'],
    passiveAr: 'Wind\'s Fury: تضرب هدفين إضافيين حوالين هدفك في نفس الوقت.',
    passiveEn: 'Wind\'s Fury: Fires extra bolts at 2 nearby enemies.',
  },
  '3072': {
    id: '3072',
    name: 'Bloodthirster',
    nameAr: 'بلادثيرستر (متعطش الدماء)',
    gold: 3000,
    statsAr: ['+50 هجوم (AD)', '+25% كريت', '+10% Physical Vamp'],
    statsEn: ['+50 AD', '+25% Crit Rate', '+10% Physical Vamp'],
    passiveAr: 'Bloodsworn: يديك سرعة هجوم وAD إضافيين طول ما دمك فوق 50%.',
    passiveEn: 'Bloodsworn: Grants bonus AD and Attack Speed while above 50% HP.',
  },
  '6655': {
    id: '6655',
    name: "Luden's Echo",
    nameAr: 'لودينز إيكو (صدى لودين)',
    gold: 3000,
    statsAr: ['+85 قوة سحر (AP)', '+300 مانا', '+20 تسريع مهارات'],
    statsEn: ['+85 Ability Power', '+300 Mana', '+20 Ability Haste'],
    passiveAr: 'Discordic Echo: لما تشحن 100 نقطة، أول مهارة بتفجر دمج سحري AoE.',
    passiveEn: 'Discordic Echo: At 100 charges, next ability explodes for AoE magic damage.',
  },
  '4645': {
    id: '4645',
    name: 'Infinity Orb',
    nameAr: 'إنفينيتي أورب (كرة اللانهاية)',
    gold: 2900,
    statsAr: ['+85 قوة سحر (AP)', '+15 اختراق سحر', '+5% سرعة حركة'],
    statsEn: ['+85 AP', '+15 Magic Pen', '+5% Move Speed'],
    passiveAr: 'Inevitable Demise: مهاراتك بتعمل Critical Strike ضد الأعداء اللي دمهم أقل من 35%!',
    passiveEn: 'Inevitable Demise: Abilities critically strike enemies below 35% HP.',
  },
  '3089': {
    id: '3089',
    name: "Rabadon's Deathcap",
    nameAr: 'رابدون (قبعة الموت)',
    gold: 3400,
    statsAr: ['+100 قوة سحر (AP)', '+7% اختراق سحر'],
    statsEn: ['+100 Ability Power', '+7% Magic Pen'],
    passiveAr: 'Overkill: يزود إجمالي الـ AP بتاعك بنسبة 20% إلى 45% حسب الليفل.',
    passiveEn: 'Overkill: Increases total Ability Power by 20%–45%.',
  },
  '4644': {
    id: '4644',
    name: 'Crown of the Shattered Queen',
    nameAr: 'كراون (تاج الملكة)',
    gold: 3000,
    statsAr: ['+60 قوة سحر (AP)', '+200 مانا', '+20 تسريع مهارات'],
    statsEn: ['+60 AP', '+200 Mana', '+20 Ability Haste'],
    passiveAr: 'Safeguard: يديك Spell Shield يصد أول ضربة أو مهارة من الخصم.',
    passiveEn: 'Safeguard: Grants a Spell Shield blocking the next enemy ability.',
  },
  '3165': {
    id: '3165',
    name: 'Morellonomicon',
    nameAr: 'موريلو (مضاد هيل AP)',
    gold: 2600,
    statsAr: ['+70 قوة سحر (AP)', '+200 صحة (HP)', '+20 تسريع مهارات'],
    statsEn: ['+70 AP', '+200 Health', '+20 Ability Haste'],
    passiveAr: 'Affliction: يقلل هيل الخصم بنسبة 40%–60% (Grievous Wounds).',
    passiveEn: 'Affliction: Applies Grievous Wounds reducing enemy healing.',
  },
  '3068': {
    id: '3068',
    name: 'Sunfire Aegis',
    nameAr: 'صن فاير (درع نار الشمس)',
    gold: 2900,
    statsAr: ['+500 صحة (HP)', '+15 تسريع مهارات'],
    statsEn: ['+500 Health', '+15 Ability Haste'],
    passiveAr: 'Immolate: يحرق الأعداء اللي حواليك باستمرار بدمج سحري.',
    passiveEn: 'Immolate: Constantly burns nearby enemies for magic damage.',
  },
  '3084': {
    id: '3084',
    name: 'Heartsteel',
    nameAr: 'هارت ستيل (قلب الفولاذ)',
    gold: 2800,
    statsAr: ['+700 صحة (HP)', '+20 تسريع مهارات'],
    statsEn: ['+700 Health', '+20 Ability Haste'],
    passiveAr: 'Colossal Consumption: ضربة مشحونة بتزودلك Max HP للأبد طول الجيم.',
    passiveEn: 'Colossal Consumption: Charged attacks permanently grant bonus Max Health.',
  },
  '3075': {
    id: '3075',
    name: 'Thornmail',
    nameAr: 'ثورنميل (درع الأشواك)',
    gold: 2700,
    statsAr: ['+200 صحة (HP)', '+75 دروع (Armor)'],
    statsEn: ['+200 Health', '+75 Armor'],
    passiveAr: 'Thorns: يعكس دمج على اللي يضربك ويطبق مضاد هيل.',
    passiveEn: 'Thorns: Reflects damage and applies Grievous Wounds.',
  },
  '3065': {
    id: '3065',
    name: 'Spirit Visage',
    nameAr: 'سبيريت فيسيدج (وجه الروح)',
    gold: 2800,
    statsAr: ['+350 صحة (HP)', '+50 مقاومة سحر (MR)', '+20 تسريع مهارات'],
    statsEn: ['+350 Health', '+50 Magic Resist', '+20 Ability Haste'],
    passiveAr: 'Blessed: يزود قوة كل الهيل والدرع (Shield) اللي بيجيلك بنسبة 30%.',
    passiveEn: 'Blessed: Increases all healing and shielding received by 30%.',
  },
  '3742': {
    id: '3742',
    name: "Dead Man's Plate",
    nameAr: 'ديد مانز بليت (درع الميت)',
    gold: 2800,
    statsAr: ['+250 صحة (HP)', '+50 دروع (Armor)', '+5% سرعة حركة'],
    statsEn: ['+250 Health', '+50 Armor', '+5% Move Speed'],
    passiveAr: 'Momentum: يجمع سرعة حركة وأول ضربة تبطأ الخصم.',
    passiveEn: 'Momentum: Builds Move Speed and slows on your next attack.',
  },
  '1036': {
    id: '1036',
    name: 'Long Sword',
    nameAr: 'لونج سورد (سيف طويل — أداة أساسية)',
    gold: 500,
    statsAr: ['+12 هجوم (AD)'],
    statsEn: ['+12 Attack Damage'],
    passiveAr: 'أداة بداية أساسية تبني منها أغلب أدوات الـ AD.',
    passiveEn: 'Basic AD starter component.',
  },
  '1052': {
    id: '1052',
    name: 'Amplifying Tome',
    nameAr: 'أمبليفاينج توم (كتاب السحر — أداة أساسية)',
    gold: 500,
    statsAr: ['+25 قوة سحر (AP)'],
    statsEn: ['+25 Ability Power'],
    passiveAr: 'أداة بداية أساسية تبني منها أغلب أدوات الـ AP.',
    passiveEn: 'Basic AP starter component.',
  },
  '1028': {
    id: '1028',
    name: 'Ruby Crystal',
    nameAr: 'روبي كريستال (جوهرة الصحة — أداة أساسية)',
    gold: 500,
    statsAr: ['+150 صحة (HP)'],
    statsEn: ['+150 Health'],
    passiveAr: 'أداة بداية أساسية تبني منها أدوات التانك والفايتر.',
    passiveEn: 'Basic Health starter component.',
  },
  '1042': {
    id: '1042',
    name: 'Dagger',
    nameAr: 'داجر (خنجر سرعة — أداة أساسية)',
    gold: 500,
    statsAr: ['+15% سرعة هجوم'],
    statsEn: ['+15% Attack Speed'],
    passiveAr: 'أداة بداية أساسية لأبطال الـ ADC والـ On-Hit.',
    passiveEn: 'Basic Attack Speed starter component.',
  },
  '3006': {
    id: '3006',
    name: 'Gluttonous Greaves',
    nameAr: 'حذاء لايف ستيل (Gluttonous Greaves)',
    gold: 1400,
    statsAr: ['+45 سرعة حركة', '+30 AD', '+7% Omnivamp'],
    statsEn: ['+45 Move Speed', '+30 AD', '+7% Omnivamp'],
    passiveAr: 'حذاء الـ Carry الأساسي في وايلد ريفت (يتطور لـ Stasis / Protobelt / QSS).',
    passiveEn: 'Core Wild Rift carry boots; upgrades into Stasis, Protobelt, or Quicksilver.',
  },
  '3047': {
    id: '3047',
    name: 'Plated Steelcaps',
    nameAr: 'بوت آرمور (Plated Steelcaps)',
    gold: 1400,
    statsAr: ['+45 سرعة حركة', '+35 دروع (Armor)'],
    statsEn: ['+45 Move Speed', '+35 Armor'],
    passiveAr: 'يقلل دمج الهجمات الفيزيائية بنسبة 12% — ممتاز ضد الـ ADCs.',
    passiveEn: 'Reduces incoming physical damage from attacks by 12%.',
  },
  '3115': {
    id: '3115',
    name: "Nashor's Tooth",
    nameAr: 'ناشورز توث (ناب ناشور)',
    gold: 3000,
    statsAr: ['+45% سرعة هجوم', '+20 تسريع مهارات', 'Adaptive AD/AP'],
    statsEn: ['+45% Attack Speed', '+20 Ability Haste', 'Adaptive AD/AP'],
    passiveAr: 'ضرباتك العادية تضيف دمج سحري إضافي مع كل ضربة.',
    passiveEn: 'Basic attacks deal bonus on-hit magic damage.',
  },
  '3033': {
    id: '3033',
    name: 'Mortal Reminder',
    nameAr: 'مورتال ريمايندر (اختراق دروع + مضاد هيل)',
    gold: 3300,
    statsAr: ['+30 هجوم (AD)', '+25% كريت', '+33% اختراق دروع'],
    statsEn: ['+30 AD', '+25% Crit', '+33% Armor Pen'],
    passiveAr: 'يطبق مضاد هيل (Grievous Wounds) ويخترق دروع التانكات.',
    passiveEn: 'Applies Grievous Wounds and shreds Armor.',
  },
};

export function getWildRiftBuildsList(tags: string[], champId = ''): MultiBuildPreset[] {
  const id = champId.trim();
  const live = WR_CHAMPION_DATA[id];
  if (live && live.items.length) {
    const meta = CHAMPION_DATA_META.wildRift;
    const weak = live.counteredBy[0];
    return [
      {
        id: `wr-${id.toLowerCase()}-live`,
        labelAr: `${id} — البيلد الحالي (${meta.source})`,
        labelEn: `${id} — current build (${meta.source})`,
        summaryAr: `${live.keystone ? live.keystone + ' · ' : ''}دليل ${meta.source} لباتش ${meta.patch}` + (weak ? `، وأصعب مواجهة ${weak.id}.` : '.'),
        summaryEn: `${live.keystone ? live.keystone + ' · ' : ''}${meta.source} build guide for patch ${meta.patch}` + (weak ? `, counting ${weak.id} as the matchup to respect.` : '.'),
        keystone: live.keystone || '—',
        items: live.items.map((it, idx) => ({
          id: it.id,
          name: it.name,
          nameAr: it.name,
          noteAr: idx < live.items.length - 1 ? `أداة أساسية (${idx + 1})` : 'خيار أساسي إضافي (أعلى فوز)',
          noteEn: idx < live.items.length - 1 ? `Core slot ${idx + 1}` : 'Extra core slot (highest win rate)',
        })),
        spells: live.spells,
        boots: live.boots ? { id: live.boots.id, name: live.boots.name, nameAr: live.boots.name } : undefined,
      },
    ];
  }
  const primary = tags[0] || 'Fighter';

  // Wild Rift: AP On-Hit Hybrids (Teemo, Kayle) — MUST NOT get AD Crit!
  if (['Teemo', 'Kayle'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-ap`,
        labelAr: `وايلد ريفت — بيلد ${id} (AP + سرعة هجوم)`,
        labelEn: `Wild Rift — ${id} AP Attack Speed`,
        summaryAr: `بيلد ${id} في وايلد ريفت يعتمد على Nashor's Tooth و Riftmaker و Infinity Orb لضرر AP سريع ومستمر.`,
        summaryEn: `${id} Wild Rift AP attack-speed core with Nashor's Tooth and Riftmaker.`,
        keystone: id === 'Teemo' ? 'Electrocute / Aery' : 'Lethal Tempo',
        items: [
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث (سن ناشور)', noteAr: 'سرعة هجوم + AP On-hit.', noteEn: 'Attack speed + AP on-hit.' },
          { id: '4633', name: 'Riftmaker', nameAr: 'ريفت ميكر (صانع الصدع)', noteAr: 'Omnivamp ودمج حقيقي.', noteEn: 'Omnivamp + true damage.' },
          { id: '4645', name: 'Infinity Orb', nameAr: 'إنفينيتي أورب (كرة اللانهاية)', noteAr: 'كريت سحري.', noteEn: 'AP spell crit.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP spike.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية.', noteEn: 'Spell shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: Juggernauts (Darius, Garen, Sett, Nasus, Urgot, Volibear)
  if (['Darius', 'Garen', 'Sett', 'Nasus', 'Urgot', 'Volibear'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-juggernaut`,
        labelAr: `وايلد ريفت — بيلد ${id} (Juggernaut)`,
        labelEn: `Wild Rift — ${id} Juggernaut`,
        summaryAr: `بيلد ${id} في وايلد ريفت: Trinity Force و Black Cleaver مع Sterak's و Dead Man's Plate للصمود واللحاق بالخصوم.`,
        summaryEn: `${id} Wild Rift juggernaut build with Trinity/Cleaver and frontline durability.`,
        keystone: 'Conqueror / Grasp',
        items: [
          { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'دمج وسرعة حركة.', noteEn: 'Spellblade + speed.' },
          { id: '3071', name: 'Black Cleaver', nameAr: 'بلاك كليفر (الساطور الأسود)', noteAr: 'تكسير دروع + HP.', noteEn: 'Armor shred + HP.' },
          { id: '3053', name: "Sterak's Gage", nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد ضخم في الفايت.', noteEn: 'Lifeline shield.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة ودروع.', noteEn: 'Move speed + armor.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'مقاومة سحر وتقوية الهيل.', noteEn: 'MR + heal amp.' },
        ],
        spells: ['SummonerFlash', 'SummonerHaste'],
      },
    ];
  }

  // Wild Rift: Senna (Marksman Support) & Pyke (Lethality Support)
  if (id === 'Senna') {
    return [
      {
        id: 'wr-senna-support',
        labelAr: 'وايلد ريفت — بيلد Senna (مدى + دمج)',
        labelEn: 'Wild Rift — Senna Support',
        summaryAr: 'بيلد Senna في وايلد ريفت: مدى إضافي بـ Rapid Firecannon مع Infinity Edge واختراق الدروع.',
        summaryEn: 'Senna Wild Rift range + Crit damage support build.',
        keystone: 'Fleet Footwork / Grasp',
        items: [
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'رابيد فايركانون', noteAr: 'مدى أطول للضربات.', noteEn: 'Extended range.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج', noteAr: 'مضاعفة دمج الكريت.', noteEn: 'Crit damage spike.' },
          { id: '3033', name: 'Mortal Reminder', nameAr: 'مورتال ريمايندر', noteAr: 'اختراق دروع ومضاد هيل.', noteEn: 'Armor Pen + anti-heal.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'إيدج أوف نايت', noteAr: 'درع حماية من الـ CC.', noteEn: 'Spellshield.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  if (id === 'Pyke') {
    return [
      {
        id: 'wr-pyke-lethality',
        labelAr: 'وايلد ريفت — بيلد Pyke (Lethality)',
        labelEn: 'Wild Rift — Pyke Lethality',
        summaryAr: 'بيلد Pyke الرسمي في وايلد ريفت: Lethality وسرعة حركة لإعدام الخصوم بالـ R.',
        summaryEn: 'Pyke Wild Rift Lethality & roam build for R execute threshold.',
        keystone: 'Electrocute / Aftershock',
        items: [
          { id: '3142', name: "Youmuu's Ghostblade", nameAr: 'يوموز (شبح يومو)', noteAr: 'سرعة حركة وLethality.', noteEn: 'Roam speed + Lethality.' },
          { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس (الكسوف)', noteAr: 'شيلد ودمج سريع.', noteEn: 'Shield + burst.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'إيدج أوف نايت', noteAr: 'درع يصد الـ CC.', noteEn: 'Spellshield.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا', noteAr: 'اختراق دروع وتبطيء.', noteEn: 'Armor Pen + slow.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: Mage Supports & AP Casters (Lux, Morgana, Zyra, Brand, Xerath, Velkoz, Swain, Neeko, Hwei)
  if (['Lux', 'Morgana', 'Zyra', 'Brand', 'Xerath', 'Velkoz', 'Swain', 'Neeko', 'Hwei', 'Heimerdinger'].includes(id)) {
    return [
      {
        id: 'wr-ap-support',
        labelAr: `وايلد ريفت — بيلد ${id} (ساحر / AP)`,
        labelEn: `Wild Rift — ${id} AP Caster`,
        summaryAr: `بيلد ${id} السحري في وايلد ريفت: Luden's و Infinity Orb لضرر سحري عالي وحماية بـ Crown.`,
        summaryEn: `${id} Wild Rift AP burst & poke build with Luden's + Infinity Orb.`,
        keystone: 'Arcane Comet / First Strike',
        items: [
          { id: '6655', name: "Luden's Echo", nameAr: 'لودينز إيكو (صدى لودين)', noteAr: 'مانا وبيرست.', noteEn: 'Mana + AoE burst.' },
          { id: '4645', name: 'Infinity Orb', nameAr: 'إنفينيتي أورب (كرة اللانهاية)', noteAr: 'كريت سحري.', noteEn: 'AP spell crit.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP spike.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية.', noteEn: 'Spell shield.' },
          { id: '3165', name: 'Morellonomicon', nameAr: 'موريلو (مضاد هيل)', noteAr: 'مضاد هيل وHP.', noteEn: 'Anti-heal + AP.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: Hook & Engage Supports (Thresh, Blitzcrank, Nautilus, Leona, Alistar, Rakan, Braum)
  if (['Thresh', 'Blitzcrank', 'Nautilus', 'Leona', 'Alistar', 'Rakan', 'Braum'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-support`,
        labelAr: `وايلد ريفت — بيلد ${id} (دروع وفتح فايت)`,
        labelEn: `Wild Rift — ${id} Engage Tank`,
        summaryAr: `بيلد السبورت التانك في وايلد ريفت لحماية الـ Dragon Laner وفتح الفايتات.`,
        summaryEn: `${id} Wild Rift frontline engage support build.`,
        keystone: 'Aftershock / Glacial',
        items: [
          { id: '3050', name: "Zeke's Convergence", nameAr: 'زيكز (تقارب زيك)', noteAr: 'تبطيء ودمج مع الـ R.', noteEn: 'Slow aura on Ult.' },
          { id: '3075', name: 'Thornmail', nameAr: 'ثورنميل (درع الأشواك)', noteAr: 'دروع ومضاد هيل.', noteEn: 'Armor + anti-heal.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'فروزن هارت (القلب المتجمد)', noteAr: 'تقليل سرعة هجوم الخصم.', noteEn: 'AS slow aura.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'مقاومة سحر.', noteEn: 'MR + sustain.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة حركة للانقضاض.', noteEn: 'Engage speed.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: Wind Brothers & Crit Fighters
  if (['Yasuo', 'Yone', 'Tryndamere'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-crit`,
        labelAr: `وايلد ريفت — بيلد ${id} (Crit + Shieldbow)`,
        labelEn: `Wild Rift — ${id} Crit Skirmisher`,
        summaryAr: `بيلد وايلد ريفت الخاص بـ ${id}: سرعة هجوم و100% Crit مع درع Shieldbow وصمود في التيم فايت.`,
        summaryEn: `${id} Wild Rift 100% Crit core with attack speed and Shieldbow sustain.`,
        keystone: 'Lethal Tempo / Conqueror',
        items: [
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك (نصل الملك المهزوم)', noteAr: 'دمج %HP ولايف ستيل.', noteEn: '%HP on-hit + sustain.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'مضاعفة دمج الكريت.', noteEn: 'Crit damage spike.' },
          { id: '6673', name: 'Immortal Shieldbow', nameAr: 'شيلد بو (قوس الحماية)', noteAr: 'شيلد يحميك عند انخفاض الدم.', noteEn: 'Lifeline shield.' },
          { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'تأخير الدمج وهيل.', noteEn: 'Anti-burst sustain.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'فرصة حياة ثانية.', noteEn: 'Revive passive.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: Spellblade ADCs (Ezreal, Corki)
  if (['Ezreal', 'Corki'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-sheen`,
        labelAr: `وايلد ريفت — بيلد ${id} (Trinity + Manamune)`,
        labelEn: `Wild Rift — ${id} Spellblade`,
        summaryAr: `بيلد ${id} في وايلد ريفت: شحن المانا مع Manamune وضربات Sheen المستمرة بـ Trinity Force.`,
        summaryEn: `${id} Wild Rift Tear + Spellblade poke build.`,
        keystone: 'Conqueror / Kraken Slayer',
        items: [
          { id: '3004', name: 'Manamune', nameAr: 'ماناميون (مورامانا)', noteAr: 'مانا وAD عالي.', noteEn: 'Mana scaling AD.' },
          { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'ضربة Sheen بعد كل مهارة.', noteEn: 'Spellblade proc.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا (ضغينة سيريلدا)', noteAr: 'اختراق دروع وتبطيء.', noteEn: 'Armor Pen + slow.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'فروزن هارت (القلب المتجمد)', noteAr: 'دروع ضد الأساسينز.', noteEn: 'Armor + Mana.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حماية في الليت جيم.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  // Wild Rift: Burst / Collector ADCs (Jhin, MissFortune, Samira, Draven)
  if (['Jhin', 'MissFortune', 'Samira', 'Draven'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-collector`,
        labelAr: `وايلد ريفت — بيلد ${id} (Collector + IE)`,
        labelEn: `Wild Rift — ${id} Burst Crit`,
        summaryAr: `بيلد ${id} الرسمي في وايلد ريفت: إعدام الخصوم بـ Collector وضربات Crit مدمرة.`,
        summaryEn: `${id} Wild Rift high-AD Crit & Collector execute build.`,
        keystone: id === 'Jhin' ? 'Fleet Footwork' : 'Conqueror',
        items: [
          { id: '6676', name: 'The Collector', nameAr: 'ذا كوليكتور (الجامع)', noteAr: 'إعدام تحت 5% HP.', noteEn: 'Lethality + execute.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'مضاعفة الكريت.', noteEn: 'Crit damage spike.' },
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'رابيد فايركانون', noteAr: 'مدى إضافي.', noteEn: 'Extended range.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'بلادثيرستر (متعطش الدماء)', noteAr: 'لايف ستيل وAD.', noteEn: 'Lifesteal + AD.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerBarrier'],
      },
    ];
  }

  // Wild Rift: Enchanter Supports (Lulu, Nami, Janna, Soraka, Sona, Yuumi, Milio, Karma, Seraphine, Renata, Zilean, Bard)
  if (['Lulu', 'Nami', 'Janna', 'Soraka', 'Sona', 'Yuumi', 'Milio', 'Karma', 'Seraphine', 'Renata', 'Zilean', 'Bard', 'Ivern'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-enchanter`,
        labelAr: `وايلد ريفت — بيلد ${id} (سبورت هيل وشيلد)`,
        labelEn: `Wild Rift — ${id} Enchanter`,
        summaryAr: `بيلد السبورت الداعم في وايلد ريفت: تقوية الهيل والشيلد وزيادة سرعة الـ Dragon Laner.`,
        summaryEn: `${id} Wild Rift healing, shielding, and carry-buffing support build.`,
        keystone: 'Summon Aery',
        items: [
          { id: '3504', name: 'Ardent Censer', nameAr: 'آردنت سينسر (المبخرة)', noteAr: 'سرعة هجوم للـ ADC.', noteEn: 'Attack speed buff.' },
          { id: '6616', name: 'Staff of Flowing Waters', nameAr: 'عصا المياه المتدفقة', noteAr: 'سرعة مهارات وAP.', noteEn: 'Ability haste + AP.' },
          { id: '3107', name: 'Redemption', nameAr: 'ريديمبشن (الفداء)', noteAr: 'هيل جماعي.', noteEn: 'Team AoE heal.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية من البيرست.', noteEn: 'Spell shield.' },
          { id: '3165', name: 'Morellonomicon', nameAr: 'موريلو (مضاد هيل)', noteAr: 'مضاد هيل وHP.', noteEn: 'Anti-heal.' },
        ],
        spells: ['SummonerFlash', 'SummonerExhaust'],
      },
    ];
  }

  // Wild Rift: Manaless AP Assassins & Bruisers (Akali, Katarina, Vladimir, Mordekaiser, Kennen)
  if (['Akali', 'Katarina', 'Vladimir', 'Mordekaiser', 'Kennen'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-ap`,
        labelAr: `وايلد ريفت — بيلد ${id} (AP بدون مانا)`,
        labelEn: `Wild Rift — ${id} Manaless AP`,
        summaryAr: `بيلد وايلد ريفت مخصص لـ ${id}: يعتمد على Riftmaker و Infinity Orb بدون أي أدوات مانا.`,
        summaryEn: `${id} Wild Rift AP build using Riftmaker + Infinity Orb with zero mana waste.`,
        keystone: 'Conqueror / Electrocute',
        items: [
          { id: '4633', name: 'Riftmaker', nameAr: 'ريفت ميكر (صانع الصدع)', noteAr: 'Omnivamp ودمج حقيقي.', noteEn: 'Omnivamp + true damage.' },
          { id: '4645', name: 'Infinity Orb', nameAr: 'إنفينيتي أورب (كرة اللانهاية)', noteAr: 'كريت سحري على الأعداء.', noteEn: 'AP spell crit.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP spike.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية.', noteEn: 'Spell shield.' },
          { id: '3165', name: 'Morellonomicon', nameAr: 'موريلو (مضاد هيل)', noteAr: 'مضاد هيل.', noteEn: 'Anti-heal.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Wild Rift: AP Duelists & Junglers (Diana, Gwen, Ekko)
  if (['Diana', 'Gwen', 'Ekko'].includes(id)) {
    return [
      {
        id: `wr-${id.toLowerCase()}-skirmish`,
        labelAr: `وايلد ريفت — بيلد ${id} (Lich Bane / Nashor's)`,
        labelEn: `Wild Rift — ${id} AP Skirmisher`,
        summaryAr: `بيلد ${id} في وايلد ريفت يجمع بين سرعة الضربات والانفجار السحري.`,
        summaryEn: `${id} Wild Rift AP skirmish build with Lich Bane / Nashor's.`,
        keystone: id === 'Ekko' ? 'Electrocute' : 'Conqueror',
        items: [
          { id: '3100', name: 'Lich Bane', nameAr: 'ليتش بين', noteAr: 'دمج سحري مع الضربة.', noteEn: 'AP Spellblade.' },
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث', noteAr: 'سرعة هجوم وAP.', noteEn: 'Attack speed + AP.' },
          { id: '4645', name: 'Infinity Orb', nameAr: 'إنفينيتي أورب', noteAr: 'كريت سحري.', noteEn: 'AP crit.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'AP spike.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية.', noteEn: 'Spell shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  if (primary === 'Mage') {
    return [
      {
        id: 'wr-mage-burst',
        labelAr: 'وايلد ريفت — بيلد البيرست (Infinity Orb)',
        labelEn: 'Wild Rift — Infinity Orb Burst',
        summaryAr: 'بيلد وايلد ريفت الرسمي للانفجار السحري؛ كرة اللانهاية بتخلي مهاراتك تضرب Crit تحت 35% HP.',
        summaryEn: 'Signature Wild Rift AP burst featuring Infinity Orb + Crown protection.',
        keystone: 'First Strike / Electrocute',
        items: [
          { id: '6655', name: "Luden's Echo", nameAr: 'لودينز إيكو (صدى لودين)', noteAr: 'مانا وبيرست في اللين.', noteEn: 'Mana + AoE burst.' },
          { id: '4645', name: 'Infinity Orb', nameAr: 'إنفينيتي أورب (كرة اللانهاية)', noteAr: 'أيقونة وايلد ريفت: كريت سحري على الأعداء!', noteEn: 'WR Exclusive: AP spell crits below 35% HP.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP amp.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع يحميك من أول ضربة.', noteEn: 'Spell shield survival.' },
          { id: '3165', name: 'Morellonomicon', nameAr: 'موريلو (مضاد هيل)', noteAr: 'مضاد هيل وHP.', noteEn: 'Anti-heal + AP.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  if (primary === 'Marksman') {
    return [
      {
        id: 'wr-adc-crit',
        labelAr: 'وايلد ريفت — بيلد الكريت السريع',
        labelEn: 'Wild Rift — Crit Carry',
        summaryAr: 'بيلد الـ Dragon Lane القياسي في وايلد ريفت: سرعة هجوم، تبطيء بـ Stormrazor، ودمج كريت عالي.',
        summaryEn: 'Standard Wild Rift Dragon Lane Crit carry build.',
        keystone: 'Lethal Tempo',
        items: [
          { id: '3095', name: 'Stormrazor', nameAr: 'ستورم ريزور (نصل العاصفة)', noteAr: 'أول أداة في وايلد ريفت للمرحلة المبكرة.', noteEn: 'Strong early lane poke.' },
          { id: '3085', name: "Runaan's Hurricane", nameAr: 'رونانز (إعصار رونان)', noteAr: 'ضرب أهداف متعددة.', noteEn: 'Multi-target teamfight bolts.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'مضاعفة دمج الكريت.', noteEn: 'Crit damage spike.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'بلادثيرستر (متعطش الدماء)', noteAr: 'لايف ستيل وAD.', noteEn: 'Lifesteal + AD.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية في التيم فايت.', noteEn: 'Revive passive.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  if (primary === 'Support') {
    return [
      {
        id: 'wr-support-enchanter-fallback',
        labelAr: 'وايلد ريفت — بيلد السبورت الداعم',
        labelEn: 'Wild Rift — Enchanter Support',
        summaryAr: 'بيلد السبورت الداعم في وايلد ريفت: تقوية الهيل والشيلد وحماية الفريق.',
        summaryEn: 'Wild Rift support build focused on team shields, healing, and utility.',
        keystone: 'Summon Aery',
        items: [
          { id: '3504', name: 'Ardent Censer', nameAr: 'آردنت سينسر (المبخرة)', noteAr: 'سرعة هجوم للـ ADC.', noteEn: 'Attack speed buff.' },
          { id: '6616', name: 'Staff of Flowing Waters', nameAr: 'عصا المياه المتدفقة', noteAr: 'سرعة مهارات وAP.', noteEn: 'Ability haste + AP.' },
          { id: '3107', name: 'Redemption', nameAr: 'ريديمبشن (الفداء)', noteAr: 'هيل جماعي.', noteEn: 'Team AoE heal.' },
          { id: '4644', name: 'Crown of the Shattered Queen', nameAr: 'كراون (تاج الملكة)', noteAr: 'درع حماية.', noteEn: 'Spell shield.' },
          { id: '3165', name: 'Morellonomicon', nameAr: 'موريلو (مضاد هيل)', noteAr: 'مضاد هيل وHP.', noteEn: 'Anti-heal.' },
        ],
        spells: ['SummonerFlash', 'SummonerExhaust'],
      },
    ];
  }

  if (primary === 'Tank') {
    return [
      {
        id: 'wr-tank-core',
        labelAr: 'وايلد ريفت — بيلد التانك والسبورت',
        labelEn: 'Wild Rift — Tank & Frontline',
        summaryAr: 'بيلد وايلد ريفت لصمود الأبطال في الفرونت لاين مع Heartsteel و Thornmail و Spirit Visage.',
        summaryEn: 'Wild Rift frontline durability with Heartsteel scaling.',
        keystone: 'Grasp / Aftershock',
        items: [
          { id: '3084', name: 'Heartsteel', nameAr: 'هارت ستيل (قلب الفولاذ)', noteAr: 'تزويد HP دائم في وايلد ريفت.', noteEn: 'Infinite HP stacking.' },
          { id: '3068', name: 'Sunfire Aegis', nameAr: 'صن فاير (نار الشمس)', noteAr: 'دمج حرق مستمر.', noteEn: 'AoE burn aura.' },
          { id: '3075', name: 'Thornmail', nameAr: 'ثورنميل (درع الأشواك)', noteAr: 'دروع ومضاد هيل.', noteEn: 'Armor + Anti-heal.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'تقوية الهيل ومقاومة السحر.', noteEn: 'MR + healing amp.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة حركة ودروع.', noteEn: 'Move speed + armor.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // Fighter / Assassin default in Wild Rift
  return [
    {
      id: 'wr-fighter-core',
      labelAr: 'وايلد ريفت — بيلد الفايتر الأساسي',
      labelEn: 'Wild Rift — Core Bruiser',
      summaryAr: 'بيلد وايلد ريفت القتالي المتوازن: Trinity / Eclipse مع Black Cleaver و Death\'s Dance.',
      summaryEn: 'Balanced Wild Rift fighter build with Spellblade/Cleaver & survivability.',
      keystone: 'Conqueror',
      items: [
        { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'أقوى أداة للمقاتلين في وايلد ريفت.', noteEn: 'All-in-one Fighter core.' },
        { id: '3071', name: 'Black Cleaver', nameAr: 'بلاك كليفر (الساطور الأسود)', noteAr: 'تكسير دروع + HP.', noteEn: 'Armor shred + health.' },
        { id: '3053', name: "Sterak's Gage", nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد ضخم في التيم فايت.', noteEn: 'Lifeline shield.' },
        { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود وهيل مع الكيلات.', noteEn: 'Damage stagger + heal.' },
        { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية.', noteEn: 'Revive passive.' },
      ],
      spells: ['SummonerFlash', 'SummonerDot'],
    },
    {
      id: 'wr-assassin-lethality',
      labelAr: 'وايلد ريفت — بيلد السرعة والبيرست',
      labelEn: 'Wild Rift — Burst & Roam',
      summaryAr: 'لو عايز تلعب هجومي سريع وتقتل الـ Carry في ثانية بـ Youmuu\'s و Eclipse.',
      summaryEn: 'Fast roaming burst build with Youmuu\'s + Eclipse.',
      keystone: 'Electrocute / Conqueror',
      items: [
        { id: '3142', name: "Youmuu's Ghostblade", nameAr: 'يوموز (شبح يومو)', noteAr: 'سرعة حركة واختراق دروع.', noteEn: 'Roam speed + Armor Pen.' },
        { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس (الكسوف)', noteAr: 'شيلد وتريدات قوية.', noteEn: 'Shield + %HP burst.' },
        { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك (نصل الملك المهزوم)', noteAr: 'لايف ستيل وسرعة.', noteEn: 'On-hit %HP + slow.' },
        { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'أمان في الفايت.', noteEn: 'Anti-burst sustain.' },
        { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'فرصة ثانية.', noteEn: 'Revive safety.' },
      ],
      spells: ['SummonerFlash', 'SummonerDot'],
    },
  ];
}
