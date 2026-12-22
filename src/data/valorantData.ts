import type { CrosshairPreset, TrickEntry, ValorantSetup } from '../types';
import { VALORANT_PORTRAITS } from '../../valorantPortraits';

// valorant-api returns localized display names, while the curated history,
// video guides and loadouts are keyed by the English agent name. Keep a stable
// UUID -> English-name map so those lookups (and "newest" sorting) work in
// Arabic too. Unknown future agents simply fall back to their localized name.
export const AGENT_ENGLISH_NAME_BY_UUID: Record<string, string> = {
  '41fb69c1-4189-7b37-f117-bcaf1e96f1bf': 'Astra',
  '5f8d3a7f-467b-97f3-062c-13acf203c006': 'Breach',
  '9f0d8ba9-4140-b941-57d3-a7ad57c6b417': 'Brimstone',
  '22697a3d-45bf-8dd7-4fec-84a9e28c69d7': 'Chamber',
  '1dbf2edd-4729-0984-3115-daa5eed44993': 'Clove',
  '117ed9e3-49f3-6512-3ccf-0cada7e3823b': 'Cypher',
  'cc8b64c8-4b25-4ff9-6e7f-37b4da43d235': 'Deadlock',
  'dade69b4-4f5a-8528-247b-219e5a1facd6': 'Fade',
  'e370fa57-4757-3604-3648-499e1f642d3f': 'Gekko',
  '95b78ed7-4637-86d9-7e41-71ba8c293152': 'Harbor',
  'ddd5a15c-4fbe-42fa-3789-11a55ca5ee04': 'Hush',
  '0e38b510-41a8-5780-5e8f-568b2a4f2d6c': 'Iso',
  'add6443a-41bd-e414-f6ad-e58d267f4e95': 'Jett',
  '601dbbe7-43ce-be57-2a40-4abd24953621': 'KAY/O',
  '1e58de9c-4950-5125-93e9-a0aee9f98746': 'Killjoy',
  '7c8a4701-4de6-9355-b254-e09bc2a34b72': 'Miks',
  'bb2a4828-46eb-8cd1-e765-15848195d751': 'Neon',
  '8e253930-4c05-31dd-1b6c-968525494517': 'Omen',
  'eb93336a-449b-9c1b-0a54-a891f7921d69': 'Phoenix',
  'f94c3b30-42be-e959-889c-5aa313dba261': 'Raze',
  'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc': 'Reyna',
  '569fdd95-4d10-43ab-ca70-79becc718b46': 'Sage',
  '6f2a04ca-43e0-be17-7f36-b3908627744d': 'Skye',
  '320b2a48-4d9b-a075-30f1-1f93a9b638fa': 'Sova',
  'b444168c-4e35-8076-db47-ef9bf368f384': 'Tejo',
  '92eeef5d-43b5-1d4a-8d03-b3927a09034b': 'Veto',
  '707eab51-4836-f488-046a-cda6bf494859': 'Viper',
  'efba5359-4016-a1e5-7626-b1ae76895940': 'Vyse',
  'df1cb487-4902-002e-5c17-d28e83e78588': 'Waylay',
  '7f94d92c-4234-0a36-9646-3a87eb8b5c89': 'Yoru',
};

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
        titleAr: 'سهم Recon يكشف B Main من غير ما تطلع',
        titleEn: 'Ascent B Main Recon from Tiles',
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
  },
  {
    id: 'val-trick-deadzone',
    game: 'valorant',
    titleAr: 'تريكة الـ Deadzoning (الضرب الدقيق أثناء تغيير الاتجاه)',
    titleEn: 'Deadzone Counter-Strafing & Timing',
    categoryAr: 'حركة وتصويب',
    categoryEn: 'Aim & Movement',
    subject: 'All Agents',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'تحرك بـ A أو D وعند اللحظة التي تلمس فيها الزر العكسي (تصل سرعتك لصفر لجزء من الثانية)، أطلق طلقة أو طلقتين من Vandal ثم أكمل الحركة.',
      'هذه التقنية تجعل هدفك متحركاً دائماً في أعين الخصم بينما رصاصتك تخرج بدقة 100%.'
    ],
    stepsEn: [
      'Strafe left or right and fire a 1–2 bullet burst at the exact zero-velocity moment when reversing direction.',
      'You remain an elusive moving target while maintaining 100% first-shot accuracy.'
    ],
    proNoteAr: 'تدرّب عليها في الـ Range على البوتات مع تشغيل Shooting Error Graph لتضبط التوقيت.',
    proNoteEn: 'Practice in the Range with the Shooting Error Graph enabled to master zero-velocity timing.'
  },
  {
    id: 'val-trick-slicing-pie',
    game: 'valorant',
    titleAr: 'تقطيع الزوايا (Slicing the Pie) بدل الدخول المكشوف',
    titleEn: 'Slicing the Pie & Angle Isolation',
    categoryAr: 'تموضع وتكتيك',
    categoryEn: 'Positioning',
    subject: 'All Agents',
    difficulty: 'أساسي',
    difficultyEn: 'Basic',
    stepsAr: [
      'بدل ما تخرج بـ W أمام 3 زوايا في نفس الوقت، تحرك بـ A أو D ببطء وافحص كل زاوية لوحدها (1v1).',
      'احرص على أن تكون بعيداً عن الحائط الذي تنظر منه؛ اللاعب الأبعد عن الزاوية يرى الخصم أولاً (Angle Advantage).'
    ],
    stepsEn: [
      'Clear sites angle-by-angle using A/D strafes so you only ever expose yourself to one 1v1 at a time.',
      'Hug the far wall when peeking—geometry gives the player farther from the corner earlier vision.'
    ],
    proNoteAr: 'المسافة من الحائط تمنحك رؤية أسرع بجزء من الثانية قد يحسم كل مواجهة.',
    proNoteEn: 'Distance from cover grants crucial milliseconds of peeker angle advantage.'
  },
  {
    id: 'val-trick-spike-timing',
    game: 'valorant',
    titleAr: 'قراءة وقت الـ Spike (الـ 7 ثوانٍ والـ 4 ثوانٍ الذهبية)',
    titleEn: 'Spike Defuse Timing & Half-Tap Mindgames',
    categoryAr: 'كلتش ووعي خريطة',
    categoryEn: 'Clutch & Macro',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'الـ Spike يأخذ 45 ثانية للانفجار، و7 ثوانٍ للـ Defuse الكامل (3.5 ثانية للنصف).',
      'عند سماع تسارع صوت النبض للمرة الثانية (آخر 10 ثوانٍ) ومعك أقل من 7 ثوانٍ، ابدأ بـ Tap سريع لإجبار المهاجم على الظهور أو اخطف النصف فوراً.'
    ],
    stepsEn: [
      'The Spike takes 45s to detonate and 7s to full-defuse (3.5s to stick half).',
      'Use the 10-second and 5-second beep speed-ups to decide whether to fake-tap or commit to half.'
    ],
    proNoteAr: 'لا تجعل خطوة واحدة تفصلك عن الـ Defuse؛ إذا ثبتت على النصف ثم قتلت الخصم، يكفيك 3.5 ثانية فقط.',
    proNoteEn: 'Sticking half before taking the duel means you only need 3.5s left on the clock afterward.'
  },
  {
    id: 'val-trick-shoulder-peek',
    game: 'valorant',
    titleAr: 'البصّة من الكتف (Shoulder Peek) لجمع المعلومات بدون موت',
    titleEn: 'Shoulder Peek & Jiggle Peek for Free Info',
    categoryAr: 'حركة ومعلومات',
    categoryEn: 'Movement & Info',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'قف على مسافة خطوة من الزاوية، واطلع بجزء صغير من كتفك لمدة قصيرة جداً من غير ما تطلق، وبعدين ارجع ورا الحيطة.',
      'لو الخصم ضرب، عرفت مكانه ونوع سلاحه؛ ولو ما ضربش، يا إما الزاوية فاضية يا إما هو مستني.',
      'استخدم نفس البصّة بحركة Jiggle سريعة قبل الـ Wide Swing عشان تشتت تصويبه وتعرف مين واقف فين.'
    ],
    stepsEn: [
      'Stand one step from the corner, expose only a sliver of your shoulder for a moment without shooting, then reset behind cover.',
      'A shot tells you the enemy position and weapon; silence tells you the angle is empty or they are holding.',
      'Jiggle the same angle with a changing rhythm before a wide swing to break their crosshair placement.'
    ],
    proNoteAr: 'البصّة دي معلومات مجانية؛ ما تكررهاش بنفس التوقيت مرتين ورا بعض.',
    proNoteEn: 'Vary the rhythm every time. A repeated jiggle timing gets you pre-fired.'
  },
  {
    id: 'val-trick-trade',
    game: 'valorant',
    titleAr: 'التبادل (Trade) والمسافة الصح بينك وبين زميلك',
    titleEn: 'Trade / Refrag Spacing',
    categoryAr: 'تيم بلاي',
    categoryEn: 'Teamplay',
    subject: 'All Agents',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'امشي مع زميلك بمسافة قصيرة (خطوتين لثلاث) عشان لو مات تقدر تاخد اللي قتله في أقل من ثانية.',
      'ما تدخلوش الاتنين من نفس المكان؛ واحد يفتح الزاوية والتاني يجي من زاوية مختلفة عشان يضمن الـ Refrag.',
      'بعد التبادل ارجع لموقع آمن وأعد التموضع، مش تجري على القتلة اللي بعده.'
    ],
    stepsEn: [
      'Move with a teammate two or three steps behind you so his killer is instantly tradeable.',
      'Do not both enter from the same spot: one clears the angle while the other holds a different angle for the refrag.',
      'After the trade, reset to a safe position instead of chasing the next kill.'
    ],
    proNoteAr: 'التبادل بيحوّل خسارة 1v1 لكسب 1v1، واللي بيعرف يتبادل بيكسب المابات.',
    proNoteEn: 'Trading turns a lost duel into a won duel. It is the cheapest advantage in Valorant.'
  },
  {
    id: 'val-trick-off-angle',
    game: 'valorant',
    titleAr: 'الزاوية غير المتوقعة (Off-Angle) وتغييرها بعد أول ضربة',
    titleEn: 'Off-Angle Holding & Reposition After First Shot',
    categoryAr: 'تموضع',
    categoryEn: 'Positioning',
    subject: 'All Agents',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'اقف في مكان مش الزاوية المعتادة اللي كل الناس بتبص عليها، لكن بشرط يكون ليك مسار هروب أو تغطية.',
      'اضرب طلقة أو طلقتين وبعدين اتحرك فوراً؛ الخصم غالباً هيبص على مكانك القديم.',
      'ما تعيدش نفس الـ Off-Angle مرتين؛ بعد أول قتلة الخصم هيحفظها.'
    ],
    stepsEn: [
      'Hold an unusual angle that still gives you cover or an escape path.',
      'Take one or two shots, then reposition immediately: the enemy will pre-aim your old spot.',
      'Never reuse the same off-angle twice: it is a one-time card.'
    ],
    proNoteAr: 'الـ Off-Angle مش مكان غريب وخلاص؛ لازم يكون عنده تغطية ومسار هروب.',
    proNoteEn: 'An off-angle without cover is just a free kill for the enemy team.'
  },
  {
    id: 'val-trick-post-plant',
    game: 'valorant',
    titleAr: 'الكراسباير بعد الزرع (Post-Plant) واللعب على الوقت',
    titleEn: 'Post-Plant Crossfire & Time Play',
    categoryAr: 'ماكرو وكلتش',
    categoryEn: 'Macro & Clutch',
    subject: 'All Agents',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'بعد الزرع مش لازم تقتل؛ انت كسبت الوقت. العب زوايا متقاطعة بحيث أي Defuse يتعرض لنار من اتنين اتجاهات.',
      'راقب صوت الـ Defuse: النصف بياخد 3.5 ثانية، فاستخدم الصوت عشان توقّت البصّة بدل ما تبص عشوائي.',
      'لو الخصم عنده وقت كتير، ابعد عن السبايك وخليك في زاوية أمان؛ القرب الزيادة بيخسرك الكلاتش.'
    ],
    stepsEn: [
      'After the plant, killing is optional: you already own the clock. Hold crossfires so any defuse takes fire from two directions.',
      'Listen to the defuse sound instead of peeking on a guess: half-defuse takes 3.5s.',
      'With plenty of time left, hold a safe angle away from the spike instead of hugging it.'
    ],
    proNoteAr: 'احسب الوقت: لو فاضل 7 ثواني والخصم مش ظاهر، الـ Tap ممكن يخلّص بدل ما تتفاجئ.',
    proNoteEn: 'Do the math: with 7s left and no enemy shown, a tap can finish it before you get surprised.'
  },
  {
    id: 'val-trick-flash-protocol',
    game: 'valorant',
    titleAr: 'بروتوكول الفلاش: فلاش لزميلك مش لنفسك',
    titleEn: 'Flash Protocol: Pop-Flash for Your Entry',
    categoryAr: 'أدوات وتيم بلاي',
    categoryEn: 'Utility & Teamplay',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'لو معاك Initiator، الفلاش بيتعمل قبل ما الـ Duelist يدخل، ويتفجر فوق الحيطة أو فوق راس الخصم عشان ما يبقاش عنده وقت يغمض عينه.',
      'الـ Duelist يقول "فلاش" قبلها ويدخل بعد الانفجار مباشرة، مش قبلها.',
      'ما تعملش Dry Peek بعد الفلاش؛ الخصم اللي اتنحى ممكن يكون رجع لمكانه تاني.'
    ],
    stepsEn: [
      'Pop-flash over a wall or above the enemy head so they have no time to turn away, then the duelist enters on the pop.',
      'Call the flash before throwing it and enter right after it pops, not before.',
      'Do not dry-peek after the flash: a blinded enemy may already have repositioned.'
    ],
    proNoteAr: 'فلاش واحد متوقت صح أنفع من 3 فلاشات عشوائية.',
    proNoteEn: 'One well-timed pop-flash beats three random flashes.'
  },
  {
    id: 'val-trick-retake',
    game: 'valorant',
    titleAr: 'الرتيك المنظم: جمّع الأدوات وادخلوا مع بعض',
    titleEn: 'Organized Retake: Utility First, Enter Together',
    categoryAr: 'تكتيك فريقي',
    categoryEn: 'Team Strategy',
    subject: 'All Agents',
    difficulty: 'احترافي',
    difficultyEn: 'Pro',
    stepsAr: [
      'قبل الرتيك حدد مواقع الخصم من المعلومات والأصوات، ومتحاولش تدخل لوحدك.',
      'استخدم الأدوات (سموك، مولوتوف، فلاش) مرة واحدة وفي نفس التوقيت؛ والدخول يكون من أكتر من اتجاه بعد الانفجار.',
      'بعد ما تكسب السايت ثبّت الزوايا قبل الـ Defuse؛ مفيش حد يفكّ وانت لسه بتبص على الزوايا.'
    ],
    stepsEn: [
      'Locate the defenders from info and sound before the retake, and never enter alone.',
      'Layer smokes, molly and flashes together, then enter from multiple directions right after the pop.',
      'After winning the site, clear the remaining angles before defusing: someone must cover the defuse.'
    ],
    proNoteAr: 'الرتيك اللي بيدخل واحد ورا التاني غالباً بيخسر؛ 3 مع بعض أحسن من 5 على أجزاء.',
    proNoteEn: 'Trickling in loses retakes. Three together beats five one by one.'
  },
  {
    id: 'val-trick-wallbang',
    game: 'valorant',
    titleAr: 'الولبانج المضبوط بدل الرصاص العشوائي',
    titleEn: 'Wallbang Fundamentals: Only With Info',
    categoryAr: 'أساسيات الخريطة',
    categoryEn: 'Map Fundamentals',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'اضرب في الحيطة بس لما يكون عندك معلومة (صوت، رايكون، أو ضربة سابقة) وانت متأكد إن الخصم قريب من وش الحيطة.',
      'اختبر الحيطة في الرينج أو في الخريطة اللي بتلعبها؛ مش كل حيطة بتعدي رصاص.',
      'اطلق Bursts قصيرة وانت بتحرك بين النقط عشان تقلل استهلاك المخزن وتعرف تصيب.'
    ],
    stepsEn: [
      'Only wallbang when you have info (sound, recon, or a previous hit) and the enemy is close to the thin side.',
      'Test walls in the Range or custom games: not every wall is penetrable.',
      'Fire short bursts while moving between spots to keep your magazine and your accuracy.'
    ],
    proNoteAr: 'ما تصرفش المخزن كله على وولبانج بدون معلومة؛ الرصاص اللي ضاع ممكن يكون هو اللي كان هيكسبك الجولة.',
    proNoteEn: 'Do not dump a full magazine through a wall without info: those are the bullets you need for the real fight.'
  },
  {
    id: 'val-trick-plant',
    game: 'valorant',
    titleAr: 'الزرع السريع والوهمي (Fast / Fake Plant)',
    titleEn: 'Fast Plant vs Fake Plant',
    categoryAr: 'ماكرو',
    categoryEn: 'Macro',
    subject: 'All Agents',
    difficulty: 'متوسط',
    difficultyEn: 'Intermediate',
    stepsAr: [
      'الزرع السريع في مكان مكشوف بيحوّل الـ 45 ثانية لضغط فوري، لكنه خطر لو الخصم قريب.',
      'لو الوقت معاك، اعمل صوت الزرع ثم اخرج (Fake Plant) عشان تجبر الخصم على رتيك متسرع.',
      'اختار مكان الزرع بحيث يكون مرئي بالعافية من موقعك الآمن، مش مكشوف للخصم من غير ما تتحرك.'
    ],
    stepsEn: [
      'A fast plant turns the clock into instant pressure, but it is dangerous when an enemy is close.',
      'When you have time, start the plant sound then leave (fake plant) to force an early, rushed retake.',
      'Pick a plant spot you can barely see from your safe angle, not one that exposes you.'
    ],
    proNoteAr: 'سبايك مزروع في مكان وحش أحسن من زرعة سريعة في مكان ميت.',
    proNoteEn: 'A bad plant spot is worse than a slow plant. Plant where you can still play the post-plant.'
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
    notesAr: 'أشهر كروس هير للمبارزين وللتصويب الدقيق على الرأس.',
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
    notesAr: 'نقطة صافية بتجبر عينك تركز على الرأس فقط من مسافات بعيدة.',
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


// VALORANT rosters pulled on 2026-12-12, one record per team we follow. Every
// player keeps the source page the name came from so a card can be traced back.
// No portraits: the source does not license them, so cards show initials.
export type ValorantRosterPlayer = {
  player: string;
  page?: string;
  photo?: string | null;
  credit?: string;
  photoSource?: { provider?: string; page?: string; image?: string };
  stream?: { platform?: string; handle?: string } | null;
  // VALORANT teams publish almost no roles: only captain/IGL and coach exist, and
  // these two flags are the only markers the cards are allowed to know about.
  captain?: boolean;
  unconfirmed?: boolean;
};
export type ValorantRosterTeam = {
  name: string;
  region?: string;
  pulledOn?: string;
  incomplete?: boolean;
  // Staff never render as player cards; they sit in their own line under the grid.
  staff?: string[];
  players: ValorantRosterPlayer[];
};
type ValorantRosterFile = {
  pulledOn?: string;
  creditLine?: string;
  source?: string;
  teams: ValorantRosterTeam[];
  notCaptured?: Array<{ team: string; region?: string; reason?: string }>;
  historicTeams?: Array<{ team: string; disbandedOn?: string; source?: string }>;
};

export const VALORANT_ROSTERS: ValorantRosterFile = {"pulledOn":"2026-12-12","creditLine":"Photo: Riot Games","teams":[{"name":"BBL Esports","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Lar0k","page":"https://www.thespike.gg/player/lar0k/45516","photo":"https://static.lolesports.com/players/1784892651794_Lar0k-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bbl","image":"https://static.lolesports.com/players/1784892651794_Lar0k-01.png"},"stream":{"platform":"twitch","handle":"lar0kfps"}},{"player":"Loita","page":"https://www.thespike.gg/player/loita/40609","photo":"https://static.lolesports.com/players/1784892442157_Loita-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bbl","image":"https://static.lolesports.com/players/1784892442157_Loita-01.png"},"stream":{"platform":"twitch","handle":"loitatolo"}},{"player":"Rosé","page":"https://www.thespike.gg/player/rose/4650","photo":"https://cdn.thespike.gg/jj%25206%2FRose%20-%205-min_1746040214014.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/rose/4650","image":"https://cdn.thespike.gg/jj%25206%2FRose%20-%205-min_1746040214014.png"},"stream":{"platform":"twitch","handle":"erenrose"}},{"player":"oroni","page":"https://www.thespike.gg/player/oroni/72966","photo":"https://liquipedia.net/commons/images/thumb/4/4e/BBL_Esports_2022_lightmode.png/600px-BBL_Esports_2022_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/oroni","image":"https://liquipedia.net/commons/images/thumb/4/4e/BBL_Esports_2022_lightmode.png/600px-BBL_Esports_2022_lightmode.png"},"stream":null},{"player":"ComeBack","page":"https://www.thespike.gg/player/comeback/66168","photo":"https://static.lolesports.com/players/1776949400703_Comeback-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/natus-vincere","image":"https://static.lolesports.com/players/1776949400703_Comeback-01.png"},"stream":{"platform":"youtube","handle":"@ComeBackFPS"}}]},{"name":"FNATIC","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"kaajak","page":"https://www.thespike.gg/player/kaajak/67820","photo":"https://static.lolesports.com/players/1784892007068_Kaajak-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/fnatic","image":"https://static.lolesports.com/players/1784892007068_Kaajak-01.png"},"stream":{"platform":"twitch","handle":"kaajak1"}},{"player":"Cloud","page":"https://www.thespike.gg/player/cloud/8967","photo":"https://static.lolesports.com/players/1784891996511_Cloud-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/fnatic","image":"https://static.lolesports.com/players/1784891996511_Cloud-01.png"},"stream":{"platform":"twitch","handle":"cloudvlr"}},{"player":"marteen","page":"https://www.thespike.gg/player/marteen/18340","photo":"https://static.lolesports.com/players/1784890400386_marteen-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/gentle-mates","image":"https://static.lolesports.com/players/1784890400386_marteen-01.png"},"stream":{"platform":"twitch","handle":"imthemarteen"}},{"player":"valyn","page":"https://www.thespike.gg/player/valyn/3079","photo":"https://cdn.thespike.gg/player%2520images%25203%2FTHEGUARD_Valyn_1649872522749.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/valyn/3079","image":"https://cdn.thespike.gg/player%2520images%25203%2FTHEGUARD_Valyn_1649872522749.png"},"stream":{"platform":"twitch","handle":"valynfps"}},{"player":"Minny","page":"https://www.thespike.gg/player/minny/39061","photo":"https://static.lolesports.com/players/1784890406888_minny-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/gentle-mates","image":"https://static.lolesports.com/players/1784890406888_minny-01.png"},"stream":{"platform":"twitch","handle":"Minny"}}]},{"name":"FUT Esports","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"yetujey","page":"https://www.thespike.gg/player/yetujey/13099","photo":"https://cdn.thespike.gg/player%2520images%25203%2FFIREFLUXYOUNG_Y2J_1646672901029.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/yetujey/13099","image":"https://cdn.thespike.gg/player%2520images%25203%2FFIREFLUXYOUNG_Y2J_1646672901029.png"},"stream":null},{"player":"Wo0t","page":"https://www.thespike.gg/player/wo0t/33531","photo":"https://static.lolesports.com/players/1784890186701_Wo0T-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-heretics","image":"https://static.lolesports.com/players/1784890186701_Wo0T-01.png"},"stream":{"platform":"twitch","handle":"wootvl"}},{"player":"batujnax","page":"https://www.thespike.gg/player/batujnax/30772","photo":"https://liquipedia.net/commons/images/thumb/9/90/Futbolist_2021_lightmode.png/600px-Futbolist_2021_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/batujnax","image":"https://liquipedia.net/commons/images/thumb/9/90/Futbolist_2021_lightmode.png/600px-Futbolist_2021_lightmode.png"},"stream":{"platform":"twitch","handle":"batujnax"}},{"player":"hezacoil","page":"https://www.thespike.gg/player/hezacoil/64647","photo":"https://liquipedia.net/commons/images/thumb/9/90/Futbolist_2021_lightmode.png/600px-Futbolist_2021_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/hezacoil","image":"https://liquipedia.net/commons/images/thumb/9/90/Futbolist_2021_lightmode.png/600px-Futbolist_2021_lightmode.png"},"stream":null},{"player":"aspas","page":"https://www.thespike.gg/player/aspas/13263","photo":"https://cdn.thespike.gg/.Bruno%2Faspas_1742325220934.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/aspas/13263","image":"https://cdn.thespike.gg/.Bruno%2Faspas_1742325220934.png"},"stream":{"platform":"twitch","handle":"aspaszin"}}]},{"name":"Karmine Corp","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"avez","page":"https://www.thespike.gg/player/avez/42367","photo":"https://static.lolesports.com/players/1784890469063_Avez-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/karmine-corp","image":"https://static.lolesports.com/players/1784890469063_Avez-01.png"},"stream":{"platform":"twitch","handle":"avezvlr"}},{"player":"SUYGETSU","page":"https://www.thespike.gg/player/suygetsu/2362","photo":"https://static.lolesports.com/players/1784890480086_SUYGETSU-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/karmine-corp","image":"https://static.lolesports.com/players/1784890480086_SUYGETSU-01.png"},"stream":{"platform":"twitch","handle":"suygetsu"}},{"player":"dos9","page":"https://www.thespike.gg/player/dos9/28970","photo":"https://static.lolesports.com/players/1784890485647_Dos9-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/karmine-corp","image":"https://static.lolesports.com/players/1784890485647_Dos9-01.png"},"stream":{"platform":"twitch","handle":"dos9vlr"}},{"player":"LêwN","page":"https://www.thespike.gg/player/lewn/45498","photo":"https://liquipedia.net/commons/images/thumb/0/0e/Karmine_Corp_lightmode.png/600px-Karmine_Corp_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/LêwN","image":"https://liquipedia.net/commons/images/thumb/0/0e/Karmine_Corp_lightmode.png/600px-Karmine_Corp_lightmode.png"},"stream":{"platform":"twitch","handle":"lewnval"}},{"player":"N4RRATE","page":"https://www.thespike.gg/player/n4rrate/59947","photo":"https://static.lolesports.com/players/1784890474493_N4RRATE-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/karmine-corp","image":"https://static.lolesports.com/players/1784890474493_N4RRATE-01.png"},"stream":{"platform":"twitch","handle":"N4RRATE"}}]},{"name":"Gentle Mates","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Alfajer","page":"https://www.thespike.gg/player/alfajer/27040","photo":"https://static.lolesports.com/players/1784892012477_Alfajer-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/fnatic","image":"https://static.lolesports.com/players/1784892012477_Alfajer-01.png"},"stream":{"platform":"twitch","handle":"Alfajer"}},{"player":"Boaster","page":"https://www.thespike.gg/player/boaster/246","photo":"https://static.lolesports.com/players/1784892017822_Boaster-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/fnatic","image":"https://static.lolesports.com/players/1784892017822_Boaster-01.png"},"stream":{"platform":"twitch","handle":"OfficialBoaster"}},{"player":"kozzy","page":"https://www.thespike.gg/player/kozzy/83660","photo":"https://liquipedia.net/commons/images/thumb/c/c0/Gentle_Mates_2024_lightmode.png/600px-Gentle_Mates_2024_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/kozzy","image":"https://liquipedia.net/commons/images/thumb/c/c0/Gentle_Mates_2024_lightmode.png/600px-Gentle_Mates_2024_lightmode.png"},"stream":null},{"player":"Magnum","page":"https://www.thespike.gg/player/magnum/1049","photo":"https://cdn.thespike.gg/Player%2520Images%25205%2Fmagnum_1673542814413.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/magnum/1049","image":"https://cdn.thespike.gg/Player%2520Images%25205%2Fmagnum_1673542814413.png"},"stream":{"platform":"twitch","handle":"justmagnum_"}},{"player":"Ruxic","page":"https://www.thespike.gg/player/ruxic/28712","photo":"https://static.lolesports.com/players/1784890354575_Ruxic-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/natus-vincere","image":"https://static.lolesports.com/players/1784890354575_Ruxic-01.png"},"stream":{"platform":"twitch","handle":"ruxicfps"}}]},{"name":"Team Heretics","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"RieNs","page":"https://www.thespike.gg/player/riens/18065","photo":"https://static.lolesports.com/players/1784890206820_RieNs-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-heretics","image":"https://static.lolesports.com/players/1784890206820_RieNs-01.png"},"stream":{"platform":"twitch","handle":"riensfps"}},{"player":"benjyfishy","page":"https://www.thespike.gg/player/benjyfishy/50256","photo":"https://static.lolesports.com/players/1784890195127_benjyfishy-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-heretics","image":"https://static.lolesports.com/players/1784890195127_benjyfishy-01.png"},"stream":{"platform":"twitch","handle":"benjyfishy"}},{"player":"Niklas","page":"https://www.vlr.gg/player/46268/niklas","photo":"https://owcdn.net/img/665b775b3da55.png","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/46268/niklas","image":"https://owcdn.net/img/665b775b3da55.png"}},{"player":"neilzinho","page":"https://www.vlr.gg/player/29066/neilzinho","photo":"@heretics-neilzinho","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/Neilzinho","image":"https://liquipedia.net/commons/images/1/1f/Neilzinho_at_VCT_Masters_Shanghai_2024.jpg"}},{"player":"Copper","photo":null}],"staff":["weber","Rob"]},{"name":"Team Liquid","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"kamo","page":"https://www.thespike.gg/player/kamo/24118","photo":"https://static.lolesports.com/players/1784890123163_kamo-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-liquid","image":"https://static.lolesports.com/players/1784890123163_kamo-01.png"},"stream":{"platform":"twitch","handle":"kamoyes"}},{"player":"GSR","page":"https://www.thespike.gg/player/gsr/75422","photo":"https://liquipedia.net/commons/images/thumb/0/01/Team_Liquid_2024_lightmode.png/600px-Team_Liquid_2024_lightmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/GSR","image":"https://liquipedia.net/commons/images/thumb/0/01/Team_Liquid_2024_lightmode.png/600px-Team_Liquid_2024_lightmode.png"},"stream":{"platform":"twitch","handle":"gsr2323"}},{"player":"nAts","page":"https://www.vlr.gg/player/9651/nats","photo":"@liquid-nats","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/NAts","image":"https://liquipedia.net/commons/images/f/f1/TL_nAts_at_Valorant_Champions_2026.jpg"}},{"player":"Mol","page":"https://www.vlr.gg/player/25349/mol","photo":"https://owcdn.net/img/697355ca0de32.png","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/25349/mol","image":"https://owcdn.net/img/697355ca0de32.png"}},{"player":"cauzed","photo":null}],"staff":["LohaN","yaotziN"]},{"name":"Team Vitality","region":"emea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Sayonara","page":"https://www.thespike.gg/player/sayonara/51858","photo":"https://static.lolesports.com/players/1784890047219_Sayonara-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-vitality","image":"https://static.lolesports.com/players/1784890047219_Sayonara-01.png"},"stream":{"platform":"twitch","handle":"sayonaravl"}},{"player":"Chronicle","page":"https://www.thespike.gg/player/chronicle/598","photo":"https://static.lolesports.com/players/1784890041634_Chronicle-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-vitality","image":"https://static.lolesports.com/players/1784890041634_Chronicle-01.png"},"stream":{"platform":"twitch","handle":"chronicle"}},{"player":"Jamppi","page":"https://www.thespike.gg/player/jamppi/19961","photo":"https://static.lolesports.com/players/1784890030162_Jamppi-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-vitality","image":"https://static.lolesports.com/players/1784890030162_Jamppi-01.png"},"stream":{"platform":"twitch","handle":"superjamppi"}},{"player":"PROFEK","page":"https://www.thespike.gg/player/profek/5845","photo":"https://static.lolesports.com/players/1784890035719_PROFEK-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/team-vitality","image":"https://static.lolesports.com/players/1784890035719_PROFEK-01.png"},"stream":null},{"player":"jawgemo","page":"https://www.thespike.gg/player/jawgemo/12728","photo":"https://cdn.thespike.gg/Franchise%2520Teams%2FEG_Jawgemo_1676485779696.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/jawgemo/12728","image":"https://cdn.thespike.gg/Franchise%2520Teams%2FEG_Jawgemo_1676485779696.png"},"stream":{"platform":"twitch","handle":"jawgemo"}}]},{"name":"All Gamers","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"K1ra","page":"https://www.thespike.gg/player/k1ra/73544","photo":"https://static.lolesports.com/players/1768681351411_k1ra.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/all-gamers","image":"https://static.lolesports.com/players/1768681351411_k1ra.png"},"stream":null},{"player":"Shr1mp","page":"https://www.thespike.gg/player/shr1mp/42817","photo":"https://static.lolesports.com/players/1768682332135_shr1mp.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/all-gamers","image":"https://static.lolesports.com/players/1768682332135_shr1mp.png"},"stream":null},{"player":"iamgrq","page":"https://www.thespike.gg/player/iamgrq/81603","photo":"https://liquipedia.net/commons/images/thumb/c/cf/All_Gamers_allmode.png/600px-All_Gamers_allmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/iamgrq","image":"https://liquipedia.net/commons/images/thumb/c/cf/All_Gamers_allmode.png/600px-All_Gamers_allmode.png"},"stream":null},{"player":"f4ngeer","page":"https://www.thespike.gg/player/f4ngeer/36557","photo":"https://static.lolesports.com/players/1768680494967_f4ngeer.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/all-gamers","image":"https://static.lolesports.com/players/1768680494967_f4ngeer.png"},"stream":{"platform":"twitch","handle":"f4ngeer"}},{"player":"Spring","page":"https://www.thespike.gg/player/spring/10062","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fspring_1736812423355.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/spring/10062","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fspring_1736812423355.png"},"stream":null},{"player":"Jinggg","page":"https://www.thespike.gg/player/jinggg/10319","photo":"https://static.lolesports.com/players/1768730539676_jinggg.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/paper-rex","image":"https://static.lolesports.com/players/1768730539676_jinggg.png"},"stream":{"platform":"twitch","handle":"jingggxd"}}]},{"name":"Bilibili Gaming","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"whz","page":"https://www.thespike.gg/player/whz/14406","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fwhzy_1736807435469.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/whz/14406","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fwhzy_1736807435469.png"},"stream":null},{"player":"Knight","page":"https://www.thespike.gg/player/knight/26148","photo":"https://static.lolesports.com/players/1768681440591_knight.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bilibili-gaming","image":"https://static.lolesports.com/players/1768681440591_knight.png"},"stream":null},{"player":"nephh","page":"https://www.thespike.gg/player/nephh/18948","photo":"https://static.lolesports.com/players/1768681776532_nephh.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bilibili-gaming","image":"https://static.lolesports.com/players/1768681776532_nephh.png"},"stream":{"platform":"twitch","handle":"nephhhy"}},{"player":"rushia","page":"https://www.thespike.gg/player/rushia/75023","photo":"https://static.lolesports.com/players/1768682237349_rushia.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bilibili-gaming","image":"https://static.lolesports.com/players/1768682237349_rushia.png"},"stream":null},{"player":"bud","page":"https://www.thespike.gg/player/bud/81167","photo":"https://static.lolesports.com/players/1768679941637_bud.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/bilibili-gaming","image":"https://static.lolesports.com/players/1768679941637_bud.png"},"stream":null},{"player":"yilai","page":"https://www.thespike.gg/player/yilai/84448","photo":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/yilai","image":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png"},"stream":null},{"player":"FT","page":"https://www.thespike.gg/player/ft/86663","photo":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/FT","image":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png"},"stream":null},{"player":"Smoggy","page":"https://www.thespike.gg/player/smoggy/13475","photo":"https://static.lolesports.com/players/1768682410328_smoggy.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/edward-gaming","image":"https://static.lolesports.com/players/1768682410328_smoggy.png"},"stream":null},{"player":"alvinboy","page":"https://www.thespike.gg/player/alvinboy/30203","photo":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/alvinboy","image":"https://liquipedia.net/commons/images/thumb/5/50/Bilibili_Gaming_2021_allmode.png/600px-Bilibili_Gaming_2021_allmode.png"},"stream":null}]},{"name":"EDward Gaming","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Jieni7","photo":"@edg-jieni7"},{"player":"stew","photo":"@edg-stew"},{"player":"Hibari","photo":null},{"player":"Autumn","photo":"@edg-autumn"},{"player":"Indigo","photo":"@edg-indigo"}],"staff":["signed"]},{"name":"JD Gaming","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"jkuro","page":"https://www.thespike.gg/player/jkuro/69527","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fjkuro_1736809442455.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/jkuro/69527","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fjkuro_1736809442455.png"},"stream":null},{"player":"Yuicaw","page":"https://www.thespike.gg/player/yuicaw/10063","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fyuicaw_1736812423355.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/yuicaw/10063","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fyuicaw_1736812423355.png"},"stream":{"platform":"youtube","handle":"channel/UCC27aNTJSoCBI27YbO4l4NQ"}},{"player":"zhe","page":"https://www.thespike.gg/player/zhe/74838","photo":"https://liquipedia.net/commons/images/thumb/d/d6/JD_Gaming_2021_allmode.png/600px-JD_Gaming_2021_allmode.png","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia","page":"https://liquipedia.net/valorant/zhe","image":"https://liquipedia.net/commons/images/thumb/d/d6/JD_Gaming_2021_allmode.png/600px-JD_Gaming_2021_allmode.png"},"stream":null},{"player":"BerLIN","page":"https://www.thespike.gg/player/berlin/9941","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fberlin_1736809222715.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/berlin/9941","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fberlin_1736809222715.png"},"stream":{"platform":"twitch","handle":"berlin_0419"}},{"player":"crownfisher","page":"https://www.thespike.gg/player/crownfisher/85701","photo":null,"stream":null},{"player":"glacier","page":"https://www.thespike.gg/player/glacier/79787","photo":null,"stream":null}]},{"name":"Trace Esports","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"FengF","page":"https://www.thespike.gg/player/fengf/13474","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Ffengf_1736811475058.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/fengf/13474","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Ffengf_1736811475058.png"},"stream":null},{"player":"Kai","page":"https://www.thespike.gg/player/kai/63028","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fkai_1736811475058.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/kai/63028","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fkai_1736811475058.png"},"stream":null},{"player":"LuoK1ng","page":"https://www.thespike.gg/player/luok1ng/26582","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fluoking_1736811475058.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/luok1ng/26582","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fluoking_1736811475058.png"},"stream":null},{"player":"deLb","page":"https://www.thespike.gg/player/delb/12369","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fdelb_1736806143334.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/delb/12369","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fdelb_1736806143334.png"},"stream":null},{"player":"Abo","page":"https://www.thespike.gg/player/abo/14587","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fabo_1736811231227.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/abo/14587","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fabo_1736811231227.png"},"stream":null},{"player":"Toosy","page":"https://www.thespike.gg/player/toosy/87088","photo":null,"stream":null},{"player":"CHICHOO","page":"https://www.thespike.gg/player/chichoo/27109","photo":"https://static.lolesports.com/players/1768680020933_chichoo.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/edward-gaming","image":"https://static.lolesports.com/players/1768680020933_chichoo.png"},"stream":null},{"player":"nobody","page":"https://www.thespike.gg/player/nobody/3546","photo":"https://static.lolesports.com/players/1768681823755_nobody.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/edward-gaming","image":"https://static.lolesports.com/players/1768681823755_nobody.png"},"stream":null},{"player":"Nicc","page":"https://www.thespike.gg/player/nicc/18219","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fnicc_1736807914604.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/nicc/18219","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fnicc_1736807914604.png"},"stream":null}]},{"name":"TYLOO","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"slowly","page":"https://www.thespike.gg/player/slowly/75129","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fslowly_1736811768352.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/slowly/75129","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fslowly_1736811768352.png"},"stream":null},{"player":"Splash","page":"https://www.thespike.gg/player/splash/69594","photo":null,"stream":{"platform":"twitch","handle":"splashvlrt"}},{"player":"SiuFatBB","page":"https://www.thespike.gg/player/siufatbb/10000","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fsiufatbb_1736812423355.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/siufatbb/10000","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fsiufatbb_1736812423355.png"},"stream":{"platform":"twitch","handle":"siufatbbpkh"}},{"player":"xihe","page":"https://www.thespike.gg/player/xihe/85738","photo":null,"stream":null}]},{"name":"T1","region":"korea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"iZu","page":"https://www.thespike.gg/player/izu/49967","photo":"https://static.lolesports.com/players/1768730183441_izu.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/t1","image":"https://static.lolesports.com/players/1768730183441_izu.png"},"stream":{"platform":"twitch","handle":"izuvlrt"}},{"player":"stax","page":"https://www.thespike.gg/player/stax/2607","photo":"https://static.lolesports.com/players/1768730279164_stax.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/t1","image":"https://static.lolesports.com/players/1768730279164_stax.png"},"stream":{"platform":"twitch","handle":"staxvlrt"}},{"player":"BuZz","page":"https://www.thespike.gg/player/buzz/3531","photo":"https://static.lolesports.com/players/1768730141087_buzz.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/t1","image":"https://static.lolesports.com/players/1768730141087_buzz.png"},"stream":{"platform":"twitch","handle":"buzzkr"}},{"player":"crashies","page":"https://www.thespike.gg/player/crashies/35","photo":"https://static.lolesports.com/players/1784892002056_Crashies-01.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/fnatic","image":"https://static.lolesports.com/players/1784892002056_Crashies-01.png"},"stream":{"platform":"twitch","handle":"crashies"}},{"player":"TenZ","page":"https://www.thespike.gg/player/tenz/265","photo":"https://cdn.thespike.gg/Franchise%2520Teams%2FSEN_tenz_1677519139321.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/tenz/265","image":"https://cdn.thespike.gg/Franchise%2520Teams%2FSEN_tenz_1677519139321.png"},"stream":{"platform":"twitch","handle":"tenz"}}]},{"name":"DRX","region":"korea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Yong","page":"https://www.thespike.gg/player/yong/76499","photo":"https://cdn.imweb.me/thumbnail/20260601/1615d038af028.png","credit":"Photo: DRX","photoSource":{"provider":"DRX official site","page":"https://www.drx.gg/valorant","image":"https://cdn.imweb.me/thumbnail/20260601/1615d038af028.png"},"stream":{"platform":"youtube","handle":"@yong_e6400"}},{"player":"Flicker","page":"https://www.thespike.gg/player/flicker/76501","photo":"https://cdn.imweb.me/thumbnail/20260714/7f76c1b09d330.png","credit":"Photo: DRX","photoSource":{"provider":"DRX official site","page":"https://www.drx.gg/valorant","image":"https://cdn.imweb.me/thumbnail/20260714/7f76c1b09d330.png"},"stream":null},{"player":"apeX","page":"https://www.thespike.gg/player/apex/58459","photo":"https://cdn.imweb.me/thumbnail/20261127/9e8ecbb34ce7e.png","credit":"Photo: DRX","photoSource":{"provider":"DRX official site","page":"https://www.drx.gg/valorant","image":"https://cdn.imweb.me/thumbnail/20261127/9e8ecbb34ce7e.png"},"stream":null},{"player":"XoNs","page":"https://www.thespike.gg/player/xons/84628","photo":"https://cdn.imweb.me/thumbnail/20261127/e17c36a09797e.png","credit":"Photo: DRX","photoSource":{"provider":"DRX official site","page":"https://www.drx.gg/valorant","image":"https://cdn.imweb.me/thumbnail/20261127/e17c36a09797e.png"},"stream":null},{"player":"winter","page":"https://www.thespike.gg/player/winter/11694","photo":"https://cdn.imweb.me/thumbnail/20261208/192b5d77a4b2e.png","credit":"Photo: DRX","photoSource":{"provider":"DRX official site","page":"https://www.drx.gg/valorant","image":"https://cdn.imweb.me/thumbnail/20261208/192b5d77a4b2e.png"},"stream":null}],"staff":["NGen"]},{"name":"Nongshim RedForce","region":"korea","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Xross","page":"https://www.thespike.gg/player/xross/69570","photo":"https://static.lolesports.com/players/1768730789144_xross.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/nongshim-redforce","image":"https://static.lolesports.com/players/1768730789144_xross.png"},"stream":{"platform":"twitch","handle":"xrossvlrt"}},{"player":"Francis","page":"https://www.thespike.gg/player/francis/54150","photo":"https://static.lolesports.com/players/1768730624019_francis.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/nongshim-redforce","image":"https://static.lolesports.com/players/1768730624019_francis.png"},"stream":null},{"player":"Ivy","page":"https://www.thespike.gg/player/ivy/33709","photo":"https://static.lolesports.com/players/1768730649157_ivy.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/nongshim-redforce","image":"https://static.lolesports.com/players/1768730649157_ivy.png"},"stream":null},{"player":"Rb","page":"https://www.thespike.gg/player/rb/2609","photo":"https://static.lolesports.com/players/1768730684375_rb.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/nongshim-redforce","image":"https://static.lolesports.com/players/1768730684375_rb.png"},"stream":{"platform":"twitch","handle":"rb0f"}},{"player":"UdoTan","page":"https://www.thespike.gg/player/udotan/46519","photo":"https://static.lolesports.com/players/1768731326173_udotan.png","credit":"Photo: Riot Games","photoSource":{"provider":"Riot Games VCT official site","page":"https://valorantesports.com/en-US/teams/nongshim-redforce","image":"https://static.lolesports.com/players/1768731326173_udotan.png"},"stream":{"platform":"youtube","handle":"@GE-UdoTan"}}]},{"name":"Gen.G","region":"korea","pulledOn":"2026-12-12","incomplete":false,"staff":["Xiesta","ZynX"],"players":[{"player":"Ray","photo":null},{"player":"Karon","page":"https://www.vlr.gg/player/34974/karon","photo":"https://owcdn.net/img/676ba061b7251.png","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/34974/karon","image":"https://owcdn.net/img/676ba061b7251.png"}},{"player":"t3xture","page":"https://www.vlr.gg/player/18571/t3xture","photo":"@geng-t3xture","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/T3xture","image":"https://liquipedia.net/commons/images/6/62/GenG_t3xture_at_VCT_Pacific_2024_Kickoff.jpg"}},{"player":"Dambi","page":"https://www.vlr.gg/player/31827/dambi","photo":"https://owcdn.net/img/69d5f88fbaaa2.png","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/31827/dambi","image":"https://owcdn.net/img/69d5f88fbaaa2.png"}},{"player":"MaKo","page":"https://www.vlr.gg/player/4462/mako","photo":"https://owcdn.net/img/676b9d064081b.png","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/4462/mako","image":"https://owcdn.net/img/676b9d064081b.png"}}]},{"name":"Weibo Gaming","region":"china","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Satoshi","page":"https://www.thespike.gg/player/satoshi/72702","photo":null,"stream":null},{"player":"Yoyo","page":"https://www.thespike.gg/player/yoyo/10123","photo":null,"stream":null},{"player":"heybay","page":"https://www.thespike.gg/player/heybay/1210","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fheybay_1736811475058.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/heybay/1210","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Fheybay_1736811475058.png"},"stream":null},{"player":"Leav3u","page":"https://www.thespike.gg/player/leav3u/81198","photo":null,"stream":null},{"player":"Erv","page":"https://www.thespike.gg/player/erv/83390","photo":null,"stream":null},{"player":"Lysoar","page":"https://www.thespike.gg/player/lysoar/61826","photo":"https://cdn.thespike.gg/china%2520player%2520profiles%2Flysoar_1736812423355.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/lysoar/61826","image":"https://cdn.thespike.gg/china%2520player%2520profiles%2Flysoar_1736812423355.png"},"stream":null},{"player":"Razziss","page":"https://www.thespike.gg/player/razziss/31352","photo":null,"stream":{"platform":"twitch","handle":"razzisz"}}]},{"name":"Xi Lai Gaming","region":"china","pulledOn":"2026-12-12","incomplete":false,"staff":["NoMan","Arty"],"players":[{"player":"d4v41","page":"https://www.vlr.gg/player/9803/d4v41","photo":"@xilai-d4v41","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/9803/d4v41","image":"https://owcdn.net/img/69735f207c9bf.png"}},{"player":"Sharks","photo":null},{"player":"ZmjjKK","page":"https://www.vlr.gg/player/3520/zmjjkk","photo":"@xilai-zmjjkk","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/3520/zmjjkk","image":"https://owcdn.net/img/677fe40edf9da.png"}},{"player":"WsLeo","page":"https://www.vlr.gg/player/24308/wsleo","photo":"@xilai-wsleo","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/24308/wsleo","image":"https://owcdn.net/img/6585b7ad2cb28.png"}},{"player":"happywei","page":"https://www.vlr.gg/player/37927/happywei","photo":"@xilai-happywei","credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/37927/happywei","image":"https://owcdn.net/img/6782528e85d4c.png"}}]},{"name":"Stallions Esports","region":"mena","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Death","page":"https://www.thespike.gg/player/death/71930","photo":"https://cdn.thespike.gg/Player%2520Images%25204%2FVELOCITY_Deathmaker_1653039965109.png","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/deathmaker/2035","image":"https://cdn.thespike.gg/Player%2520Images%25204%2FVELOCITY_Deathmaker_1653039965109.png"},"stream":null},{"player":"ExiT","page":"https://www.thespike.gg/player/exit/26403","photo":"@stallionsesports-exit","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/ExiT","image":"embedded"},"stream":{"platform":"twitch","handle":"exit"}},{"player":"Fighter","page":"https://www.thespike.gg/player/fighter/37043","photo":null,"stream":{"platform":"twitch","handle":"owFighter"}},{"player":"hAwks","page":"https://www.thespike.gg/player/hawks/66173","photo":"https://galions.fr/cdn/shop/files/Hawks_06ebdfaf-c7e7-4d96-b7ee-ef095f5e792f.png?v=1767883399&width=1920","stream":{"platform":"twitch","handle":"hawksvlrr"},"credit":"Photo: Galions (his previous org)","photoSource":{"provider":"Galions official site","page":"https://galions.fr/pages/equipe-valorant","image":"https://galions.fr/cdn/shop/files/Hawks_06ebdfaf-c7e7-4d96-b7ee-ef095f5e792f.png?v=1767883399&width=1920"}},{"player":"KHaaLiD","page":"https://www.thespike.gg/player/khaalid/9818","photo":"https://pbs.twimg.com/profile_images/2086004919912595456/SBKI-YhN_400x400.jpg","stream":{"platform":"twitch","handle":"khaalidval"},"credit":"Photo from his own X profile","photoSource":{"provider":"X profile avatar (@KHaaLiDval)","page":"https://x.com/KHaaLiDval","image":"https://pbs.twimg.com/profile_images/2086004919912595456/SBKI-YhN_400x400.jpg"}},{"player":"Zimo","page":"https://www.thespike.gg/player/zimo/59735","photo":"@stallionsesports-zimo","stream":{"platform":"twitch","handle":"zimo1wnl"},"credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://www.thespike.gg/player/zimo/59735","image":"embedded"}}]},{"name":"Team RA'AD","region":"mena","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"Depyro","page":"https://www.thespike.gg/player/depyro/10427","photo":"@teamraad-depyro","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/depyro/10427","image":"https://cdn.thespike.gg/player%2520images%2Fdepyro_1627203058705.png"},"stream":{"platform":"twitch","handle":"raad_depyro"}},{"player":"phaze","page":"https://www.thespike.gg/player/phaze/26464","photo":"@teamraad-phaze","credit":"Photo via THESPIKE.GG","photoSource":{"provider":"THESPIKE.GG","page":"https://www.thespike.gg/player/phaze/26464","image":"https://cdn.thespike.gg/player%2520images%2Fphaze_1627203045937.png"},"stream":null},{"player":"Kiddouk","page":"https://www.thespike.gg/player/kiddouk/78921","photo":"https://owcdn.net/img/69d2f9800876a.png","stream":null,"credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/39597/kiddouk","image":"https://owcdn.net/img/69d2f9800876a.png"}},{"player":"RockeT","page":"https://www.thespike.gg/player/rocket/26462","photo":"@teamraad-rocket","stream":{"platform":"twitch","handle":"RockeTValo"},"credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://www.thespike.gg/player/rocket/26462","image":"embedded"}},{"player":"Tarbosh","page":"https://www.thespike.gg/player/tarbosh/58583","photo":"https://owcdn.net/img/69da60883beea.png","stream":null,"credit":"Photo via VLR.gg","photoSource":{"provider":"VLR.gg player profile","page":"https://www.vlr.gg/player/35754/tarbosh","image":"https://owcdn.net/img/69da60883beea.png"},"unconfirmed":true},{"player":"Moe A Zack","page":"https://www.vlr.gg/team/12081/team-raad","photo":null,"stream":null},{"player":"chrollo","page":"https://liquipedia.net/valorant/Chrollo","photo":"@teamraad-chrollo","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/Chrollo","image":"embedded"},"stream":null,"captain":true}]},{"name":"AlQadsiah Esports","region":"mena","pulledOn":"2026-12-12","incomplete":false,"players":[{"player":"SpYzera","photo":null,"stream":null},{"player":"sickrey","page":"https://liquipedia.net/valorant/Sickrey","photo":"@alqadsiahesports-sickrey","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/Sickrey","image":"embedded"},"stream":null},{"player":"Yassien","photo":null,"stream":null},{"player":"SimonD4rk","page":"https://liquipedia.net/valorant/SimonD4rk","photo":"@alqadsiahesports-simond4rk","credit":"Photo via Liquipedia","photoSource":{"provider":"Liquipedia (VALORANT wiki commons)","page":"https://liquipedia.net/valorant/SimonD4rk","image":"embedded"},"stream":null}]}],"notCaptured":[{"team":"Anubis Gaming","region":"mena","reason":"no active roster on Liquipedia (former players only) and no roster on THESPIKE.GG team page either"},{"team":"Team Falcons","region":"mena","reason":"no active roster on Liquipedia (former players only) and no roster on THESPIKE.GG team page either"},{"team":"Twisted Minds","region":"mena","reason":"VALORANT roster disbanded 2025-12-31; only former players listed"}],"historicTeams":[{"team":"Anubis Gaming","disbandedOn":"2022-01-10","source":"https://liquipedia.net/valorant/Anubis_Gaming"},{"team":"Team Falcons","disbandedOn":"2024-08-05","source":"https://liquipedia.net/valorant/Team_Falcons"},{"team":"Twisted Minds","disbandedOn":"2025-12-31","source":"https://liquipedia.net/valorant/Twisted_Minds"}]};

const rosterKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

// A team the source could not cover is a miss, not an empty roster: the caller
// hides the section entirely rather than showing one with nothing in it.
// Portraits the source blocks from hotlinking are embedded as data URIs and kept
// in their own module, so a player's photo is written here as "@<portrait key>".
const resolvePortrait = (player: ValorantRosterPlayer): ValorantRosterPlayer =>
  player.photo && player.photo.startsWith('@')
    ? { ...player, photo: VALORANT_PORTRAITS[player.photo.slice(1)] || null }
    : player;

// The pulled file records these sides under the name they had when it was pulled.
// A team the site now shows under its current name still has to find its roster.
const ROSTER_ALIASES: Record<string, string> = {
  'kiwoom drx': 'drx',
};

const aliasKey = (name: string): string => ROSTER_ALIASES[rosterKey(name)] || rosterKey(name);

export const valorantRosterFor = (name: string): ValorantRosterTeam | null => {
  const team = VALORANT_ROSTERS.teams.find((entry) => rosterKey(entry.name) === aliasKey(name));
  return team ? { ...team, players: team.players.map(resolvePortrait) } : null;
};

export const valorantRosterMissing = (name: string): boolean =>
  (VALORANT_ROSTERS.notCaptured || []).some((entry) => rosterKey(entry.team) === aliasKey(name));

// A disbanded org keeps its page and its history, but it must not read as a live
// team, so the pages mark it with the date the source gives for the disband.
// The pulled file records VALORANT sides, so a disband date it holds says nothing
// about the team's other games. Callers pass the game they are rendering and a
// team that is historic in VALORANT reads as current on its LoL page.
export const valorantTeamHistoric = (
  name: string,
  game?: 'wild-rift' | 'lol-pc' | 'valorant',
): { disbandedOn?: string } | null => {
  if (game && game !== 'valorant') return null;
  const hit = (VALORANT_ROSTERS.historicTeams || []).find((entry) => rosterKey(entry.team) === aliasKey(name));
  return hit ? { disbandedOn: hit.disbandedOn } : null;
};
