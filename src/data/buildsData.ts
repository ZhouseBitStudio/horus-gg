import type { MobaBuild, TrickEntry } from '../types';

export const MOBA_BUILDS: MobaBuild[] = [
  // ================= WILD RIFT =================
  {
    id: 'wr-lee-sin',
    game: 'wild-rift',
    champion: 'Lee Sin',
    championKey: 'LeeSin',
    titleAr: 'لي سين - ملك الجانجل والجانكات السريعة',
    titleEn: 'Lee Sin - Early Jungle Tempo & Insec',
    lane: 'jungle',
    tier: 'S+',
    winRate: '53.4%',
    pickRate: '14.2%',
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    startingItems: [
      { name: 'Long Sword', nameAr: 'السيف الضخم', itemId: '1036' },
    ],
    coreItems: [
      { name: 'Youmuu\'s Ghostblade', nameAr: 'نصل يومو الشبحي', itemId: '3142', tag: '1st' },
      { name: 'Eclipse', nameAr: 'الكسوف', itemId: '6692', tag: '2nd' },
      { name: 'Black Cleaver', nameAr: 'الساطور الأسود', itemId: '3071', tag: '3rd' },
      { name: 'Death\'s Dance', nameAr: 'رقصة الموت', itemId: '6333', tag: '4th' },
      { name: 'Guardian Angel', nameAr: 'الملاك الحارس', itemId: '3026', tag: '5th' },
    ],
    boots: { name: 'Gluttonous Greaves (Protobelt)', nameAr: 'أحذية الشره + حزام البروتو', itemId: '3006' },
    situationalItems: [
      { name: 'Maw of Malmortius', nameAr: 'فم مالمورتيوس', itemId: '3156' },
      { name: 'Chempunk Chainsword', nameAr: 'السيف المنشاري الكيميائي', itemId: '6609' },
    ],
    runes: {
      keystone: 'Conqueror',
      keystoneAr: 'كونكرر',
      primaryTree: 'Domination',
      primaryRunes: ['Sudden Impact', 'Mark of the Weak', 'Eyeball Collector'],
      secondaryTree: 'Resolve',
      secondaryRunes: ['Bone Plating'],
    },
    spells: [
      { name: 'Smite', spellKey: 'SummonerSmite' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'W', 'E'],
    skillOrder15Or18: ['Q', 'W', 'E', 'Q', 'R', 'Q', 'Q', 'W', 'R', 'W', 'W', 'E', 'R', 'E', 'E'],
    counters: ['Rammus', 'Poppy', 'Lulu'],
    strongAgainst: ['Evelynn', 'Amumu', 'Master Yi'],
    tipsAr: [
      'في وايلد ريفت، الـ W بتاعتك بتعمل داش من غير مراقب — استغلها تهرب أو تقرب بسرعة قبل ما تضرب Q.',
      'متستعجلش الـ Q2؛ اضغط Q1 وقرب بـ W أو فلاش وبعدين نفذ Q2 عشان الدمج بيزيد كل ما الصحة الخصم يقل.',
      'اختم الجيم بدري، لي سين في الليت جيم بيتحول لحماية الرامي ورفس البوت.'
    ],
    tipsEn: [
      'In Wild Rift, W dashes freely without needing a ward—use it to reposition before landing Q.',
      'Hold Q2 for execute damage after weaving auto attacks and E.',
      'Snowball early objectives; late game your job is kicking the enemy carry into your team.'
    ],
    creatorCredit: 'OUDO / Arabian Rift'
  },
  {
    id: 'wr-yasuo',
    game: 'wild-rift',
    champion: 'Yasuo',
    championKey: 'Yasuo',
    titleAr: 'ياسو - كريت وسرعة هجوم للميد لين',
    titleEn: 'Yasuo - Lethal Tempo Crit Carry',
    lane: 'mid',
    tier: 'S',
    winRate: '51.8%',
    pickRate: '16.5%',
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    startingItems: [
      { name: 'Dagger', nameAr: 'الخنجر', itemId: '1042' },
    ],
    coreItems: [
      { name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', itemId: '3153', tag: '1st' },
      { name: 'Immortal Shieldbow', nameAr: 'القوس المدرع الخالد', itemId: '6673', tag: '2nd' },
      { name: 'Infinity Edge', nameAr: 'السيف الأبدي', itemId: '3031', tag: '3rd' },
      { name: 'Bloodthirster', nameAr: 'المتعطش للدماء', itemId: '3072', tag: '4th' },
      { name: 'Guardian Angel', nameAr: 'الملاك الحارس', itemId: '3026', tag: '5th' },
    ],
    boots: { name: 'Berserker\'s Greaves (Quicksilver)', nameAr: 'أحذية الغضب + وشاح الزئبق', itemId: '3006' },
    situationalItems: [
      { name: 'Wit\'s End', nameAr: 'الموقف الحرج', itemId: '3091' },
      { name: 'Mortal Reminder', nameAr: 'الذكرى المميتة', itemId: '3033' },
    ],
    runes: {
      keystone: 'Lethal Tempo',
      keystoneAr: 'ليثال تيمبو',
      primaryTree: 'Precision',
      primaryRunes: ['Brutal', 'Giant Slayer', 'Legend: Alacrity'],
      secondaryTree: 'Resolve',
      secondaryRunes: ['Bone Plating'],
    },
    spells: [
      { name: 'Ignite', spellKey: 'SummonerDot' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['Q', 'E', 'W', 'Q', 'R', 'Q', 'Q', 'E', 'R', 'E', 'E', 'W', 'R', 'W', 'W'],
    counters: ['Renekton', 'Annie', 'Pantheon'],
    strongAgainst: ['Lux', 'Veigar', 'Twisted Fate'],
    tipsAr: [
      'لما تاخد ليفل 2 قبل الخصم، اعمل E على المينيون واضرب Q وبعدين ارجع على مينيون ورا.',
      'حائط الرياح (W) بيوقف المهارة النهائية لوكس وإزريال ودرافن — وفره للحظة الصح في الفايت.',
      'لو معاك مالفايت أو ديانا في الفريق، استنى الرفع بتاعهم واضغط R فوراً.'
    ],
    tipsEn: [
      'Dash through minions with E to trade, and keep a backline minion for your escape route.',
      'Save Wind Wall (W) for key ultimates or CC skillshots.',
      'Pair with AoE knockup allies for instant R follow-ups.'
    ],
    creatorCredit: 'Zoser (جوسر)'
  },
  {
    id: 'wr-kaisa',
    game: 'wild-rift',
    champion: 'Kai\'Sa',
    championKey: 'Kaisa',
    titleAr: 'كاي سا - دراجون لين هايبر كاري',
    titleEn: 'Kai\'Sa - Evolution Hypercarry ADC',
    lane: 'adc',
    tier: 'S+',
    winRate: '52.9%',
    pickRate: '18.1%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Long Sword', nameAr: 'السيف الضخم', itemId: '1036' },
    ],
    coreItems: [
      { name: 'Stormrazor', nameAr: 'السيف العاصف', itemId: '3095', tag: '1st' },
      { name: 'Runaan\'s Hurricane', nameAr: 'إعصار رونان', itemId: '3085', tag: '2nd' },
      { name: 'Infinity Edge', nameAr: 'السيف الأبدي', itemId: '3031', tag: '3rd' },
      { name: 'Nashor\'s Tooth', nameAr: 'سن ناشور', itemId: '3115', tag: '4th' },
      { name: 'Guardian Angel', nameAr: 'الملاك الحارس', itemId: '3026', tag: '5th' },
    ],
    boots: { name: 'Gluttonous Greaves (Stasis)', nameAr: 'أحذية الشره + ساعة زونيا', itemId: '3006' },
    situationalItems: [
      { name: 'Mortal Reminder', nameAr: 'الذكرى المميتة', itemId: '3033' },
      { name: 'Rabadon\'s Deathcap', nameAr: 'قبعة موت رابادون', itemId: '3089' },
    ],
    runes: {
      keystone: 'Lethal Tempo',
      keystoneAr: 'ليثال تيمبو',
      primaryTree: 'Precision',
      primaryRunes: ['Brutal', 'Coup de Grace', 'Legend: Alacrity'],
      secondaryTree: 'Resolve',
      secondaryRunes: ['Overgrowth'],
    },
    spells: [
      { name: 'Heal', spellKey: 'SummonerHeal' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['Q', 'E', 'W', 'Q', 'R', 'Q', 'Q', 'E', 'R', 'E', 'E', 'W', 'R', 'W', 'W'],
    counters: ['Caitlyn', 'Draven', 'Lucian'],
    strongAgainst: ['Jinx', 'Ashe', 'Vayne'],
    tipsAr: [
      'أول هدف ليك تطور الـ Q بسرعة بأدوات قوة هجوم عالية في الأول عشان صواريخك تضاعف الدمج.',
      'لو هتعمل مواجهة فردية، عزل الخصم بعيد عن المينيونز عشان صواريخ الـ Q كلها تيجي فيه لوحده.',
      'متطيرش بالألت جوه 5 أعداء؛ استخدم R عشان تعدل مكانك ورا التانك أو تلحق هدف لوحده.'
    ],
    tipsEn: [
      'Rush AD components to hit Q evolution early for massive burst.',
      'Isolate targets away from minion waves so all Q missiles hit one champion.',
      'Use R defensively to reposition around dives, not blindly into the enemy frontline.'
    ],
    creatorCredit: 'OUDO'
  },
  {
    id: 'wr-lux',
    game: 'wild-rift',
    champion: 'Lux',
    championKey: 'Lux',
    titleAr: 'لوكس - بيرست ميد / سبورت وان شوت',
    titleEn: 'Lux - One-Shot Burst Mage',
    lane: 'mid',
    tier: 'S',
    winRate: '52.1%',
    pickRate: '15.0%',
    difficulty: 'سهل',
    difficultyEn: 'Easy',
    startingItems: [
      { name: 'Amplifying Tome', nameAr: 'مجلد التضخيم', itemId: '1052' },
    ],
    coreItems: [
      { name: 'Luden\'s Echo', nameAr: 'صدى لودن', itemId: '6655', tag: '1st' },
      { name: 'Infinity Orb', nameAr: 'كرة اللانهاية', itemId: '4645', tag: '2nd' },
      { name: 'Rabadon\'s Deathcap', nameAr: 'قبعة موت رابادون', itemId: '3089', tag: '3rd' },
      { name: 'Crown of the Shattered Queen', nameAr: 'تاج الملكة المحطَمة', itemId: '4644', tag: '4th' },
      { name: 'Void Staff', nameAr: 'صولجان الفويد', itemId: '3135', tag: '5th' },
    ],
    boots: { name: 'Boots of Mana (Stasis)', nameAr: 'أحذية المانا + ساعة زونيا', itemId: '3020' },
    situationalItems: [
      { name: 'Morellonomicon', nameAr: 'موريلونوميكون', itemId: '3165' },
      { name: 'Horizon Focus', nameAr: 'تركيز الأفق', itemId: '4628' },
    ],
    runes: {
      keystone: 'First Strike',
      keystoneAr: 'فيرست سترايك',
      primaryTree: 'Domination',
      primaryRunes: ['Scorch', 'Cheap Shot', 'Eyeball Collector'],
      secondaryTree: 'Inspiration',
      secondaryRunes: ['Transcendence'],
    },
    spells: [
      { name: 'Ignite', spellKey: 'SummonerDot' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['E', 'Q', 'W'],
    skillOrder15Or18: ['E', 'Q', 'W', 'E', 'R', 'E', 'E', 'Q', 'R', 'Q', 'Q', 'W', 'R', 'W', 'W'],
    counters: ['Zed', 'Fizz', 'Yasuo'],
    strongAgainst: ['Orianna', 'Seraphine', 'Ahri'],
    tipsAr: [
      'الـ Q في وايلد ريفت بتعدي من المينيونز! يعني متستخباش وراهم واستغلها تصطاد الخصم فجأة.',
      'الكومبو السريع: Q + E + R + تفجير E، وده كافي يمسح أي سكويشي من الخريطة.',
      'لو بتلعب قصاد زيد أو فِز، هات سحر التجمد بدري ومتفرطش في الـ Q عشوائي.'
    ],
    tipsEn: [
      'Wild Rift Lux Q passes through minions—catch enemies off guard behind waves.',
      'Full burst combo: Q -> E -> R -> detonate E.',
      'Build Stasis early against dive assassins.'
    ],
    creatorCredit: 'Arab LoL'
  },
  {
    id: 'wr-darius',
    game: 'wild-rift',
    champion: 'Darius',
    championKey: 'Darius',
    titleAr: 'داريوس - ملك البارون لين و 1v5',
    titleEn: 'Darius - Baron Lane Juggernaut',
    lane: 'top',
    tier: 'S',
    winRate: '51.5%',
    pickRate: '11.8%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Long Sword', nameAr: 'السيف الضخم', itemId: '1036' },
    ],
    coreItems: [
      { name: 'Trinity Force', nameAr: 'قوة الثالوث', itemId: '3078', tag: '1st' },
      { name: 'Sterak\'s Gage', nameAr: 'قفاز ستيراك', itemId: '3053', tag: '2nd' },
      { name: 'Dead Man\'s Plate', nameAr: 'درع صدر الرجل الميت', itemId: '3742', tag: '3rd' },
      { name: 'Force of Nature', nameAr: 'قوة الطبيعة', itemId: '4401', tag: '4th' },
      { name: 'Amaranth\'s Twinguard', nameAr: 'درع أمارانث المزدوج', itemId: '3075', tag: '5th' },
    ],
    boots: { name: 'Plated Steelcaps (Glorious)', nameAr: 'أحذية فولاذية مصفحة + المجد', itemId: '3047' },
    situationalItems: [
      { name: 'Thornmail', nameAr: 'الدرع الشوكي', itemId: '3075' },
      { name: 'Spirit Visage', nameAr: 'وجه الروح', itemId: '3065' },
    ],
    runes: {
      keystone: 'Conqueror',
      keystoneAr: 'كونكرر',
      primaryTree: 'Resolve',
      primaryRunes: ['Triumph', 'Last Stand', 'Legend: Tenacity'],
      secondaryTree: 'Resolve',
      secondaryRunes: ['Second Wind'],
    },
    spells: [
      { name: 'Ghost', spellKey: 'SummonerHaste' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['Q', 'W', 'E', 'Q', 'R', 'Q', 'Q', 'E', 'R', 'E', 'E', 'W', 'R', 'W', 'W'],
    counters: ['Vayne', 'Kennen', 'Jayce'],
    strongAgainst: ['Garen', 'Nasus', 'Sett'],
    tipsAr: [
      'متحاولش تعمل R غير لما تكمل 5 ستاكات نزيف (القوة النوكسية) عشان الدمج الحقيقي يتفعل وتعمل إعادة تفعيل.',
      'لو ضربت E وبعدين Q فوراً، الخصم مش هيلحق يبعد عن طرف الفأس (حد الفأس) وهتشفي وتدي ستاك.',
      'شبح + وميض هما سلاحك الأساسي عشان محدش يهرب منك في القتال الجماعي.'
    ],
    tipsEn: [
      'Stack 5 bleed marks before ulting to maximize True Damage and trigger resets.',
      'Guarantee outer Q hit right after pulling with E.',
      'Use Ghost to run down immobile carries in teamfights.'
    ]
  },
  {
    id: 'wr-thresh',
    game: 'wild-rift',
    champion: 'Thresh',
    championKey: 'Thresh',
    titleAr: 'ثريش - صانع الألعاب في السبورت',
    titleEn: 'Thresh - Playmaker Support',
    lane: 'support',
    tier: 'S+',
    winRate: '53.1%',
    pickRate: '12.4%',
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    startingItems: [
      { name: 'Relic Shield', nameAr: 'الدرع الأثري', itemId: '3858' },
    ],
    coreItems: [
      { name: 'Zeke\'s Convergence', nameAr: 'تحالف زيكي', itemId: '3050', tag: '1st' },
      { name: 'Thornmail', nameAr: 'الدرع الشوكي', itemId: '3075', tag: '2nd' },
      { name: 'Frozen Heart', nameAr: 'القلب المتجمد', itemId: '3110', tag: '3rd' },
      { name: 'Force of Nature', nameAr: 'قوة الطبيعة', itemId: '4401', tag: '4th' },
      { name: 'Protector\'s Vow', nameAr: 'عهد الحامي', itemId: '3109', tag: '5th' },
    ],
    boots: { name: 'Plated Steelcaps (Locket)', nameAr: 'أحذية فولاذية مصفحة + قلادة الشمس', itemId: '3047' },
    situationalItems: [
      { name: 'Warmog\'s Armor', nameAr: 'درع وارموغ', itemId: '3083' },
    ],
    runes: {
      keystone: 'Aftershock',
      keystoneAr: 'أفترشوك',
      primaryTree: 'Resolve',
      primaryRunes: ['Font of Life', 'Bone Plating', 'Overgrowth'],
      secondaryTree: 'Inspiration',
      secondaryRunes: ['Hextech Flashtraption'],
    },
    spells: [
      { name: 'Ignite', spellKey: 'SummonerDot' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['E', 'Q', 'W', 'Q', 'R', 'Q', 'Q', 'E', 'R', 'E', 'E', 'W', 'R', 'W', 'W'],
    counters: ['Morgana', 'Ezreal', 'Braum'],
    strongAgainst: ['Jinx', 'Leona', 'Nautilus'],
    tipsAr: [
      'متبصش في وش الخصم وأنت بترمي الهوك (Q)؛ امشي يمين وارمي الهوك شمال عشان تخدعه.',
      'تقدر تقفش أي اندفاع (زي لي سين أو تريستانا) لو ضربت E في اتجاه عكسي في اللحظة اللي ينطوا فيها.',
      'ارمي الفانوس (W) للجانجلر بتاعك قبل ما تدخل الهوك عشان يجيلك في ثانية.'
    ],
    tipsEn: [
      'Walk one direction while aiming Q another to mask your hook angle.',
      'Flay (E) interrupts enemy dashes mid-air.',
      'Throw Lantern (W) backward to pull your jungler into ganks.'
    ]
  },

  // ================= LEAGUE OF LEGENDS PC =================
  {
    id: 'lol-jinx',
    game: 'lol-pc',
    champion: 'Jinx',
    championKey: 'Jinx',
    titleAr: 'جينكس - ملكة التيم فايت في البوت لين',
    titleEn: 'Jinx - Hypercarry Crit Reset',
    lane: 'adc',
    tier: 'S+',
    winRate: '52.6%',
    pickRate: '17.4%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Doran\'s Blade', nameAr: 'خنجر دوران', itemId: '1055' },
      { name: 'Health Potion', nameAr: 'ترياق صحة', itemId: '2003' },
    ],
    coreItems: [
      { name: 'Yun Tal Wildarrows', nameAr: 'سهام اليون تال البرية', itemId: '3032', tag: '1st' },
      { name: 'Infinity Edge', nameAr: 'السيف الأبدي', itemId: '3031', tag: '2nd' },
      { name: 'Runaan\'s Hurricane', nameAr: 'إعصار رونان', itemId: '3085', tag: '3rd' },
      { name: 'Lord Dominik\'s Regards', nameAr: 'تحية اللورد دومينيك', itemId: '3036', tag: '4th' },
      { name: 'Bloodthirster', nameAr: 'المتعطش للدماء', itemId: '3072', tag: '5th' },
    ],
    boots: { name: 'Berserker\'s Greaves', nameAr: 'درع ساق الجامح', itemId: '3006' },
    situationalItems: [
      { name: 'Guardian Angel', nameAr: 'الملاك الحارس', itemId: '3026' },
      { name: 'Rapid Firecannon', nameAr: 'مدفع النار السريع', itemId: '3094' },
    ],
    runes: {
      keystone: 'Lethal Tempo',
      keystoneAr: 'ليثال تيمبو',
      primaryTree: 'Precision',
      primaryRunes: ['Presence of Mind', 'Legend: Bloodline', 'Cut Down'],
      secondaryTree: 'Inspiration',
      secondaryRunes: ['Magical Footwear', 'Biscuit Delivery'],
      shards: ['Attack Speed', 'Adaptive Force', 'Scaling Health'],
    },
    spells: [
      { name: 'Flash', spellKey: 'SummonerFlash' },
      { name: 'Barrier', spellKey: 'SummonerBarrier' },
    ],
    skillPriority: ['Q', 'W', 'E'],
    skillOrder15Or18: ['Q', 'W', 'E', 'Q', 'Q', 'R', 'Q', 'W', 'Q', 'W', 'R', 'W', 'W', 'E', 'E', 'R', 'E', 'E'],
    counters: ['Draven', 'Tristana', 'Twitch'],
    strongAgainst: ['Smolder', 'Aphelios', 'Sivir'],
    tipsAr: [
      'استخدم الرشاش (Q1) عشان تشتري سرعة هجوم ومواجهة فردية، واقلب على الصواريخ (Q2) لما القتال جماعي يبدأ أو تبقى بعيد.',
      'ارمي القواطع (E) تحت رجلين أي حد ياخد تقييد من السبورت بتاعك عشان تحبسه 3 ثواني كاملة.',
      'أول قتل أو مساعدة في الفايت بتفعل السلبية (هيّا نتحمس) — لحظتها امشي واقتل الباقي بسرعة!'
    ],
    tipsEn: [
      'Swap between Minigun for single-target DPS and Rockets for AoE range.',
      'Chain Flame Chompers (E) onto allied CC for guaranteed lockdowns.',
      'Abuse Get Excited! passive resets to clean up teamfights.'
    ],
    creatorCredit: 'Zoser (جوسر)'
  },
  {
    id: 'lol-ahri',
    game: 'lol-pc',
    champion: 'Ahri',
    championKey: 'Ahri',
    titleAr: 'آهري - تحكم في الميد ورومينج سريع',
    titleEn: 'Ahri - Tempo Pick & Roam Mage',
    lane: 'mid',
    tier: 'S',
    winRate: '51.9%',
    pickRate: '11.2%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Doran\'s Ring', nameAr: 'خاتم دوران', itemId: '1056' },
      { name: 'Health Potion', nameAr: 'ترياق صحة', itemId: '2003' },
    ],
    coreItems: [
      { name: 'Malignance', nameAr: 'الخبث', itemId: '3118', tag: '1st' },
      { name: 'Horizon Focus', nameAr: 'تركيز الأفق', itemId: '4628', tag: '2nd' },
      { name: 'Rabadon\'s Deathcap', nameAr: 'قبعة موت رابادون', itemId: '3089', tag: '3rd' },
      { name: 'Zhonya\'s Hourglass', nameAr: 'ساعة زونيا الرملية', itemId: '3157', tag: '4th' },
      { name: 'Cryptbloom', nameAr: 'ازدهار السرداب', itemId: '3137', tag: '5th' },
    ],
    boots: { name: 'Ionian Boots of Lucidity', nameAr: 'حذاء الوعي الأيوني', itemId: '3158' },
    situationalItems: [
      { name: 'Banshee\'s Veil', nameAr: 'حجاب بانشي', itemId: '3102' },
      { name: 'Shadowflame', nameAr: 'لهيب الأشباح', itemId: '4645' },
    ],
    runes: {
      keystone: 'Electrocute',
      keystoneAr: 'إليكتروكيوت',
      primaryTree: 'Domination',
      primaryRunes: ['Taste of Blood', 'Eyeball Collector', 'Ultimate Hunter'],
      secondaryTree: 'Sorcery',
      secondaryRunes: ['Manaflow Band', 'Transcendence'],
      shards: ['Attack Speed', 'Adaptive Force', 'Scaling Health'],
    },
    spells: [
      { name: 'Flash', spellKey: 'SummonerFlash' },
      { name: 'Teleport', spellKey: 'SummonerTeleport' },
    ],
    skillPriority: ['Q', 'W', 'E'],
    skillOrder15Or18: ['Q', 'W', 'E', 'Q', 'Q', 'R', 'Q', 'W', 'Q', 'W', 'R', 'W', 'W', 'E', 'E', 'R', 'E', 'E'],
    counters: ['Yasuo', 'Viktor', 'Syndra'],
    strongAgainst: ['Zed', 'Akali', 'Lux'],
    tipsAr: [
      'متبدأش الكومبو بـ E لو الخصم مركز؛ ادخل بـ R1 واضرب W عشان تشوف هيروح فين وبعدين ارمي فتنة (E).',
      'تريكة E + وميض بتلغي الأنيميشن وبتفاجئ الخصم من غير ما يلحق يعمل تفادي.',
      'بعد الخبث، كل الموجة بتتمسح بـ Q واحدة، فزق الموجة وانزل تحرك للبوت لين.'
    ],
    tipsEn: [
      'Use R1 + W to force movement before committing Charm (E).',
      'Buffer E -> Flash to hide the cast animation.',
      'Shove waves with Q and roam bot whenever R is up.'
    ],
    creatorCredit: 'Stiorg'
  },
  {
    id: 'lol-aatrox',
    game: 'lol-pc',
    champion: 'Aatrox',
    championKey: 'Aatrox',
    titleAr: 'أتروكس - وحش التوب لين والهيل اللانهائي',
    titleEn: 'Aatrox - Bruiser Drain-Tank Top',
    lane: 'top',
    tier: 'S+',
    winRate: '52.3%',
    pickRate: '13.8%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Doran\'s Blade', nameAr: 'خنجر دوران', itemId: '1055' },
    ],
    coreItems: [
      { name: 'Eclipse', nameAr: 'الكسوف', itemId: '6692', tag: '1st' },
      { name: 'Sundered Sky', nameAr: 'السماء المتكسرة', itemId: '6610', tag: '2nd' },
      { name: 'Sterak\'s Gage', nameAr: 'قفاز ستيراك', itemId: '3053', tag: '3rd' },
      { name: 'Death\'s Dance', nameAr: 'رقصة الموت', itemId: '6333', tag: '4th' },
      { name: 'Spirit Visage', nameAr: 'وجه الروح', itemId: '3065', tag: '5th' },
    ],
    boots: { name: 'Plated Steelcaps', nameAr: 'الحذاء الفولاذي المصفّح', itemId: '3047' },
    situationalItems: [
      { name: 'Maw of Malmortius', nameAr: 'فم مالمورتيوس', itemId: '3156' },
      { name: 'Serylda\'s Grudge', nameAr: 'ضغينة سيريلدا', itemId: '6694' },
    ],
    runes: {
      keystone: 'Conqueror',
      keystoneAr: 'كونكرر',
      primaryTree: 'Precision',
      primaryRunes: ['Triumph', 'Legend: Alacrity', 'Last Stand'],
      secondaryTree: 'Resolve',
      secondaryRunes: ['Bone Plating', 'Revitalize'],
      shards: ['Adaptive Force', 'Adaptive Force', 'Scaling Health'],
    },
    spells: [
      { name: 'Flash', spellKey: 'SummonerFlash' },
      { name: 'Teleport', spellKey: 'SummonerTeleport' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['Q', 'E', 'W', 'Q', 'Q', 'R', 'Q', 'E', 'Q', 'E', 'R', 'E', 'E', 'W', 'W', 'R', 'W', 'W'],
    counters: ['Irelia', 'Fiora', 'Kled'],
    strongAgainst: ['Sion', 'Mordekaiser', 'Ornn'],
    tipsAr: [
      'متلعبش هجومي قبل ليفل 4؛ أتروكس بيبقى وحش من ليفل 4 وطالع لما استعداد الـ Q يقل.',
      'دايماً استخدم الـ E أثناء الـ Q1 أو Q2 عشان تضبط طرف السيف (نقطة الضربة المثالية) على الخصم.',
      'لو معاك R شغال، الضربة الأولى بـ السماء الممزقة بتهيلك نص الصحة حرفياً.'
    ],
    tipsEn: [
      'Play safe until Level 4 when Q cooldown drops significantly.',
      'Always use E mid-Q cast to land Sweetspots reliably.',
      'Combine R healing amp with Sundered Sky procs in teamfights.'
    ],
    creatorCredit: '1000E (ألفي)'
  },
  {
    id: 'lol-viego',
    game: 'lol-pc',
    champion: 'Viego',
    championKey: 'Viego',
    titleAr: 'فيجو - جانجل ريسيت وتقليب الفايت',
    titleEn: 'Viego - Reset Carry Jungler',
    lane: 'jungle',
    tier: 'S',
    winRate: '51.4%',
    pickRate: '14.9%',
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    startingItems: [
      { name: 'Gustwalker Hatchling', nameAr: 'فرخ محارب الرياح', itemId: '1102' },
    ],
    coreItems: [
      { name: 'Kraken Slayer', nameAr: 'قاتل الكراكن', itemId: '6672', tag: '1st' },
      { name: 'Sundered Sky', nameAr: 'السماء المتكسرة', itemId: '6610', tag: '2nd' },
      { name: 'Sterak\'s Gage', nameAr: 'قفاز ستيراك', itemId: '3053', tag: '3rd' },
      { name: 'Death\'s Dance', nameAr: 'رقصة الموت', itemId: '6333', tag: '4th' },
      { name: 'Guardian Angel', nameAr: 'الملاك الحارس', itemId: '3026', tag: '5th' },
    ],
    boots: { name: 'Plated Steelcaps', nameAr: 'الحذاء الفولاذي المصفّح', itemId: '3047' },
    situationalItems: [
      { name: 'Wit\'s End', nameAr: 'الموقف الحرج', itemId: '3091' },
      { name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', itemId: '3153' },
    ],
    runes: {
      keystone: 'Conqueror',
      keystoneAr: 'كونكرر',
      primaryTree: 'Precision',
      primaryRunes: ['Triumph', 'Legend: Alacrity', 'Coup de Grace'],
      secondaryTree: 'Inspiration',
      secondaryRunes: ['Magical Footwear', 'Cosmic Insight'],
      shards: ['Attack Speed', 'Adaptive Force', 'Scaling Health'],
    },
    spells: [
      { name: 'Smite', spellKey: 'SummonerSmite' },
      { name: 'Flash', spellKey: 'SummonerFlash' },
    ],
    skillPriority: ['Q', 'E', 'W'],
    skillOrder15Or18: ['Q', 'W', 'E', 'Q', 'Q', 'R', 'Q', 'E', 'Q', 'E', 'R', 'E', 'E', 'W', 'W', 'R', 'W', 'W'],
    counters: ['Rammus', 'Kindred', 'Rek\'Sai'],
    strongAgainst: ['Karthus', 'Master Yi', 'Kayn'],
    tipsAr: [
      'متخشش الفايت أول واحد؛ استنى التانك يفتح وخد أول إعادة تفعيل على الروح عشان تبقى غير قابلة للاستهداف وتاخد شفاء.',
      'وانت بتشحن W تقدر ترمي الـ E على الحيطة عشان تختفي وتفاجئ الخصم بالتجميد.',
      'لو خدت روح بطل سكويشي، اضرب السكيلز بتاعته بسرعة واضغط R فوراً تهرب أو تنفذ.'
    ],
    tipsEn: [
      'Play like an assassin for your first reset; don\'t frontline first.',
      'Cast E onto terrain while charging W to ambush from camouflage.',
      'Dump basic abilities of possessed champions quickly before R-ing out.'
    ],
    creatorCredit: 'Zoser (جوسر)'
  },
  {
    id: 'lol-thresh',
    game: 'lol-pc',
    champion: 'Thresh',
    championKey: 'Thresh',
    titleAr: 'ثريش - سبورت كونترول وبيكميكر',
    titleEn: 'Thresh - Lantern & Hook Control',
    lane: 'support',
    tier: 'S',
    winRate: '51.7%',
    pickRate: '10.6%',
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    startingItems: [
      { name: 'World Atlas', nameAr: 'أطلس العالم', itemId: '3865' },
    ],
    coreItems: [
      { name: 'Locket of the Iron Solari', nameAr: 'قلادة سولاري الحديدي', itemId: '3190', tag: '1st' },
      { name: 'Zeke\'s Convergence', nameAr: 'تحالف زيكي', itemId: '3050', tag: '2nd' },
      { name: 'Knight\'s Vow', nameAr: 'عهد الفارس', itemId: '3109', tag: '3rd' },
      { name: 'Thornmail', nameAr: 'الدرع الشوكي', itemId: '3075', tag: '4th' },
      { name: 'Frozen Heart', nameAr: 'القلب المتجمد', itemId: '3110', tag: '5th' },
    ],
    boots: { name: 'Boots of Swiftness', nameAr: 'حذاء العجلة', itemId: '3009' },
    situationalItems: [
      { name: 'Mikael\'s Blessing', nameAr: 'بركة مايكل', itemId: '3222' },
    ],
    runes: {
      keystone: 'Aftershock',
      keystoneAr: 'أفترشوك',
      primaryTree: 'Resolve',
      primaryRunes: ['Font of Life', 'Bone Plating', 'Overgrowth'],
      secondaryTree: 'Inspiration',
      secondaryRunes: ['Hextech Flashtraption', 'Biscuit Delivery'],
      shards: ['Ability Haste', 'Adaptive Force', 'Health'],
    },
    spells: [
      { name: 'Flash', spellKey: 'SummonerFlash' },
      { name: 'Ignite', spellKey: 'SummonerDot' },
    ],
    skillPriority: ['Q', 'W', 'E'],
    skillOrder15Or18: ['E', 'Q', 'W', 'Q', 'Q', 'R', 'Q', 'W', 'Q', 'W', 'R', 'W', 'W', 'E', 'E', 'R', 'E', 'E'],
    counters: ['Morgana', 'Zyra', 'Heimerdinger'],
    strongAgainst: ['Leona', 'Nautilus', 'Samira'],
    tipsAr: [
      'اضرب E الأول وبعدين Q من قريب لو تقدر، عشان الإبطاء بتاع E يضمنلك الهوك 100%.',
      'لو الجانجلر بيهرب أو داخل، ارميله W في طريق حركته مش فوق دماغه بالظبط.',
      'متجمعش كل الأرواح تحت التور لو هتاخد استنزاف تقيل؛ ارمي W يلمهم لك ببلاش!'
    ],
    tipsEn: [
      'Lead with Flay (E) slow into guaranteed Hook (Q) at close range.',
      'Throw Lantern ahead of your teammate\'s path, not behind them.',
      'Use Lantern (W) to safely collect distant Souls.'
    ]
  }
];

export const PRO_TRICKS: TrickEntry[] = [
  {
    id: 'trick-insec',
    game: 'lol-pc',
    titleAr: 'تريكة Insec Kick السريعة (Lee Sin)',
    titleEn: 'Fast Insec Kick (Ward Hop + R-Flash)',
    categoryAr: 'ميكانيكس أبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Lee Sin',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'اضرب Q1 على الهدف اللي عايز ترجّعه لتيمك.',
      'نفذ Q2 ولحظة ما توصل للخصم، حط Ward وراه واضغط W عليه فوراً.',
      'أو الأسرع: اضغط R على الخصم الأول وبعدين اعمل Flash وراه في نص الـ Cast (R-Flash) عشان ميلحقش يهرب بفلاش!'
    ],
    stepsEn: [
      'Land Q1 on the priority target.',
      'Take Q2 and Ward-Hop behind them, OR cast R first and immediately Flash behind them mid-animation (R-Flash).',
      'R-Flash gives zero reaction window because the kick angle updates to your post-Flash position.'
    ],
    proNoteAr: 'لو استخدمت R الأول وبعدين Flash، الخصم مستحيل يعملك Dodge بفلاش لأنه بيكون متثبت في بداية الأنيميشن!',
    proNoteEn: 'Inputting R before Flash eliminates enemy reaction time.',
    creatorCredit: 'Arab LoL / EXE'
  },
  {
    id: 'trick-ahri-eflash',
    game: 'lol-pc',
    titleAr: 'إلغاء أنيميشن الـ Charm (E + Flash Buffer)',
    titleEn: 'Ahri E + Flash Animation Cancel',
    categoryAr: 'كومبوهات الفلاش',
    categoryEn: 'Flash Buffers',
    subject: 'Ahri',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'وجه الماوس على مكان الخصم واضغط E.',
      'في نفس اللحظة (بعد 0.05 ثانية) اضغط Flash لقدام أو بالورب.',
      'الـ Charm هتطلع من مكانك الجديد بعد الفلاش فوراً ومفاجئة جداً.'
    ],
    stepsEn: [
      'Aim cursor at the target and press E.',
      'Immediately press Flash toward your target.',
      'The Charm projectile fires from your new Flash location with almost zero wind-up.'
    ],
    proNoteAr: 'نفس الفكرة بتشتغل مع Lux Q+Flash و Amumu R+Flash و Shen E+Flash.',
    proNoteEn: 'Same buffer principle applies to Lux Q+Flash and Shen E+Flash.',
    creatorCredit: 'Stiorg'
  },
  {
    id: 'trick-wave-freeze',
    game: 'lol-pc',
    titleAr: 'إزاي تعمل Wave Freeze صح وتخنق خصمك في اللين',
    titleEn: 'Wave Freezing (4-Caster Rule)',
    categoryAr: 'إدارة المينيونز',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'عشان تثبّت الويف قدام التور بتاعك، سيب 3 إلى 4 Caster Minions للخصم عايشين برا مدى التور.',
      'خد الـ Last Hit بس (متضربش المينيونز وهي مليانة) عشان الويف ميتحركش.',
      'كده خصمك هيضطر يتقدم للـ CS ويبقى فريسة سهلة للجانجلر بتاعك!'
    ],
    stepsEn: [
      'Keep 3 to 4 enemy caster minions alive just outside your tower range.',
      'Only take last-hits to prevent pushing the wave back.',
      'Force the enemy laner to overextend for farm and XP.'
    ],
    proNoteAr: 'تجنب تعمل Freeze لو خصمك عمل Roam في الميد أو التنين، ساعتها ازق الويف بسرعة وخد Plates.',
    proNoteEn: 'Break the freeze and hard-shove if your opponent leaves lane to roam.',
    creatorCredit: 'مدرسة الزنيق / Arab LoL'
  },
  {
    id: 'trick-yasuo-keyblade',
    game: 'lol-pc',
    titleAr: 'كومبو Keyblade لياسو (Airblade + Beyblade)',
    titleEn: 'Yasuo Keyblade Combo',
    categoryAr: 'ميكانيكس متقدمة',
    categoryEn: 'Advanced Tech',
    subject: 'Yasuo',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'جهّز Tornado (Q3) واعمل E+Q3 على الخصم أو مينيون وبعدين Flash فوراً فوق الخصم (Beyblade).',
      'أول ما الخصم يطير في الهوا، اعمل Auto Attack سريع.',
      'اعمل E+Q على مينيون تاني أو على الخصم نفسه واضغط R في نفس اللحظة (Airblade) عشان الـ Q تضرب مع الألت!'
    ],
    stepsEn: [
      'Charge Q3, cast E+Q3 and Flash onto the target (Beyblade).',
      'Sneak in 1 auto attack while they are airborne.',
      'Cast E+Q immediately into R (Airblade) to stack an extra Q on landing.'
    ],
    proNoteAr: 'محتاج على الأقل 1.33s Cooldown على الـ Q عشان تلحق تضرب الـ Airblade قبل ما الخصم ينزل الأرض.',
    proNoteEn: 'Requires ~1.33s Q cooldown (Attack Speed boots + 1 AS item).',
    creatorCredit: 'Zoser (جوسر)'
  },
  {
    id: 'trick-vision-wards',
    game: 'lol-pc',
    titleAr: 'أساسيات الـ Vision والـ Control Wards (إزاي متموتش من الجانجلر)',
    titleEn: 'Jungle Tracking & Control Ward Placement',
    categoryAr: 'شرح اللعبة (Macro)',
    categoryEn: 'Game Fundamentals',
    subject: 'LoL Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'الدقيقة 3:15 هي وقت وصول أغلب الجانجلرز للـ Scuttle Crab؛ حط Ward في النهر عند الدقيقة 2:55 عشان تشوف تحركه.',
      'لو معاك 75 Gold زيادة في الـ Base، اشتري Control Ward وحطها في Pixel Brush أو Tri-Brush.',
      'بص على الميني ماب كل 3 إلى 4 ثواني (بعد كل Last Hit) عشان متتغفلش.'
    ],
    stepsEn: [
      'Ward the river around 2:55 to spot junglers contesting the 3:30 Scuttle Crab.',
      'Always buy a 75g Control Ward on recalls when you have spare gold.',
      'Check the minimap every 3–4 seconds between last-hits.'
    ],
    proNoteAr: 'الفرق بين الجولد والدايموند مش في الميكانيكس بس — في تتبع مكان الجانجلر وتفادي الجانكات المجانية.',
    proNoteEn: 'Tracking the enemy jungler saves more games than mechanical outplays.',
  },
  {
    id: 'trick-wr-objectives',
    game: 'wild-rift',
    titleAr: 'أولوية الـ Objectives في وايلد ريفت (Dragon vs Herald)',
    titleEn: 'Wild Rift Objective Priority (Dragon vs Herald)',
    categoryAr: 'شرح وايلد ريفت',
    categoryEn: 'Wild Rift Macro',
    subject: 'Wild Rift Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'أول Herald بيساعدك تكسر أول تور وتاخد Turret Plates بفلوس كتير بدري.',
      'دايماً اعمل Push للين بتاعك قبل ما الـ Dragon يطلع بـ 20 ثانية عشان تتحرك مع التيم الأول.',
      'متعملش فايت 4v5 لو الـ Smite بتاع الجانجلر مش جاهز.'
    ],
    stepsEn: [
      'Prioritize first Herald to crack outer mid/side plates and accelerate gold.',
      'Shove waves 20 seconds before Dragon/Baron spawns to secure river vision first.',
      'Never force a 50/50 objective flip without your jungler\'s Smite.'
    ],
    proNoteAr: 'في وايلد ريفت الماب أصغر وأسرع، فخسارة برج الميد بتفتح الجانجل بتاعك كله للخصم.',
    proNoteEn: 'Mid outer tower is the most important early structure in Wild Rift.',
  },
  {
    id: 'trick-samira-eq',
    game: 'lol-pc',
    titleAr: 'كومبو ساميرا السريع',
    titleEn: 'Samira Quick EQ',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Samira',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: ['استخدمي E على خصم قريب، ثم Q فور الوصول لتجميع ضرر سريع.'],
    stepsEn: ['Cast E onto a nearby target, then Q immediately on arrival for a quick damage burst.'],
    proNoteAr: 'استخدميه لتسريع تكديس أسلوب ساميرا قبل تفعيل R.',
    proNoteEn: 'Use it to build Samira’s style rank before activating R.',
  },
  {
    id: 'trick-samira-rank-s',
    game: 'lol-pc',
    titleAr: 'رفع رتبة أسلوب ساميرا بسرعة',
    titleEn: 'Samira Fast Style Stack',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Samira',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: ['ابدئي بهجمة أساسية، فعّلي W لتفادي المقذوفات، استخدمي E للعبور خلال الخصم، ثم Q وهجمة أساسية قبل R.'],
    stepsEn: ['Start with an auto, use W to block projectiles, dash through with E, then Q and an auto before R.'],
    proNoteAr: 'بدّلي بين الهجمات والمهارات لتجميع رتب الأسلوب؛ رتبة S تفتح الألت.',
    proNoteEn: 'Alternate attacks and abilities to reach S style and unlock the ultimate.',
  },
  {
    id: 'trick-aatrox-ew',
    game: 'lol-pc',
    titleAr: 'تثبيت الخصم بسلسلة Aatrox E وW',
    titleEn: 'Aatrox EW Catch',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Aatrox',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: ['استخدمي E لإعادة ضبط موقعك ثم أطلقي W باتجاه الخصم لتسهيل إصابة Q ومتابعة السلسلة.'],
    stepsEn: ['Use E to reposition, then cast W toward the target to set up your Q follow-up.'],
    proNoteAr: 'استخدمي E لضبط زاوية W أو حافة Q؛ توقيت السحب يعتمد على مكان الخصم.',
    proNoteEn: 'Use E to adjust W or Q sweet-spot angles; the pull timing depends on target position.',
  },
];
