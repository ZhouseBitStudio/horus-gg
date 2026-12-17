import type { Lang } from '../types';

/**
 * Turns an ability description into a beginner-friendly explainer.
 *
 * The text itself comes from Riot (Arabic or English), so nothing is invented:
 * we detect the jargon that actually appears in the description and attach a
 * short explanation, plus usage hints derived from what the ability does.
 */

export interface AbilityTerm {
  id: string;
  ar: string;
  en: string;
  explainAr: string;
  explainEn: string;
}

interface TermMatcher extends AbilityTerm {
  re: RegExp;
}

const TERMS: TermMatcher[] = [
  {
    id: 'cc',
    re: /تحكم|ذهول|تثبيت|إسكات|إعاقة حركة|خضوع|إخافة|فتنة|استفزاز|crowd control|\bcc\b|stun|root|silence|knock|charm|taunt|fear|suspend|displace/i,
    ar: 'تأثيرات التحكم (CC)',
    en: 'Crowd Control (CC)',
    explainAr: 'أي حاجة تمنعك تتحرك أو ترمي مهاراتك: ذهول، تثبيت، إسكات، رفع في الهوا… عشان كده استنى الـ CC بتاع الخصم يخلص قبل ما تدخل.',
    explainEn: 'Anything that stops you moving or casting: stun, root, silence, knock-up… wait for the enemy CC before going in.',
  },
  {
    id: 'shield',
    // "دروع" is armor, "درع" is a shield.
    re: /درع(?!و)|shield/i,
    ar: 'الدرع (Shield)',
    en: 'Shield',
    explainAr: 'حماية مؤقتة بتمتص ضرر قبل ما يوصل لدمك، وبتختفي بعد مدة أو لما تتنطق.',
    explainEn: 'Temporary protection that soaks damage before your health, then expires or breaks.',
  },
  {
    id: 'heal',
    re: /يعالج|علاج|يستعيد الصحة|تعالجك|heal(?!th)/i,
    ar: 'العلاج (Heal)',
    en: 'Healing',
    explainAr: 'بيرجع جزء من دمك أو دم حليفك.',
    explainEn: 'Restores health to you or an ally.',
  },
  {
    id: 'lifesteal',
    re: /سرقة الحياة|سرقة حياة|lifesteal|omnivamp|امتصاص/i,
    ar: 'سرقة الحياة (Lifesteal)',
    en: 'Lifesteal',
    explainAr: 'بترجع دمك بنسبة من الضرر اللي بتعمله.',
    explainEn: 'Heals you for a share of the damage you deal.',
  },
  {
    id: 'dash',
    re: /اندفاع|وثبة|يندفع|يقفز|ينتقل|blink|dash|leap|charge/i,
    ar: 'الاندفاع (Dash)',
    en: 'Dash',
    explainAr: 'حركة سريعة لمسافة قصيرة؛ بتنفع تدخل بيها أو تهرب أو تفادي مهارة.',
    explainEn: 'Quick movement over a short distance: engage, escape, or dodge.',
  },
  {
    id: 'stealth',
    re: /اختفاء|متخف|غير مرئي|stealth|invisib/i,
    ar: 'الاختفاء (Stealth)',
    en: 'Stealth',
    explainAr: 'بتختفي من نظر الخصم؛ الكواشف والفلاش والضرر المساحي ممكن يكشفوك.',
    explainEn: 'Hides you from enemies; wards, flashes and area damage can reveal you.',
  },
  {
    id: 'true',
    re: /ضرر حقيقي|true damage/i,
    ar: 'الضرر الحقيقي (True Damage)',
    en: 'True Damage',
    explainAr: 'بيتخطى الدروع ومقاومة السحر، فمفيش حاجة تقلله غير الحصانة.',
    explainEn: 'Ignores armor and magic resist; only immunity reduces it.',
  },
  {
    id: 'ad',
    re: /ضرر الهجوم|هجوم جسدي|\bad\b|attack damage/i,
    ar: 'ضرر الهجوم (AD)',
    en: 'Attack Damage (AD)',
    explainAr: 'بيزيد بالأدوات والرونز اللي بتعطي AD، وبيقوّي ضرباتك العادية.',
    explainEn: 'Scales with AD items and runes; boosts basic attacks.',
  },
  {
    id: 'ap',
    re: /قوة المهارات|قوة سحرية|\bap\b|ability power/i,
    ar: 'قوة المهارات (AP)',
    en: 'Ability Power (AP)',
    explainAr: 'بتقوّي ضرر المهارات السحرية.',
    explainEn: 'Increases magic ability damage.',
  },
  {
    id: 'armor',
    re: /دروع|armor/i,
    ar: 'الدروع (Armor)',
    en: 'Armor',
    explainAr: 'بتقلل الضرر الفيزيائي (الضربات العادية ومهارات AD).',
    explainEn: 'Reduces physical damage (auto attacks and AD abilities).',
  },
  {
    id: 'mr',
    re: /مقاومة سحر|magic resist/i,
    ar: 'مقاومة السحر (MR)',
    en: 'Magic Resist',
    explainAr: 'بتقلل الضرر السحري (مهارات AP).',
    explainEn: 'Reduces magic damage (AP abilities).',
  },
  {
    id: 'haste',
    re: /تسريع المهارات|تسارع قدرة|ability haste/i,
    ar: 'تسريع المهارات (Ability Haste)',
    en: 'Ability Haste',
    explainAr: 'بيقلل فترة التبريد بتاعة مهاراتك.',
    explainEn: 'Reduces your cooldowns.',
  },
  {
    id: 'cd',
    re: /فترة التبريد|كولداون|cooldown/i,
    ar: 'فترة التبريد (Cooldown)',
    en: 'Cooldown',
    explainAr: 'الوقت اللي لازم تستناه قبل ما تستخدم المهارة تاني.',
    explainEn: 'Time before you can cast again.',
  },
  {
    id: 'onhit',
    re: /عند الضرب|on-hit/i,
    ar: 'تأثير عند الضرب (On-Hit)',
    en: 'On-Hit',
    explainAr: 'بيشتغل مع كل ضربة عادية أو مهارة بتتعامل كضربة.',
    explainEn: 'Applies on every basic attack or ability treated as one.',
  },
  {
    id: 'aoe',
    re: /مساحة|في نطاق|حولك|منطقة|\baoe\b|area/i,
    ar: 'ضرر في مساحة (AoE)',
    en: 'Area of Effect (AoE)',
    explainAr: 'بيضرب أكتر من هدف مرة واحدة.',
    explainEn: 'Hits multiple targets at once.',
  },
  {
    id: 'execute',
    re: /إعدام|حسم|execute/i,
    ar: 'الإعدام (Execute)',
    en: 'Execute',
    explainAr: 'بيقتل الهدف لما دمه ينزل تحت حد معين.',
    explainEn: 'Kills the target below a health threshold.',
  },
  {
    id: 'antiheal',
    re: /مضاد الشفاء|جروح بالغة|grievous/i,
    ar: 'مضاد الشفاء (Grievous Wounds)',
    en: 'Grievous Wounds',
    explainAr: 'بيقلل العلاج اللي بيوصل للخصم.',
    explainEn: "Reduces the healing the target receives.",
  },
  {
    id: 'vision',
    re: /رؤية|كاشف|كواشف|وارد|\bward\b|vision/i,
    ar: 'الكواشف والرؤية (Vision)',
    en: 'Wards & Vision',
    explainAr: 'بتكشف الخصم والكواشف المخفية؛ الرؤية قبل الأهداف الكبيرة بتكسب المباراة.',
    explainEn: 'Reveals enemies and hidden wards; vision wins around objectives.',
  },
  {
    id: 'untargetable',
    re: /غير قابل للاستهداف|untargetable/i,
    ar: 'غير قابل للاستهداف (Untargetable)',
    en: 'Untargetable',
    explainAr: 'مفيش حاجة تقدر تضربك خلالها إلا ضرر مستمر في بعض الحالات.',
    explainEn: 'Cannot be targeted; only some ongoing effects still apply.',
  },
  {
    id: 'adaptive',
    re: /قوة متكيفة|adaptive/i,
    ar: 'القوة المتكيفة (Adaptive Force)',
    en: 'Adaptive Force',
    explainAr: 'بتتحول تلقائيًا لـ AD أو AP، الأقوى عندك.',
    explainEn: 'Turns into AD or AP, whichever is stronger for you.',
  },
];

export type AbilityTagId = 'damage' | 'cc' | 'mobility' | 'defense' | 'heal' | 'vision';

export interface AbilityTag {
  id: AbilityTagId;
  ar: string;
  en: string;
}

const TAG_META: Record<AbilityTagId, AbilityTag> = {
  damage: { id: 'damage', ar: 'ضرر', en: 'Damage' },
  cc: { id: 'cc', ar: 'تحكم', en: 'Crowd control' },
  mobility: { id: 'mobility', ar: 'حركة', en: 'Mobility' },
  defense: { id: 'defense', ar: 'دفاع', en: 'Defense' },
  heal: { id: 'heal', ar: 'علاج', en: 'Healing' },
  vision: { id: 'vision', ar: 'رؤية', en: 'Vision' },
};

const TAG_MATCHERS: Array<[AbilityTagId, RegExp]> = [
  // "يتلقى الضرر" (taking damage) is not damage this ability deals.
  ['damage', /يلحق[^.]*ضرر|تلحق[^.]*ضرر|ضرر إضافي|ضرر سحري|ضرر فيزيائي|ضرر حقيقي|deals?[^.]*damage|bonus damage/i],
  ['cc', TERMS.find((t) => t.id === 'cc')!.re],
  ['mobility', TERMS.find((t) => t.id === 'dash')!.re],
  ['defense', /درع|shield|حصانة|immune|مقاومة|dodge|تفادي/i],
  ['heal', /علاج|heal|سرقة الحياة|lifesteal/i],
  ['vision', /رؤية|كاشف|كواشف|\bward\b|vision/i],
];

export function abilityTags(desc: string): AbilityTag[] {
  if (!desc) return [];
  return TAG_MATCHERS.filter(([, re]) => re.test(desc)).map(([id]) => TAG_META[id]);
}

export function detectAbilityTerms(desc: string): AbilityTerm[] {
  if (!desc) return [];
  const found: AbilityTerm[] = [];
  const seen = new Set<string>();
  for (const term of TERMS) {
    if (seen.has(term.id)) continue;
    if (term.re.test(desc)) {
      seen.add(term.id);
      found.push({ id: term.id, ar: term.ar, en: term.en, explainAr: term.explainAr, explainEn: term.explainEn });
    }
  }
  return found;
}

/** Split a Riot description into short readable sentences. */
export function splitAbilitySentences(desc: string): string[] {
  if (!desc) return [];
  return desc
    .replace(/\s+/g, ' ')
    .replace(/([.!?])(?=[\u0600-\u06FFA-Za-z])/g, '$1 ')
    .replace(/%(\d+(?:\.\d+)?)/g, '$1%')
    .split(/(?<=[.!?])\s+|\s*•\s*/u)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export interface AbilityHint {
  ar: string;
  en: string;
}

/** Usage hints derived from what the ability actually does. */
export function abilityHints(desc: string, slotKey: string): AbilityHint[] {
  const hints: AbilityHint[] = [];
  const tags = new Set(abilityTags(desc).map((t) => t.id));
  if (slotKey === 'P') {
    hints.push({
      ar: 'دي الباسيف: شغالة على طول من غير ما تضغط زر — العب عليها بدل ما تنساها.',
      en: 'Passive: always on, no button — play around it.',
    });
  }
  if (tags.has('cc')) {
    hints.push({
      ar: 'استخدمها قبل مهاراتك التانية عشان الخصم ما يهربش، أو للدفاع عن نفسك وقت الهروب.',
      en: 'Use it before your other skills so the target cannot escape, or defensively while retreating.',
    });
  }
  if (tags.has('mobility')) {
    hints.push({
      ar: 'بتنقلك بسرعة: للدخول، الهروب، أو تفادي مهارة — بس خد بالك من فترة تبريدها قبل ما تدخل.',
      en: 'Fast repositioning: engage, escape, or dodge — mind the cooldown before committing.',
    });
  }
  if (tags.has('defense')) {
    hints.push({
      ar: 'بتخفف الضرر: استخدمها قبل ما الخصم يرمي مهاراته الكبيرة، مش بعد ما تضرب.',
      en: 'Mitigates damage: use it before the enemy burst lands, not after.',
    });
  }
  if (tags.has('heal')) {
    hints.push({
      ar: 'بتشحن دمك: استخدمها بعد التبادل أو قبل ما تدخل تاني.',
      en: 'Restores health: use it after a trade or before re-engaging.',
    });
  }
  if (tags.has('damage')) {
    hints.push({
      ar: 'أساس الكومبوهات: جربها بعد ما تثبّت الخصم عشان تضمن الإصابة.',
      en: 'Core damage: land it after locking the target down for a guaranteed hit.',
    });
  }
  if (tags.has('vision')) {
    hints.push({
      ar: 'بتكشف اللي حواليك: حطها قبل الأهداف الكبيرة وفي غابة الخصم.',
      en: 'Reveals the area: place it before objectives and in the enemy jungle.',
    });
  }
  if (slotKey === 'R' || slotKey === '4') {
    hints.push({
      ar: 'دي المهارة الخارقة (الألتيميت): أقوى مهارة عندك وأطول فترة تبريد — احتفظ بها للحظة الحاسمة.',
      en: 'Ultimate: your strongest skill with the longest cooldown — save it for a decisive moment.',
    });
  }
  return hints.slice(0, 4);
}

export const abilityTermLabel = (term: AbilityTerm, lang: Lang): string => (lang === 'en' ? term.en : term.ar);

export const abilityTermExplain = (term: AbilityTerm, lang: Lang): string =>
  lang === 'en' ? term.explainEn : term.explainAr;
