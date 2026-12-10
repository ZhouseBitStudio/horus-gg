export interface WildRiftSkill {
  slot: 'Passive' | '1' | '2' | '3' | 'Ult';
  nameEn: string;
  nameAr: string;
  descAr: string;
  descEn: string;
}

export interface WildRiftChampProfile {
  wrDiffAr: string;
  wrDiffEn: string;
  skills: WildRiftSkill[];
}

const WR_SLUG_MAP: Record<string, string> = {
  AurelionSol: 'aurelion-sol',
  DrMundo: 'dr-mundo',
  JarvanIV: 'jarvan-iv',
  LeeSin: 'lee-sin',
  MasterYi: 'master-yi',
  MissFortune: 'miss-fortune',
  MonkeyKing: 'wukong',
  Nunu: 'nunu-and-willump',
  TwistedFate: 'twisted-fate',
  XinZhao: 'xin-zhao',
};

export function getWildRiftOfficialUrl(championId: string): string {
  const slug = WR_SLUG_MAP[championId] || championId.toLowerCase().replace(/[^a-z0-9-]/g, '');
  return `https://wildrift.leagueoflegends.com/en-us/champions/${slug}/`;
}

export const WILD_RIFT_PROFILES: Record<string, WildRiftChampProfile> = {
  LeeSin: {
    wrDiffAr: 'في وايلد ريفت: مهارة Safeguard (2) بتعمل Dash حر في أي اتجاه بدون ما تحتاج Ward، وكمان بتديك Shield على طول!',
    wrDiffEn: 'Wild Rift difference: Safeguard (2) dashes freely in any direction without needing a ward.',
    skills: [
      {
        slot: 'Passive',
        nameEn: 'Flurry',
        nameAr: 'الهجمة السريعة',
        descAr: 'بعد استخدام أي مهارة، تزيد سرعة الهجوم لأول ضربتين وتستعيد Energy.',
        descEn: 'After using an ability, your next 2 basic attacks gain Attack Speed and restore Energy.',
      },
      {
        slot: '1',
        nameEn: 'Sonic Wave / Resonating Strike',
        nameAr: 'الموجة الصوتية',
        descAr: 'ترمي موجة تكشف الخصم وتضربه؛ تقدر تضغطها تاني عشان تطير عليه وتنفذ دمج أعلى كل ما دمه يقل.',
        descEn: 'Fires a sonic wave; recast to dash to the marked enemy dealing execute damage.',
      },
      {
        slot: '2',
        nameEn: 'Safeguard / Iron Will',
        nameAr: 'الحماية (داش حر)',
        descAr: 'تعمل Dash لأي مكان (بدون Ward) وتاخد Shield، والضغط التاني بيديك Omnivamp.',
        descEn: 'Free-target dash with a shield; recast grants bonus Omnivamp.',
      },
      {
        slot: '3',
        nameEn: 'Tempest / Cripple',
        nameAr: 'العاصفة',
        descAr: 'تضرب الأرض وتعمل Magic Damage حواليك وتكشف الأعداء المختفين، وتقدر تبطأهم بالضغط التاني.',
        descEn: 'Smashes the ground dealing AoE magic damage; recast slows nearby enemies.',
      },
      {
        slot: 'Ult',
        nameEn: "Dragon's Rage",
        nameAr: 'غضب التنين',
        descAr: 'ركلة قوية تطير الخصم لورا، وأي عدو بيخبط فيه بياخد دمج عالي و Knockup.',
        descEn: 'Kicks an enemy champion backward, knocking up anyone they collide with.',
      },
    ],
  },
  Lux: {
    wrDiffAr: 'في وايلد ريفت: الـ Light Binding (1) بتعدي من المينيونز، والألت Final Spark مداه عالمي (Global) على الخريطة كلها!',
    wrDiffEn: 'Wild Rift difference: Light Binding (1) passes through minions, and Final Spark (Ult) is global!',
    skills: [
      {
        slot: 'Passive',
        nameEn: 'Illumination',
        nameAr: 'الإضاءة',
        descAr: 'مهاراتك بتشحن الخصم بطاقة ضوئية؛ ضربتك العادية أو الألت بتفجرها لدمج سحري إضافي.',
        descEn: 'Damaging spells mark enemies with light; basic attacks or Ult detonate it for bonus magic damage.',
      },
      {
        slot: '1',
        nameEn: 'Light Binding',
        nameAr: 'الربط الضوئي',
        descAr: 'تعدي من المينيونز وتثبت (Root) أول بطلين تلمسهم.',
        descEn: 'Passes through minions and roots up to two enemy champions.',
      },
      {
        slot: '2',
        nameEn: 'Prismatic Barrier',
        nameAr: 'الحاجز المنشوري',
        descAr: 'ترمي العصا وتدي Shield ليك ولحلفائك في الذهاب والعودة.',
        descEn: 'Throws wand granting shields to yourself and allies twice.',
      },
      {
        slot: '3',
        nameEn: 'Lucent Singularity',
        nameAr: 'التفرد المضيء',
        descAr: 'منطقة ضوئية تبطأ الأعداء وتنفجر لدمج AoE سحري.',
        descEn: 'Creates a light zone that slows enemies and detonates for magic damage.',
      },
      {
        slot: 'Ult',
        nameEn: 'Final Spark',
        nameAr: 'الشرارة النهائية (Global)',
        descAr: 'ليزر سحري عملاق يمتد بطول الخريطة كلها ويفجر علامات الـ Illumination.',
        descEn: 'Fires a global laser beam across the entire map, detonating Illumination.',
      },
    ],
  },
  Aurora: {
    wrDiffAr: 'نزلت في وايلد ريفت باتش 6.2 (يوليو 2025) بقدرات معدلة مخصوص للموبايل.',
    wrDiffEn: 'Released in Wild Rift Patch 6.2 (July 2025) tuned for mobile.',
    skills: [
      {
        slot: 'Passive',
        nameEn: 'Spirit Abjuration',
        nameAr: 'طرد الأرواح',
        descAr: 'ضرباتك ومهاراتك بتسحب أرواح من الأعداء تدور حواليك وتهيلك.',
        descEn: 'Abilities and attacks exorcise spirits from enemies that follow you and heal.',
      },
      {
        slot: '1',
        nameEn: 'Twofold Hex',
        nameAr: 'اللعنة المزدوجة',
        descAr: 'ترمي لعنة على الخصم وترجع تسحبها تاني لدمج مضاعف.',
        descEn: 'Fires a hex bolt and recasts to pull spirits back through enemies.',
      },
      {
        slot: '2',
        nameEn: 'Across the Veil',
        nameAr: 'عبر الحجاب',
        descAr: 'تنط وتدخل في عالم الأرواح وتختفي مؤقتاً مع سرعة حركة.',
        descEn: 'Leaps into invisibility and enters the spirit realm.',
      },
      {
        slot: '3',
        nameEn: 'The Weirding',
        nameAr: 'الموجة الروحية',
        descAr: 'موجة سحرية تدمج وتبطأ الأعداء وتزقك لورا.',
        descEn: 'Blasts magic damage in a line while hopping backward.',
      },
      {
        slot: 'Ult',
        nameEn: 'Between Worlds',
        nameAr: 'بين العوالم',
        descAr: 'تفتح ساحة أرواح تدمج وتبطأ الأعداء وتخليك تتنقل من طرف لطرف.',
        descEn: 'Creates a spirit pulse zone allowing teleportation across its edges.',
      },
    ],
  },
};
