import type { CrosshairPreset, TrickEntry, ValorantSetup } from '../types';

export const VALORANT_SETUPS: ValorantSetup[] = [
  {
    id: 'val-jett',
    agent: 'Jett',
    agentUuid: 'add6443a-41bd-e414-f6ad-e58d267f4e95',
    role: 'Duelist',
    tier: 'S+',
    pickRate: '21.4%',
    bestMaps: ['Ascent', 'Icebox', 'Haven', 'Abyss'],
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    weaponLoadout: {
      pistol: 'Sheriff / Ghost + Updraft + Cloudburst',
      eco: 'Sheriff + Light Shield',
      fullBuy: 'Vandal / Operator + Heavy Shield + Full Utility',
    },
    abilityPriority: ['Tailwind (Dash)', 'Cloudburst (Smoke)', 'Updraft'],
    lineups: [
      {
        map: 'Ascent',
        site: 'A Site',
        side: 'Attack',
        titleAr: 'دخول A Main بالـ Smoke + Dash جوه Generator',
        titleEn: 'A Main Entry Smoke + Dash into Dice/Gen',
        descriptionAr: 'ارمي Cloudburst عند نص A Site قدام Generator، فعل Dash (E)، واضرب Updraft لو عايز تفتح زاوية فوق، وادخل جوه السموك عشان تخلق مساحة لتيمك.',
        descriptionEn: 'Throw Cloudburst onto Generator/Dice, activate Tailwind, and dash inside to break crosshairs.'
      },
      {
        map: 'Haven',
        site: 'C Site',
        side: 'Defense',
        titleAr: 'زاوية Operator على C Long + Dash هروب',
        titleEn: 'C Long Aggressive OP Angle + Dash Out',
        descriptionAr: 'افتح أول Round بـ E شغالة، خد لقطة على C Long واهرب فوراً بالـ Dash ورا الحيطة من غير ما تتبدل.',
        descriptionEn: 'Hold C Long off-angle with Tailwind active, take one shot, and dash to safety.'
      }
    ],
    tipsAr: [
      'دايماً شغّل الـ Dash (E) قبل ما تفتح زاوية بالـ Operator عشان تضمن خروج آمن.',
      'استغل الـ Passive (تثبيت المسطرة Space في الهوا) عشان تقع من غير صوت في المابات المرتفعة.',
      'في جولات الـ Eco، الـ Blade Storm (X) بتوفرلك ثمن سلاح كامل وتقدر تشتري لأصحابك.'
    ],
    tipsEn: [
      'Pre-activate Tailwind before taking aggressive Operator peeks.',
      'Hold Jump while falling to avoid fall-damage and audio cues.',
      'Use Blade Storm on eco rounds to save economy for your team.'
    ],
    creatorCredit: 'Megooii'
  },
  {
    id: 'val-sova',
    agent: 'Sova',
    agentUuid: '320b2a48-4d9b-a075-30f1-1f93a9b638fa',
    role: 'Initiator',
    tier: 'S+',
    pickRate: '18.7%',
    bestMaps: ['Ascent', 'Breeze', 'Icebox', 'Haven'],
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    weaponLoadout: {
      pistol: 'Ghost + Shock Dart + Owl Drone',
      eco: 'Sheriff / Stinger',
      fullBuy: 'Vandal / Phantom + Heavy Shield + Odin (Wallbangs)',
    },
    abilityPriority: ['Recon Bolt (E)', 'Owl Drone (C)', 'Shock Bolt (Q)'],
    lineups: [
      {
        map: 'Ascent',
        site: 'B Site',
        side: 'Attack',
        titleAr: 'سهم Recon يكشف B Main من غير ما تطلع (God Arrow)',
        titleEn: 'Ascent B Main God Recon from Tiles',
        descriptionAr: 'اقف عند ركن B Lobby، وجه المؤشر فوق اللمبة اللي عند السقف مع 1 Bounce و 2 Bar Charge — السهم هينزل يكشف كل اللي في B Site و Boathouse.',
        descriptionEn: 'Stand in B Lobby corner, 1 bounce, 2 bars over the market roof to scan entire B Site.'
      },
      {
        map: 'Ascent',
        site: 'B Site',
        side: 'Defense',
        titleAr: 'Odin Wallbang في B Main مع Recon',
        titleEn: 'B Main Wallbang Setup with Odin',
        descriptionAr: 'ارمي Recon على حيطة B Main أول الجيم واضرب بالـ Odin في الخشب — كلهم هيتدمجوا أو يموتوا قبل ما يدخلوا.',
        descriptionEn: 'Tag B Main early with Recon and spam through the paper-thin wall using Odin.'
      }
    ],
    tipsAr: [
      'متستهلكش الـ Owl Drone من غير ما يمشي وراك Duelist يستفيد بالـ Tag.',
      'احفظ على الأقل 2 Shock Dart Lineup على الـ Spike عشان تأخر الـ Defuse وتكسب جولات مضمونة.',
      'استخدم Recon Bolt بـ 1 Bounce عشان ينزل في أماكن عالية يصعب على الخصم يكسرها بسرعة.'
    ],
    tipsEn: [
      'Always drone ahead for your entry duelist rather than solo.',
      'Learn double Shock Dart post-plant lineups for Spike denial.',
      'Use 1-bounce darts to land high on walls where enemies must flick far away from choke points.'
    ],
    creatorCredit: 'Shededoo'
  },
  {
    id: 'val-viper',
    agent: 'Viper',
    agentUuid: '707eab51-4836-f488-046a-cda6bf494859',
    role: 'Controller',
    tier: 'S',
    pickRate: '14.5%',
    bestMaps: ['Icebox', 'Breeze', 'Bind', 'Lotus'],
    difficulty: 'صعب',
    difficultyEn: 'Hard',
    weaponLoadout: {
      pistol: 'Ghost + Poison Cloud + Snake Bite',
      eco: 'Shorty (جوه الألت) + Classic',
      fullBuy: 'Phantom + Heavy Shield + Full Utility',
    },
    abilityPriority: ['Toxic Screen (E)', 'Poison Cloud (Q)', 'Snake Bite (C)'],
    lineups: [
      {
        map: 'Icebox',
        site: 'A Site',
        side: 'Attack',
        titleAr: 'ستارة A Site تقطع Rafters و Screens مع بعض',
        titleEn: 'Icebox A Site Diagonal Wall',
        descriptionAr: 'ارمي الـ Toxic Screen بالورب من A Belt بحيث تغطي Rafters و Maze و Screens، عشان تقسم السايت نصين وتزرع بأمان.',
        descriptionEn: 'Throw Toxic Screen diagonally across A Site to block Rafters and Screens simultaneously.'
      },
      {
        map: 'Bind',
        site: 'A Site',
        side: 'Attack',
        titleAr: 'Post-Plant Snake Bite على Default من A Short',
        titleEn: 'Bind A Default Post-Plant Molly',
        descriptionAr: 'بعد ما تزرع Default، ارجع A Short عند الصناديق وارمي Poison Orb + Snake Bite على نفس النقطة عشان الـ Vulnerable يضاعف الدمج.',
        descriptionEn: 'Combine Poison Cloud decay with Snake Bite vulnerable status for instant post-plant denial.'
      }
    ],
    tipsAr: [
      'دايماً استخدم الـ Phantom مع Viper عشان رصاصك ميبانش من جوه السموك والألت.',
      'لما تفعّل Viper\'s Pit (X)، متقفش في نفس المكان؛ اتحرك في الأطراف واصطاد اللي بيدخل بـ Shorty أو Phantom.',
      'راقب عداد الـ Toxin كويس وقول لتيمك قبل ما السموك ينزل بـ 3 ثواني.'
    ],
    tipsEn: [
      'Pair Viper with Phantom to avoid bullet tracers through smokes and Pit.',
      'Play edges inside Viper\'s Pit rather than sitting still in the center.',
      'Call out to teammates 3 seconds before dropping your wall.'
    ],
    creatorCredit: 'Stiorg'
  },
  {
    id: 'val-killjoy',
    agent: 'Killjoy',
    agentUuid: '1e58de9c-4950-5125-93e9-a0aee9f98746',
    role: 'Sentinel',
    tier: 'S',
    pickRate: '15.9%',
    bestMaps: ['Ascent', 'Icebox', 'Lotus', 'Haven'],
    difficulty: 'سهل',
    difficultyEn: 'Easy',
    weaponLoadout: {
      pistol: 'Ghost / Classic + Alarmbot + Nanoswarm',
      eco: 'Bucky / Spectre (لعب جوه السايت)',
      fullBuy: 'Phantom / Vandal + Heavy Shield',
    },
    abilityPriority: ['Turret (E)', 'Nanoswarm (C)', 'Alarmbot (Q)'],
    lineups: [
      {
        map: 'Ascent',
        site: 'B Site',
        side: 'Defense',
        titleAr: 'سيت أب B Lane + Market Trap القاتل',
        titleEn: 'Ascent B Lane + Boathouse Kill Setup',
        descriptionAr: 'حط الـ Turret فوق صناديق B Back بحيث يكشف B Main و Lane، وحط Alarmbot + 2 Nanoswarm عند نزلة B Lane — أول ما يضرب، فجّرهم فوراً.',
        descriptionEn: 'Place Turret on B Back boxes and stack Alarmbot + Nanoswarms at the B Lane drop.'
      }
    ],
    tipsAr: [
      'متفضلش في مكان واحد كل راوند؛ غير مكان الـ Nanoswarm والـ Turret عشان الخصم ميتوقعكش.',
      'الـ Lockdown (X) بيتكسر بـ Sova Ult أو Brimstone Ult — حطه في مكان آمن وخليه يجبرهم يسيبوا السايت.',
      'خليك دايماً في مدى الـ Turret (40m) عشان يفضل شغال ويديك Info.'
    ],
    tipsEn: [
      'Rotate your Swarm placements every 2 rounds so attackers cannot pre-clear them.',
      'Protect Lockdown from Sova/Brimstone ultimates.',
      'Stay within range of your Turret and Alarmbot to keep them active.'
    ]
  },
  {
    id: 'val-omen',
    agent: 'Omen',
    agentUuid: '8e253930-4c05-31dd-1b6c-968525494517',
    role: 'Controller',
    tier: 'S+',
    pickRate: '19.3%',
    bestMaps: ['Ascent', 'Split', 'Haven', 'Lotus'],
    difficulty: 'متوسط',
    difficultyEn: 'Medium',
    weaponLoadout: {
      pistol: 'Ghost + Paranoia (Blind) + Smoke',
      eco: 'Sheriff / Judge (مع TP جوه السموك)',
      fullBuy: 'Vandal / Phantom + Heavy Shield',
    },
    abilityPriority: ['Dark Cover (E)', 'Paranoia (Q)', 'Shrouded Step (C)'],
    lineups: [
      {
        map: 'Ascent',
        site: 'A Site',
        side: 'Defense',
        titleAr: 'One-Way Smoke على A Main',
        titleEn: 'Ascent A Main One-Way Smoke',
        descriptionAr: 'حط الـ Smoke فوق القوس الحجري بتاع A Main بحيث رجليهم تبانلك من تحت السموك وهم مش شايفينك خالص.',
        descriptionEn: 'Place Dark Cover on the A Main archway lip so you see enemy feet before they see you.'
      }
    ],
    tipsAr: [
      'الـ Paranoia (Q) بتعدي من الحيطان — اضربها لتيمك قبل ما يدخلوا السايت.',
      'استخدم From the Shadows (X) مش بس للـ Teleport؛ تقدر تاخد بيها الـ Spike من آخر الخريطة لو تكنسلها في اللحظة الصح!',
      'اعمل TP (C) على صناديق عالية أو جوه سموك عشان تاخد Off-Angles تفاجئ الخصم.'
    ],
    tipsEn: [
      'Paranoia goes through walls—use it to initiate site executes.',
      'You can pick up a dropped Spike using your Ultimate and canceling it.',
      'Use Shrouded Step to reach elevated off-angles.'
    ],
    creatorCredit: 'TemoonX'
  }
];

export const VALORANT_TRICKS: TrickEntry[] = [
  {
    id: 'val-trick-jump-peek',
    game: 'valorant',
    titleAr: 'تريكة Jump Peeking عشان تكشف الـ Operator من غير ما تموت',
    titleEn: 'Jump Peeking (Baiting Operator Shots)',
    categoryAr: 'حركة وميكانيكس',
    categoryEn: 'Movement & Info',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'امشي ناحية الزاوية بـ A أو D، وأول ما تقرب من الحافة نطّ (Jump) واضغط فوراً الاتجاه العكسي في الهوا (Air Strafe).',
      'كتفك ورأسك هيظهروا لأقل من ثانية — لو فيه Operator هيضرب في الهوا وهيفضح مكانه.',
      'بعدها تيمك يقدر يضرب عليه Flash أو Utility وياخد السايت.'
    ],
    stepsEn: [
      'Strafe toward the corner, jump right at the edge, and immediately airstrafe back to cover.',
      'Only your shoulder/edge peeks out for a split second—baits out Operator shots safely.'
    ],
    proNoteAr: 'متعملش Jump Peek مرتين من نفس الزاوية ورا بعض عشان القناص ممكن يتوقع توقيت نطتك.',
    proNoteEn: 'Never repeat jump peeks at the exact same timing twice.',
    creatorCredit: 'Megooii'
  },
  {
    id: 'val-trick-economy',
    game: 'valorant',
    titleAr: 'قاعدة الـ Economy الصح (إمتى تعمل Save وإمتى تشتري Force)',
    titleEn: 'The 2900 / 3900 Economy Rule',
    categoryAr: 'إدارة الفلوس',
    categoryEn: 'Economy & Macro',
    subject: 'Team Strategy',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'دايماً بص على خانة "Next Round Min" في شاشة الشراء — لازم تسيب فلوس تكفي 3900 (Vandal + Heavy Shield) للراوند الجاي.',
      'لو كسبت Pistol Round (الراوند الأولى)، اشتري Spectre/Bulldog + Heavy Shield عشان تستغل ضعف أسلحة الخصم (Anti-Eco).',
      'لو خسرت Pistol، اعمل Eco في الراوند التانية عشان تشتري Full Buy في الراوند التالتة مع التيم كله.'
    ],
    stepsEn: [
      'Always check "Next Round Min" to guarantee 3900+ credits on buy rounds.',
      'Force buy after winning Pistol Round to secure the 2nd round anti-eco.',
      'Save together as a team—never solo-buy while 4 teammates are on Eco.'
    ],
    proNoteAr: 'أكبر غلطة في الرانك المصري إن واحد يشتري Vandal لوحده والباقي معاهم Classic — اشتروا وخسروا سوا كفريق.',
    proNoteEn: 'Buy as a 5-man unit; broken buys lose half-after-half.',
    creatorCredit: 'VALORANT Arabia'
  },
  {
    id: 'val-trick-silent-drop',
    game: 'valorant',
    titleAr: 'النزول الصامت (Silent Drop) من على الصناديق',
    titleEn: 'Silent Drop / Crouch-Land Tech',
    categoryAr: 'صوتيات وحركة',
    categoryEn: 'Movement',
    subject: 'All Agents',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'لما تنزل من صندوق متوسط الارتفاع (زي Ascent A Boxes أو Haven C)، المس طرف الصندوق في النزول أو اعمل Shift-Walk.',
      'لو هتنط على سطح تاني، اضغط Ctrl (Crouch) قبل ما تلمس الأرض عشان تقلل المسافة الرأسية وتتجنب صوت الوقعة.'
    ],
    stepsEn: [
      'Walk off ledges slowly or clip a lower edge to avoid fall audio.',
      'Crouch just before landing on elevated props to eliminate sound cues.'
    ],
    proNoteAr: 'في الـ Clutch 1v1، صوت وقعة واحدة ممكن يكشف مكانك ويضيع الراوند.',
    proNoteEn: 'A single fall-audio cue gives away your position in 1v1 clutches.'
  }
];

export const CROSSHAIR_PRESETS: CrosshairPreset[] = [
  {
    id: 'ch-tenz',
    name: 'TenZ Classic Cyan',
    player: 'TenZ',
    region: 'Sentinels / NA',
    code: '0;s;1;P;c;5;h;0;m;1;0l;4;0o;2;0a;1;0f;0;1b;0;S;c;4;o;1',
    color: '#00ffff',
    dot: false,
    innerLength: 4,
    innerThickness: 2,
    innerOffset: 2,
    notesAr: 'أشهر كروس هير للـ Duelists والـ Headshots الدقيقة.',
    notesEn: 'Crisp cyan cross ideal for crisp headshots and Jett/Reyna entries.'
  },
  {
    id: 'ch-aspas',
    name: 'Aspas Precision White',
    player: 'aspas',
    region: 'Leviatán / BR',
    code: '0;P;c;8;u;FFFFFF;h;0;d;1;z;1;f;0;0l;4;0o;0;0a;1;0f;0;1b;0',
    color: '#ffffff',
    dot: false,
    innerLength: 4,
    innerThickness: 1,
    innerOffset: 1,
    notesAr: 'رفيع جداً وواضح على كل الخلفيات، ممتاز للـ Vandal.',
    notesEn: 'Ultra-thin white cross for high-visibility Vandal tapping.'
  },
  {
    id: 'ch-demon1',
    name: 'Demon1 Headshot Dot',
    player: 'Demon1',
    region: 'NRG / NA',
    code: '0;s;1;P;o;1;d;1;f;0;0b;0;1b;0;S;c;1;o;1',
    color: '#ffffff',
    dot: true,
    innerLength: 2,
    innerThickness: 2,
    innerOffset: 0,
    notesAr: 'نقطة صافية بتجبر عينك تركز على الراس فقط من مسافات بعيدة.',
    notesEn: 'Pure center dot that forces disciplined micro-adjustments.'
  },
  {
    id: 'ch-egy-green',
    name: 'Egyptian Ranked Neon Green',
    player: 'Megooii Style',
    region: 'MENA / Egypt',
    code: '0;P;c;1;h;0;0l;3;0v;3;0o;2;0a;1;0f;0;1b;0',
    color: '#00ff66',
    dot: false,
    innerLength: 3,
    innerThickness: 2,
    innerOffset: 2,
    notesAr: 'أخضر فاقع مبيختفيش في السموك ولا خريطة Breeze وSunset.',
    notesEn: 'High-contrast neon green visible across bright maps like Breeze.'
  }
];
