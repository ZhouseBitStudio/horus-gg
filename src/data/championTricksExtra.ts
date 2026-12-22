import type { ChampionProTrick } from './championTricksData';

export const EXTRA_CHAMPION_TRICKS: Record<string, { lol: ChampionProTrick; wr?: ChampionProTrick }> = {
  Hwei: {
    lol: {
      titleAr: 'ربط كتاب المهارات (QQ / EE / EW) واستغلال الـ Passive',
      titleEn: 'Hwei Spellbook Combos (EE-QQ & EW Zone Control)',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'استخدم EE (Crushing Maw) لسحب الخصم للوسط ثم اضرب فوراً QQ أو QW لتفجير Passive (Signature of the Visionary).',
        'اضغط QE على موجة المينيون لمسح الـ Wave بأمان من بعيد ومنع خصمك من الـ Roam.',
        'احتفظ بـ EQ (Grim Visage — الخوف) لإيقاف أي Assassin يندفع نحوك، ولا تصرفه عشوائياً.'
      ],
      tipsEn: [
        'Pull enemies with EE into immediate QQ or QW to detonate your Passive mark.',
        'Use QE down the minion wave for safe clear and lane priority.',
        'Hold EQ (Fear) strictly to peel divers and assassins.'
      ],
      summaryAr: 'إتقان تبديل الكتب بسرعة يحوّل Hwei لأخطر Control Mage في التيم فايت.',
      summaryEn: 'Fast spellbook transitions turn Hwei into a teamfight control monster.'
    }
  },
  DrMundo: {
    lol: {
      titleAr: 'توقيت الـ W قبل الانفجار والدفاع عن علبة الـ Passive',
      titleEn: 'Dr. Mundo W Burst Mitigation & Canister Control',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضغط W (Heart Zapper) قبل ما تستقبل أكبر Combo من الخصم مباشرةً عشان تخزن الضرر وتسترجع 50%+ منه.',
        'امشِ فوق علبة الـ Passive أول ما تقع قبل ما خصمك يدوس عليها عشان تاخد الهيل وتقلل الـ Cooldown.',
        'اضرب E (Blunt Force Trauma) على مينيون هيموت عشان تطيره في وش خصمك كـ Poke مفاجئ.'
      ],
      tipsEn: [
        'Activate W right before eating enemy burst to store and heal back grey health.',
        'Pick up your dropped Passive canister before the enemy steps on it.',
        'Use E on a low-HP minion to launch it into the enemy laner for surprise poke.'
      ],
      summaryAr: 'قوة موندو في استغلال W ضد البيرست واسترجاع علبة الـ Passive.',
      summaryEn: 'Timing W against burst and securing your canister wins every Mundo lane.'
    }
  },
  Sion: {
    lol: {
      titleAr: 'ضربة Q من الـ Bush وتريكة الـ Proxy / Bausen Law',
      titleEn: 'Sion Bush Q Charge & Ult Turret Pressure',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اشحن Q من جوه الـ Bush — الخصم مش هيشوف علامة الشحن الحمراء لحد ما الضربة تنزل عليه بـ Stun.',
        'اضرب E على مينيون عشان يطير ويبطئ الخصم (Armor Shred) وبعدين اشحن Q فوراً وهو بطيء.',
        'استخدم R (Unstoppable Onslaught) لهدم الأبراج أو الهروب من الـ Ganks وقت الـ Proxy.'
      ],
      tipsEn: [
        'Charge Q from Fog of War/brush so enemies cannot see the ground indicator.',
        'E a minion into your opponent for slow + armor shred, guaranteeing a charged Q.',
        'Use R both to crash into turrets and as an unstoppable escape during proxy waves.'
      ],
      summaryAr: 'دفع الموجات بالـ E-Q واستغلال الضباب يجعل Sion كابوساً في السايد لين.',
      summaryEn: 'Fog-of-war Q charges and E-minion setups define high-elo Sion play.'
    }
  },
  Jax: {
    lol: {
      titleAr: 'تريكة E-Q-W-AA والـ Ward Hop للهروب',
      titleEn: 'Jax Counter Strike Timing & Ward-Hop Disengage',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب ضربة عادية ثم W فوراً كـ Auto-Attack Reset لرفع الضرر مع ضربة R التالتة.',
        'فعّل E (Counter Strike) وامشِ على الخصم بدون Q — احتفظ بـ Q للقفز وراه لو عمل Dash أو Flash.',
        'احفظ Control Ward أو Trinket دايماً عشان تعمل Q-Ward وتهرب فوق الجدران.'
      ],
      tipsEn: [
        'Reset your auto-attack with W right after a normal hit to stack R 3rd-hit passive.',
        'Walk in with E active and hold Q to follow enemy dashes or Flash.',
        'Keep a ward ready for Q ward-hops over walls.'
      ],
      summaryAr: 'احتفاظك بـ Q بعد تفعيل E يمنع الخصم من الهروب منك أبداً.',
      summaryEn: 'Holding Q until the enemy commits an escape guarantees Jax’s E stun.'
    }
  },
  Mordekaiser: {
    lol: {
      titleAr: 'سحب E-Q وعزل الجنجلر جوه الـ Death Realm',
      titleEn: 'Mordekaiser Isolated Q & Objective Ult Isolation',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q على هدف واحد معزول بره المينيونز عشان تاخد ضرر إضافي ضخم (Isolated Q).',
        'ارمِ E للخلف على الخصم اللي بيجري وراك عشان تبعده عنك وتهرب لو اتعمل عليك Gank.',
        'عند التنين أو البارون، استخدم R على جنجلر الخصم قبل ما يضرب Smite عشان تعزله وتاخد الهدف.'
      ],
      tipsEn: [
        'Land Q on isolated targets away from minions for massive bonus damage.',
        'Cast E backwards to push chasing enemies away when escaping ganks.',
        'Ult the enemy jungler right before Baron/Dragon Smite range.'
      ],
      summaryAr: 'عزل جنجلر الخصم بالـ R وقت الأهداف يضمن الـ Smite لفريقك.',
      summaryEn: 'Ulting the enemy jungler at objectives secures uncontested Smites.'
    }
  },
  Renekton: {
    lol: {
      titleAr: 'كسر الدروع بـ W الحمراء وتريكة E1-W-Q-E2',
      titleEn: 'Renekton Empowered W Shield Break & Fury Management',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'احفظ 50 Fury لـ W الحمراء عشان تكسر دروع خصوم زي Sett وTahm Kench وBarrier قبل التثبيت.',
        'ادخل بـ E1 على المينيون، اضرب AA + W + Q، واخرج بـ E2 قبل ما الخصم يرد عليك.',
        'اضغط R أثناء أنيميشن W عشان تكسب Fury وتكمل الضرر بدون ما تقف مكانك.'
      ],
      tipsEn: [
        'Hold 50 Fury for Empowered W to shatter shields like Sett W or Barrier.',
        'Dash in with E1, weave AA-W-Q, and dash out safely with E2.',
        'Press R during W animation to cancel cast lock and gain instant Fury.'
      ],
      summaryAr: 'التجارة السريعة E1-W-Q-E2 مع إدارة الـ Fury تسيطر على اللين بالكامل.',
      summaryEn: 'Clean E1-W-Q-E2 trades with 50 Fury dominate early Top lane.'
    }
  },
  Nasus: {
    lol: {
      titleAr: 'ضبط الـ Wither قبل القتال وإلغاء أنيميشن Q',
      titleEn: 'Nasus Safe Stacks & Q Auto-Reset Discipline',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'استخدم Q فوراً بعد الضربة العادية (AA Reset) لأخذ مينيونين ورا بعض أو مضاعفة الضرر في الـ 1v1.',
        'حط 2-3 نقاط في E لو بتواجه خصم صعب عشان تاخد الـ Farm بأمان من بعيد بدل ما تموت.',
        'فعّل W (Wither) على رامي الخصم في التيم فايت لتعطيل سرعة هجومه وحركته 5 ثوانٍ كاملة.'
      ],
      tipsEn: [
        'Use Q immediately after a basic attack as an auto-reset for double hits.',
        'Put early points into E in brutal matchups to farm safely from range.',
        'Cast Wither on the enemy ADC in teamfights to cripple their DPS.'
      ],
      summaryAr: 'الصبر في أول 10 دقائق مع استغلال R وW يحول Nasus لوحش في السايد لين.',
      summaryEn: 'Patient stacking into R + Wither power spikes makes Nasus unstoppable.'
    }
  },
  Volibear: {
    lol: {
      titleAr: 'توقيت E فوق الـ Q وإغلاق البرج بـ R',
      titleEn: 'Volibear E-Q Stun Combo & Turret Dive R',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ارمِ E (Sky Splitter) في المكان اللي هتجري فيه مع الخصم قبل ما تضربه بـ Q عشان ينزل البرق فوقه وهو متثبت وتاخد الدرع.',
        'عضّة W التانية على نفس الهدف بترجعلك صحة ضخمة — استمر في القتال لحد ما تضربها.',
        'استخدم R (Stormbringer) لتعطيل برج الخصم 3 ثوانٍ وعمل Dive مضمون مع الجنجلر.'
      ],
      tipsEn: [
        'Place E ahead of the target before landing Q so the lightning + shield hit simultaneously.',
        'Second W bite on a marked target restores huge HP.',
        'Use R to disable enemy turrets for clean dives.'
      ],
      summaryAr: 'كومبو E-Q-W ثم تعطيل البرج بـ R يضمن لك القتل تحت برج الخصم.',
      summaryEn: 'Landing E inside Q stun and disabling towers with R enables clean dives.'
    }
  },
  Teemo: {
    lol: {
      titleAr: 'إلغاء الـ Blind على الهجمات وإخفاء الـ Shrooms في الممرات',
      titleEn: 'Teemo Q Blind Timing & Objective Shroom Traps',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ارمِ Q (Blinding Dart) لحظة اندفاع خصمك عليك (زي Camille أو Renekton W) عشان تلغي ضربته الأساسية تماماً.',
        'اضرب AA-Q-AA بسرعة كـ Reset لتفعيل Electrocute أو Press the Attack في ثانية.',
        'ازرع الـ R (Shrooms) في مداخل النهر والـ Choke Points قبل التنين بـ 45 ثانية، وممكن ترمي فطر على فطر تاني ليرتد لمسافة أبعد.'
      ],
      tipsEn: [
        'Time Q Blind right as auto-reliant divers commit their empowered hit.',
        'Weave AA-Q-AA quickly for instant rune procs.',
        'Bounce R shrooms off existing shrooms to extend range into choke points.'
      ],
      summaryAr: 'توقيت Q وإعادة تدوير الفطر في الممرات الضيقة يخنق فريق الخصم.',
      summaryEn: 'Clutch Q blinds and choke-point shrooms control every objective.'
    }
  },
  Fizz: {
    lol: {
      titleAr: 'إخفاء الـ R جوه Q والقفز بـ E-Flash',
      titleEn: 'Fizz Q-R Animation Hide & E-Flash Burst',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط Q على مينيون ثم ارمِ R أثناء الطيران لإخفاء أنيميشن السمكة ومفاجأة الخصم.',
        'استخدم W كـ Auto-Reset مباشرة بعد الضربة العادية لإنهاء التبادل بسرعة.',
        'اضغط E ثم Flash في اللحظة الأخيرة قبل النزول على الأرض لنقل مكان الضرر والبطء لخصم بعيد.'
      ],
      tipsEn: [
        'Q through a minion and cast R mid-dash to hide the shark animation.',
        'Use W as an instant auto-attack reset for fast Electrocute procs.',
        'E-Flash right before landing to redirect your AoE slam onto backline carries.'
      ],
      summaryAr: 'إخفاء الـ Ult مع Q وحفظ E للخروج أو E-Flash يصنع فارقاً ضخماً.',
      summaryEn: 'Hiding R inside Q and redirecting E with Flash creates unavoidable picks.'
    }
  },
  Ekko: {
    lol: {
      titleAr: 'تفعيل W من الضباب وإخفاء Q في E',
      titleEn: 'Ekko Fog W Setup & E-Q Animation Cancel',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ارمِ W (Parallel Convergence) وأنت مستخبي في الضباب — الخصم مش هيشوفها غير قبل ما تنزل بـ 0.5 ثانية.',
        'اضغط E1 ثم Q فوراً قبل E2 لإخفاء أنيميشن Q وضمان عودتها لتفجير الـ Passive.',
        'راقب شبح الـ R دايماً؛ تقدر تدوس R للعودة جوه منطقة W لتفجير الدرع والـ Stun على الفريق كله.'
      ],
      tipsEn: [
        'Cast W from Fog of War so enemies only see the stun zone at the last half-second.',
        'Buffer Q during E1 dash to hide cast animation and guarantee passive stacks.',
        'Track your R clone to blink back inside your W zone for massive AoE stuns.'
      ],
      summaryAr: 'الربط بين W من الضباب وشبح R يقلب التيم فايت لصالحك.',
      summaryEn: 'Fog-of-war W into R clone repositioning wins teamfights single-handedly.'
    }
  },
  Jhin: {
    lol: {
      titleAr: 'استغلال الطلقة الرابعة في Q-4th و W للـ Root',
      titleEn: 'Jhin Q Bounce Prep & 4th Shot Execute Combo',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'جهّز 3 مينيونز بدم قليل واضرب Q عليهم عشان القنبلة تنط على خصمك بضرر مضاعف، وبعدين اضربه بالطلقة الرابعة.',
        'استخدم W (Deadly Flourish) فوراً بعد أي ضربة من السبورت أو فخ E لتثبيت الخصم من مسافة بعيدة.',
        'في الـ All-in: اضرب الطلقة الرابعة ثم R فوراً قبل ما الخصم يخرج من المدى.'
      ],
      tipsEn: [
        'Prep 3 low-HP minions so Q bounces onto the enemy champion for huge bonus damage before your 4th shot.',
        'Follow ally poke or E traps immediately with W for long-range roots.',
        'Chain 4th shot into R to finish fleeing targets.'
      ],
      summaryAr: 'تجهيز قفزات Q والطلقة الرابعة مع سرعة الحركة يحسم اللين مبكراً.',
      summaryEn: 'Prepped Q bounces into 4th shot execute dominates lane trades.'
    }
  },
  Samira: {
    lol: {
      titleAr: 'رفع Style Rank إلى S في ثانية بـ AA-W-E-Q-AA',
      titleEn: 'Samira Instant S-Rank Combo & W Projectile Block',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'كومبو S السريع: AA → W1 (يضرب) → E-Q أثناء الطيران → W2 → AA — هتوصل لـ S وتفتح R في أقل من ثانية.',
        'احتفظ بـ W (Blade Whirl) لمسح الـ CC القاتل زي Lux Q أو Morgana Q أو Nautilus R.',
        'ما تدخلش بالـ E وسط 5 أعداء قبل ما يخلصوا مهارات الـ Stun بتاعتهم.'
      ],
      tipsEn: [
        'Fast S-Rank combo: AA → W1 → E+Q → W2 → AA to unlock Inferno Trigger almost instantly.',
        'Hold W to destroy game-changing CC projectiles.',
        'Wait out enemy hard CC before dashing in with E.'
      ],
      summaryAr: 'توقيت W ضد الـ CC وإتقان كومبو S السريع أساس حمل المباريات بـ Samira.',
      summaryEn: 'Blocking key CC with W and hitting fast S-rank combos wins every fight.'
    }
  },
  Draven: {
    lol: {
      titleAr: 'إمساك فأسين وتوجيه مكان سقوط الفأس',
      titleEn: 'Draven Axe Direction Control & E Interrupts',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اتحرك في الاتجاه اللي عايز الفأس ينزل فيه لحظة ما الضربة تلمس الهدف — الفأس دايماً بينزل في اتجاه حركتك.',
        'احفظ فأسين شغالين قبل أي قتال واستخدم W (Blood Rush) لإعادة التموضع بعد كل فأس بتلقطه.',
        'استخدم E (Stand Aside) لإيقاف اندفاع أبطال زي Leona E أو Lee Sin Q أو Tristana W في الهوا.'
      ],
      tipsEn: [
        'Click in your desired direction right as the axe hits to steer where it lands.',
        'Maintain two spinning axes and reset W movement speed on every catch.',
        'Save E to interrupt mid-air dashes like Leona E or Tristana W.'
      ],
      summaryAr: 'توجيه الفؤوس بالـ Orb Walking وإيقاف الداشات بالـ E يجعل Draven لا يُقهر في اللين.',
      summaryEn: 'Steering axe drops and interrupting dashes with E wins Draven lanes.'
    }
  },
  MissFortune: {
    lol: {
      titleAr: 'ضربة Q الثانية الكريتيكال وتريكة E-R',
      titleEn: 'Miss Fortune Q Bounce Crit & E-R Teamfight Setup',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q (Double Up) على مينيون هيموت عشان القذيفة التانية تضرب البطل وراه بـ Critical Damage مضمون.',
        'ارمِ E (Make It Rain) في منطقة ضيقة قبل الـ R مباشرة عشان الخصم يفضل بطيء جوه المطر لأطول وقت.',
        'اضرب W لتشغيل سرعة الحركة والـ Attack Speed أول ما تبدأ التبادل.'
      ],
      tipsEn: [
        'Bounce Q off a dying minion to guarantee a critical hit onto the champion behind it.',
        'Slow targets with E right before channeling R so they eat extra waves.',
        'Switch targets in lane to reapply Love Tap passive damage.'
      ],
      summaryAr: 'صيد الخصم بـ Q من ورا المينيون وتبطيئه بـ E قبل الـ R يصنع فارق الضرر.',
      summaryEn: 'Crit Q bounces and E-into-R setups maximize Miss Fortune’s impact.'
    }
  },
  Tristana: {
    lol: {
      titleAr: 'تفجير E بـ 4 ضربات وريست W للقفز',
      titleEn: 'Tristana W Reset & E-R Finisher Burst',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لو فجّرت قنبلة E بـ 4 ضربات على بطل، الـ W (Rocket Jump) بتاخد Reset كامل فوراً — ادخل واطلع بأمان.',
        'تقدر تضرب E وأنت طاير بالـ W في الهوا عشان توصل للأرض بأول شحنة جاهزة.',
        'تقدر تبعد قاتل الخصم بـ R (Buster Shot) وتنط في الاتجاه المعاكس بـ W فوراً.'
      ],
      tipsEn: [
        'Detonating a max-stack E bomb on a champion resets W immediately.',
        'Cast E mid-air during W jump so it lands as you touch down.',
        'Buffer R into W away to peel assassins effortlessly.'
      ],
      summaryAr: 'حساب شحنات E قبل القفز بـ W يمنحك قتلات متتالية وخروجاً آمناً.',
      summaryEn: 'Playing around max-stack E resets makes Tristana deadly in skirmishes.'
    }
  },
  Ashe: {
    lol: {
      titleAr: 'كشف الجنجل بـ E وإلغاء أنيميشن W-Q',
      titleEn: 'Ashe Hawkshot Jungle Tracking & Kiting Spacing',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ارمِ E (Hawkshot) على طول مسار الجنجل في الدقيقة 2:30 لكشف مكان جنجلر الخصم وحماية كل اللينات.',
        'اضغط Q بعد شحن 4 ضربات واستغل البطء المستمر من الـ Passive لعمل Kite مستحيل الهروب منه.',
        'احتفظ بـ R لاصطياد هدف بعيد في الميد أو إيقاف دخول قاتل عليك.'
      ],
      tipsEn: [
        'Shoot E across enemy jungle camps early to reveal their jungler’s exact pathing.',
        'Abuse passive slow + Q attack speed steroid to kite melee divers.',
        'Look for cross-map R arrows onto overextended enemies.'
      ],
      summaryAr: 'الرؤية بالـ E والـ Kiting المستمر بالبطء هما سر تفوق Ashe في كل المراحل.',
      summaryEn: 'Vision control with E and relentless slow-kiting carry games as Ashe.'
    }
  },
  Leona: {
    lol: {
      titleAr: 'كومبو السلسلة E-Q-R ومضاعفة الدروع بـ W',
      titleEn: 'Leona E-AA-Q-AA-R Maximum CC Chain',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط W قبل ما تضرب E عشان تنفجر وتضيف ضرر ودروع من أول لحظة دخول.',
        'استخدم Q كـ Auto-Attack Reset (AA → Q → AA) لكسر الـ Wards بسرعة وأنت بتنظف الرؤية.',
        'لا تضغط Q و R في نفس الثانية؛ استنى Stun الـ Q يخلص وبعدين نزل R عشان تثبت الخصم 3 ثوانٍ متواصلة.'
      ],
      tipsEn: [
        'Activate W before E lands for instant armor/MR and explosion damage.',
        'Use AA-Q-AA to instantly clear newly placed enemy wards.',
        'Stagger Q and R instead of overlapping them to maximize total CC duration.'
      ],
      summaryAr: 'توزيع الـ CC بدون تداخل يثبت هدفك 3 ثوانٍ كاملة بدون فرصة للهروب.',
      summaryEn: 'Staggering E, Q, and R maximizes lockdown duration on priority targets.'
    }
  },
  Lulu: {
    lol: {
      titleAr: 'تحويل القاتل بـ W وحماية الرامي بـ E-R',
      titleEn: 'Lulu Polymorph Peel & E-Q Extended Poke',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'استخدم W على العدو (Polymorph) لإبطال كومبو قتلة زي Zed وMaster Yi وKatarina بدل صرفها كسرعة بس.',
        'احط E (Pix) على مينيون قريب من الخصم ثم اضرب Q من موقع Pix لمدى هجوم مضاعف.',
        'اضغط R على الرامي لحظة دخول الخصم لرفعه في الهوا وإعطاء صحة إضافية.'
      ],
      tipsEn: [
        'Save W Polymorph for diving assassins instead of wasting it on random speed boosts.',
        'Cast E on a forward minion then Q from Pix’s position for double poke range.',
        'Time R knock-up right as divers engage onto your carry.'
      ],
      summaryAr: 'الـ Polymorph (W) في التوقيت الصح يعطل أخطر قاتل في تيم الخصم.',
      summaryEn: 'Clutch Polymorphs and Pix-extended Q poke make Lulu the queen of peel.'
    }
  },
  Nami: {
    lol: {
      titleAr: 'ضمان الفقاعة بـ E قبل Q ومضاعفة قفزات W',
      titleEn: 'Nami E-Slow Setup into Guaranteed Q Bubble',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'فعل E على نفسك أو على الرامي قبل ما ترمي Q — البطء من E بيخلي إصابة الفقاعة شبه مضمونة.',
        'اضرب W على حليفك وأنتما قريبين من الخصم عشان ترتد بين العلاج والضرر.',
        'في التيم فايت ارمِ R (Tidal Wave) وبعدها Q فوراً على نفس الخط لتثبيت متواصل.'
      ],
      tipsEn: [
        'Buff yourself or your ADC with E to slow the target before throwing Q.',
        'Cast W at bounce range to get both heal and damage in one trade.',
        'Chain R knock-up directly into Q bubble for extended teamfight CC.'
      ],
      summaryAr: 'تبطيء الخصم بـ E أو R قبل رمي فقاعة Q يضاعف نسبة نجاحك.',
      summaryEn: 'Using E or R slows to guarantee Q bubbles is the core of high-elo Nami.'
    }
  },
  Graves: {
    lol: {
      titleAr: 'توفير شحنات Grit بـ E وإلغاء ارتداد R',
      titleEn: 'Graves E Reload Cancel & Wall-Q Instant Detonation',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب طلقتين، ثم اضغط E فوراً لتعبئة طلقة وتجديد الدروع (True Grit) والحفاظ على الستاكات في الجنجل.',
        'ارمِ Q (End of the Line) على جدار قريب من الخصم عشان تنفجر القذيفة التانية فوراً بدون انتظار.',
        'استخدم W (Smoke Screen) على الرامي لعزل رؤيته تماماً وإجباره على الخروج من القتال.'
      ],
      tipsEn: [
        'Fire 2 shells then E to reload a shell and stack True Grit armor while kiting.',
        'Bounce Q off a wall next to enemies for instant second-tick detonation.',
        'Drop Smoke Screen on carries to cut their vision during skirmishes.'
      ],
      summaryAr: 'ضرب Q في الجدران وتراكم دروع E يضمن لك الفوز في أي 1v1 بالجنجل.',
      summaryEn: 'Wall-bounced Qs and stacked True Grit make Graves dominant in jungle skirmishes.'
    }
  },
  Hecarim: {
    lol: {
      titleAr: 'شحن 3 ستاكات Q قبل الدخول وتوجيه الخوف بـ R',
      titleEn: 'Hecarim Q Stack Maintenance & R Rear-Fear Angle',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حافظ على 3 ستاكات من Q وأنت بتتنقل بين الكامبات عشان تدخل الفايت بأقصى سرعة وضرر.',
        'اضرب R خلف الخصم مباشرةً (مش قدامه) عشان يهرب من الخوف في اتجاه فريقك.',
        'فعّل W وقت ما يكون حواليك أعداء كتير مع Q لتسترجع صحة ضخمة في التيم فايت.'
      ],
      tipsEn: [
        'Keep 3 Q stacks active across jungle camps before ganking.',
        'Land R behind enemies so the fear pushes them back toward your team.',
        'Activate W in the middle of multiple enemies for massive omnivamp.'
      ],
      summaryAr: 'إبقاء Q على 3 ستاكات ودخول R خلف الأعداء يصنع جينكات لا تُصد.',
      summaryEn: 'Maintained Q stacks and behind-target R fears decide every Hecarim gank.'
    }
  },
  Shaco: {
    lol: {
      titleAr: 'توجيه الصندوق قبل الظهر وتفادي المهارات بـ R',
      titleEn: 'Shaco Backstab Q Crits & R Dodge Timing',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'احسب مسار هروب الخصم وحط Box (W) وراه قبل ما تضربه من الخلف (Backstab) عشان يجري جواه.',
        'وقت الاختفاء بـ Q استخدم الضربة من ظهر الخصم بالضبط لتاخد الـ Crit والضرر الإضافي.',
        'اضغط R لحظة نزول مهارة قاتلة عليك (زي Karthus R أو Zed R) لتختفي 0.5 ثانية وتلغي الضرر.'
      ],
      tipsEn: [
        'Place W Box behind the enemy’s escape path before opening from Q stealth.',
        'Always strike from directly behind targets to trigger Backstab.',
        'Use R’s brief vanish frames to dodge lethal ultimates.'
      ],
      summaryAr: 'وضع الصندوق في مسار الهروب واستغلال فريمات R يربك أي خصم.',
      summaryEn: 'Smart box placement and R vanish dodges define high-elo Shaco play.'
    }
  },
  Evelynn: {
    lol: {
      titleAr: 'تشغيل الـ Charm بـ Q أو الـ Rocketbelt من الزاوية العمياء',
      titleEn: 'Evelynn W CharmMindgames & R Execute Escape',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استغل إن W بتدي الخصم تحذير بالسهم بعد اكتمالها؛ تعال من خلفه بالضبط أو استخدم Flash-E لتفجير الـ Charm فوراً.',
        'في القتالات السريعة مش لازم تستنى الـ Charm تكمل — فجر W فوراً للبطء واضرب Q-E-R للقتل السريع.',
        'استخدم R للقتل والهروب للخلف فوق الجدار في نفس الثانية.'
      ],
      tipsEn: [
        'Flank from behind enemy lines once W finishes charging so they walk right into you.',
        'In fast skirmishes, proc W early just for the slow and burst with Q-E-R.',
        'Use R both to execute low-HP carries and blink safely over walls.'
      ],
      summaryAr: 'الالتفاف من خلف العدو بعد Level 6 مع استغلال R للهروب يحسم الجيم.',
      summaryEn: 'Stealth flanks post-6 and clean R execute-escapes snowball Evelynn.'
    }
  },
  Pantheon: {
    lol: {
      titleAr: 'توقيت E ضد البرج وأقصى ضرر بـ Empowered W',
      titleEn: 'Pantheon Empowered W Combo & E Tower Block',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ادخل بـ 5 ستاكات: Empowered W (3 ضربات) → AA → Q قصيرة → E، كده بتوصل للـ 5 ستاكات تاني فوراً.',
        'اضغط Q بضغطة سريعة (Tap) في القريب بدل الشحن لتقليل الـ Cooldown للنصف.',
        'وجّه درع E (Aegis Assault) ناحية البرج أو الخصم صاحب أعلى ضرر لصد 100% من الضرر.'
      ],
      tipsEn: [
        'Open at 5 stacks: Empowered W → AA → Tap Q → E to instantly recharge 5 stacks.',
        'Use Tap Q in melee range for half cooldown.',
        'Face E toward the turret or main enemy burst source to block 100% damage.'
      ],
      summaryAr: 'إدارة الـ 5 ستاكات مع Tap Q وصد ضربات البرج بـ E يسيطر على أول 15 دقيقة.',
      summaryEn: '5-stack W combos, Tap Qs, and E damage immunity dominate early skirmishes.'
    }
  },
  Gangplank: {
    lol: {
      titleAr: 'تريكة Triple Barrel والـ Passive Reset بالبراميل',
      titleEn: 'Gangplank One-Part Combo & Passive True Damage Resets',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'حط برميل أول، اضرب برميل تاني في مدى السلسلة، فجّر الأول بـ Q — ولو معاك برميل تالت حطه بسرعة قبل الانفجار (Triple Barrel).',
        'اضرب الخصم بضربة عادية بالـ Passive (Trial by Fire) ثم فجر برميل عشان يتجدد الـ True Damage فوراً وتضربه تاني.',
        'احفظ W (Remove Scurvy) لفك أصعب Stun أو Suppress زي Malzahar R أو Mordekaiser R.'
      ],
      tipsEn: [
        'Master the Ghost/One-Part barrel (Q barrel at max range then immediately drop E2).',
        'Proc Passive True Damage, explode a barrel to reset Passive, then hit again.',
        'Hold W Oranges specifically to cleanse hard CC or Suppression.'
      ],
      summaryAr: 'تريكة تجديد الـ True Damage بالبراميل هي سر القتل السريع في اللين.',
      summaryEn: 'Resetting Passive True Damage off barrels doubles Gangplank’s 1v1 burst.'
    }
  },
  Shen: {
    lol: {
      titleAr: 'سحب السيف من خلال الخصم و E-Flash المفاجئ',
      titleEn: 'Shen Empowered Q Pull-Through & Taunt-Flash',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط السيف (Q) دايماً قدام في اللين بحيث لما تسحبه يمر من جوه خصمك لتاخد الضرر المضاعف وسرعة الهجوم.',
        'تقدر تضغط E (Shadow Dash) ثم Flash في آخر جزء من الداش لتمديد المسافة ومفاجأة أي خصم.',
        'راقب خريطة البوت والميد دايماً بـ R (Stand United) لقلب القتالات 2v2 لصالح فريقك.'
      ],
      tipsEn: [
        'Position your Spirit Blade behind enemies so pulling Q drags through them for Empowered autos.',
        'Buffer Flash at the end of E dash for unavoidable Taunt engages.',
        'Scan Bot/Mid health bars continuously for game-changing R saves.'
      ],
      summaryAr: 'تمرير السيف من جوه الخصم وR الخريطة يحولان Shen لصانع الانتصارات.',
      summaryEn: 'Empowered Q blade pull-throughs and timely R ultimates carry games.'
    }
  },
  Ornn: {
    lol: {
      titleAr: 'كومبو Q-R-E-R-W-AA لتفجير Triple Brittle',
      titleEn: 'Ornn Triple Brittle Combo & W Unstoppable',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط W (Bellows Breath) لحظة ما تكون هتتثبت — أنت Unstoppable أثناء النفث وبتلغي الـ CC.',
        'كومبو القتل الكامل: Q → R1 → E في عمود Q → AA → R2 → W → AA لتفجير Brittle ثلاث مرات.',
        'اشتري أدواتك في اللين بالـ Passive عشان ما تخسرش وقت أو XP في الرجوع للبيز.'
      ],
      tipsEn: [
        'Use W Unstoppable frames to ignore incoming CC like Blitzcrank Q or Mordekaiser R.',
        'Full combo: Q → R1 → E into Q pillar → AA → R2 → W → AA for Triple Brittle.',
        'Forge items in lane to maintain XP and wave tempo.'
      ],
      summaryAr: 'استغلال W لصد الـ CC وكومبو Brittle الثلاثي يقتل أي خصم في التوب.',
      summaryEn: 'Unstoppable W timing and Triple Brittle combos melt even tanks.'
    }
  },
  KSante: {
    lol: {
      titleAr: 'سحب الخصم ورا الجدار بـ R واستخدام W كـ Unstoppable',
      titleEn: 'K’Sante W CC Immunity & All Out Wall-Kidnap R',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط W (Path Maker) لصد أي CC تقيل أو تقليل أكبر ضربة في القتال، ثم اندفع بالخصم لجدار.',
        'اسحب الخصم بالـ R (All Out) من ورا جدار سميك عشان تفصله عن فريقه تماماً في الـ 1v1.',
        'تقدر تضرب Q3 (الزوبعة) وتدخل عليها فوراً بـ E أو W لتأكيد السحب.'
      ],
      tipsEn: [
        'Hold W to absorb heavy burst and ignore crowd control.',
        'Angle R into thick walls to kidnap a priority target away from their team.',
        'Chain Q3 knock-up directly into W or R.'
      ],
      summaryAr: 'عزل الخصم ورا الجدار بـ R يقلب أصعب تيم فايت لـ 1v1 مضمونة.',
      summaryEn: 'Wall-kidnapping carries with R turns teamfights into clean isolations.'
    },
    wr: {
      titleAr: 'سحب الخصم ورا الجدار بالألتميت واستخدام المهارة 2 كـ Unstoppable',
      titleEn: "K'Sante W CC Immunity & All Out Wall-Kidnap Ult (Wild Rift)",
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط المهارة 2 (Path Maker) لصد أي CC تقيل أو تقليل أكبر ضربة في القتال، ثم اندفع بالخصم لجدار.',
        'اسحب الخصم بالألتميت (All Out) من ورا جدار سميك عشان تفصله عن فريقه تماماً في الـ 1v1.',
        'تقدر تضرب Q3 (الزوبعة) وتدخل عليها فوراً بالمهارة 3 أو 2 لتأكيد السحب.'
      ],
      tipsEn: [
        'Hold Skill 2 to absorb heavy burst and ignore crowd control.',
        'Angle the ultimate into thick walls to kidnap a priority target away from their team.',
        'Chain the third Q knock-up directly into Skill 2 or the ultimate.'
      ],
      summaryAr: 'عزل الخصم ورا الجدار بالألتميت يقلب أصعب تيم فايت لـ 1v1 مضمونة.',
      summaryEn: 'Wall-kidnapping carries with the ultimate turns teamfights into clean isolations.'
    }
  },
  Gwen: {
    lol: {
      titleAr: 'حماية الحافة بـ W (Gwen is Immune) وشحن 4 ضربات قبل Q',
      titleEn: 'Gwen Edge-of-W Immunity & E-Q Dash Slash',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'قف على حافة دايرة W من جوه — أي مهارة جاية من بره الدايرة مش هتلمسك نهائياً.',
        'اشحن 4 ستاكات على المينيونز وبعدين اعمل E-Q مع بعض لتندفع وتضرب Center True Damage على طول.',
        'اضرب AA بين كل شحنة R عشان تفعل الـ R التالتة وتزود الهيل من التانكات.'
      ],
      tipsEn: [
        'Stand near the edge of W so ranged enemies outside cannot touch you.',
        'Stack 4 autos on minions, then cast Q and E simultaneously to reposition the true-damage center.',
        'Weave autos between R casts to shred tanks.'
      ],
      summaryAr: 'توقيت حافة W ودمج E مع Q بـ 4 ستاكات يذيب التانكات في ثوانٍ.',
      summaryEn: 'W edge spacing and E-Q true damage slashes melt frontline tanks.'
    }
  },
  Tryndamere: {
    lol: {
      titleAr: 'الهجوم بـ Fury ممتلئ وتريكة E-Flash للإنهاء',
      titleEn: 'Tryndamere Fury Trading & E-Flash Finisher',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اشحن شريط الـ Fury على المينيونز قبل أي قتال عشان تاخد أعلى نسبة Crit من Level 1-2.',
        'اضغط E (Spinning Slash) في اتجاه خصمك واعمل Flash في نهاية الـ E لنقل الضرر لخصم بعيد.',
        'احتفظ بـ W (Mocking Shout) لتقليل AD الخصم وإبطائه لما يلف ضهره ويجري منك.'
      ],
      tipsEn: [
        'Build Fury on minions before forcing early trades for surprise Crits.',
        'E-Flash at the end of the spin to catch fleeing carries.',
        'Use W when enemies turn their backs to apply the massive slow.'
      ],
      summaryAr: 'القتال بـ Fury ممتلئ وحساب توقيت R لآخر لحظة يضمن لك الـ 1v2.',
      summaryEn: 'Full-Fury trading and patient R timing win side-lane skirmishes.'
    }
  },
  Olaf: {
    lol: {
      titleAr: 'إلغاء الـ CC بـ R والتقاط الفأس لتصفير Q',
      titleEn: 'Olaf Axe Pickup Loop & Unstoppable R Chase',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ارمِ Q لمسافة قصيرة قدام خصمك (مش أبعد مدى) عشان تلقط الفأس بسرعة وتصفر الـ Cooldown وتضربها تاني فوراً.',
        'تقدر تضغط W عند نقص دمك لزيادة سرعة الهجوم والـ Shield، ثم E بالـ True Damage.',
        'اضغط R (Ragnarok) لحظة ما خصمك يحاول يثبتك — طول ما بتضرب، الـ R بتتجدد!'
      ],
      tipsEn: [
        'Throw Q short behind targets so you pick up the axe immediately and chain throws.',
        'Use W at low HP for a clutch shield and attack speed.',
        'Keep hitting champions to extend Ragnarok indefinitely.'
      ],
      summaryAr: 'رمي Q القريب والتقاطه باستمرار يخلّي الهروب من Olaf مستحيلاً.',
      summaryEn: 'Short-range axe chains and continuous autos keep R running forever.'
    }
  },
  TwistedFate: {
    lol: {
      titleAr: 'اختيار الكارت الأصفر أثناء R للوصول بـ Stun جاهز',
      titleEn: 'Twisted Fate W-During-R & Wave Push Tempo',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضغط R1 للكشف، وبعدين قفّل الكارت الأصفر (Gold Card) وأنت لسه بتنتقل بـ R2 عشان تنزل تضرب Stun في ثانية.',
        'استخدم الكارت الأحمر على المينيون التاني (Melee/Caster) لتفجير الموجة كلها مع Q.',
        'اضرب R للكشف عن أماكن الأعداء قبل ما فريقك يدخل يواجه في الضباب.'
      ],
      tipsEn: [
        'Lock in your Gold Card while channeling R2 teleport so you stun on arrival.',
        'Throw Red Card on the middle minion + Q to clear waves fast before roaming.',
        'Use R1 simply to reveal enemy positions around Dragon/Baron.'
      ],
      summaryAr: 'دفع الميد بسرعة والانتقال بـ Gold Card جاهز يقلب اللينات كلها.',
      summaryEn: 'Fast wave clear into Gold Card R teleports controls the entire map.'
    }
  },
  Veigar: {
    lol: {
      titleAr: 'حجز الخصم بحافة القفص E وحصد 2 Stacks بـ Q',
      titleEn: 'Veigar Cage Edge Stun & Double-Stack Q Farming',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q على مينيونين ضعاف في نفس الخط عشان تاخد 2 AP Stacks من ضربة واحدة.',
        'حط حافة القفص E (Event Horizon) فوق مكان الخصم مباشرةً عشان يتثبت فوراً بدون فرصة يوقف جوه.',
        'ارمِ W قبل ما Stun الـ E يخلص بنص ثانية لضمان سقوط النيزك.'
      ],
      tipsEn: [
        'Line up two low-HP minions to gain double AP stacks per Q.',
        'Aim the perimeter wall of E directly onto targets for instant stuns.',
        'Hold E defensively against dashes rather than fishing carelessly.'
      ],
      summaryAr: 'تصفيف المينيونز بالـ Q وحجز الخصم بحافة E يحسم الجيم بـ AP لا نهائي.',
      summaryEn: 'Double-stacking Qs and placing E walls directly on enemies wins fights.'
    }
  },
  Vladimir: {
    lol: {
      titleAr: 'تريكة شحن E جوه W (Pool) والـ Empowered Q-Flash',
      titleEn: 'Vladimir E-W Combo & Crimson Rush Flash Burst',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اشحن E (Tides of Blood) الأول وبعدين اضغط W (Sanguine Pool) وأنت لسه شاحن E عشان تهرب أو تدخل بدم آمن وتنفجر فوقهم.',
        'لما شريط Q يبقى أحمر (Empowered Q)، استخدم R + E + Flash + Q على الرامي في ثانية واحدة.',
        'لا تصرف W بدري في اللين؛ احتفظ بيها لتفادي الـ Gank أو المهارات القاتلة.'
      ],
      tipsEn: [
        'Channel E before pressing W Pool so E continues charging while untargetable.',
        'Combo R → charged E → Flash → Empowered Q for unavoidable backline deletion.',
        'Never waste W casually in lane; it is your only gank escape.'
      ],
      summaryAr: 'إتقان شحن E جوه البركة مع الـ Crimson Rush يحول Vladimir لقنبلة موقوتة.',
      summaryEn: 'Charging E inside W Pool and flashing with Crimson Rush deletes carries.'
    }
  },
  Kassadin: {
    lol: {
      titleAr: 'شحن 4 ستاكات R قبل الدخول وتريكة R-Flash',
      titleEn: 'Kassadin R-Flash Burst & W Auto-Reset',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب R1 و R2 في الضباب قبل الفايت عشان تدخل على الخصم بأعلى ضرر (800-Mana Riftwalk) على طول.',
        'استخدم R ثم Flash في نهاية الأنيميشن لنقل ضرر الـ R لمدى أطول ومفاجأة الرامي.',
        'استخدم W مباشرةً بعد الضربة العادية (AA-W) لإلغاء الأنيميشن واسترجاع المانا بسرعة.'
      ],
      tipsEn: [
        'Pre-stack R twice in Fog of War before blinking onto squishies.',
        'R-Flash extends Riftwalk damage onto unsuspecting carries.',
        'Use AA-W as an auto-reset to burst and restore mana immediately.'
      ],
      summaryAr: 'اللعب الهادئ قبل Level 6 ثم التحول لوحش بالـ R-Flash بعد Level 11/16.',
      summaryEn: 'Surviving pre-6 and exploding fights with stacked R-Flash spikes.'
    }
  },
  Talon: {
    lol: {
      titleAr: 'كومبو الـ Flower السريع W-Q-R-AA لتفجير Passive',
      titleEn: 'Talon Flower Combo (W-Q-R-AA) & Wall Roams',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'كومبو الـ Flower: W1 → Q → اضغط R وأنت طاير بالـ Q → AA لتفجير الـ Passive والنزيف في نصف ثانية.',
        'ادفع الميد بـ W على الموجة كلها وانزل البوت أو التوب فوق الجدران بالـ E (Assassin’s Path).',
        'استخدم Melee Q من قريب جداً عشان تضرب ضربة Critical مضاعفة.'
      ],
      tipsEn: [
        'Flower combo: W → Q → R mid-Q dash → AA to proc Passive bleed in 0.5s.',
        'Shove Mid with W and parkour over walls with E to punish side lanes.',
        'Use melee-range Q whenever possible for the guaranteed crit.'
      ],
      summaryAr: 'دفع الموجات بالـ W والقفز فوق الجدران لصيد اللينات التانية يصنع Snowball سريع.',
      summaryEn: 'Fast W wave clear into E wall-hops creates relentless map pressure.'
    }
  },
  Qiyana: {
    lol: {
      titleAr: 'استغلال عنصر العشب للاختفاء وكمبو E-Q-W-Q',
      titleEn: 'Qiyana Grass Q Stealth & R Wall-Stun Combo',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'خذ عنصر العشب (Grass W) في التيم فايت واضرب Q لتستخبى جوه السحابة لحد ما ترجعلك الـ Cooldowns.',
        'لما تعمل E على الخصم، اضرب Q فوراً أثناء الداش — الـ Q بتتجه تلقائياً عليه (Auto-aim)!',
        'اضرب R ناحية أي جدار أو النهر أو العشب لتثبيت الخصم وأنت متأكد إنه مش هيهرب.'
      ],
      tipsEn: [
        'Grab Grass element for stealth zones while waiting on cooldowns in teamfights.',
        'Casting Q during E dash auto-aims directly onto your dash target.',
        'Angle R into walls, river, or brush to guarantee the stun.'
      ],
      summaryAr: 'الربط بين Grass Q وكمبو E-Q التلقائي وR الجدران يحسم التيم فايت.',
      summaryEn: 'Grass stealth resets and auto-aimed E-Q into R stuns make Qiyana lethal.'
    }
  },
  Kindred: {
    lol: {
      titleAr: 'قراءة علامات الـ Marks والقفز فوق الجدران الصغيرة بـ Q',
      titleEn: 'Kindred Mark Tracking & Q Wall-Hop Kiting',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'احفظ جدول العلامات: أول علامة في الجنجل بتظهر على Scuttle (3:30)، وبعد 4 علامات بتزيد مدى هجومك.',
        'تقدر تنط بالـ Q فوق أغلب الجدران الرفيعة في النهر والبيز للـ Kite والهروب.',
        'ارمِ E على الهدف قبل ما يخلص R (Lamb’s Respite) بـ 1 ثانية عشان تنزل الضربة التالتة أول ما الحماية تنتهي.'
      ],
      tipsEn: [
        'Track Mark spawn tiers (0: Scuttles, 1-3: Raptors/Gromp/Krugs) to path efficiently.',
        'Use Q over thin jungle and pit walls to kite melee bruisers.',
        'Stack 2 hits of E inside R, then land the 3rd-hit execute right as R ends.'
      ],
      summaryAr: 'تجهيز الضربة التالتة من E لنهاية R والقفز فوق الجدران يفوز بكل القتالات.',
      summaryEn: 'Timing E execute as R expires and hopping thin walls wins duels.'
    }
  },
  Nidalee: {
    lol: {
      titleAr: 'إعادة ضبط الـ Pounce بالصيد ووضع الفخاخ للكامبات',
      titleEn: 'Nidalee Spear-Mark Reset & Jungle Trap Tempo',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب الرمح Q من الضباب أو بعد ما خصمك يدخل في الـ CC عشان تضمن العلامة وتقز بالـ Cougar W بمدى مضاعف.',
        'تقدر تضغط E (العلاج) على نفسك قبل القتال عشان تكسب Attack Speed عالي وتسرّع الضربات.',
        'اعمل Animation Cancel بين التحول للقطة وW-E-Q في ثانية واحدة.'
      ],
      tipsEn: [
        'Throw Q from Fog of War or off ally CC to unlock long-range Cougar W pounce.',
        'Cast Human E on yourself for an instant Attack Speed buff in duels.',
        'Weave Cougar W-E-Q smoothly as soon as your Hunt mark lands.'
      ],
      summaryAr: 'الرمح من الضباب والسرعة في الكومبو المزدوج يصنعان هيمنة مبكرة.',
      summaryEn: 'Fog spears into instant Cougar execute combos snowball the early jungle.'
    }
  },
  Diana: {
    lol: {
      titleAr: 'إعادة شحن E بـ Q-E وكمبو E-R-Zhonya',
      titleEn: 'Diana Q-E Reset & R-Zhonya Teamfight Engage',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب Q أولاً (Moonlight) ثم E عشان الـ E تتصفر وتفضل معاك E تانية للحاق أو الخروج.',
        'اضرب الضربتين العاديتين الأول قبل الدخول عشان التالتة تفجر الـ Passive AoE فوراً.',
        'في التيم فايت: Q → E وسط الفريق → R + Zhonya’s Hourglass قبل ما ينزلك الـ Moonfall.'
      ],
      tipsEn: [
        'Always land Q before E to reset Lunar Rush for a second dash.',
        'Prep 2 basic attacks on minions before dashing in for an instant Passive cleave.',
        'Engage with Q → E → R and press Zhonya’s Hourglass to survive enemy focus.'
      ],
      summaryAr: 'الـ E المزدوجة من Q ودخول R + Zhonya يقلب التيم فايت فوراً.',
      summaryEn: 'Moonlight E resets and R into Zhonya’s Hourglass win every teamfight.'
    }
  },
  Warwick: {
    lol: {
      titleAr: 'متابعة الـ Dash بضغطة Q المطوّلة و E-Fear',
      titleEn: 'Warwick Hold-Q Dash Follow & E Damage Reduction',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط Q باستمرار (Hold Q) بدل الضغط السريع عشان تلف ورا الخصم وتتابع أي Flash أو Dash يعمله.',
        'فعّل E1 لتقليل الضرر 35-55% أثناء القتال، وفجر E2 للـ Fear قبل ما تموت أو لإنهاء الهروب.',
        'استخدم R من مسافة بعيدة بفضل سرعة W، ولاحظ إنها Unstoppable ضد الـ CC أثناء الطيران.'
      ],
      tipsEn: [
        'Hold Q instead of tapping to latch behind targets and follow their Flash/dashes.',
        'Use E1 to mitigate burst and reactivate E2 for the AoE fear.',
        'Aim R carefully — Warwick is Unstoppable during the leap.'
      ],
      summaryAr: 'التمسك بالخصم بالـ Hold Q وتقليل الضرر بـ E يجعل Warwick ملك الـ 1v1 المبكر.',
      summaryEn: 'Latching onto dashes with Hold-Q and timing E mitigation wins early duels.'
    }
  },
  Vi: {
    lol: {
      titleAr: 'تريكة Q-Flash المفاجئة وعزل الرامي بـ R',
      titleEn: 'Vi Q-Flash Unavoidable Engage & E Auto-Reset',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اشحن Q واضغط Flash في وسط أو نهاية الـ Dash عشان توصل لأي هدف بعيد قبل ما يلحق يتفادى.',
        'اضرب AA → Q → AA → E لتفجير دروع الـ Passive والـ Denting Blows في ثانية واحدة.',
        'استخدم R (Cease and Desist) على أخطر Carry في تيم الخصم — ما يقدرش أي CC يوقفك أثناء الـ R.'
      ],
      tipsEn: [
        'Charge Q and Flash mid-dash to extend engage range unpredictably.',
        'Chain AA → Q → AA → E for instant Denting Blows armor shred.',
        'Save R to lock down the primary enemy carry cleanly.'
      ],
      summaryAr: 'كومبو Q-Flash مع عزل الرامي بالـ R يضمن اصطياد أهم هدف في الخصم.',
      summaryEn: 'Q-Flash surprises into unstoppable R lockdowns win teamfights.'
    }
  },
  JarvanIV: {
    lol: {
      titleAr: 'كومبو E-Q-Flash وتبديل زاوية الـ Flag',
      titleEn: 'Jarvan IV E-Q-Flash Knock-Up & Ult Trap',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'نفّذ E → Q ثم اضغط Flash لحظة ما جسمك يوصل للعلم (Flag) لتنقل الـ Knock-up لمسافة بعيدة أو زاوية تانية.',
        'تقدر تضغط R تانية لقفل الجدار (Collapse) فوراً لو عايز تفتح الطريق لحلفائك.',
        'اضرب أول ضربة عادية (Passive) على كل بطل جديد لخصم نسبة من صحته الحالية.'
      ],
      tipsEn: [
        'Flash during the end of your E-Q dash to redirect the knock-up onto distant carries.',
        'Recast R to drop the terrain wall early if allies get trapped.',
        'Apply your Passive auto once per target in skirmishes for max %HP damage.'
      ],
      summaryAr: 'تريكة E-Q-Flash تعطي Jarvan أبعد وأسرع Engage في الجنجل.',
      summaryEn: 'E-Q-Flash redirects give Jarvan unmatched engage reach.'
    }
  },
  Zac: {
    lol: {
      titleAr: 'تخبيئة ظل الـ E وربط Q بمينيون ثم بالبطل',
      titleEn: 'Zac Q-Minion Slap & Fog-of-War E Slingshot',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب Q1 على البطل، ثم اضرب Q2 على مينيون أو Ward أو برج عشان تصدمهم ببعض وتثبته!',
        'اشحن E من جوه الضباب أو ورا الجدار بحيث الخصم ما يشوفش ظل الهبوط غير متأخر جداً.',
        'اجمع كتل الجيل (Blobs) أثناء الـ W والـ R عشان تفضل تسترجع دمك وسط القتال.'
      ],
      tipsEn: [
        'Hit Q1 on a champion, then auto-attack any nearby minion/ward/turret to slam them together.',
        'Charge E from behind walls/Fog of War so enemies react too late.',
        'Pick up blobs mid-R to sustain through heavy focus.'
      ],
      summaryAr: 'سحب الخصم بمينيون عبر Q والقفز من ورا الجدران بـ E هما سر Zac.',
      summaryEn: 'Q-slaps into minions and wall-hop E engages make Zac unstoppable.'
    }
  },
  Nilah: {
    lol: {
      titleAr: 'تحويل W للحلفاء والـ E-Q-R الجماعي',
      titleEn: 'Nilah Shared W Dodge & E-Q-R Teamfight Pull',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'فعّل W (Jubilant Veil) ثم المس السبورت أو الجنجلر بالـ E عشان تديه نفس الحصانة ضد الضربات العادية!',
        'استغل Passive زيادة الـ XP في البوت لين عشان توصل Level 2 و Level 6 قبل خصمك دايماً.',
        'استخدم E-Q مع بعض ثم R (Apotheosis) لسحب الفريق كله في نقطة واحدة وعلاج نفسك وحلفائك.'
      ],
      tipsEn: [
        'Activate W and dash through an ally to share auto-attack immunity with them.',
        'Abuse your passive bonus XP to hit Level 2 and 6 before enemy botlane.',
        'Dash in with E-Q and pull enemies together with R for massive healing.'
      ],
      summaryAr: 'سبق المستوى السادس وحصانة W المشتركة مع R الجماعي يحسمون البوت لين.',
      summaryEn: 'Level-6 XP leads and shared W dodge into R pulls carry botlane.'
    }
  },
};
