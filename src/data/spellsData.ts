export interface SummonerSpellInfo {
  key: string;
  nameEn: string;
  nameAr: string;
  descAr: string;
  descEn: string;
}

export const SUMMONER_SPELLS_INFO: Record<string, SummonerSpellInfo> = {
  SummonerFlash: {
    key: 'SummonerFlash',
    nameEn: 'Flash',
    nameAr: 'فلاش',
    descAr: 'تنتقل فوراً مسافة قصيرة ناحية المؤشر — أهم سبيل للهروب أو الهجوم المفاجئ.',
    descEn: 'Teleports your champion a short distance toward your cursor.',
  },
  SummonerDot: {
    key: 'SummonerDot',
    nameEn: 'Ignite',
    nameAr: 'إجنايت',
    descAr: 'يحرق الخصم بضرر حقيقي (ضرر حقيقي) على مدار 5 ثواني ويقلل الشفاء بنسبة 40%.',
    descEn: 'Deals True Damage over 5s and applies Grievous Wounds (anti-heal).',
  },
  SummonerHeal: {
    key: 'SummonerHeal',
    nameEn: 'Heal',
    nameAr: 'هيل',
    descAr: 'يشفيك ويشفاء أقرب حليف معاك ويديكم سرعة حركة مؤقتة.',
    descEn: 'Restores Health and grants brief Move Speed to you and an ally.',
  },
  SummonerBarrier: {
    key: 'SummonerBarrier',
    nameEn: 'Barrier',
    nameAr: 'بارير',
    descAr: 'يديك درع فوري يحميك من البيرست ضرر لمدة 2.5 ثانية.',
    descEn: 'Shields your champion from incoming burst damage.',
  },
  SummonerTeleport: {
    key: 'SummonerTeleport',
    nameEn: 'Teleport',
    nameAr: 'تيليبورت',
    descAr: 'ينقلك لأي برج أو مينيون أو Ward على الخريطة لدعم التيم أو العودة للين.',
    descEn: 'Channels to teleport to an allied turret, minion, or ward.',
  },
  SummonerSmite: {
    key: 'SummonerSmite',
    nameEn: 'Smite',
    nameAr: 'سمايت',
    descAr: 'ضرر حقيقي فوري على وحوش الجانجل والتنين والبارون — أساسي للجانجلر.',
    descEn: 'Deals heavy True Damage to jungle monsters and epic objectives.',
  },
  SummonerHaste: {
    key: 'SummonerHaste',
    nameEn: 'Ghost',
    nameAr: 'جوست',
    descAr: 'يديك سرعة حركة عالية ويخليك تعدي من المينيونز بدون تصادم.',
    descEn: 'Grants high Move Speed and ignores unit collision.',
  },
  SummonerExhaust: {
    key: 'SummonerExhaust',
    nameEn: 'Exhaust',
    nameAr: 'إكزوست',
    descAr: 'يبطأ الخصم ويقلل الضرر بتاعه بنسبة 35% — ممتاز ضد الأساسينز.',
    descEn: 'Slows an enemy champion and reduces their damage output.',
  },
  SummonerBoost: {
    key: 'SummonerBoost',
    nameEn: 'Cleanse',
    nameAr: 'كلينز',
    descAr: 'يفك كل الـ تقييد (Stun / تثبيت / Ignite) فوراً.',
    descEn: 'Removes all crowd control and summoner debuffs.',
  },
};
