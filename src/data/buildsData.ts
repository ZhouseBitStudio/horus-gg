import type { MobaBuild, TrickEntry } from '../types';
import { LOL_PC_CONTROL_TRICKS } from './lolPcControlTricks';
import runeDisplayAndBuildOverrides from './runeDisplayAndBuildOverrides.json';

const MOBA_BUILDS_SOURCE: MobaBuild[] = [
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
    titleAr: 'ثريش - تحكم في السبورت وصانع ألعاب',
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

export const MOBA_BUILDS: MobaBuild[] = MOBA_BUILDS_SOURCE.map((build) => {
  const runeReplacements = runeDisplayAndBuildOverrides.buildRuneReplacements[build.id as keyof typeof runeDisplayAndBuildOverrides.buildRuneReplacements];
  const shards = runeDisplayAndBuildOverrides.buildShards[build.id as keyof typeof runeDisplayAndBuildOverrides.buildShards];
  if (!runeReplacements && !shards) return build;
  return {
    ...build,
    runes: {
      ...build.runes,
      primaryRunes: build.runes.primaryRunes.map((name) => runeReplacements?.[name as keyof typeof runeReplacements] || name),
      secondaryRunes: build.runes.secondaryRunes.map((name) => runeReplacements?.[name as keyof typeof runeReplacements] || name),
      ...(shards ? { shards: [...shards] } : {}),
    },
  };
});

export function getChampionStatShards(tags: string[]): string[] {
  const role = ['Marksman', 'Assassin', 'Mage', 'Tank', 'Support', 'Fighter'].find((candidate) => tags.includes(candidate)) || 'Fighter';
  return [...runeDisplayAndBuildOverrides.defaultShardsByRole[role as keyof typeof runeDisplayAndBuildOverrides.defaultShardsByRole]];
}

export function getStatShardLabel(index: number, lang: 'ar' | 'en'): string {
  const label = runeDisplayAndBuildOverrides.shardLabels[index];
  return label?.[lang] || '';
}

export function getStatShardName(name: string, lang: 'ar' | 'en'): string {
  // Shard values arrive either as display names ("Adaptive Force", from
  // curated builds) or as choice keys ("adaptiveForce", from the default
  // role shards) — resolve both to the same label instead of showing the
  // raw key.
  const choices = runeDisplayAndBuildOverrides.shardChoices;
  if (name in choices) return choices[name as keyof typeof choices][lang];
  const aliasKey = name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase() as keyof typeof runeDisplayAndBuildOverrides.shardAliases;
  const choiceKey = runeDisplayAndBuildOverrides.shardAliases[aliasKey];
  if (!choiceKey) return name;
  return choices[choiceKey as keyof typeof choices][lang];
}

export const PRO_TRICKS: TrickEntry[] = [
  {
    id: 'trick-true-damage-guide',
    game: 'lol-pc',
    titleAr: 'ما هو الضرر الحقيقي (True Damage) وأين تجده؟',
    titleEn: 'What is True Damage & Where to Find It?',
    categoryAr: 'ميكانيكس اللعبة',
    categoryEn: 'Game Mechanics',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'يظهر باللون الأبيض، ويمر مباشرة فوق الدروع (Armor) ومقاومة السحر (MR) بدون أي نقصان — الشيء الوحيد الذي يصدّه هو زيادة الصحة (HP) أو الدروع البيضاء.',
      'أبرز الأبطال الذين يمتلكونه: Vayne (كل 3 ضربات)، Camille (الضربة الثانية Q2)، Fiora، Darius، Garen، Sett، Vel\'Koz، Ahri، وMaster Yi.',
      'في الخريطة والتعويذات: Ignite وSmite ووحش الـ Red Buff يعطونك ضرراً حقيقياً إضافياً.'
    ],
    stepsEn: [
      'Appears in white numbers and completely ignores Armor and Magic Resist — only Health and Shields can absorb it.',
      'Key True Damage champions: Vayne, Camille, Fiora, Darius, Garen, Sett, Vel\'Koz, Ahri, and Master Yi.',
      'Map & spell sources: Ignite, Smite, and Red Buff burn.'
    ],
    proNoteAr: 'ضد Vayne وCamille وFiora لا تكدس Armor فقط — اشترِ صحة (HP) مع Frozen Heart لتبطئ سرعة ضرباتهم.',
    proNoteEn: 'Against Vayne, Camille, or Fiora, build Health + Attack Speed slows (Frozen Heart) instead of stacking pure Armor.',
    creatorCredit: 'HORUS GG Academy',
    champNotes: {
      Vayne: { ar: 'تضرب True Damage بنسبة من صحة الخصم القصوى كل 3 ضربات (W — Silver Bolts).', en: 'Deals % max HP True Damage every 3rd attack via W (Silver Bolts).' },
      Camille: { ar: 'الضربة الثانية من Q (Precision Protocol) تتحول بالكامل إلى True Damage.', en: 'Second Q cast (Precision Protocol) converts damage into pure True Damage.' },
      Fiora: { ar: 'نقاط الضعف (Passive) والألتميت (R) تضرب True Damage بنسبة من صحة الخصم القصوى.', en: 'Passive Vitals and R deal % max HP True Damage.' },
      Darius: { ar: 'الألتميت (R — Noxian Guillotine) يضرب True Damage ويتضاعف مع تراكم النزيف.', en: 'R (Noxian Guillotine) deals massive True Damage scaling with passive stacks.' },
      Garen: { ar: 'الألتميت (R — Demacian Justice) يضرب True Damage بنسبة من صحة الخصم المفقودة.', en: 'R (Demacian Justice) executes with missing-HP True Damage.' },
      Sett: { ar: 'منتصف ضربة W (Haymaker) يضرب True Damage ضخماً يتجاهل الدروع.', en: 'Center line of W (Haymaker) deals heavy True Damage.' },
      Velkoz: { ar: 'تراكم 3 علامات الـ Passive يفجر True Damage إضافياً، والألتميت يتحول لـ True Damage.', en: '3-stack Passive procs True Damage and makes R deal True Damage.' },
      Ahri: { ar: 'كرة Q في طريق العودة تضرب True Damage خالصاً.', en: 'Returning orb of Q deals pure True Damage.' },
      MasterYi: { ar: 'تفعيل E (Wuju Style) يضيف True Damage ثابتاً على كل ضربة عادية.', en: 'Active E (Wuju Style) adds bonus True Damage to every basic attack.' },
    }
  },
  {
    id: 'trick-tank-shredders-guide',
    game: 'lol-pc',
    titleAr: 'أقوى الأدوات والأبطال لكسر التانكات (Tank Shredders)',
    titleEn: 'Best Items & Champions to Melt Tanks',
    categoryAr: 'مضادات التانكات',
    categoryEn: 'Counter Building',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'للرماة (ADC) ضد Ornn وMalphite وDr. Mundo: اجمع بين Lord Dominik\'s Regards (اختراق دروع) وBlade of the Ruined King (ضرر بنسبة من الدم).',
      'للمقاتلين (Fighters): أداة Black Cleaver تكسر 30% من دروع التانك لكي يضربه فريقك كله بقوة أعلى.',
      'للسحرة (Mages): Liandry\'s Torment + Void Staff — وأقوى أبطال لكسر التانكات هم Vayne وFiora وGwen وBrand وKog\'Maw وTrundle وVarus.'
    ],
    stepsEn: [
      'ADCs vs Ornn, Malphite, Dr. Mundo: pair Lord Dominik\'s Regards (% Armor Pen) with Blade of the Ruined King (% HP damage).',
      'Fighters: Black Cleaver shreds 30% Armor for your entire team.',
      'Mages: Liandry\'s Torment + Void Staff. Top tank-shredding champions: Vayne, Fiora, Gwen, Brand, Kog\'Maw, Trundle, and Varus.'
    ],
    proNoteAr: 'لو فريقك كله ضرر جسدي (AD) ضد Malphite، وجود Black Cleaver مع بطل ضرر سحري أو حقيقي مثل Brand أو Gwen يحسم المواجهة.',
    proNoteEn: 'If your team is heavy AD into Malphite, combine Black Cleaver with magic/true damage carries like Brand or Gwen.',
    creatorCredit: 'HORUS GG Academy',
    champNotes: {
      Vayne: { ar: 'تكسر أي تانك بفضل % Max HP True Damage على W.', en: 'Melts any tank via % max HP True Damage on W.' },
      Fiora: { ar: 'تكسر التانكات في الـ 1v1 بنقاط الضعف والـ True Damage.', en: 'Shreds tanks in 1v1s with % max HP Vital True Damage.' },
      Gwen: { ar: 'تجمع بين الضرر السحري والـ True Damage (وسط Q) وضرر بنسبة من الصحة.', en: 'Blends % HP magic damage with True Damage in Q center.' },
      Brand: { ar: 'الـ Passive تحرق بنسبة من صحة التانكات القصوى وتتضاعف مع Liandry\'s.', en: 'Passive % max HP burn melts tanks alongside Liandry\'s.' },
      KogMaw: { ar: 'مهارة W تضيف ضرراً سحرياً بنسبة من صحة الخصم من مدى بعيد.', en: 'W adds % max HP magic damage at long range.' },
      Trundle: { ar: 'الألتميت (R) يسرق 40% من دروع ومقاومة التانك فوراً!', en: 'R steals 40% of the enemy tank\'s Armor and Magic Resist.' },
      Varus: { ar: 'يفجر علامات W (Blight) بضرر سحري بنسبة من صحة الخصم القصوى.', en: 'Detonates W Blight stacks for % max HP magic burst.' },
    }
  },
  {
    id: 'trick-anti-heal-timing',
    game: 'lol-pc',
    titleAr: 'متى وكيف توقف الشفاء العالي (Anti-Heal)',
    titleEn: 'When to Buy Anti-Heal (Grievous Wounds)',
    categoryAr: 'مضادات الشفاء',
    categoryEn: 'Counter Building',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'لا تنتظر نهاية الجيم! اشترِ قطعة الـ 800 ذهب المبكرة فقط: Executioner\'s Calling (للـ AD) أو Oblivion Orb (للـ AP) أو Bramble Vest (للتانك).',
      'أولوية فورية ضد أبطال الشفاء: Aatrox وSoraka وVladimir وWarwick وDr. Mundo وSylas وBriar.',
      'تعويذة Ignite تمنحك 40% Anti-Heal مجاناً في قتالات اللين المبكرة.'
    ],
    stepsEn: [
      'Grab the 800g early component (Executioner\'s Calling, Oblivion Orb, or Bramble Vest) and finish the full item later.',
      'Essential vs heavy healing: Aatrox, Soraka, Vladimir, Warwick, Dr. Mundo, Sylas, and Briar.',
      'Ignite gives free 40% healing reduction in early skirmishes.'
    ],
    proNoteAr: 'القطعة الرخيصة (800g) تعطيك نفس نسبة تقليل الشفاء (40%) فوراً بدون أن تؤخر باقي أدواتك الأساسية.',
    proNoteEn: 'The 800g component already gives the full 40% healing cut without delaying your core spikes.',
    creatorCredit: 'HORUS GG Academy',
    champNotes: {
      Aatrox: { ar: 'يشفي نفسه من كل ضرر مهاراته خاصة مع الـ R — يحتاج Anti-Heal مبكراً.', en: 'Heals massively off ability damage during R — buy Anti-Heal early.' },
      Soraka: { ar: 'تشفي فريقها باستمرار بـ W وR — تقليل الشفاء يضعف تأثيرها فوراً.', en: 'Sustains her whole team with W and R — Grievous Wounds cuts her output.' },
      Vladimir: { ar: 'يستعيد صحة ضخمة من Q وR في منتصف التيم فايت.', en: 'Drains huge HP from Q and R in teamfights.' },
      Warwick: { ar: 'يشفي نفسه أضعافاً عندما يهبط دمه تحت 50% بـ Passive وQ وR.', en: 'Heals furiously below 50% HP via Passive, Q, and R.' },
      DrMundo: { ar: 'ألتميت R يعيد ملء صحته بسرعة هائلة بدون Anti-Heal.', en: 'R regenerates massive % HP unless reduced by Grievous Wounds.' },
      Sylas: { ar: 'ضربة W (Kingslayer) تمنحه شفاءً مفاجئاً كبيراً عندما يكون دمه منخفضاً.', en: 'W (Kingslayer) gives a huge low-HP heal burst.' },
    }
  },
  {
    id: 'trick-anti-shield-stasis',
    game: 'lol-pc',
    titleAr: 'كيف تكسر الدروع البيضاء (Anti-Shield / Serpent\'s Fang)؟',
    titleEn: 'How to Counter Heavy Shields (Anti-Shielding)',
    categoryAr: 'مضادات الدروع',
    categoryEn: 'Counter Building',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'الدروع البيضاء (Shields) لا تتأثر بـ Anti-Heal — الحل الوحيد لكسرها هو أداة Serpent\'s Fang التي تقتطع حتى 50% من أي درع يأخذه الخصم فور ضربه.',
      'اشترِها فوراً لو فريق الخصم يعتمد على دروع متكررة مثل Lulu وJanna وKarma وSett وShen وTahm Kench.',
      'ممتازة أيضاً ضد أبطال الأدوات الدفاعية الذين يعتمدون على درع Sterak\'s Gage أو Immortal Shieldbow في منتصف القتال.'
    ],
    stepsEn: [
      'White Shields are unaffected by Anti-Heal — Serpent\'s Fang slashes up to 50% of enemy shields on hit.',
      'Must-buy against shield-heavy champions: Lulu, Janna, Karma, Sett, Shen, and Tahm Kench.',
      'Also counters carries relying on Sterak\'s Gage or Immortal Shieldbow lifelines.'
    ],
    proNoteAr: 'ضد Lulu أو Karma مع Hypercarry، أداة Serpent\'s Fang تضيف قيمة ضرر تفوق أي أداة Lethality أخرى.',
    proNoteEn: 'Against Lulu or Karma comps, Serpent\'s Fang outperforms any other Lethality item in teamfights.',
    creatorCredit: 'HORUS GG Academy',
    champNotes: {
      Lulu: { ar: 'تمنح دروعاً بيضاء متكررة بـ E وأماناً للرامي — Serpent\'s Fang تكسر حمايتها.', en: 'Spams E shields on her carry — Serpent\'s Fang cuts them in half.' },
      Janna: { ar: 'درع E يرفع ضرر الرامي ويحميه — تكسيره يحرمها من ميزتها الأساسية.', en: 'E shield grants AD and protection — Serpent\'s Fang shuts it down.' },
      Karma: { ar: 'المهارة المعززة (R+E) تعطي درعاً جماعياً لكل الفريق — Serpent\'s Fang تدمرها.', en: 'Mantra E shields the entire team at once — Serpent\'s Fang shreds it.' },
      Sett: { ar: 'درع W الأبيض الضخم ينهار فوراً أمام Serpent\'s Fang.', en: 'Serpent\'s Fang slashes his massive W shield.' },
      Shen: { ar: 'درع ألتميت R الذي ينقذ حلفاءه يضعف للنصف مع Serpent\'s Fang.', en: 'Cuts the massive R rescue shield on his teammates.' },
    }
  },
  {
    id: 'trick-zhonya-stasis-only',
    game: 'lol-pc',
    titleAr: 'التوقيت الذهبي لـ Zhonya\'s Hourglass (Stasis)',
    titleEn: 'Perfect Zhonya\'s Hourglass (Stasis) Timing',
    categoryAr: 'ميكانيكا الأدوات',
    categoryEn: 'Itemization',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'تمنحك مناعة كاملة لمدة 2.5 ثانية ضد أي ضرر أو CC — وهي الأداة رقم 1 للنجاة من الـ Burst القاتل أمام Zed وKarthus وSyndra وFizz وLissandra.',
      'لا تنتظر أن ينزل دمك لـ 10% ثم تضغطها، بل فعّلها قبل لحظة الضرر القاتل (مثل صوت انفجار R الخاص بـ Zed أو سقوط R الخاص بـ Karthus).',
      'مع Lissandra: ادخل التيم فايت بـ E+W+Q ثم فعّل R على نفسك وبعدها Zhonya\'s لتجميد نفسك 5 ثوانٍ كاملة وإرباك الخصم.'
    ],
    stepsEn: [
      'Grants 2.5s of full invulnerability to dodge lethal burst from Zed, Karthus, Syndra, Fizz, and Lissandra.',
      'Do not press it at 10% HP after taking damage — activate it right before the lethal ability lands (Zed R pop, Karthus R drop).',
      'On Lissandra: engage with E+W+Q, cast self-R, then chain Zhonya\'s for 5 seconds of teamfight invulnerability.'
    ],
    proNoteAr: 'الـ Zhonya\'s تفيد فريقك لتفادي المهارات الحاسمة وشراء وقت لوصول حلفائك، وليس للهروب بعد فوات الأوان.',
    proNoteEn: 'Use Stasis to dodge key ultimates and buy time for cooldowns or teammates.',
    creatorCredit: 'HORUS GG Academy',
    champNotes: {
      Lissandra: { ar: 'تدخل بـ E+W+R لتثبيتك وتفجيرك — وتجمع R على نفسها مع Zhonya\'s لـ 5 ثوانٍ مناعة.', en: 'Engages with E+W+R burst and chains self-R into Zhonya\'s for 5s stasis.' },
      Zed: { ar: 'تفعيل Zhonya\'s قبل انفجار علامة R يلغي ضرر Death Mark بالكامل.', en: 'Stasis right before Death Mark pops completely negates the execute.' },
      Karthus: { ar: 'تفعيل Zhonya\'s في الثانية الثالثة من خط R يمنع ضرر الألتميت تماماً.', en: 'Activate Stasis right as Karthus R channel finishes to take zero damage.' },
      Syndra: { ar: 'فعّلها لحظة بدء طيران كرات R نحوك لتفادي الـ One-Shot.', en: 'Stasis as her R spheres fly toward you to negate the burst.' },
    }
  },
  {
    id: 'trick-pen-vs-lethality',
    game: 'lol-pc',
    titleAr: 'الفرق بين Lethality و% Armor Pen ومتى تختار كل واحدة؟',
    titleEn: 'Flat Lethality vs % Armor Penetration',
    categoryAr: 'ميكانيكا الأدوات',
    categoryEn: 'Itemization',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'الـ Lethality (مثل Youmuu\'s Ghostblade وHubris وOpportunity) تخصم رقماً ثابتاً من الدروع — ممتازة ضد الأبطال ضعاف الدروع (ADC وMage).',
      'النسبة المئوية % Pen (مثل Lord Dominik\'s Regards وSerylda\'s Grudge وVoid Staff) تكسر نسبة من إجمالي الدروع — أقوى بكثير ضد التانكات مثل Malphite وRammus.',
      'بمجرد أن يشتري خصومك أحذية دروع (Plated Steelcaps) أو Zhonya\'s، تصبح أداة الـ % Pen هي الاختيار الأفضل.'
    ],
    stepsEn: [
      'Flat Lethality (Youmuu\'s, Hubris, Opportunity) deletes low-Armor squishies like ADCs and Mages.',
      '% Pen (Lord Dominik\'s, Serylda\'s, Void Staff) scales massively against Armor/MR stackers like Malphite and Rammus.',
      'Once enemies buy Plated Steelcaps or Zhonya\'s, % Pen outperforms flat Lethality.'
    ],
    proNoteAr: 'القاعدة البسيطة: درع الخصم أقل من 100 = Lethality، فوق 120 = % Armor Pen.',
    proNoteEn: 'Simple rule: under 100 Armor = Lethality; over 120 Armor = % Armor Pen.',
    creatorCredit: 'HORUS GG Academy'
  },
  {
    id: 'trick-coach-level2-spike',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #1: الوصول للفل 2 قبل الخصم (Level 2 Spike)',
    titleEn: 'Pro Coaching #1: Hit Level 2 First & Punish',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'في الميد والتوب: تصل لفل 2 بعد قتل أول موجة كاملة + 1 مينيون مقاتل (Melee) من الموجة الثانية. في البوت: أول موجة كاملة + 3 مينيونز Melee من الموجة الثانية.',
      'تقدم للأمام قبل موت المينيون الحاسم مباشرة واضرب الخصم فور تحولك لفل 2 وأنت تملك مهارتين مقابل مهارة واحدة.',
      'أبطال يدمرون اللين بلفل 2: Lucian وNautilus وLeona وDarius وRenekton وDraven.'
    ],
    stepsEn: [
      'Solo lanes hit Level 2 after 1 full wave + 1 melee minion from wave 2. Bot lane hits Level 2 after 1 full wave + 3 melees from wave 2.',
      'Walk up right before that minion dies and immediately trade with 2 abilities vs 1.',
      'Deadliest Level 2 spike champions: Lucian, Nautilus, Leona, Darius, Renekton, and Draven.'
    ],
    proNoteAr: 'لو وصل الخصم لفل 2 قبلك بـ 2 ثانية، تراجع للخلف فوراً ولا تلمس المينيون حتى تتساوى المستويات.',
    proNoteEn: 'If the enemy hits Level 2 first, immediately back off until the wave resets.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-slow-push-dive',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #2: الـ Slow Push وتجميع الموجات قبل الـ Dive',
    titleEn: 'Pro Coaching #2: Slow Push Stacking & Tower Dives',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'لكي تبني موجة ضخمة (2 إلى 3 موجات معاً): خذ Last Hit فقط مع ضربة خفيفة للمينيونز حتى تتجمع قواتك ببطء، ثم ادفعها بسرعة للبرج.',
      'إذا قتلت الخصم أو نفذت Dive والموجة الكبيرة تحت برجه، سيخسر 15 إلى 20 مينيون دفعة واحدة (يعادل قتل بطل ونصف!).',
      'نفس الموجة الكبيرة تعطيك وقتاً مثالياً للعودة للقاعدة (Recall) أو المساعدة في التنين بدون خسارة أي فارم.'
    ],
    stepsEn: [
      'Slow push by last-hitting only so 2-3 waves stack together, then hard-shove the cannon wave into the enemy turret.',
      'Killing or diving the enemy under a huge stacked wave denies 15+ minions in gold and XP.',
      'A stacked crash also gives you a free Recall or Dragon rotation timer.'
    ],
    proNoteAr: 'أفضل وقت للـ Slow Push هو بعد تصفية الموجة أمام برجك — لا تدفع بسرعة في البداية حتى تتراكم الموجتان معاً.',
    proNoteEn: 'Never fast-shove from your own side when you want a big dive or free roam timer — let two waves stack first.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-jungle-tracking',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #3: كيف تعرف مكان الجنجلر في أول 3 دقائق؟',
    titleEn: 'Pro Coaching #3: Early Jungle Tracking (3:15 Rule)',
    categoryAr: 'مراقبة الجنجل',
    categoryEn: 'Jungle',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'راقب الخريطة عند 1:35: المسار الذي يصل متأخراً للين هو الذي ساعد الجنجلر (Leash)، وبالتالي الجنجلر بدأ من تلك الجهة.',
      'معظم الجنجلرز السريعين (مثل Lee Sin وViego وJarvan IV وElise وKha\'Zix) ينهون مسارهم عند 3:15 إلى 3:30 في الجهة المقابلة تماماً.',
      'ضع Ward في النهر عند 2:45 إلى 3:00 في الجهة المتوقعة لإنقاذ نفسك وفريقك من أول جانك.'
    ],
    stepsEn: [
      'Watch which lane arrives late at 1:35 — that tells you which buff the enemy jungler started on.',
      'Fast clear junglers (Lee Sin, Viego, Jarvan IV, Elise, Kha\'Zix) finish their clear on the opposite side around 3:15–3:30.',
      'Drop a defensive river ward around 2:50 on the opposite side to shut down the first gank.'
    ],
    proNoteAr: 'في 80% من المباريات، الجنجلر يظهر في الجهة المعاكسة لبدايته بين الدقيقة 3:15 و3:30 — احترم هذا التوقيت دائماً.',
    proNoteEn: 'Respect the 3:15–3:30 gank window on the opposite side of where the enemy jungler started.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-trading-stance',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #4: الضرب المجاني (Trading Stance)',
    titleEn: 'Pro Coaching #4: Free Trades with Trading Stance',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'عندما يقترب خصمك لأخذ Last Hit على مينيون من فريقك، يكون مجبراً على الوقوف والتركيز في الضربة لثانية واحدة.',
      'قف بجانب المينيون القريب من الموت واضربه بمهارة أو ضربة عادية في نفس لحظة ضربه للمينيون — لن يستطيع الرد عليك!',
      'هذه التقنية هي سر تفوق محترفي Caitlyn وOrianna وSyndra وViktor وEzreal في اللين.'
    ],
    stepsEn: [
      'Stand near your own low-HP minion so you are in range when the enemy steps up to last-hit it.',
      'Hit them with an auto or ability the exact moment they lock into their last-hit animation.',
      'Core laning secret of Caitlyn, Orianna, Syndra, Viktor, and Ezreal players.'
    ],
    proNoteAr: 'اجعل الخصم يدفع ثمن كل Cannon Minion يأخذه — ضربة مجانية واحدة في كل موجة تصنع فرق 400 صحة خلال دقيقتين.',
    proNoteEn: 'Punish every cannon last-hit; one free trade per wave creates a massive HP lead within two minutes.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-cannon-recall',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #5: متى ترجع للقاعدة بدون خسارة ذهب؟ (Recall Timing)',
    titleEn: 'Pro Coaching #5: Perfect Recall Timing & Tempo',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'لا ترجع للقاعدة والموجة متوقفة في المنتصف! ادفع الموجة كاملة لتلمس برج الخصم أولاً ثم ارجع فوراً.',
      'أفضل موجة ترجع بعد دفعها هي موجة الـ Cannon (التي تصل كل 3 موجات) لأن برج الخصم يأخذ وقتاً أطول لقتلها.',
      'عندما ترجع بـ 1100–1300 ذهب وتشتري أداتك وتعود، ستصل للين قبل أن تضيع منك موجة واحدة وتكون أقوى من خصمك.'
    ],
    stepsEn: [
      'Never recall while the wave is stuck mid-lane — crash it into the enemy tower first.',
      'Best recall wave is right after pushing a Cannon wave, since the tower takes longer to clear the cannon minion.',
      'You return with fresh items and full HP before losing a single minion.'
    ],
    proNoteAr: 'شراء قطعة جديدة والعودة للين في الوقت الصح أهم من البقاء في اللين بـ 1400 ذهب في جيبك بلا قوة قتالية!',
    proNoteEn: 'Spending 1300g on a clean reset beats staying in lane with unspent gold and low HP.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-prio-objectives',
    game: 'lol-pc',
    titleAr: 'قاعدة الكوتشينج #6: سر الـ Priority قبل التنين والبارون',
    titleEn: 'Pro Coaching #6: Lane Priority Before Dragon & Baron',
    categoryAr: 'ماكرو الفريق',
    categoryEn: 'Macro',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'قبل ظهور التنين أو البارون بـ 40 ثانية، ادفع موجة الميد والسايد لين أولاً (هذا ما يسميه المحترفون Lane Prio).',
      'دفع الموجة يجبر الخصم على الاختيار: إما تنظيف المينيونز وخسارة التنين، أو ترك الفارم والمجيء متأخراً لقتالكم في النهر المظلم.',
      'بمجرد دفع الموجة، تحرك مع السبورت والجنجلر لوضع Control Ward وتأمين الرؤية قبل الخصم.'
    ],
    stepsEn: [
      'Push mid and adjacent side waves 40 seconds before Dragon or Baron spawns to secure Lane Priority.',
      'Forcing the enemy to answer waves gives your team first move into the river.',
      'Use that priority window with your Support and Jungler to place Control Ward vision first.'
    ],
    proNoteAr: 'معظم الأخطاء في الرانك سببها بدء التنين قبل دفع الميد لين — ادفع الموجة أولاً ثم اذهب للهدف!',
    proNoteEn: 'Always push mid wave before starting Dragon or Baron so the enemy cannot contest for free.',
    creatorCredit: 'HORUS GG Coaching'
  },
  {
    id: 'trick-coach-cheater-recall',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #1: خدعة الـ Cheater Recall في أول 3 دقائق',
    titleEn: 'Challenger Secret #1: The 3-Wave Cheater Recall',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'في الموجة الأولى والثانية: تحكم في اللين واقتل المينيونز أسرع قليلاً من خصمك لتتجمع الموجتان معاً.',
      'عند وصول الموجة الثالثة (Cannon Wave): ادفعها بأقصى سرعة لتصطدم ببرج الخصم، ثم اضغط Recall فوراً.',
      'اشترِ أداة رخيصة قوية (Long Sword أو Dark Seal أو Cull أو Amplifying Tome) وارجع للين بينما الموجة ترتد نحوك بأمان!'
    ],
    stepsEn: [
      'Waves 1 & 2: build a slight push advantage without crashing too early.',
      'Wave 3 (Cannon): hard-shove the stacked wave into the enemy turret and immediately Recall.',
      'Buy an early component (Long Sword, Dark Seal, Cull, or Amplifying Tome) and walk back as the wave bounces toward you.'
    ],
    proNoteAr: 'تسمى "Cheater Recall" لأنك تأخذ أفضلية أداة وصحة كاملة بدون أن تضطر لقتل خصمك أو استخدام Teleport!',
    proNoteEn: 'You gain a permanent item and HP advantage without needing a kill or spending Teleport.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-tethering',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #2: فن الـ Tethering (اللعب على حافة مدى الخصم)',
    titleEn: 'Challenger Secret #2: Tethering & Micro-Spacing',
    categoryAr: 'ميكانيكس اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'بدلاً من الوقوف بعيداً أو الهجوم العشوائي، تحرك ذهاباً وإياباً على الحد الأقصى تماماً لمدى مهارة الخصم الخطيرة.',
      'تقدم خطوة للداخل لإغرائه بضرب مهارته (مثل Q الخاص بـ Blitzcrank أو Thresh أو Lux أو E الخاص بـ Darius) ثم تراجع فوراً في جزء من الثانية.',
      'بمجرد أن يضيع الخصم مهارته الأساسية في الهواء، تصبح السيطرة لك بالكامل لمدة 10–18 ثانية!'
    ],
    stepsEn: [
      'Oscillate right at the maximum range edge of the enemy\'s key threat ability.',
      'Step in briefly to bait out Blitzcrank Q, Thresh Q, Lux Q, or Darius E, then snap back immediately.',
      'Once their key spell whiffs, you own the lane for the entire cooldown window.'
    ],
    proNoteAr: 'حافظ على النقرات القصيرة القريبة من بطلك بالماوس ليكون رد فعلك أسرع دائماً.',
    proNoteEn: 'Keep clicks close to your champion so your directional reversal is instantaneous.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-parallel-bot',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #3: التموضع المتوازي ونظرية المثلث في البوت لين',
    titleEn: 'Challenger Secret #3: Parallel Positioning & Triangle Rule',
    categoryAr: 'دور السبورت والبوت',
    categoryEn: 'Support',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'في البوت لين، يجب أن يتحرك الرامي والسبورت على خط واحد متوازٍ (إذا تقدم السبورت للضغط، يتقدم الرامي معه في نفس المستوى).',
      'إذا وقف السبورت في الأمام وبقي الرامي في الخلف، يصبح السبورت هدفاً سهلاً لقتال 2 ضد 1 بدون أي رد منك.',
      'كوّنا معاً شكل مثلث مع أحد الخصمين بحيث يضربه كلاكما معاً (2v1) بينما يكون شريكه بعيداً عن المدى.'
    ],
    stepsEn: [
      'ADC and Support must move in parallel: when your Support steps up to pressure, step up with them.',
      'If one partner lags behind, the enemy turns every trade into a free 2v1.',
      'Form a triangle around the closest enemy so both of you hit one target while the other enemy is out of range.'
    ],
    proNoteAr: 'مثالية مع ثنائيات الضغط مثل Caitlyn + Lux أو Jinx + Nautilus أو Lucian + Nami.',
    proNoteEn: 'Deadly with duo lanes like Caitlyn + Lux, Jinx + Nautilus, or Lucian + Nami.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-cross-mapping',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #4: الرد العكسي في الخريطة (Cross-Mapping)',
    titleEn: 'Challenger Secret #4: Cross-Mapping Instead of Late Rotations',
    categoryAr: 'ماكرو الفريق',
    categoryEn: 'Macro',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'إذا ظهر الجنجلر الخصم في البوت لين لتنفيذ Dive أو أخذ التنين وأنت في التوب أو الجنجل العلوي — لا تركض متأخراً لقتال خاسر!',
      'رد فوراً في الجهة المعاكسة (Cross-Map): اسرق وحوش جنجله العلوية، أو خذ أبراج التوب (Plates)، أو ابدأ Voidgrubs / Rift Herald.',
      'بهذه الطريقة، كل مكسب يحققه الخصم في جهة تقابله بمكسب مضمون في الجهة الأخرى ولا تتأخر أبداً في الذهب.'
    ],
    stepsEn: [
      'When the enemy jungler commits Bot for a dive or Dragon and you are Top-side, never walk late into a lost fight.',
      'Immediately Cross-Map on the opposite side: steal their Top jungle camps, take Top turret plates, or secure Voidgrubs/Herald.',
      'Guarantee an equal or larger trade whenever the enemy shows across the map.'
    ],
    proNoteAr: 'أسوأ قرار في السولو كيو هو الوصول متأخراً 5 ثوانٍ لمعركة انتهت بالفعل فتخسر التنين وتموت وتخسر التوب!',
    proNoteEn: 'Arriving 5 seconds late to a finished fight costs you both the objective and your side-lane lead.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-cooldown-punish',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #5: استغلال نوافذ الكولداون الطويلة',
    titleEn: 'Challenger Secret #5: Tracking Key Lane Cooldowns',
    categoryAr: 'ميكانيكس اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'أغلب أبطال اللين يعتمدون على مهارة دفاع أو هروب واحدة كولداونها طويل جداً (14 إلى 24 ثانية في بداية الجيم).',
      'أمثلة حاسمة: E الخاص بـ Jax، E الخاص بـ Fizz، W الخاص بـ Zed، W الخاص بـ Yasuo، E الخاص بـ Morgana، وW الخاص بـ Fiora.',
      'بمجرد أن يستخدم الخصم هذه المهارة على المينيونز أو يخطئ بها، هاجمه فوراً بكل قوتك قبل أن تعود!'
    ],
    stepsEn: [
      'Most lane champions rely on one long-cooldown defensive or escape spell (14–24s early).',
      'Watch for Jax E, Fizz E, Zed W, Yasuo W, Morgana E, and Fiora W.',
      'The second they waste it on minions or miss it, take an aggressive trade immediately.'
    ],
    proNoteAr: 'Zed بدون W أو Fizz بدون E في اللين يخسر أي قتال لمدة 16 ثانية كاملة — استغل كل ثانية منها.',
    proNoteEn: 'Zed without W or Fizz without E is completely vulnerable for ~16 seconds — punish immediately.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-fog-hovering',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #6: الضغط النفسي بالاختفاء في الضباب (Fog Hovering)',
    titleEn: 'Challenger Secret #6: Fog of War Pressure After Shoving',
    categoryAr: 'ماكرو الفريق',
    categoryEn: 'Macro',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'بعد أن تدفع موجة الميد لين للبرج، لا تقف مكشوفاً أمام برج الخصم تنتظر الموجة التالية — لأنك بذلك تخبر الخريطة كلها بمكانك.',
      'اختفِ فوراً داخل الأدغال أو النهر (Fog of War) لمدة 4–5 ثوانٍ باتجاه البوت أو التوب، حتى لو لم تذهب للجانك فعلياً!',
      'مجرد اختفائك يجبر لاعبي البوت والتوب للخصم على التراجع وخسارة فارم خوفاً من أبطال مثل Twisted Fate وTalon وAhri وGalio.'
    ],
    stepsEn: [
      'After crashing a mid wave, step out of enemy vision into river/brush instead of standing in front of their tower.',
      'Even if you do not fully roam, disappearing for 4–5 seconds creates immense map pressure.',
      'Especially lethal on roaming threats like Twisted Fate, Talon, Ahri, and Galio.'
    ],
    proNoteAr: 'أثناء وجودك في الضباب يمكنك أيضاً وضع Ward عميقة أو كنس الوردات أو حماية الجنجلر مجاناً.',
    proNoteEn: 'Use those invisible seconds to drop deep vision, sweep wards, or shadow your jungler.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-coach-break-freeze',
    game: 'lol-pc',
    titleAr: 'سر التشالنجر #7: كيف تفك الـ Freeze لو خصمك حبسك في اللين؟',
    titleEn: 'Challenger Secret #7: How to Break an Enemy Freeze',
    categoryAr: 'إدارة اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'إذا قام خصمك بتجميد الموجة (Freeze) أمام برجه وأصبح التقدم للـ CS خطيراً بسبب الجنجلر، لا تقف تشاهد وتخسر XP!',
      'اطلب من الجنجلر (أو السبورت) أن يأتي معك لمدة 5 ثوانٍ فقط لضرب المينيونز معاً ودفعها لتلمس برج الخصم — ليس للقتل بل لفك الـ Freeze.',
      'بمجرد أن تضرب الموجة برج الخصم، سترتد نحوك تلقائياً وتعود بأمان لبرجك.'
    ],
    stepsEn: [
      'When an enemy freezes near their turret and stepping up means dying to a gank, do not sit idle.',
      'Ping your jungler to simply walk up for 5 seconds and help crash the wave into the enemy tower — no kill needed.',
      'Once the wave crashes into tower, it resets and bounces back safely to your side.'
    ],
    proNoteAr: 'الجنجلرز المحترفون يأتون لفك الـ Freeze بقدر ما يأتون للجانك — إنها مساعدة تنقذ اللين بالكامل.',
    proNoteEn: 'Helping a laner crash a frozen wave is often higher value than forcing a risky gank.',
    creatorCredit: 'HORUS GG Challenger Lab'
  },
  {
    id: 'trick-wr-true-damage',
    game: 'wild-rift',
    titleAr: 'ما هو الضرر الحقيقي (True Damage) وأين تجده؟',
    titleEn: 'What is True Damage & Where to Find It?',
    categoryAr: 'ميكانيكس اللعبة',
    categoryEn: 'Game Mechanics',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'يظهر باللون الأبيض، ويمر مباشرة فوق الدروع (Armor) ومقاومة السحر (MR) بدون أي نقصان — الشيء الوحيد الذي يصدّه هو زيادة الصحة (HP) أو الدروع البيضاء.',
      'أبرز الأبطال الذين يضربون True Damage: Vayne (كل 3 ضربات من المهارة 2)، Camille (الضربة الثانية من المهارة 1)، Fiora، Darius، Garen، Sett، Ahri، وMaster Yi.',
      'أبرز المصادر الإضافية: تعويذة Ignite وSmite ووحش الـ Red Buff.'
    ],
    stepsEn: [
      'Appears in white numbers and completely ignores Armor and Magic Resist — only Health and Shields can absorb it.',
      'Key True Damage champions: Vayne (Skill 2), Camille (Skill 1), Fiora, Darius, Garen, Sett, Ahri, and Master Yi.',
      'Additional sources: Ignite, Smite, and Red Buff burn.'
    ],
    proNoteAr: 'ضد Vayne وCamille وFiora لا تكدس Armor فقط — اشترِ صحة (HP) مع Frozen Heart لتبطئ سرعة ضرباتهم.',
    proNoteEn: 'Against Vayne, Camille, or Fiora, build Health + Attack Speed slows (Frozen Heart) instead of stacking pure Armor.',
    creatorCredit: 'HORUS GG Wild Rift',
    champNotes: {
      Vayne: { ar: 'تضرب True Damage بنسبة من صحة الخصم القصوى كل 3 ضربات (المهارة 2 — Silver Bolts).', en: 'Deals % max HP True Damage every 3rd attack (Skill 2).' },
      Camille: { ar: 'الضربة الثانية من المهارة 1 تتحول بالكامل إلى True Damage.', en: 'Second Skill 1 cast converts damage into pure True Damage.' },
      Fiora: { ar: 'نقاط الضعف (Passive) والألتميت (Ult) تضرب True Damage.', en: 'Passive Vitals and Ult deal % max HP True Damage.' },
      Darius: { ar: 'الألتميت (Ult) يضرب True Damage ويتضاعف مع النزيف.', en: 'Ult deals True Damage scaling with bleed stacks.' },
      Garen: { ar: 'الألتميت (Ult) يضرب True Damage بنسبة من الصحة المفقودة.', en: 'Ult executes with missing-HP True Damage.' },
      Sett: { ar: 'منتصف ضربة المهارة 2 يضرب True Damage ضخماً يتجاهل الدروع.', en: 'Center line of Skill 2 deals heavy True Damage.' },
      Ahri: { ar: 'كرة المهارة 1 في طريق العودة تضرب True Damage.', en: 'Returning orb of Skill 1 deals pure True Damage.' },
      MasterYi: { ar: 'تفعيل المهارة 3 يضيف True Damage ثابتاً على كل ضربة.', en: 'Active Skill 3 adds bonus True Damage on every attack.' },
    }
  },
  {
    id: 'trick-wr-tank-shredders',
    game: 'wild-rift',
    titleAr: 'أقوى الأدوات والأبطال لكسر التانكات (Tank Shredders)',
    titleEn: 'Best Items & Champions to Melt Tanks',
    categoryAr: 'مضادات التانكات',
    categoryEn: 'Counter Building',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'للرماة (ADC) ضد Ornn وMalphite وDr. Mundo: اجمع بين Mortal Reminder (اختراق دروع + Anti-Heal) وBlade of the Ruined King.',
      'للمقاتلين (Fighters): Black Cleaver يكسر دروع التانك لكي يضربه فريقك كله بقوة أعلى.',
      'للسحرة (Mages): Liandry\'s Torment + Void Staff — وأقوى أبطال لكسر التانكات هم Vayne وFiora وGwen وBrand وVarus.'
    ],
    stepsEn: [
      'ADCs vs Ornn, Malphite, Dr. Mundo: pair Mortal Reminder (% Armor Pen) with Blade of the Ruined King.',
      'Fighters: Black Cleaver shreds Armor for your entire team.',
      'Mages: Liandry\'s Torment + Void Staff. Top tank shredders: Vayne, Fiora, Gwen, Brand, and Varus.'
    ],
    proNoteAr: 'في الماب السريع، شراء Serylda\'s Grudge أو Mortal Reminder كثالث أداة يمنع التانكات من إغلاق التيم فايت.',
    proNoteEn: 'Buying Mortal Reminder or Serylda\'s Grudge 3rd stops tanks from taking over mid-game teamfights.',
    creatorCredit: 'HORUS GG Wild Rift',
    champNotes: {
      Vayne: { ar: 'تكسر أي تانك بفضل % Max HP True Damage على المهارة 2.', en: 'Melts any tank via % max HP True Damage on Skill 2.' },
      Fiora: { ar: 'تكسر التانكات في الـ 1v1 بنقاط الضعف والـ True Damage.', en: 'Shreds tanks in 1v1s with Vital True Damage.' },
      Gwen: { ar: 'تجمع بين الضرر السحري والـ True Damage (وسط المهارة 1).', en: 'Blends % HP magic damage with True Damage in Skill 1 center.' },
      Brand: { ar: 'الـ Passive تحرق بنسبة من صحة التانكات القصوى مع Liandry\'s.', en: 'Passive % max HP burn melts tanks alongside Liandry\'s.' },
      Varus: { ar: 'يفجر علامات المهارة 2 بضرر سحري بنسبة من صحة الخصم القصوى.', en: 'Detonates Skill 2 Blight stacks for % max HP magic burst.' },
    }
  },
  {
    id: 'trick-wr-anti-shield',
    game: 'wild-rift',
    titleAr: 'كسر الدروع البيضاء (Serpent\'s Fang & Oceanid\'s Trident)',
    titleEn: 'Countering Heavy Shields (Anti-Shield)',
    categoryAr: 'مضادات الدروع',
    categoryEn: 'Counter Building',
    subject: 'General / Macro',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'ضد فرق الدروع البيضاء مثل Lulu وJanna وKarma وSett وShen: استخدم Serpent\'s Fang لأبطال الـ AD.',
      'وللسحرة (AP): استخدم أداة Oceanid\'s Trident التي تكسر الدروع البيضاء بالمهارات السحرية!',
      'هذه الأدوات تقتطع نسبة كبيرة من الدرع الأبيض فور ضرب الخصم وتمنع حماية الرامي في التيم فايت.'
    ],
    stepsEn: [
      'Against shield comps (Lulu, Janna, Karma, Sett, Shen): build Serpent\'s Fang on AD champions.',
      'On AP mages and assassins: Oceanid\'s Trident cuts enemy shields with magic damage.',
      'Both items strip massive shield value on hit so carries cannot hide behind enchanters.'
    ],
    proNoteAr: 'تذكر أن Anti-Heal لا يقلل الدروع البيضاء — فقط Serpent\'s Fang وOceanid\'s Trident تفعلان ذلك.',
    proNoteEn: 'Anti-Heal does not affect Shields — only Serpent\'s Fang and Oceanid\'s Trident cut them.',
    creatorCredit: 'HORUS GG Wild Rift',
    champNotes: {
      Lulu: { ar: 'تمنح دروعاً بيضاء متكررة بالمهارة 3 — تتأثر مباشرة بأدوات Anti-Shield.', en: 'Spams Skill 3 shields — countered directly by Anti-Shield items.' },
      Janna: { ar: 'درع المهارة 3 يحمي الرامي ويزيد هجومه.', en: 'Skill 3 shield protects her ADC and boosts AD.' },
      Karma: { ar: 'تعطي دروعاً جماعية متكررة في التيم فايت.', en: 'Grants frequent AoE shields in teamfights.' },
      Sett: { ar: 'درع المهارة 2 الأبيض الضخم ينكسر بسرعة أمام Anti-Shield.', en: 'His massive Skill 2 shield melts against Anti-Shield.' },
      Shen: { ar: 'درع الألتميت (Ult) الذي ينقذ حلفاءه يضعف فوراً.', en: 'Ult rescue shield is heavily reduced.' },
    }
  },
  {
    id: 'trick-wr-boot-enchants',
    game: 'wild-rift',
    titleAr: 'متى تختار Stasis Enchant مقابل Quicksilver Enchant؟',
    titleEn: 'Stasis Enchant vs Quicksilver Enchant',
    categoryAr: 'ترقية الأحذية',
    categoryEn: 'Itemization',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'اختر ترقية Stasis لتفادي الـ Burst والألتميتات القاتلة أمام Zed وFizz وSyndra وLissandra.',
      'اختر ترقية Quicksilver (QSS) لفك الـ Stun أو الـ Root أو التثبيت الفوري أمام Morgana وLux وLeona.',
      'لا تنتظر نزول دمك للخطر — فعّل Stasis قبل انفجار علامة Zed أو لحظة دخول Lissandra.'
    ],
    stepsEn: [
      'Pick Stasis Enchant to dodge lethal burst ultimates from Zed, Fizz, Syndra, and Lissandra.',
      'Pick Quicksilver Enchant (QSS) to cleanse hard CC from Morgana, Lux, and Leona.',
      'Time Stasis right before Zed R pops or Lissandra engages.'
    ],
    proNoteAr: 'الفرق الذهبي: Stasis تحميك من الضرر وتجمدك، بينما Quicksilver تحررك من الـ CC لتواصل القتال والهروب.',
    proNoteEn: 'Stasis blocks burst damage; Quicksilver breaks CC so you can keep moving and kiting.',
    creatorCredit: 'HORUS GG Wild Rift',
    champNotes: {
      Zed: { ar: 'تفعيل Stasis قبل انفجار علامة الألتميت (Ult) يلغي الضرر بالكامل.', en: 'Stasis before Death Mark pops negates the burst.' },
      Lissandra: { ar: 'تدخل بالمهارة 3 + 2 + Ult — Stasis تنقذك أو تطيل صمودك عند اللعب بها.', en: 'Engages with Skill 3+2+Ult; Stasis denies the burst.' },
      Morgana: { ar: 'Quicksilver تفك قيد المهارة 1 الطويل فوراً.', en: 'Quicksilver cleanses her long Skill 1 root instantly.' },
    }
  },
  {
    id: 'trick-wr-macro-scuttle',
    game: 'wild-rift',
    titleAr: 'إدارة الموجة السريعة (4 مينيونز) وتوقيت Scuttle 1:25',
    titleEn: '4-Minion Wave Control & 1:25 Scuttle Timing',
    categoryAr: 'ماكرو اللين',
    categoryEn: 'Wave Management',
    subject: 'General / Macro',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'الموجة تتكون من 4 مينيونز فقط، لذا تصل لفل 2 بعد أول موجة كاملة مباشرة في كل المسارات!',
      'ادفع الموجة الثانية بسرعة قبل الدقيقة 1:25 لتتمكن من مساعدة الجنجلر في قتال أول Scuttle في النهر.',
      'عند 5:00 يظهر التنين وHerald معاً — ادفع الميد لين أولاً قبل التحرك لأي هدف.'
    ],
    stepsEn: [
      'Waves have 4 minions, meaning you hit Level 2 right after clearing the very first wave.',
      'Shove wave 2 before 1:25 to rotate first and help your jungler secure the River Scuttle.',
      'At 5:00 when Dragon and Herald spawn, push mid wave first before rotating.'
    ],
    proNoteAr: 'خسارة موجة واحدة تساوي تأخراً أكبر في الخبرة والذهب — ادفع الموجة للبرج دائماً قبل الـ Recall.',
    proNoteEn: 'Always crash your wave into the enemy turret before recalling so you never lose XP.',
    creatorCredit: 'HORUS GG Wild Rift'
  },
  {
    id: 'trick-champ-yasuo-walldash',
    game: 'wild-rift',
    titleAr: 'تريكة Yasuo: الاختراق عبر الجدران بالمهارة 3 وسر الـ Windwall',
    titleEn: 'Yasuo: Jungle Wall-Dashes & Hidden Windwall Angle',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Yasuo',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'اقترب تماماً من وحوش الجنجل (Gromp أو Raptors أو Krugs) واضغط المهارة 3 على الوحش لتعبر الجدار بالكامل للهروب أو المفاجأة.',
      'حائط الرياح (المهارة 2 — Windwall) يخرج من مركز جسمك للخارج — لذا حتى لو جاءت مهارة من خلفك أو بجانبك، ضرب المهارة 2 للاتجاه الصحيح يصدها في نفس اللحظة.',
      'استغل شحن المهارة 1 على المينيونز ولا تستخدم الإعصار عشوائياً — احتفظ به لتهديد الخصم وإبعاده عن الفارم.'
    ],
    stepsEn: [
      'Hug jungle camps (Raptors, Gromp, Krugs) and press Skill 3 at max closeness to dash straight through walls.',
      'Windwall (Skill 2) spawns directly from Yasuo\'s center, blocking projectiles even mid-flight right on top of you.',
      'Hold your tornado stack to zone enemies off CS instead of throwing it predictably every time.'
    ],
    proNoteAr: 'تذكر أن الداش (المهارة 3) له كولداون منفصل لكل مينيون أو وحش — خطط لمسار هروبك عبر المينيونز قبل الدخول.',
    proNoteEn: 'Plan your exit minion before dashing in since Skill 3 has a per-target cooldown.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-fiora-vital-reset',
    game: 'wild-rift',
    titleAr: 'تريكة Fiora: تصفير نقطة الضعف (Vital) وعكس الـ CC',
    titleEn: 'Fiora: Vital Resetting & Riposte CC Reflection',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Fiora',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'إذا ظهرت نقطة الضعف (Vital) في الجهة الخلفية للخصم وصعب الوصول إليها، ابتعد عنه مسافة قصيرة خارج المدى ثم عد — ستظهر نقطة جديدة في الجهة الأمامية!',
      'المهارة 2 (Riposte) لا تمنع الضرر فقط: لو صدّيت بها أي Stun أو Root (مثل المهارة 1 لـ Morgana أو Ult لـ Lissandra)، تتحول المهارة 2 إلى Stun على الخصم لمدة ثانيتين.',
      'عند تفعيل الألتميت (Ult) على الخصم، اضرب أول Vital ثم تحرك فوراً حوله باستمرار لتفجير الأربع جهات في ثانيتين.'
    ],
    stepsEn: [
      'If an awkward back-facing Vital spawns, walk briefly out of range and back in to reset it to the front.',
      'Riposte (Skill 2) converts any blocked immobilizing CC (Morgana Skill 1, Lissandra Ult) into a 2s stun.',
      'During Ult, always step toward the side of the next Vital as your attack lands.'
    ],
    proNoteAr: 'حتى لو لم يكن لدى الخصم CC، إصابة الخصم بالمهارة 2 تبطئ سرعة ضرباته (Attack Speed) بنسبة 50% فتفوز بأي قتال 1v1.',
    proNoteEn: 'Even without blocking CC, landing Skill 2 cripples the enemy\'s Attack Speed by 50% in duels.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-thresh-hook-hide',
    game: 'wild-rift',
    titleAr: 'تريكة Thresh: إخفاء اتجاه الـ Hook وإيقاف الداش بالمهارة 3',
    titleEn: 'Thresh: Fake-Direction Hook & Flay Interrupts',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Thresh',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'Thresh ينظر أثناء تدوير الـ Hook (المهارة 1) إلى آخر اتجاه تحرك إليه — امشِ باتجاه السبورت ثم اضرب المهارة 1 على الرامي فجأة بدون أن تلتفت إليه!',
      'المهارة 3 (Flay) للخلف أو للأمام تقطع أي حركة اندفاع (Dash) في الجو مثل Lee Sin وLeona وTristana وJarvan IV.',
      'دائماً ارمِ المصباح (المهارة 2 — Lantern) أمام مسار هروب زميلك وليس فوقه مباشرةً حتى يضغط عليه وهو يركض.'
    ],
    stepsEn: [
      'Thresh faces his movement direction while winding up Skill 1 — walk toward one enemy and hook the other without turning.',
      'Flay (Skill 3) interrupts airborne dashes mid-flight (Lee Sin, Leona, Tristana, Jarvan IV).',
      'Lead teammates with Lantern (Skill 2) ahead of their path rather than directly on top of them.'
    ],
    proNoteAr: 'الرمي على الخصم وهو يضرب Cannon Minion يرفع نسبة إصابة الـ Hook لأعلى درجة.',
    proNoteEn: 'Hook right as the enemy locks into their cannon minion last-hit animation.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-vayne-stealth',
    game: 'wild-rift',
    titleAr: 'تريكة Vayne: استغلال ثانية الاختفاء الكاملة في الألتميت',
    titleEn: 'Vayne: Full-Second Ult + Skill 1 Stealth Repositioning',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Vayne',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'عند تفعيل الألتميت (Ult) ثم استخدام المهارة 1 (Tumble)، تصبح Vayne مخفية لمدة ثانية كاملة — خطأ المبتدئين هو الضرب فوراً فينكشفون في مكانهم!',
      'استغل الـ 0.8 ثانية في الاختفاء للتحرك عكس اتجاه نظر القاتل (مثل Zed أو Master Yi) ثم اضرب من زاوية آمنة.',
      'استخدم المهارة 3 (Condemn) لتثبيت الخصم على أي جدار أو برج مدمّر (أبراج الخريطة تحسب كجدران!).'
    ],
    stepsEn: [
      'During Ult, Skill 1 grants 1 full second of invisibility — do not auto-attack immediately and reveal yourself in place.',
      'Use the full stealth window to sidestep behind assassins (Zed, Master Yi) before firing.',
      'Turrets and destroyed turret rubble count as walls for Condemn (Skill 3) stuns.'
    ],
    proNoteAr: 'يمكنك استخدام المهارة 1 ثم المهارة 3 في زاوية مفاجئة لتثبيت الخصم على الجدار قبل أن يتوقع المسار.',
    proNoteEn: 'Tumble sideways before Condemn (Skill 3) to suddenly line up a wall stun angle.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-orianna-ball',
    game: 'wild-rift',
    titleAr: 'تريكة Orianna: إبقاء الكرة للأمام وتقليص مسافة السفر',
    titleEn: 'Orianna: Forward Ball Placement & Short Travel Time',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Orianna',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'لا تسحب الكرة (المهارة 1) إلى نفسك أبداً بعد التريد — اتركها عند موجة المينيونز أو في طريق هروب الخصم.',
      'كلما كانت الكرة أقرب للخصم، قلّ وقت سفرها عند الضغط على المهارة 1 + Ult فأصبحت شبه مستحيلة التفادي.',
      'في التيم فايت، ضع الكرة بالمهارة 3 على بطل هجومي يدخل وسط الخصوم (مثل Jarvan IV أو Malphite أو Lee Sin) واضغط Ult لحظة دخوله!'
    ],
    stepsEn: [
      'Leave the Ball positioned forward near the wave rather than pulling it back to yourself.',
      'Shorter Skill 1 travel distance means enemies have almost zero reaction time to dodge Ult.',
      'Attach the Ball (Skill 3) onto an engaging diver (Jarvan IV, Malphite, Lee Sin) for a guaranteed Shockwave (Ult).'
    ],
    proNoteAr: 'الكرة المخبأة داخل الأدغال أو على جدار رفيع لا يراها الخصم بوضوح، مما يصنع مفاجأة Ult سهلة.',
    proNoteEn: 'Hiding the Ball inside wall geometry or unwarded brush conceals your Shockwave threat.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-zed-shadow',
    game: 'lol-pc',
    titleAr: 'تريكة Zed: مكان ظهور الـ R وكيف تتفادى الـ CC',
    titleEn: 'Zed: Guaranteed R Spawn Angle & Pre-Placed W Escape',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Zed',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'عندما يضغط Zed ألتميت (R)، يظهر دائماً مباشرة *خلف* الهدف بالنسبة للاتجاه الذي بدأ منه — واللاعبون الأذكياء يجهزون مهارات الـ CC خلفهم (مثل Ahri E أو Lux Q أو Lissandra R).',
      'ضع ظل W في مكان آمن أولاً قبل أن تضغط R، حتى ترجع للظل فوراً بمجرد ظهورك وتتجنب الـ CC.',
      'تذكر أن ضرب Q مزدوجة منك ومن الظل يملأ ضرر انفجار Death Mark بسهولة.'
    ],
    stepsEn: [
      'Zed always spawns directly behind his target relative to his cast position — smart mages aim CC there.',
      'Drop W in a safe spot before pressing R so you can snap back instantly to dodge Ahri E or Lissandra R.',
      'Even 1–2 autos plus a double Q guarantees enough damage for the R pop.'
    ],
    proNoteAr: 'لو لعبت ضد Zed، وجّه مهارة الـ Stun خلف ظهرك مباشرةً لحظة اختفائه في R!',
    proNoteEn: 'Playing against Zed? Aim your stun directly behind your champion the instant he vanishes.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-jinx-chompers',
    game: 'wild-rift',
    titleAr: 'تريكة Jinx: استخدام المهارة 3 للدفاع والـ Chain CC',
    titleEn: 'Jinx: Defensive Flame Chompers (Skill 3) & CC Chaining',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Jinx',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'قنابل المهارة 3 (Flame Chompers) تأخذ 0.7 ثانية لتتفعل — لذلك لا ترمِها عشوائياً على خصم يتحرك، بل تحت قدم أي خصم مثبت بـ CC من السبورت!',
      'ضد القتلة (Zed وMaster Yi وKha\'Zix): ارمِ المهارة 3 تحت قدميك أنت أثناء الهروب أو فوق علامة Ult لـ Zed.',
      'في اللين، استخدم وضع الصواريخ (المهارة 1) بمدى بعيد لضرب الخصم عندما يقترب من المينيونز بدون أن تلمسك ضرباته.'
    ],
    stepsEn: [
      'Flame Chompers (Skill 3) have an arming delay — drop them directly under CC\'d targets to chain-root.',
      'Against Zed or Master Yi, drop Skill 3 directly at your own feet to peel yourself.',
      'Toggle Rocket Skill 1 to poke enemies out of their auto-attack range when they step up to farm.'
    ],
    proNoteAr: 'قتلة واحدة أو هدم برج يفعل Passive (Get Excited!) ويعطيك سرعة حركة وهجوم جنونية — استغلها لقلب التيم فايت.',
    proNoteEn: 'One takedown or turret triggers Get Excited! — use the burst speed to kite and clean up the fight.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-morgana-shield',
    game: 'wild-rift',
    titleAr: 'تريكة Morgana: التوقيت الاستباقي لـ Black Shield (المهارة 3)',
    titleEn: 'Morgana: Pre-Casting Black Shield (Skill 3) & Skill 1 Hitbox',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Morgana',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'الدرع البنفسجي (المهارة 3 — Black Shield) يمنع كل أنواع الـ CC (مثل Blitzcrank وThresh وLeona وLissandra) طالما الدرع لم ينكسر بالضرر السحري.',
      'ضعه على بطلك الهجومي أو الرامي *قبل* وصول المهارة بلحظة، وليس بعدها.',
      'الألتميت (Ult) يكشف الأبطال المخفيين (مثل Akali وVayne وKha\'Zix) ويربطهم بالخيوط حتى داخل الدخان!'
    ],
    stepsEn: [
      'Black Shield (Skill 3) blocks all crowd control (Blitzcrank, Thresh, Leona, Lissandra) while the shield holds.',
      'Cast Skill 3 reactively as projectiles fly toward your carry, not after CC lands.',
      'Morgana Ult tethers invisible champions like Akali inside shroud or Vayne during Ult.'
    ],
    proNoteAr: 'احتفظ بالمهارة 1 عندما يقترب القتلة من راميك — التهديد بوجودها يمنعهم من الدخول أصلاً.',
    proNoteEn: 'Hold Skill 1 defensively against divers; the threat of a 3-second root zones them off your carry.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-wr-darius',
    game: 'wild-rift',
    titleAr: 'تريكة Darius: حافة المهارة 1 وتنفيذ 5 علامات نزيف',
    titleEn: 'Darius: Outer-Edge Skill 1 & 5-Stack Noxian Might',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Darius',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'اضرب المهارة 1 (Decimate) وتحرك للأمام أو بالورب لتصيب الخصم بالشفرة الخارجية فتكسب شفاءً وضرراً مضاعفاً وعلامة نزيف.',
      'استخدم المهارة 2 مباشرةً بعد ضربة عادية لإلغاء الأنيميشن (Auto-Reset) والوصول سريعاً لـ 5 علامات نزيف.',
      'لا تضغط الألتميت (Ult) قبل تراكم الـ 5 علامات على الخصم إلا إذا كنت متأكداً أنه سيموت فوراً ليتجدد الكولداون!'
    ],
    stepsEn: [
      'Move while casting Skill 1 so the outer blade hits for bonus damage, healing, and a bleed stack.',
      'Use Skill 2 immediately after a basic attack to reset your swing timer and reach 5 stacks fast.',
      'Hold Ult until 5 passive stacks (or a guaranteed reset kill).'
    ],
    proNoteAr: 'عند تفعيل 5 علامات على خصم واحد، كل ضربة عادية أو مهارة على أي خصم آخر تطبق 5 علامات فوراً!',
    proNoteEn: 'Once Noxian Might activates at 5 stacks, every attack applies full 5 stacks to all nearby enemies.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-wr-ahri',
    game: 'wild-rift',
    titleAr: 'تريكة Ahri: زاوية المهارة 1 والـ Charm المفاجئ',
    titleEn: 'Ahri: True Damage Skill 1 Angle & Charm Catch',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Ahri',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'استخدم شحنات الألتميت (Ult) الثلاثة للتحرك بالعرض أثناء عودة كرة المهارة 1 فتصيب الخصم بضرر العودة الحقيقي (True Damage) حتماً.',
      'تستطيع إلقاء المهارة 3 (Charm) ثم عمل Flash فوراً للأمام لتخرج الكرة من موقعك الجديد بدون فرصة للتفادي.',
      'احفظ الشحنة الثالثة من Ult للهروب أو مطاردة قتلة آخرين بعد أخذ الـ Reset.'
    ],
    stepsEn: [
      'Reposition sideways with Ult dashes so the returning Skill 1 orb hits enemies with True Damage.',
      'Buffer Skill 3 (Charm) into Flash to surprise enemies from an unexpected angle.',
      'Save your final Ult charge to escape or chase after scoring a takedown reset.'
    ],
    proNoteAr: 'إصابة أقصى مدى للمهارة 1 يضرب الضرر السحري والحقيقي في نفس اللحظة تقريباً بدون أن يلحق الخصم الهروب.',
    proNoteEn: 'Hitting Skill 1 at max range triggers both the magic and true damage ticks almost simultaneously.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
  {
    id: 'trick-champ-wr-leesin',
    game: 'wild-rift',
    titleAr: 'تريكة Lee Sin: الداش الحر بالمهارة 2 وركلة الألتميت الجماعية',
    titleEn: 'Lee Sin: Free Skill 2 Dash & Multi-Target Ult Kick',
    categoryAr: 'تريكات الأبطال',
    categoryEn: 'Champion Mechanics',
    subject: 'Lee Sin',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'المهارة 2 (Safeguard) لا تحتاج Ward أو حليف — يمكنك استخدامها للقفز عبر أي جدار بحرية أو الاقتراب قبل ضرب المهارة 1.',
      'اضرب المهارة 1 ثم ادخل بالمهارة 2 خلف الخصم أو اعمل Flash أثناء أنيميشن الألتميت (Ult) لتركل الهدف نحو فريقك.',
      'في التيم فايت، اركل التانك الأمامي ليصطدم بباقي فريقه فيرفع 3 أو 4 لاعبين في الهواء معاً!'
    ],
    stepsEn: [
      'Skill 2 dashes freely over walls without needing a ward or ally.',
      'Use Ult then immediately Flash behind the target to redirect the kick toward your team.',
      'Kick the enemy frontline tank straight through their backline for a massive multi-person knockup.'
    ],
    proNoteAr: 'بين كل مهارة ومهارة اضرب ضربة عادية واحدة أو اثنتين للاستفادة من الـ Passive واستعادة الطاقة بسرعة.',
    proNoteEn: 'Weave 1–2 basic attacks between skills to refund Energy and keep Attack Speed maxed.',
    creatorCredit: 'HORUS GG Pro Lab'
  },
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
  {
    id: 'trick-wards-deep-jungle',
    game: 'lol-pc',
    titleAr: 'الكاشف العميق في غابة الخصم (Deep Warding)',
    titleEn: 'Deep Jungle Warding',
    categoryAr: 'الرؤية والكواشف',
    categoryEn: 'Wards & Vision',
    subject: 'Wards',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'بعد دفع موجة المينيونز تحت برج الخصم، تحرك إلى غابة الخصم وضع كاشفًا عند معسكر الـ Raptors أو Blue/Gromp.',
      'هذا الكاشف يكشف مسار الجانجلر قبل وصوله لأي مسار بـ 15-20 ثانية كاملة.',
      'لا تدخل غابة الخصم بدون معرفة مكان الميد والجانجلر على الخريطة.'
    ],
    stepsEn: [
      'After crashing a wave under the enemy turret, step in to ward Raptors or Blue/Gromp.',
      'Tracking camps gives your whole team 15-20 seconds of early warning.',
      'Never invade for deep vision without lane priority.'
    ],
    proNoteAr: 'كاشف واحد عند الـ Raptors يغنيك عن كاشفين في النهر لأنه يكشف الجانب الآخر من الخريطة.',
    proNoteEn: 'A single Raptor ward reveals far more jungle pathing than a river bush ward.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-wards-control-sweeper',
    game: 'lol-pc',
    titleAr: 'توقيت كاشف التحكم (Control Ward) وعدسة أوراكل (Oracle Lens) قبل التنين والبارون',
    titleEn: 'Control Ward & Sweeper Timing',
    categoryAr: 'الرؤية والكواشف',
    categoryEn: 'Wards & Vision',
    subject: 'Wards',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'قبل ظهور التنين أو البارون بـ 45 ثانية، ارجع للقاعدة واشترِ كاشف تحكم (Control Ward).',
      'امسح الرؤية داخل حفرة التنين أو البارون باستخدام عدسة أوراكل (Oracle Lens) أولاً.',
      'ضع كاشف التحكم خلف جدار الحفرة أو في العشب المقابل لإجبار الخصم على الدخول بدون رؤية.'
    ],
    stepsEn: [
      'Recall 45 seconds before Dragon or Baron spawns to pick up a Control Ward.',
      'Sweep the pit and river approaches with Oracle Lens first.',
      'Force enemies to face-check into darkness when contesting.'
    ],
    proNoteAr: 'لا تهدر وقتك في تدمير كاشف الخصم المكشوف بكاشف التحكم أثناء القتال إذا كان ذلك سيعطيكم موقعًا سيئًا — رؤيته معطّلة بالفعل.',
    proNoteEn: 'A disabled ward covered by your Control Ward grants no vision; only clear it when safe.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-wr-wards-scryers',
    game: 'wild-rift',
    titleAr: 'استخدام الكواشف وزهرة الكشف (Scryer’s Bloom) في وايلد ريفت',
    titleEn: 'Wild Rift Wards & Scryer’s Bloom',
    categoryAr: 'الرؤية والكواشف',
    categoryEn: 'Wards & Vision',
    subject: 'Wards',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'في الدقيقة 0:50 ضع الكاشف الأول على عشب النهر أو عند مدخل غابة الخصم لكشف أول Gank.',
      'استخدم زهرة الكشف (Scryer’s Bloom) باتجاه التنين أو البارون قبل البدء لمسح كواشف الخصم مجانًا.',
      'بدّل إلى عدسة الكسح (Sweeper Lens) في منتصف المباراة عندما يلعب فريقك في الهجوم أو عند وجود أبطال اختفاء مثل Evelynn وTeemo.'
    ],
    stepsEn: [
      'Drop your first ward around 0:50 on river or enemy jungle entrance to spot early ganks.',
      'Hit Scryer’s Bloom toward Dragon/Baron pit to reveal enemy wards safely.',
      'Swap to Sweeper Lens mid-game when ahead or against stealth champions.'
    ],
    proNoteAr: 'خريطة وايلد ريفت صغيرة؛ وضع الكاشف على حافة العشب يمنحك زاوية رؤية أوسع.',
    proNoteEn: 'Place wards on the outer edge of bushes for maximum sightline coverage.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-zed-weq-combo',
    game: 'lol-pc',
    titleAr: 'كومبو Zed الأساسي والبيرست السريع (W-E-Q & R)',
    titleEn: 'Zed W-E-Q & R Burst Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Zed',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'في اللين: أرسل الظل W ثم E فوراً للتبطيء، واضرب Q المزدوجة لتفعيل Electrocute.',
      'للقتل السريع: R على الهدف ← W للخلف أو للجانب ← E + Q + هجمة أساسية (Passive) ثم R للعودة بأمان.'
    ],
    stepsEn: [
      'In lane: W forward, instant E to slow, then double Q to proc Electrocute.',
      'All-in: R target -> W to angle -> E + Q + Passive auto -> R2 back to safety.'
    ],
    proNoteAr: 'وضع ظل W قبل رمي Q بعد الألت يضاعف ضرر الشوريكن الثلاثي.',
    proNoteEn: 'Placing W before throwing Q during R gives you a triple shuriken angle.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-ahri-eflash-combo',
    game: 'lol-pc',
    titleAr: 'كومبو Ahri المفاجئ (E + وميض)',
    titleEn: 'Ahri E-Flash Charm',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Ahri',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اضغط E (Charm) ثم وميض (Flash) فوراً نحو الخصم لإخفاء حركة الإلقاء.',
      'اتبعها فوراً بـ Q + W + R لتثبيت القتل.'
    ],
    stepsEn: [
      'Cast E (Charm) and immediately Flash toward the enemy to hide the animation.',
      'Follow with Q + W + R to secure the pick.'
    ],
    proNoteAr: 'E ثم Flash أسرع من Flash ثم E ولا يعطي الخصم وقتاً للتفاعل.',
    proNoteEn: 'E before Flash buffers the cast and removes reaction time.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-leesin-insec',
    game: 'lol-pc',
    titleAr: 'ركلة Lee Sin العكسية (Insec: Q-Q-Ward-W-R)',
    titleEn: 'Lee Sin Insec Kick',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Lee Sin',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'أصب الخصم بـ Q1 ثم فعّل Q2 للاندفاع نحوه.',
      'ضع كاشفًا خلف الخصم واضغط W للانتقال خلفه، ثم R لدفعه نحو فريقك.'
    ],
    stepsEn: [
      'Land Q1 and take Q2 to gap-close.',
      'Place a ward behind the target, W to it, then R to kick them into your team.'
    ],
    proNoteAr: 'يمكنك أيضاً عمل R ثم وميض (Flash) فوراً لتوجيه زاوية الركلة بشكل أسرع.',
    proNoteEn: 'R-Flash redirects the kick angle instantly with no ward needed.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-lux-qer',
    game: 'wild-rift',
    titleAr: 'كومبو Lux السريع (Q-E-R-E)',
    titleEn: 'Lux Full Burst Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Lux',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'أصب الخصم بـ Q للتثبيت ← ألقِ E تحته مباشرة.',
      'فعّل R أثناء التثبيت ثم فجّر E واضرب هجمة أساسية لتفعيل Passive.'
    ],
    stepsEn: [
      'Land Q root -> place E underneath -> cast R immediately -> detonate E + auto.'
    ],
    proNoteAr: 'انتظر تأكيد إصابة Q قبل استخدام R حتى لا تضيع الألت.',
    proNoteEn: 'Confirm Q lands before committing R.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-thresh-qflash',
    game: 'lol-pc',
    titleAr: 'كومبو Thresh الكامل (Q-Q-E-R + Lantern)',
    titleEn: 'Thresh Engage & Lantern',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Thresh',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'ارمِ W (Lantern) للخلف للجانجلر أو الـ ADC قبل الدخول.',
      'أصب Q ثم اندفع بـ Q2، اسحب الخصم للخلف بـ E (Flay) وافتح R.'
    ],
    stepsEn: [
      'Throw W behind to your jungler/ADC, land Q -> Q2 -> E Flay backward -> R.'
    ],
    proNoteAr: 'استخدام E للخلف يقطع Dash معظم الأبطال مثل Tristana وLeona.',
    proNoteEn: 'Backward Flay interrupts most enemy dashes.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-sylas-combo',
    game: 'wild-rift',
    titleAr: 'كومبو Sylas الكامل (E1-E2-Q-W + Passive)',
    titleEn: 'Sylas All-In Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Sylas',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اضغط E1 للاقتراب ثم E2 للإمساك بالخصم ← ألقِ Q فوراً أثناء السحب.',
      'اضرب هجمة أساسية بين كل مهارة لتفعيل Petricite Burst، واستخدم W للشفاء عند انخفاض صحتك.'
    ],
    stepsEn: ['E1 -> E2 -> Q mid-pull -> weave passive autos -> W heal when low.'],
    proNoteAr: 'لا تستخدم W في بداية القتال وأنت بكامل صحتك؛ انتظر حتى تنخفض صحتك لزيادة الشفاء.',
    proNoteEn: 'Hold W until below 40% HP to maximize missing-health healing.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-akali-r1e1',
    game: 'lol-pc',
    titleAr: 'كومبو Akali السريع (R1-E1-E2-Q-R2)',
    titleEn: 'Akali R1-E1 Guarantee Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Akali',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'ادخل بـ R1 على الهدف ثم اضغط E1 فوراً في نفس اللحظة لضمان الإصابة.',
      'عد بـ E2 ← Q + هجمة Passive ← اختم بـ R2 للقتل.'
    ],
    stepsEn: ['R1 into instant E1 -> E2 -> Q + passive auto -> R2 execute.'],
    proNoteAr: 'تفعيل W بعد E2 يمنحك طاقة إضافية ووقتاً لتنفيذ الضربة الحاسمة بأمان.',
    proNoteEn: 'Drop W shroud after E2 to restore energy and reset targeting.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-katarina-ewqr',
    game: 'lol-pc',
    titleAr: 'كومبو Katarina السريع (E-W-Q-R)',
    titleEn: 'Katarina All-In Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Katarina',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اقفز على الخصم بـ E ← ارمِ W فوراً تحتك ثم Q على الهدف.',
      'فعّل R أثناء التقاط خنجر W، ثم استخدم E على خنجر Q للمتابعة.'
    ],
    stepsEn: ['E onto target -> instant W -> Q -> R -> E onto Q dagger to chase.'],
    proNoteAr: 'كل قتل أو مساعدة يعيد شحن مهاراتك بـ 15 ثانية؛ تحرك فوراً للهدف التالي.',
    proNoteEn: 'Voracity resets cooldowns by 15s on takedowns—chain E resets immediately.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-syndra-qe',
    game: 'lol-pc',
    titleAr: 'كومبو Syndra للدفع والتثبيت (Q-E-W-Q-R)',
    titleEn: 'Syndra Q-E Stun Burst',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Syndra',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'ضع كرة Q ثم ادفعها فوراً بـ E لتثبيت الخصم من مسافة بعيدة.',
      'أمسك الكرة أو مينيون بـ W ← Q ثانية ← R لإنهاء الهدف.'
    ],
    stepsEn: ['Q -> instant E stun -> W -> Q -> R execute.'],
    proNoteAr: 'كلما زاد عدد الكرات على الأرض قبل R، تضاعف ضرر الألت.',
    proNoteEn: 'Spawn extra spheres before pressing R to maximize Unleashed Power orbs.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-orianna-qr',
    game: 'lol-pc',
    titleAr: 'كومبو Orianna للقتال الجماعي (Q-R-W-E)',
    titleEn: 'Orianna Shockwave Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Orianna',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'حرّك الكرة بـ Q وسط الأعداء (أو ضعها بـ E على حليف يدخل القتال).',
      'فعّل R لسحب الجميع ← W للتبطيء والضرر ← Q للمتابعة.'
    ],
    stepsEn: ['Q (or E on engage ally) -> R Shockwave -> W -> Q.'],
    proNoteAr: 'إخفاء الكرة داخل جدار أو على بطل مثل Malphite/Jarvan يصعّب تفادي R.',
    proNoteEn: 'Ball-delivery on an engage teammate makes Shockwave nearly undodgeable.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-viktor-ewqr',
    game: 'lol-pc',
    titleAr: 'كومبو Viktor للسيطرة والضرر (W-E-Q-R)',
    titleEn: 'Viktor Zone & Burst',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Viktor',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'ضع W تحت الخصم لإجباره على الخروج أو التثبيت.',
      'أطلق E + Q + هجمة Q المعززة + R لقطع القنوات والقتل.'
    ],
    stepsEn: ['W trap -> E laser -> Q + empowered auto -> R Chaos Storm.'],
    proNoteAr: 'R تقطع مهارات القنوات مثل ألت Katarina وMalzahar وMiss Fortune.',
    proNoteEn: 'Chaos Storm initial cast interrupts channeled abilities.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-yone-eq3r',
    game: 'lol-pc',
    titleAr: 'كومبو Yone الكامل (E-Q3-R-W-Q)',
    titleEn: 'Yone E-Q3-R Engage',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Yone',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'جهّز Q3 ← فعّل E ← اندفع بـ Q3 لرفع الخصم.',
      'اضغط R فوراً أثناء طيرانه ← W + Q + هجمات ثم E2 للعودة.'
    ],
    stepsEn: ['Stack Q3 -> E -> Q3 knockup -> instant R -> W + Q + autos -> E2 snapback.'],
    proNoteAr: 'E2 لا تعيدك فقط بل تنفّذ ضرراً حقيقياً بنسبة من كل الضرر الذي سببته أثناء E.',
    proNoteEn: 'E2 deals bonus true damage based on all damage dealt during Soul Unbound.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-talon-wqr',
    game: 'lol-pc',
    titleAr: 'كومبو Talon السريع (W-Q-R + Passive)',
    titleEn: 'Talon Flower Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Talon',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'ارمِ W ← اقفز بـ Q ← فعّل R أثناء الطيران ثم اضرب هجمة أساسية لتفعيل النزيف (Passive).'
    ],
    stepsEn: ['W -> Q mid-air -> R -> auto attack to proc Passive bleed.'],
    proNoteAr: 'استخدم E للقفز فوق الجدران والهروب فور القتل.',
    proNoteEn: 'Plan an un-used wall nearby for an instant E escape.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-fizz-rqwe',
    game: 'lol-pc',
    titleAr: 'كومبو Fizz القاتل (R-Q-W-E)',
    titleEn: 'Fizz Shark All-In',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Fizz',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'أطلق R من مسافة متوسطة/بعيدة ← ادخل بـ Q + هجمة W فور عضة القرش.',
      'استخدم E للضرر الإضافي أو لتفادي مهارة الخصم الحاسمة.'
    ],
    stepsEn: ['R -> Q + W auto as shark erupts -> E for burst or dodge.'],
    proNoteAr: 'يمكنك إخفاء حركة R بالضغط على Q ثم R مباشرة.',
    proNoteEn: 'Cast Q then R immediately to hide the shark cast animation.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-diana-qewr',
    game: 'wild-rift',
    titleAr: 'كومبو Diana للقتال الجماعي (Q-E-W-R)',
    titleEn: 'Diana Moonlight Engage',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Diana',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'أصب الأعداء بـ Q لوضع علامة Moonlight ← ادخل بـ E (يُعاد شحنها فوراً).',
      'فعّل W للدرع ثم R لسحب الجميع وتفجير الضرر.'
    ],
    stepsEn: ['Q -> E reset -> W shield -> R Moonfall pull.'],
    proNoteAr: 'لا تدخل بـ E بدون إصابة Q أولاً إلا إذا كان معك وميض (Flash).',
    proNoteEn: 'Always land Q before E so Lunar Rush stays off cooldown.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-viego-wqa',
    game: 'lol-pc',
    titleAr: 'كومبو Viego السريع (W-Auto-Q-Auto-R)',
    titleEn: 'Viego W-Q-R Reset Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Viego',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اشحن W ثم اضرب هجمة مزدوجة ← Q + هجمة مزدوجة لتفجير الضرر.',
      'اختم بـ R للقتل واستحوذ على روح الخصم لإعادة ضبط مهاراتك.'
    ],
    stepsEn: ['Charge W -> double auto -> Q -> double auto -> R execute into Possession.'],
    proNoteAr: 'ألقِ E على الجدار قبل الدخول لزيادة سرعة الهجوم والحركة.',
    proNoteEn: 'Cast E on a nearby wall before engaging for stealth and attack speed.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-kayn-qw',
    game: 'lol-pc',
    titleAr: 'كومبو Kayn السريع (W-Q-R)',
    titleEn: 'Kayn Shadow/Rhaast Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Kayn',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'ادخل عبر الجدار بـ E ← أصب W (في وضع Shadow Assassin تتحرك أثناء W).',
      'اضرب Q + سحق (Smite) ثم R للنجاة أو انتظار عودة مهاراتك.'
    ],
    stepsEn: ['E through wall -> W -> Q + Smite -> R to dodge key abilities and reset cooldowns.'],
    proNoteAr: 'استخدم R لتفادي ألتات الخصم الحاسمة ثم اخرج بـ Q.',
    proNoteEn: 'Use Umbral Trespass to dodge lethal bursts and exit with Q.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-graves-eqr',
    game: 'lol-pc',
    titleAr: 'كومبو Graves السريع (Auto-E-Auto-Q-R)',
    titleEn: 'Graves Animation Cancel',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Graves',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اضرب هجمة أساسية ثم E فوراً لإعادة شحن طلقة وإلغاء حركة الهجوم.',
      'اضرب Q على جدار لتفجيرها فوراً ثم R للقتل.'
    ],
    stepsEn: ['Auto -> instant E reload cancel -> Auto -> Q against wall -> R.'],
    proNoteAr: 'ضرب Q على الجدار يرتد ويفجرها في أقل من نصف ثانية.',
    proNoteEn: 'Q detonates instantly when it hits terrain.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-darius-ewq',
    game: 'lol-pc',
    titleAr: 'كومبو Darius الكامل (E-Auto-W-Q-R)',
    titleEn: 'Darius Bleed Stack Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Darius',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'اسحب الخصم بـ E ← اضرب هجمة + W فوراً لإلغاء الحركة.',
      'تحرك للخلف مع Q لضرب الخصم بحافة الفأس، ثم R عند اكتمال 5 Stacks.'
    ],
    stepsEn: ['E pull -> Auto -> W auto-reset -> Q outer edge -> R at 5 Hemorrhage stacks.'],
    proNoteAr: 'إلغاء حركة W بـ Q يجعل الخصم غير قادر على تفادي حافة الفأس.',
    proNoteEn: 'Buffer Q right after W slow so the outer blade hits cleanly.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-sett-ewr',
    game: 'wild-rift',
    titleAr: 'كومبو Sett القتالي (E-Auto-Q-W-R)',
    titleEn: 'Sett Haymaker Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Sett',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'اسحب الخصم (مع مينيون أو بطل خلفك لتثبيته) بـ E ← اضرب هجمتين + Q.',
      'عند امتلاء شريط Grit اضغط W في المنتصف للضرر الحقيقي، أو R لحمل التانك وسط فريق الخصم.'
    ],
    stepsEn: ['E stun -> double auto -> Q reset -> W true damage center -> R slam.'],
    proNoteAr: 'يمكنك استخدام وميض (Flash) أثناء شحن W لتغيير مكان الضربة فجأة.',
    proNoteEn: 'Use W-Flash to reposition Haymaker’s true-damage center line.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-riven-fastq',
    game: 'lol-pc',
    titleAr: 'كومبو Riven السريع (Fast Q + E-R)',
    titleEn: 'Riven Fast Q & E-R Cancel',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Riven',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'اضغط E ثم R1 فوراً لإخفاء حركة الألت ← W + هجمة.',
      'نفّذ Q ← انقر حركة على الأرض لإلغاء الأنميشن ← هجمة، وكررها 3 مرات ثم R2.'
    ],
    stepsEn: ['E-R1 cancel -> W + Auto -> Q-Move-Auto x3 -> R2 Wind Slash.'],
    proNoteAr: 'إلغاء حركة Q بالنقر على الأرض يرفع ضررك بنسبة كبيرة في اللين.',
    proNoteEn: 'Issuing a move command during Q cuts the animation cleanly.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-fiora-qew',
    game: 'lol-pc',
    titleAr: 'كومبو Fiora لكسر العلامات (Q-Auto-E-W)',
    titleEn: 'Fiora Vital & Riposte Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Fiora',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اضرب العلامة بـ Q ← هجمة + E1 لإبطاء الخصم ثم E2 للضربة الحرجة.',
      'استخدم W لصد الـ CC أو الضرر الكبير وتحويله إلى Stun.'
    ],
    stepsEn: ['Q vital -> Auto -> E1 slow -> E2 crit -> W Riposte key CC.'],
    proNoteAr: 'عند تفعيل R، اضرب العلامة الأقرب للجدار أولاً قبل أن يلتصق الخصم بالجدار.',
    proNoteEn: 'Hit the wall-side vital first during Grand Challenge.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-camille-eqr',
    game: 'lol-pc',
    titleAr: 'كومبو Camille الكامل (E1-E2-Auto-Q1-W-Q2)',
    titleEn: 'Camille Hookshot True Damage',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Camille',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'تعلّق بالجدار بـ E1 ثم اندفع بـ E2 لتثبيت الخصم.',
      'اضرب هجمة + Q1 ← استخدم W أثناء انتظار شحن Q2 ← اضرب Q2 للضرر الحقيقي، أو R لعزل الهدف.'
    ],
    stepsEn: ['E1-E2 stun -> Auto-Q1 -> W kite -> Q2 true damage (R to isolate).'],
    proNoteAr: 'يمكنك إلقاء W أثناء الطيران بـ E2 لتبطيء الخصم وضمان الإصابة.',
    proNoteEn: 'Cast W mid-E2 flight to guarantee the outer sweep.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-gwen-eqr',
    game: 'wild-rift',
    titleAr: 'كومبو Gwen السريع (E-Auto-Q-R)',
    titleEn: 'Gwen Snip & Needle Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Gwen',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'اجمع 4 هجمات (Passive) ← ادخل بـ E + Q في المنتصف للضرر الحقيقي.',
      'فعّل W لحماية نفسك من الهجمات البعيدة، وأطلق R1-R2-R3 بين الهجمات.'
    ],
    stepsEn: ['Stack 4 autos -> E-Q center true damage -> W Mist -> weave R1-R2-R3.'],
    proNoteAr: 'لا تضغط Q بدون 4 Stacks؛ الفرق في الضرر الحقيقي ضخم.',
    proNoteEn: 'Always stack 4 autos before casting Q for maximum Snip Snip damage.',
    creatorCredit: 'HORUS GG'
  },
  {
    id: 'trick-irelia-eqr',
    game: 'lol-pc',
    titleAr: 'كومبو Irelia السريع (E1-Q-E2-R-Q)',
    titleEn: 'Irelia Mark Reset Combo',
    categoryAr: 'كومبوهات الأبطال',
    categoryEn: 'Champion Combos',
    subject: 'Irelia',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'ضع E1 خلف الخصم ← اندفع على مينيون ضعيف بـ Q ← ضع E2 لتثبيت الخصم.',
      'Q على الخصم ← R لوضع علامة جديدة ← هجمات + Q ثانية.'
    ],
    stepsEn: ['Hide E1 -> Q low minion -> E2 stun -> Q target -> R -> autos -> Q.'],
    proNoteAr: 'اجمع 4 Stacks من Passive قبل بدء القتال لتفوز في أي مواجهة.',
    proNoteEn: 'Keep 4 Ionian Fervor stacks before committing an all-in.',
    creatorCredit: 'HORUS GG'
  },
  ...LOL_PC_CONTROL_TRICKS
];
