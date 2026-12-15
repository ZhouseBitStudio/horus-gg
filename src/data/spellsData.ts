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
    nameAr: 'وميض (Flash)',
    descAr: 'ينقلك فوراً مسافة قصيرة نحو المؤشر — أهم تعويذة للهروب أو الهجوم المفاجئ.',
    descEn: 'Teleports your champion a short distance toward your cursor.',
  },
  SummonerDot: {
    key: 'SummonerDot',
    nameEn: 'Ignite',
    nameAr: 'إشعال (Ignite)',
    descAr: 'يحرق الخصم بضرر حقيقي على مدار 5 ثوانٍ ويقلل الشفاء بنسبة 40%.',
    descEn: 'Deals True Damage over 5s and applies Grievous Wounds (anti-heal).',
  },
  SummonerHeal: {
    key: 'SummonerHeal',
    nameEn: 'Heal',
    nameAr: 'شفاء (Heal)',
    descAr: 'يعيد الصحة لك ولأقرب حليف معك ويمنحكما سرعة حركة مؤقتة.',
    descEn: 'Restores Health and grants brief Move Speed to you and an ally.',
  },
  SummonerBarrier: {
    key: 'SummonerBarrier',
    nameEn: 'Barrier',
    nameAr: 'عائق (Barrier)',
    descAr: 'يمنحك درعاً فورياً يحميك من الضرر المفاجئ لمدة 2.5 ثانية.',
    descEn: 'Shields your champion from incoming burst damage.',
  },
  SummonerTeleport: {
    key: 'SummonerTeleport',
    nameEn: 'Teleport',
    nameAr: 'انتقال (Teleport)',
    descAr: 'ينقلك لأي برج أو مينيون أو وارد حليف على الخريطة لدعم الفريق أو العودة للمسار.',
    descEn: 'Channels to teleport to an allied turret, minion, or ward.',
  },
  SummonerSmite: {
    key: 'SummonerSmite',
    nameEn: 'Smite',
    nameAr: 'سحق (Smite)',
    descAr: 'ضرر حقيقي فوري على وحوش الغابة والتنين والبارون — أساسي للجانجلر.',
    descEn: 'Deals heavy True Damage to jungle monsters and epic objectives.',
  },
  SummonerHaste: {
    key: 'SummonerHaste',
    nameEn: 'Ghost',
    nameAr: 'شبح (Ghost)',
    descAr: 'يمنحك سرعة حركة عالية ويسمح لك بالمرور عبر المينيونز بدون تصادم.',
    descEn: 'Grants high Move Speed and ignores unit collision.',
  },
  SummonerExhaust: {
    key: 'SummonerExhaust',
    nameEn: 'Exhaust',
    nameAr: 'إرهاق (Exhaust)',
    descAr: 'يبطئ الخصم ويقلل ضرره بنسبة 35% — ممتاز ضد القتلة (Assassins).',
    descEn: 'Slows an enemy champion and reduces their damage output.',
  },
  SummonerBoost: {
    key: 'SummonerBoost',
    nameEn: 'Cleanse',
    nameAr: 'تطهير (Cleanse)',
    descAr: 'يزيل كل تأثيرات التقييد (Stun / Root / Ignite) فوراً.',
    descEn: 'Removes all crowd control and summoner debuffs.',
  },
};
