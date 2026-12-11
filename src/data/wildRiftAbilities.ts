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
        descAr: 'بعد استخدام أي مهارة، تزيد سرعة الهجوم لأول ضربتين وتستعيد الطاقة.',
        descEn: 'After using an ability, your next 2 basic attacks gain Attack Speed and restore Energy.',
      },
      {
        slot: '1',
        nameEn: 'Sonic Wave / Resonating Strike',
        nameAr: 'الموجة الصوتية',
        descAr: 'ترمي موجة تكشف الخصم وتضربه؛ تقدر تضغطها تاني عشان تطير عليه وتنفذ ضرر أعلى كل ما دمه يقل.',
        descEn: 'Fires a sonic wave; recast to dash to the marked enemy dealing execute damage.',
      },
      {
        slot: '2',
        nameEn: 'Safeguard / Iron Will',
        nameAr: 'الحماية (داش حر)',
        descAr: 'تعمل Dash لأي مكان (بدون Ward) وتاخد درع، والضغط التاني بيديك امتصاص شامل.',
        descEn: 'Free-target dash with a shield; recast grants bonus Omnivamp.',
      },
      {
        slot: '3',
        nameEn: 'Tempest / Cripple',
        nameAr: 'العاصفة',
        descAr: 'تضرب الأرض وتعمل Magic ضرر حواليك وتكشف الأعداء المختفين، وتقدر تبطأهم بالضغط التاني.',
        descEn: 'Smashes the ground dealing AoE magic damage; recast slows nearby enemies.',
      },
      {
        slot: 'Ult',
        nameEn: "Dragon's Rage",
        nameAr: 'غضب التنين',
        descAr: 'ركلة قوية تطير الخصم لورا، وأي عدو بيخبط فيه بياخد ضرر عالي و Knockup.',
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
        descAr: 'مهاراتك بتشحن الخصم بطاقة ضوئية؛ ضربتك العادية أو الألت بتفجرها لضرر سحري إضافي.',
        descEn: 'Damaging spells mark enemies with light; basic attacks or Ult detonate it for bonus magic damage.',
      },
      {
        slot: '1',
        nameEn: 'Light Binding',
        nameAr: 'الربط الضوئي',
        descAr: 'تعدي من المينيونز وتثبت (تثبيت) أول بطلين تلمسهم.',
        descEn: 'Passes through minions and roots up to two enemy champions.',
      },
      {
        slot: '2',
        nameEn: 'Prismatic Barrier',
        nameAr: 'الحاجز المنشوري',
        descAr: 'ترمي العصا وتدي درع ليك ولحلفائك في الذهاب والعودة.',
        descEn: 'Throws wand granting shields to yourself and allies twice.',
      },
      {
        slot: '3',
        nameEn: 'Lucent Singularity',
        nameAr: 'التفرد المضيء',
        descAr: 'منطقة ضوئية تبطأ الأعداء وتنفجر لضرر جماعي سحري.',
        descEn: 'Creates a light zone that slows enemies and detonates for magic damage.',
      },
      {
        slot: 'Ult',
        nameEn: 'Final Spark',
        nameAr: 'الشرارة النهائية (مدى عالمي)',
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
        descAr: 'ضرباتك ومهاراتك بتسحب أرواح من الأعداء تدور حواليك وتشفاءك.',
        descEn: 'Abilities and attacks exorcise spirits from enemies that follow you and heal.',
      },
      {
        slot: '1',
        nameEn: 'Twofold Hex',
        nameAr: 'اللعنة المزدوجة',
        descAr: 'ترمي لعنة على الخصم وترجع تسحبها تاني لضرر مضاعف.',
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
        descAr: 'موجة سحرية تلحق ضرر وتبطأ الأعداء وتزقك لورا.',
        descEn: 'Blasts magic damage in a line while hopping backward.',
      },
      {
        slot: 'Ult',
        nameEn: 'Between Worlds',
        nameAr: 'بين العوالم',
        descAr: 'تفتح ساحة أرواح تلحق ضرر وتبطأ الأعداء وتخليك تتنقل من طرف لطرف.',
        descEn: 'Creates a spirit pulse zone allowing teleportation across its edges.',
      },
    ],
  },
  Ashe: {
    wrDiffAr: 'في وايلد ريفت: السهم الخارق Enchanted Crystal Arrow (Ult) تقدر تتحكم في اتجاهه وتلفه يمين وشمال وهو طاير في الخريطة!',
    wrDiffEn: 'Wild Rift difference: You can steer Enchanted Crystal Arrow (Ult) mid-flight across the map!',
    skills: [
      { slot: 'Passive', nameEn: 'Frost Shot', nameAr: 'الطلقة الجليدية', descAr: 'ضرباتك ومهاراتك بتبطأ الأعداء وتزود ضررك ضد الأعداء المتباطئين.', descEn: 'Attacks and abilities slow enemies and deal bonus damage to slowed targets.' },
      { slot: '1', nameEn: "Ranger's Focus", nameAr: 'تركيز الصياد', descAr: 'تجمع Focus مع الضربات وتفعّلها لزيادة سرعة الهجوم وإطلاق وابل أسهم.', descEn: 'Builds Focus stacks to gain Attack Speed and fire a flurry of arrows.' },
      { slot: '2', nameEn: 'Volley', nameAr: 'وابل الأسهم', descAr: 'تطلق قوساً من الأسهم يلحق ضرر ويبطأ كل الأعداء في مداه.', descEn: 'Fires a cone of arrows that damage and slow enemies.' },
      { slot: '3', nameEn: 'Hawkshot', nameAr: 'عين الصقر', descAr: 'ترسل صقراً يكشف الخريطة والأدغال على طول مساره.', descEn: 'Sends a hawk spirit to reveal vision along its path.' },
      { slot: 'Ult', nameEn: 'Enchanted Crystal Arrow', nameAr: 'السهم البلوري الموجّه', descAr: 'سهم جليدي عالمي تقدر توجّهه أثناء الطيران لتجميد (Stun) الخصم حتى 3.5 ثانية.', descEn: 'Global crystal arrow that can be steered mid-flight to stun an enemy champion.' },
    ],
  },
  Teemo: {
    wrDiffAr: 'في وايلد ريفت: سموم Toxic Shot بقت Passive، ومهارة (3) بقت Guerrilla Warfare بتخليك تتدحرج وتختفي (Camouflage) في أي مكان!',
    wrDiffEn: 'Wild Rift difference: Toxic Shot is his Passive, and skill (3) is an active roll + Camouflage anywhere!',
    skills: [
      { slot: 'Passive', nameEn: 'Toxic Shot', nameAr: 'الطلقة السامة', descAr: 'ضرباتك العادية تضيف ضرر سحري فوري وسم مستمر لمدة 4 ثواني.', descEn: 'Basic attacks deal bonus magic damage and poison targets over 4 seconds.' },
      { slot: '1', nameEn: 'Blinding Dart', nameAr: 'سهم العمى', descAr: 'يضرب الخصم بسم ويسبب له Blind فيمنع ضرباته العادية من الإصابة.', descEn: 'Damages and blinds the target enemy, causing basic attacks to miss.' },
      { slot: '2', nameEn: 'Move Quick', nameAr: 'حركة سريعة', descAr: 'تتدحرج للأمام بسرعة وتاخد سرعة حركة إضافية للهروب أو المطاردة.', descEn: 'Tumbles forward and gains burst Movement Speed.' },
      { slot: '3', nameEn: 'Guerrilla Warfare', nameAr: 'حرب العصابات', descAr: 'تختفي (Camouflage) لفترة وتكسب سرعة هجوم بمجرد ما تخرج من الاختفاء.', descEn: 'Enters Camouflage and gains Attack Speed upon exiting stealth.' },
      { slot: 'Ult', nameEn: 'Noxious Trap', nameAr: 'فخ الفطر السام', descAr: 'ترمي فخ فطر ينفجر بسم وضرر جماعي وتبطيء قوي عند دوسه.', descEn: 'Throws a mushroom trap that poisons and slows enemies in an area.' },
    ],
  },
  Katarina: {
    wrDiffAr: 'في وايلد ريفت: كاتارينا تقدر تتحرك ببطء أثناء استخدام الألت Death Lotus (Ult)!',
    wrDiffEn: 'Wild Rift difference: Katarina can slowly move while channeling Death Lotus (Ult)!',
    skills: [
      { slot: 'Passive', nameEn: 'Voracity', nameAr: 'الشراهة', descAr: 'القتل أو المساعدة يقلل استعداد كل مهاراتك 15 ثانية، والتقاط الخناجر يعمل ضرر جماعي.', descEn: 'Takedowns reduce all cooldowns by 15s; picking up daggers deals AoE magic damage.' },
      { slot: '1', nameEn: 'Bouncing Blade', nameAr: 'النصل المرتد', descAr: 'ترمي خنجراً يرتد بين 3 أعداء ويسقط على الأرض خلف أول هدف.', descEn: 'Throws a dagger that bounces and lands behind the primary target.' },
      { slot: '2', nameEn: 'Preparation', nameAr: 'الاستعداد', descAr: 'ترمي خنجراً في مكانك وتكسب سرعة حركة سريعة.', descEn: 'Tosses a dagger into the air and gains a burst of Movement Speed.' },
      { slot: '3', nameEn: 'Shunpo', nameAr: 'شامبو (الانتقال)', descAr: 'تنتقل فوراً عند الخصم أو الحليف أو الخنجر وتضرب أقرب عدو.', descEn: 'Blinks to a target unit or dagger and strikes the nearest enemy.' },
      { slot: 'Ult', nameEn: 'Death Lotus', nameAr: 'زهرة الموت المتحركة', descAr: 'تدور وترمي خناجر على أقرب 3 أبطال مع إمكانية التحرك ببطء أثناء الألت.', descEn: 'Channels daggers at up to 3 nearby champions while able to move slowly.' },
    ],
  },
  Soraka: {
    wrDiffAr: 'في وايلد ريفت: مهارة Astral Infusion (2) مابتخصمش من دم سوراكا، وكمان بتهيل الأبراج/الحلفاء بكفاءة عالية ومهارة (1) بتدي Regen.',
    wrDiffEn: 'Wild Rift difference: Astral Infusion (2) does NOT cost Soraka her own HP!',
    skills: [
      { slot: 'Passive', nameEn: 'Salvation', nameAr: 'النجاة', descAr: 'تتحرك بسرعة كبيرة نحو الحلفاء اللي دمهم قليل.', descEn: 'Gains massive Movement Speed when moving toward low-health allies.' },
      { slot: '1', nameEn: 'Starcall', nameAr: 'نداء النجمة', descAr: 'تسقط نجمة تلحق ضرر وتبطأ الأعداء وترجعلك Rejuvenation.', descEn: 'Calls down a star that slows enemies and grants Rejuvenation.' },
      { slot: '2', nameEn: 'Astral Infusion', nameAr: 'الشفاء النجمي', descAr: 'تشفاء الحليف مباشرة بدون ما تخصم من دمك في وايلد ريفت.', descEn: 'Heals an allied champion without sacrificing Soraka health.' },
      { slot: '3', nameEn: 'Equinox', nameAr: 'الاعتدال', descAr: 'منطقة تسكت (Silence) الأعداء وتثبتهم (تثبيت) لو فضلوا جواها.', descEn: 'Silences enemies inside a zone, rooting them if they remain.' },
      { slot: 'Ult', nameEn: 'Wish', nameAr: 'الأمنية', descAr: 'تشفاء كل فريقك في الخريطة كلها فوراً وتضاعف الشفاء للي دمهم قليل.', descEn: 'Restores health to all allied champions globally, amplified on low-HP allies.' },
    ],
  },
  Karma: {
    wrDiffAr: 'في وايلد ريفت: ألت كارما Mantra (Ult) اتعدلت وبقت تفتح ساحة دائرية تسحب الأعداء وتعملهم Stun!',
    wrDiffEn: 'Wild Rift difference: Karma Ult (Transcendent Embrace) creates a ring that pulls and stuns enemies!',
    skills: [
      { slot: 'Passive', nameEn: 'Mantra', nameAr: 'مانترا', descAr: 'بعد 3 مهارات، مهارتك الجاية بتكون معززة (معززة) تلقائياً.', descEn: 'Every 3 ability casts empowers your next basic ability.' },
      { slot: '1', nameEn: 'Inner Flame', nameAr: 'الشعلة الداخلية', descAr: 'تطلق طاقة سحرية تنفجر وتبطأ الأعداء.', descEn: 'Fires an energy blast that explodes and slows enemies.' },
      { slot: '2', nameEn: 'Focused Resolve', nameAr: 'العزم المركّز', descAr: 'تربط حتى بطلين بخيط يثبتهم (تثبيت) لو ما بعدوش.', descEn: 'Tethers up to two nearby enemies, rooting them after a delay.' },
      { slot: '3', nameEn: 'Inspire', nameAr: 'الإلهام', descAr: 'تدي درع وسرعة حركة للحليف.', descEn: 'Grants a Shield and bonus Movement Speed to an ally.' },
      { slot: 'Ult', nameEn: 'Transcendent Embrace', nameAr: 'الاحتضان المتسامي', descAr: 'حلقة طاقة تنفجر وتشد الأعداء للداخل وتفعل Mantra فوراً.', descEn: 'Creates an energy ring that pulls enemies inward and grants Mantra.' },
    ],
  },
  Garen: {
    wrDiffAr: 'في وايلد ريفت: مهارة Judgment (3) بتعمل دمج حرج (Crit) في حافة الدائرة وبتضرب بـ Spin أسرع على الموبايل.',
    wrDiffEn: 'Wild Rift difference: Judgment (3) deals critical damage on its outer edge!',
    skills: [
      { slot: 'Passive', nameEn: 'Perseverance', nameAr: 'المثابرة', descAr: 'تستعيد دمك بسرعة طول ما أنت بعيد عن القتال.', descEn: 'Rapidly regenerates health when out of combat.' },
      { slot: '1', nameEn: 'Decisive Strike', nameAr: 'الضربة الحاسمة', descAr: 'تزيل الـ Slow وتكسب سرعة وتضرب ضربة تسكت (Silence) الخصم.', descEn: 'Breaks slows, gains speed, and silences the target on next hit.' },
      { slot: '2', nameEn: 'Courage', nameAr: 'الشجاعة', descAr: 'تقلل الضرر اللي جايلك وتديك مقاومة التقييد ودرع لحظي.', descEn: 'Reduces incoming damage and grants Tenacity and a brief shield.' },
      { slot: '3', nameEn: 'Judgment', nameAr: 'الحكم', descAr: 'تدور بالسيف وتلحق ضرر الأعداء حواليك مع ضرر حرج في طرف الدائرة.', descEn: 'Spins rapidly, dealing critical damage to enemies on the outer edge.' },
      { slot: 'Ult', nameEn: 'Demacian Justice', nameAr: 'عدالة ديماسيا', descAr: 'ضربة ضرر حقيقي تنفذ (Execute) على الخصم حسب دمه الناقص.', descEn: 'Calls down a sword dealing True Damage based on missing health.' },
    ],
  },
  RekSai: {
    wrDiffAr: 'في وايلد ريفت: ريكساي نزلت في باتش 7.3g (ديسمبر 2026) كأحدث جانجلر في اللعبة بتحكم كامل في الـ Burrow والـ Tunnels!',
    wrDiffEn: 'Released in Wild Rift Patch 7.3g (Dec 2026) as the newest mobile jungler with tuned Burrow & Tunnel controls!',
    skills: [
      { slot: 'Passive', nameEn: "Fury of the Xer'Sai", nameAr: 'غضب الزيرساي', descAr: 'الضربات والمهارات بتجمع Fury؛ لما تدفني نفسك (Burrow) بتستعيدي دمك.', descEn: 'Attacks generate Fury, consumed while burrowed to heal.' },
      { slot: '1', nameEn: "Queen's Wrath / Prey Seeker", nameAr: 'غضب الملكة / الباحث', descAr: 'فوق الأرض: 3 ضربات جماعي؛ تحت الأرض: مقذوف بعيد يكشف الأعداء.', descEn: 'Unburrowed: 3 AoE strikes. Burrowed: long-range void blast.' },
      { slot: '2', nameEn: 'Burrow / Unburrow', nameAr: 'الحفر / الخروج', descAr: 'تدفني نفسك لاكتشاف حركة الأعداء (Tremor Sense) وتخرجي بـ Knockup.', descEn: 'Burrow to detect enemy movement and unburrow to knock up enemies.' },
      { slot: '3', nameEn: 'Furious Bite / Tunnel', nameAr: 'العضة الغاضبة / النفق', descAr: 'فوق الأرض: عضة بضرر عالي؛ تحت الأرض: تحفري نفقاً للتنقل السريع.', descEn: 'Unburrowed: high-damage bite. Burrowed: digs a reusable tunnel.' },
      { slot: 'Ult', nameEn: 'Void Rush', nameAr: 'اندفاع الفويد', descAr: 'تقفزي على هدف معلّمه وتنفذي فيه ضرر عالي حسب دمه الناقص.', descEn: 'Leaps onto a marked target, dealing execute damage.' },
    ],
  },
  Gwen: {
    wrDiffAr: 'في وايلد ريفت: جوين ممتازة في الـ Baron Lane وبتذيب التانكات بـ True Damage ومحصنة جوه ضبابها المقدس (2).',
    wrDiffEn: 'Wild Rift Baron Lane powerhouse with Hallowed Mist (2) immunity and true damage snips.',
    skills: [
      { slot: 'Passive', nameEn: 'A Thousand Cuts', nameAr: 'ألف جرح', descAr: 'ضرباتك ومهاراتك بتعمل ضرر سحري % من صحة الخصم وتشفاءك.', descEn: 'Attacks deal % max-health magic damage and heal Gwen.' },
      { slot: '1', nameEn: 'Snip Snip!', nameAr: 'قص بالمقص', descAr: 'تقص بالمقص حتى 6 مرات في خط مستقيم وتعمل ضرر حقيقي في المنتصف.', descEn: 'Snips up to 6 times in a cone, dealing True Damage in the center.' },
      { slot: '2', nameEn: 'Hallowed Mist', nameAr: 'الضباب المقدس', descAr: 'منطقة ضباب تمنع أي عدو براها من ضربك أو استهدافك.', descEn: 'Summons mist making Gwen untargetable by enemies outside it.' },
      { slot: '3', nameEn: 'Skip ’n Slash', nameAr: 'الوثبة والقطع', descAr: 'تعمل Dash وتزود مدى وسرعة هجومك.', descEn: 'Dashes and empowers attacks with range and Attack Speed.' },
      { slot: 'Ult', nameEn: 'Needlework', nameAr: 'الخياطة القاتلة', descAr: 'ترمي موجات إبر تلحق ضرر وتبطأ وتفعل الباسيف عدة مرات.', descEn: 'Fires up to 3 waves of needles that slow and apply A Thousand Cuts.' },
    ],
  },
};
