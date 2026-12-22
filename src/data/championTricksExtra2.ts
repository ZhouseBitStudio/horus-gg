import type { ChampionProTrick } from './championTricksData';

export const EXTRA_CHAMPION_TRICKS_2: Record<string, { lol: ChampionProTrick; wr?: ChampionProTrick }> = {
  Akshan: {
    lol: {
      titleAr: 'تريكة الدوران بالـ E وإلغاء الضربة التانية للـ Kite',
      titleEn: 'Akshan E Swing Angles & Double-Shot Cancel',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب ضربة عادية واحدة واتحرك فوراً (بدل ما تكمل التانية) لتاخد سرعة حركة عالية للـ Kite.',
        'وجّه الخطاف E على جدار بعيد عن الخصم عشان تدور بزاوية آمنة بدون ما تصطدم بالبطل وتقف.',
        'اخطف إحياء حلفائك بقتل صاحب الـ Scoundrel mark قبل ما ينسحب في التيم فايت.'
      ],
      tipsEn: [
        'Cancel your second passive auto by moving immediately for free bonus Move Speed.',
        'Hook walls away from enemies so E spins cleanly without body-blocking early.',
        'Prioritize Scoundrel-marked enemies in teamfights to revive fallen allies.'
      ],
      summaryAr: 'التحكم في زوايا E وإحياء الفريق يقلب أي تيم فايت خسران.',
      summaryEn: 'Clean E swing angles and Scoundrel revives swing losing fights.'
    },
    wr: {
      titleAr: 'تريكة الدوران بالمهارة 3 وإلغاء الضربة التانية للـ Kite',
      titleEn: 'Akshan Skill 3 Swing Angles & Double-Shot Cancel (Wild Rift)',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب ضربة عادية واحدة واتحرك فوراً (بدل ما تكمل التانية) لتاخد سرعة حركة عالية للـ Kite.',
        'وجّه خطاف المهارة 3 على جدار بعيد عن الخصم عشان تدور بزاوية آمنة بدون ما تصطدم بالبطل وتقف.',
        'اخطف إحياء حلفائك بقتل صاحب علامة Scoundrel قبل ما ينسحب في التيم فايت.'
      ],
      tipsEn: [
        'Cancel your second passive auto by moving immediately for free bonus Move Speed.',
        'Hook walls away from enemies so Skill 3 spins cleanly without body-blocking early.',
        'Prioritize Scoundrel-marked enemies in teamfights to revive fallen allies.'
      ],
      summaryAr: 'التحكم في زوايا المهارة 3 وإحياء الفريق يقلب أي تيم فايت خسران.',
      summaryEn: 'Clean swing angles and Scoundrel revives swing losing fights.'
    }
  },
  Alistar: {
    lol: {
      titleAr: 'كومبو W-Q-E و W-Flash-Q المفاجئ',
      titleEn: 'Alistar W-Q Combo & Flash-Q-W Knockback',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط Q في وسط طيران الـ W (Headbutt) عشان ترفع الخصم مكانك بدل ما تزقه بعيد عن فريقك.',
        'لو عايز تسحب خصم لورا: اعمل Flash → Q → امشي وراه → W ازقه جوه فريقك أو تحت البرج.',
        'اضغط R (Unbreakable Will) لحظة ما تاخد Stun — الـ R بيفك الـ CC فوراً ويقلل الضرر 55-75%.'
      ],
      tipsEn: [
        'Press Q mid-W dash to Pulverize in place instead of knocking enemies away.',
        'Insec combo: Flash → Q → walk behind → W enemy into your team or turret.',
        'Use R to cleanse hard CC immediately while soaking turret and teamfight damage.'
      ],
      summaryAr: 'إتقان W-Q وفك الـ CC بالـ R يجعل Alistar أصلب Engage Support.',
      summaryEn: 'Crisp W-Q combos and CC-cleansing R dives define Alistar.'
    }
  },
  Ambessa: {
    lol: {
      titleAr: 'استغلال الـ Dash بعد كل مهارة و R من الزوايا العمياء',
      titleEn: 'Ambessa Passive Dash Weaving & R Backline Dive',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'بعد كل مهارة (Q1/Q2/W/E) اضغط كليك حركة عشان تعمل Dash بـ Drakehound’s Step وتضرب AA مشحونة لاسترجاع الـ Energy.',
        'اضرب حافة Q1 على الخصم لضرر إضافي، وبعدين افتح Q2 المندفعة للإنهاء.',
        'ادخل بالـ R (Public Execution) على الرامي المعزول من الجنب عشان تثبته وتنقل نفسك وراه.'
      ],
      tipsEn: [
        'Input a movement command after every spell to dash with Passive and weave empowered autos for Energy.',
        'Clip enemies with outer Q1 to unlock sweeping Q2 burst.',
        'Angle R onto isolated carries from flanks for an instant Suppress + backline slam.'
      ],
      summaryAr: 'ربط الداشات بالضربات المشحونة يحافظ على الـ Energy ويلاحق أي خصم.',
      summaryEn: 'Weaving passive dashes and empowered autos keeps Ambessa’s Energy full.'
    }
  },
  Amumu: {
    lol: {
      titleAr: 'شحنتي Q-Q والـ R-Flash المفاجئ',
      titleEn: 'Amumu Double-Q Engage & R-Flash Surprise',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'استغل إن Q ليها شحنتين: ادخل بـ Q1 على مينيون أو تانك، وبعدين اضرب Q2 على الرامي وراهم.',
        'اضغط R ثم Flash في نفس الثانية (R-Flash) لتثبيت فريق الخصم كله قبل ما يلحق يضرب Flash.',
        'شغّل W وخلي الـ E تضرب وسط المينيونز لأن كل ضربة بتقلل Cooldown الـ E.'
      ],
      tipsEn: [
        'Use Q1 on a frontline target or minion to close distance, then Q2 onto the backline.',
        'Cast R-Flash to reposition your AoE stun before enemies can react.',
        'Stand inside minion waves to reset E cooldown rapidly.'
      ],
      summaryAr: 'شحنة Q التانية وR-Flash يصنعان أسهل وأقوى Engage في الجيم.',
      summaryEn: 'Double-Q gap closing into R-Flash wins teamfights on the spot.'
    }
  },
  Anivia: {
    lol: {
      titleAr: 'حجز الخصم بـ W جوه عاصفة R وضمان Q',
      titleEn: 'Anivia W Wall Pin & R-E Instant Chill Burst',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط جدار W ورا الخصم عشان يجبر يلف من ناحية واحدة، وبعدين ارمِ Q في الممر الضيق اللي سبته له.',
        'ضربة E بتضرب ضعف الضرر أول ما الـ R تكبر تماماً أو بعد ما Q تصيب الخصم.',
        'استخدم W لقطع اندفاعات خصوم زي Zac E أو Tristana W في الهوا.'
      ],
      tipsEn: [
        'Place W behind enemies to funnel them into a narrow path for a guaranteed Q stun.',
        'Wait for R to reach full size (or land Q) before firing E for double Frostbite damage.',
        'Use W to interrupt dashes or trap immobile carries inside your R.'
      ],
      summaryAr: 'التحكم في الممرات بالجدار والـ R يخنق أي فريق بدون Dash.',
      summaryEn: 'Wall funneling into fully-formed R storms controls every choke point.'
    }
  },
  Annie: {
    lol: {
      titleAr: 'إخفاء شحنة الـ Passive بـ E أثناء Q-R-Flash',
      titleEn: 'Annie 3-Stack E Surprise Stun & Tibbers-Flash',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'خلي عداد الـ Passive على 3 شحنات (مش 4) عشان الخصم ما ياخدش باله، واضغط E أثناء طيران Q أو قبل R عشان تنزل الـ Stun فجأة!',
        'كومبو القتل: Flash → R (Tibbers بالـ Stun) → W → Q → Ignite في ثانية واحدة.',
        'حرّك Tibbers بـ Alt+Click على الخصم اللي بيهرب أو لضرب التاور بعد القتل.'
      ],
      tipsEn: [
        'Hold 3 passive stacks instead of 4, then press E right as you Q or R for a hidden stun.',
        'Burst combo: Flash → R (Stun) → W → Q → Ignite.',
        'Micro-control Tibbers with R/Alt-click to tank turrets and chase fleeing enemies.'
      ],
      summaryAr: 'إخفاء الشحنة الرابعة بالـ E ومفاجأة Tibbers-Flash يقتل أي Carry.',
      summaryEn: '3-stack E stun baits and Tibbers-Flash catches enemies off guard.'
    }
  },
  Aphelios: {
    lol: {
      titleAr: 'ترتيب الأسلحة المثالي (Red-White / Green-White) وكومبو R',
      titleEn: 'Aphelios Optimal Gun Rotation & Chakram Stacking',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'حافظ على الترتيب الذهبي للأسلحة: اخلص Red (Severum) الأول، ثم Green، ثم Purple، ثم Blue، لتجمع Red+White وGreen+White في التيم فايت.',
        'بـ White (Crescendum) + Green (Calibrum): حط برج Q واضرب علامات Green من بعيد لتفجير ضرر جنوني.',
        'اضرب Blue R (Infernum) وسط 4-5 خصوم متجمعين لتفجير موجة ضرر AoE تقضي على الفريق.'
      ],
      tipsEn: [
        'Keep the standard gun rotation (consume Red → Green → Purple → Blue) to pair Red+White and Green+White.',
        'Drop White turrets with Green off-hand to snipe marked targets from massive range.',
        'Save Blue R for clustered enemies to unleash devastating splash damage.'
      ],
      summaryAr: 'ترتيب دورة الأسلحة وشحن Chakrams بـ Red-White هو سر ضرر Aphelios.',
      summaryEn: 'Clean weapon rotation and stacked Chakrams unlock Aphelios’ hypercarry DPS.'
    }
  },
  AurelionSol: {
    lol: {
      titleAr: 'سحب المينيونز بـ E ثم حرقهم بـ Q لجمع Stardust بسرعة',
      titleEn: 'Aurelion Sol E-Q Stardust Farming & W Reset',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط E (Singularity) على موجة المينيونز الأول عشان تجمعهم وتاخد Stardust على كل مينيون يموت جواها بـ Q.',
        'اضغط W (Astral Flight) من الجنب وأنت بتضرب Q باستمرار؛ لو قتلت خصم بتاخد Reset لـ 90% من Cooldown الـ W!',
        'اضغط R (The Skies Descend) لما تكتمل 75 Stardust لعمل موجة صدمة ضخمة تهز الخريطة.'
      ],
      tipsEn: [
        'Cast E over waves and channel Q to farm maximum Stardust stacks safely.',
        'Fly with W while channeling Q; takedowns reset 90% of W’s cooldown.',
        'Hold empowered R (The Skies Descend) for objective teamfights.'
      ],
      summaryAr: 'تجميع Stardust بالـ E-Q والتحليق بـ W يجعل Aurelion Sol أقوى Late-Game Mage.',
      summaryEn: 'Efficient E-Q Stardust stacking scales Aurelion Sol into a late-game monster.'
    }
  },
  Aurora: {
    lol: {
      titleAr: 'تفعيل 3 ضربات بـ Q-E-Q2 والخروج بـ W من التيم فايت',
      titleEn: 'Aurora Q-E-Q2 Passive Burst & R Border Hopping',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب Q1 ثم E (The Weirding) للخلف وبنفس اللحظة فجّر Q2 لتفعل الـ 3 شحنات Passive بضرر نسبة صحة.',
        'جوه دايرة R (Between Worlds) تقدر تنط من حافة الدايرة للحافة المقابلة فوراً لمراوغة أي هجوم.',
        'استخدم W (Across the Veil) للاختفاء والقفز فوق الجدران الرفيعة أثناء المطاردة أو الهروب.'
      ],
      tipsEn: [
        'Cast Q1 → E → Q2 in one fluid burst to proc your 3-hit Passive %HP damage.',
        'Use R’s perimeter portals to blink across the arena and dodge skillshots.',
        'Pair W invisibility with thin-wall hops to flank or escape cleanly.'
      ],
      summaryAr: 'كمبو Q-E-Q2 مع التنقل على حواف R يجعل Aurora مستحيلة الإمساك.',
      summaryEn: 'Q-E-Q2 passive procs and R edge-blinks make Aurora impossible to pin down.'
    }
  },
  Azir: {
    lol: {
      titleAr: 'تريكة Shurima Shuffle (W-E-Q-R) وتوجيه الجنود',
      titleEn: 'Azir Shurima Shuffle (W-E-Q-R) & Soldier Spacing',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'لعمل Shurima Shuffle: حط جندي W، اندفع بـ E، وفي نص الطريق اضغط Q للخلف قبل ما توصل للجندي عشان تطير لمسافة مضاعفة ثم R!',
        'في التيم فايت العادي، مش دايماً لازم تعمل Shuffle — أحياناً الأفضل تقف ورا وتحمي نفسك وتضرب بـ 3 جنود من بعيد.',
        'احفظ جندي W دايماً في جيبك لو مش شايف الجنجلر عشان تهرب بـ E-Q فوراً.'
      ],
      tipsEn: [
        'Shurima Shuffle: W → E → Q mid-dash to extend flight range → R enemies into your team.',
        'Don’t force suicidal Shuffles when front-to-back 3-soldier DPS wins the fight safely.',
        'Keep one W charge ready for E-Q escapes.'
      ],
      summaryAr: 'التوازن بين Shurima Shuffle والضرب الآمن بـ 3 جنود هو مفتاح احتراف Azir.',
      summaryEn: 'Balancing front-to-back soldier DPS with clutch Shurima Shuffles wins games.'
    }
  },
  Bard: {
    lol: {
      titleAr: 'تجارة Q-Meep في اللين وتوقيت R للإنقاذ أو الـ Tower Dive',
      titleEn: 'Bard Double-Stun Q Angles & Objective/Turret R',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ارمِ Q (Cosmic Binding) على مينيون قدام الخصم أو على الخصم قدام جدار عشان تثبته فوراً.',
        'تحرك لجمع الـ Chimes لما الموجة تكون مدفوعة وراميك في أمان، عشان تكسب XP ومانا وسرعة للـ Roam في الميد.',
        'استخدم R (Tempered Fate) لتجميد برج الخصم وقت الـ Dive أو لتجميد نصف فريق العدو وعزل النصف التاني.'
      ],
      tipsEn: [
        'Line up Q through minions or against walls for reliable stuns.',
        'Collect Chimes during wave crash windows to roam Mid with bonus Move Speed.',
        'Use R to freeze enemy turrets during dives or split enemy teams in half.'
      ],
      summaryAr: 'زوايا Q مع الـ Roam الذكي بـ E والـ R يصنعون فارق الخريطة.',
      summaryEn: 'Smart roam timers, wall Q stuns, and clutch R freezes carry as Bard.'
    }
  },
  Belveth: {
    lol: {
      titleAr: 'توفير Q الأربعة للضربات وإلغاء أنيميشن E',
      titleEn: 'Bel’Veth 4-Direction Q Weaving & Herald Swarm',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب ضربة عادية بعد كل اتجاه من اتجاهات Q الأربعة لتفجير ستاكات الـ Passive بسرعة.',
        'استخدم E (Royal Maelstrom) لما خصمك دمه يقل تحت 35% أو لامتصاص أكبر ضربة بيرست بتقليل الضرر 42-70%.',
        'ركز على Voidgrubs وRift Herald لأن مرجان الـ Void (R) بيطلع جيش Void Remoras يدمر الأبراج.'
      ],
      tipsEn: [
        'Weave basic attacks between each directional Q dash for max attack-speed stacks.',
        'Hold E either to soak heavy enemy burst or execute low-HP targets.',
        'Prioritize Void objectives to unlock True Form + Void Remora turret pushes.'
      ],
      summaryAr: 'السيطرة على Voidgrubs والـ Herald تحول Bel’Veth لآلة هدم أبراج.',
      summaryEn: 'Securing Void Coral and weaving directional Qs snowballs Bel’Veth.'
    }
  },
  Brand: {
    lol: {
      titleAr: 'كومبو E-Q السريع للـ Stun وتفجير 3 Stacks في التيم فايت',
      titleEn: 'Brand Instant E-Q Stun & 3-Stack Passive Blaze',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط E على مينيون مشتعل عشان النار تنتشر على الخصم بمدى واسع، وبعدين اضربه Q فوراً للـ Stun.',
        'في القتال القريب: E → Q (Stun) → W (ضرر مضاعف للهدف المشتعل) → R لتفجير الدايرة.',
        'ارمِ R على الخصم لما يكون جنبه حلفاء أو مينيونز عشان ترتد أكثر عدد ممكن من المرات.'
      ],
      tipsEn: [
        'Cast E on a blazed minion to spread fire at long range, then stun with Q.',
        'Fast combo: E → Q → W → R to trigger 3-stack AoE detonation.',
        'Cast R when targets stand near teammates or minions for max bounces.'
      ],
      summaryAr: 'إشعال الخصم بـ E قبل Q والتركيز على تفجير الـ 3 ستاكات يذيب أي فريق.',
      summaryEn: 'E-into-Q stuns and 3-stack Blaze explosions melt grouped teams.'
    }
  },
  Braum: {
    lol: {
      titleAr: 'فتح E بالاتجاه الصح وقفزة W-R لحماية الرامي',
      titleEn: 'Braum Passive Tagging & W-E Shield Angles',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q أو ضربة عادية على كل أعداء التيم فايت عشان راميك يفجر Stun الـ Passive على أكتر من هدف.',
        'نط على راميك بـ W وافتح E (Unbreakable) في اتجاه أقوى مهارة جاية لصد أول ضرر بنسبة 100%.',
        'استخدم R للـ Disengage أو إيقاف دخول القتلة على خطك الخلفي.'
      ],
      tipsEn: [
        'Spread Passive stacks across multiple enemies so your team procs multiple stuns.',
        'W onto your carry and raise E toward incoming burst to block the first hit 100%.',
        'Hold R primarily to peel divers off your backline.'
      ],
      summaryAr: 'توزيع علامات الـ Passive وصد أول ضربة بـ E يحمي فريقك بالكامل.',
      summaryEn: 'Multi-target Passive tagging and W-E peel make Braum an iron wall.'
    }
  },
  Briar: {
    lol: {
      titleAr: 'كسر الـ Frenzy بـ E ودفعة Q لتغيير الهدف',
      titleEn: 'Briar E Frenzy Cancel & Q Target Switch',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لو الـ W (Frenzy) سحبتك تحت برج الخصم، اضغط E (Chilling Scream) فوراً عشان تخرج من الـ Frenzy وتدفع العدو في الجدار!',
        'اضرب Q على مينيون أو Ward أو بطل تاني أثناء W عشان تغير هدف الهجوم أو تعمل Armor Shred.',
        'اضرب W2 (العضة) لما دم خصمك يبقى قليل عشان تاخد أعلى Execute وهيل.'
      ],
      tipsEn: [
        'Press E whenever W Frenzy drags you toward danger/turrets to break frenzy and heal.',
        'Use Q during W to stun, shred armor, or swap targets onto a minion/ward.',
        'Time W2 bite on low-HP enemies for massive missing-HP healing.'
      ],
      summaryAr: 'إدارة الخروج من الـ Frenzy بـ E هو الفارق بين Briar محترف وBriar بيموت تحت البرج.',
      summaryEn: 'Controlling Frenzy exits with E separates great Briars from reckless dives.'
    }
  },
  Cassiopeia: {
    lol: {
      titleAr: 'إخفاء R-Flash وربط W لمنع الـ Flash والداشات',
      titleEn: 'Cassiopeia W Grounding & Reverse R-Flash',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'حط W (Miasma) تحت الخصوم عشان تمنعهم من استخدام Flash أو أي Dash (Grounded) وبعدين اضرب Q وE.',
        'تقدر تضرب R (Petrifying Gaze) لورا وتعمل Flash للأمام في آخر 0.1 ثانية (R-Flash) عشان تثبت الخصم قبل ما يلف ضهره!',
        'اضرب E فقط لما الخصم يكون مسموم بـ Q أو W عشان تقلل Cooldown الـ E وتسترجع صحة.'
      ],
      tipsEn: [
        'Drop W under mobile enemies to Ground them (disabling Flash and dashes) before Q-E spam.',
        'Cast R facing away then Flash forward right before it fires to catch enemies off guard.',
        'Only spam E on poisoned targets for bonus damage and healing.'
      ],
      summaryAr: 'تثبيت الحركة بـ W ومفاجأة R-Flash يحسمان أصعب المواجهات.',
      summaryEn: 'W Grounding and reverse R-Flash petrifies shred teamfights.'
    }
  },
  Chogath: {
    lol: {
      titleAr: 'تبطيء E ثم Q المضمونة وحساب ضرر R الحقيقي',
      titleEn: 'Cho’Gath E-Slow into Q Knockup & True Damage R',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب E (Vorpal Spikes) على مينيون أو على الخصم الأول عشان تبطئه، وبعدين حط Q تحت رجله وهو بطيء.',
        'اسكت خصمك بـ W (Silence) قبل ما يضغط Flash أو Dash عشان تضمن إصابة Q والـ R.',
        'استخدم R على التنين والبارون (1200+ True Damage) — أقوى من الـ Smite في منتصف ونهاية الجيم!'
      ],
      tipsEn: [
        'Apply E slow first so landing Q knock-up becomes nearly guaranteed.',
        'Silence targets with W before casting R so they cannot Flash or shield.',
        'Use R on Dragon/Baron — its True Damage out-smites enemy junglers.'
      ],
      summaryAr: 'الـ True Damage من R على الأهداف والأبطال يجعل Cho’Gath عملاقاً في الفايت.',
      summaryEn: 'W-silence setups and objective-securing R True Damage win games.'
    }
  },
  Corki: {
    lol: {
      titleAr: 'ضرب الرشاش E مع Q وتفعيل الـ True Damage Passive',
      titleEn: 'Corki E Armor Shred & Sheen Rocket Weaving',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'فعل E (Gatling Gun) أثناء القتال لتكسير دروع الخصم قبل ما تضرب Q والـ Rockets.',
        'اضرب AA بين كل صاروخ R لتفعيل Sheen / Trinity Force والـ Passive (Hextech Munitions True Damage).',
        'احتفظ بـ W (Valkyrie) للهروب للخلف فوق الجدار وليس للدخول وسط الأعداء.'
      ],
      tipsEn: [
        'Keep E facing enemies during trades to shred armor/MR continuously.',
        'Weave auto-attacks between R rockets to maximize Sheen + Passive True Damage.',
        'Hold W defensively for wall escapes.'
      ],
      summaryAr: 'تكسير الدروع بـ E وربط الضربات العادية بالصواريخ يضاعف ضرر Corki.',
      summaryEn: 'E shred plus Sheen-woven R rockets melt frontline and carries alike.'
    }
  },
  Elise: {
    lol: {
      titleAr: 'كومبو Human E-W-Q → Spider Q-W-E للـ Dive تحت البرج',
      titleEn: 'Elise Cocoon Dive & Rappel Tower Aggro Reset',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ادخل بهيئة الإنسان: E (Cocoon) → W → Q → تحوّل للـ Spider (R) → Q → W عشان تاخد أعلى Execute damage.',
        'استخدم Spider E (Rappel) لتصفير ضربات البرج (Tower Aggro) بعد ما تقتل الخصم تحت برجه وتنزل على مينيون بعيد.',
        'في الجنجل خلي العناكب الصغيرة (Spiderlings) تتحمل ضربات الوحوش بدالك.'
      ],
      tipsEn: [
        'Full burst: Human E → W → Q → R → Spider Q → W for massive %missing-HP execute.',
        'Use Spider E (Rappel) to drop turret aggro during dives and land on distant minions.',
        'Let Spiderlings tank jungle camps so you stay full HP for ganks.'
      ],
      summaryAr: 'إسقاط الـ Tower Aggro بالـ Rappel يجعل Elise ملكة الـ Level 3 Dives.',
      summaryEn: 'Clean Human-to-Spider combos and Rappel aggro drops rule early dives.'
    }
  },
  Fiddlesticks: {
    lol: {
      titleAr: 'الـ Fear الجماعي من الضباب أو ورا الجدار مع R',
      titleEn: 'Fiddlesticks Fog-of-War R Multi-Fear & Effigy Sweeping',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لو رميت R وأنت بره رؤية الخصم (في الضباب أو ورا جدار)، كل مهارة أو ضربة تعمل **Fear** للخصوم كلهم أول ما تنزل!',
        'حط Effigy (الـ Trinket بتاعك) في الـ Bush قبل ما تشحن R عشان تتأكد إنه مفيش Ward كاشفاك.',
        'تقدر تضغط R → Flash فوراً أو R + Zhonya’s Hourglass وسط 5 خصوم للبقاء والضرر.'
      ],
      tipsEn: [
        'Channeling R from out of enemy vision makes Crowstorm Fear everyone it hits.',
        'Drop an Effigy to sweep vision before committing to an R channel.',
        'Pair R engages with Zhonya’s Hourglass to survive enemy focus.'
      ],
      summaryAr: 'الضرب من بره الرؤية مع فحص الـ Wards بالـ Effigy يقلب التيم فايت.',
      summaryEn: 'Unseen R channels after clearing wards create game-winning multi-fears.'
    }
  },
  Galio: {
    lol: {
      titleAr: 'حماية الحلفاء بـ R وتريكة W-Flash للـ Taunt الجماعي',
      titleEn: 'Galio E-W-Q Combo & Global R Counter-Engage',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ادخل بـ E (Justice Punch) ثم اشحن W (Taunt) وسط الأعداء، وبعدها Q + Passive AA لتفجير الضرر.',
        'ادفع الموجة بـ Q-Passive بسرعة وراقب الميني ماب دايماً للنزول بـ R على أي قتال في البوت أو الجنجل.',
        'استفد من درع الـ Passive ضد الـ AP؛ Galio من أقوى الـ Counters لأبطال السحر.'
      ],
      tipsEn: [
        'Combo: E knock-up → charged W Taunt → Q + Passive smash.',
        'Shove Mid fast to hover side lanes with R counter-engages.',
        'Abuse your anti-magic shield against AP midlaners.'
      ],
      summaryAr: 'دفع الميد السريع والنزول بـ R على قتالات الخريطة يحمل الجيم.',
      summaryEn: 'Fast wave clear into global R saves makes Galio a map-control powerhouse.'
    }
  },
  Gnar: {
    lol: {
      titleAr: 'توقيت الـ Rage على 85-95 قبل الفايت وقفزة E للتحول بـ R',
      titleEn: 'Gnar Rage Management & Double-Hop E-R Wall Slam',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'جهز شريط الغضب (Rage) عند 85-95 قبل ظهور التنين أو البارون عشان تتحول لـ Mega Gnar لحظة بداية القتال.',
        'نط بالـ E على مينيون أو بطل وأنت بتتحول لـ Mega Gnar واضغط R في الهوا قبل ما تنزل لتثبيت الفريق في الجدار!',
        'في حالة Mini Gnar: ركز على التقاط الـ Q (Boomerang) لتقليل الـ Cooldown وضرب 3 ضربات W للـ Kite.'
      ],
      tipsEn: [
        'Prep 85-95 Rage right before objectives so you transform as the fight starts.',
        'Hop with E at 100 Rage to cast R mid-air into walls upon landing.',
        'Catch Mini Q boomerangs consistently and kite with 3-hit W speed.'
      ],
      summaryAr: 'إدارة عداد الـ Rage وقفزة E-R المفاجئة هما مفتاح اللعب بـ Gnar.',
      summaryEn: 'Disciplined Rage timing and mid-hop R wall slams win teamfights.'
    }
  },
  Gragas: {
    lol: {
      titleAr: 'كومبو E-Flash للـ Knock-up وتريكة R للزق جوه Q',
      titleEn: 'Gragas E-Flash (Bodyslam) & R-into-Q Barrel Combo',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط E (Bodyslam) ثم Flash في آخر لحظة للوصول لأي هدف بدون ما يلحق يبعد (E-Flash).',
        'حط Q (البرميل) على الأرض الأول، وبعدين اضرب R (Explosive Cask) ورا الخصم عشان يطير فوق البرميل المتشحن وينفجر!',
        'اضغط W قبل أي دخول لتقليل الضرر وإضافة ضرر % صحة على الضربة الجاية.'
      ],
      tipsEn: [
        'E-Flash extends Bodyslam unpredictably for instant pick setups.',
        'Pre-place Q on the ground, then R enemies straight onto the fully fermented barrel.',
        'Drink W before engaging for damage reduction and empowered auto burst.'
      ],
      summaryAr: 'كومبو E-Flash ورمي الخصم بـ R فوق برميل Q المشحون لا يُقاوم.',
      summaryEn: 'E-Flash engages and R-into-preplaced-Q combos delete priority targets.'
    }
  },
  Heimerdinger: {
    lol: {
      titleAr: 'مثلث الأبراج E-W وتفجير ليزر الأبراج',
      titleEn: 'Heimerdinger Turret Triangle & E-Stun Laser Burst',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط الأبراج في شكل مثلث متباعد (مش فوق بعض) عشان الخصم ما يمسحهمش بضربة AoE واحدة.',
        'لما الخصم يدخل عليك، ارمِ E (Stun) في وشه — ده بيشحن الليزر الأبيض لكل الأبراج فوراً ويقتله!',
        'في التيم فايت، R-Q (البرج العملاق) بيدمر التانكات، بينما R-E بيثبت الفريق كله.'
      ],
      tipsEn: [
        'Space turrets in a triangle so single AoE spells cannot clear them all at once.',
        'Landing E or W rockets charges all nearby turret lasers simultaneously.',
        'Use R-Q for sustained zone/objective control and R-E for multi-man engages.'
      ],
      summaryAr: 'توزيع الأبراج في مثلث وإصابة E وسط الأبراج يحول منطقتك لفخ قاتل.',
      summaryEn: 'Triangle turret spacing and E-triggered laser beams punish any engage.'
    }
  },
  Illaoi: {
    lol: {
      titleAr: 'سحب الروح بـ E بين مخلبين و R وسط الفريق',
      titleEn: 'Illaoi E Spirit Pull Setup & Flash-R Multi-Tentacle',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لو الجنجلر جاي يعمل عليك Gank، اسحب روح واحد منهم بـ E الأول وبعدين اضغط R عشان يطلعلك مخالب إضافية ويهيلك!',
        'حاول تخلي مخلبين على الجدران حوالين منطقة القتال قبل ما تسحب الروح بـ E.',
        'لا تضغط R غير وأنت ساحب روح (Spirit) عشان عدد المخالب والضربات يتضاعف.'
      ],
      tipsEn: [
        'When ganked, land E Spirit first, then press R to spawn maximum tentacles and heal.',
        'Stand between two wall tentacles before pulling a Spirit for automatic double slams.',
        'Use W immediately after R to trigger instant, fast tentacle slams.'
      ],
      summaryAr: 'إصابة E قبل R يحوّل أي 1v2 أو 1v3 لصالح Illaoi.',
      summaryEn: 'E-into-R setups turn enemy ganks into easy double kills for Illaoi.'
    }
  },
  Ivern: {
    lol: {
      titleAr: 'سرقة Buff الخصم بـ Passive-Smite والتحكم في Daisy',
      titleEn: 'Ivern Enemy Buff Invade & Daisy Knock-Up Micro',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'في Level 1: علّم على Buff في جنجل الخصم بالـ Passive واستخدم Smite لتسرقه في ثانية واحدة بدون قتال!',
        'حط درع E على Daisy (R) لما تدخل وسط الأعداء عشان تنفجر وتبطئهم وتسهل ضربتها التالتة (Knock-up).',
        'حط W (عشب) على حلفائك أو تحت الـ ADC وقت أخذ التنين والبارون لإخفائهم.'
      ],
      tipsEn: [
        'Level 1: Tap an enemy Buff with Passive + Smite for an instant zero-risk steal.',
        'Shield Daisy with E as she dives so the slow guarantees her 3rd-hit knock-up.',
        'Drop W brush over carries at objectives to deny enemy targeted attacks.'
      ],
      summaryAr: 'سرقة الباف بالـ Smite ووضع الدروع على Daisy يصنعون سيطرة كاملة.',
      summaryEn: 'Fast Smite steals and shielded Daisy engages control skirmishes.'
    }
  },
  Janna: {
    lol: {
      titleAr: 'إلغاء الداشات بـ Q السريعة وحماية الرامي بـ R-E',
      titleEn: 'Janna Double-Tap Q Interrupts & R Peel Timing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضغط Q مرتين بسرعة (Double-Tap) لإيقاف اندفاعات خطيرة زي Leona E وLee Sin Q وZac E في الهوا.',
        'ارمِ W (Zephyr) للبطء والـ Poke، وحط درع E على راميك لحظة ما يبدأ يضرب عشان يستفيد من الـ Bonus AD.',
        'استخدم R (Monsoon) لإبعاد القتلة عن فريقك وليس لدفع هدف ميت بعيد عن قتلك.'
      ],
      tipsEn: [
        'Double-tap Q instantaneously to cancel enemy dashes mid-air.',
        'Shield your carry right as they trade so they utilize E’s bonus AD.',
        'Use R decisively to knock away diving assassins and reset the fight.'
      ],
      summaryAr: 'إيقاف الداشات بالـ Q الفورية هو أقوى سلاح دفاعي في اللعبة.',
      summaryEn: 'Instant Q dash-interrupts and clutch R peel make Janna untouchable.'
    }
  },
  Jayce: {
    lol: {
      titleAr: 'تريكة Q ثم E (أمامك مباشرةً) للـ Shock Blast السريع',
      titleEn: 'Jayce Q-into-E Gate Combo & Hammer Execute',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط Q الأول ثم حط E (Acceleration Gate) قدام شخصيتك مباشرةً عشان القذيفة تسرع فوراً قبل ما الخصم يتوقعها!',
        'شغّل W في هيئة المدفع (3 ضربات سريعة) وبعدين تحول للـ Hammer (R) واضرب Q-E للانفجار والابتعاد.',
        'اضغط Hammer E على الخصم لما يقفز عليك عشان تبعده وتمنع رده.'
      ],
      tipsEn: [
        'Cast Q first, then drop E right in front of yourself so the Shock Blast accelerates late and fast.',
        'Activate Cannon W (3 rapid autos), swap to Hammer R, and Q-E to burst and disengage.',
        'Use Hammer E to knock back divers.'
      ],
      summaryAr: 'ضرب Q قبل E مباشرةً ودمج Cannon W مع Hammer Q يحسم اللين.',
      summaryEn: 'Q-before-E gates and Cannon-to-Hammer burst combos dominate lane.'
    }
  },
  Kalista: {
    lol: {
      titleAr: 'تفجير E على مينيون مع البطل لتصفير الـ Cooldown',
      titleEn: 'Kalista E Minion-Kill Reset & Objective Rend Secure',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب مينيون بضربتين واغرس رماح في الخصم، ثم اضغط E (Rend) لقتل المينيون وتصفير الـ Cooldown مع ترك الضرر والبطء على الخصم!',
        'استخدم Q لنقل كل الرماح المغروسة في مينيون ميت إلى البطل اللي وراه.',
        'على التنين والبارون، شحنات E مع الـ Smite تضمنلك عدم سرقة الهدف أبداً.'
      ],
      tipsEn: [
        'Prep a low-HP minion while trading so Rend kills the minion, resets E cooldown, and chunks the enemy.',
        'Pierce dying minions with Q to transfer all stacked spears onto champions behind them.',
        'Combine Rend stacks with Jungler Smite to out-secure Dragon and Baron.'
      ],
      summaryAr: 'تصفير E على المينيون ونقل الرماح بـ Q هما أساس الهيمنة بـ Kalista.',
      summaryEn: 'E minion resets and Q spear transfers create relentless lane pressure.'
    }
  },
  Karma: {
    lol: {
      titleAr: 'تخفيض Cooldown الـ Mantra بالضربات و R-W للعلاج المفاجئ',
      titleEn: 'Karma R-Q Poke & Clutch R-W Bait Healing',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'لما دمك يبقى قليل وخصمك يعمل Dive عليك، اضغط R + W (Renewal) عشان تاخد هيل ضخم مرتين وتثبته تحت البرج.',
        'كل مهارة أو ضربة بتصيب بطل بتقلل Cooldown الـ R (Mantra) — استغل ده في التبادلات المستمرة.',
        'في التيم فايت المتقدم، R + E (درع وسرعة للفريق كله) غالباً أقوى من R + Q.'
      ],
      tipsEn: [
        'Use R-W when low HP against divers to bait with massive two-tick missing-HP healing.',
        'Keep hitting spells to reset Mantra R cooldown rapidly.',
        'Prioritize R-E team shields in late-game teamfights.'
      ],
      summaryAr: 'طُعم الـ R-W تحت البرج ودرع الفريق R-E يصنعان فارقاً ضخماً.',
      summaryEn: 'Baiting dives with R-W healing and shielding teams with R-E wins games.'
    }
  },
  Karthus: {
    lol: {
      titleAr: 'ضرب Q المنفردة (Isolated) وتوقيت R من البداية أو الموت',
      titleEn: 'Karthus Isolated Q Farming & Passive Death Ult',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استهدف خصمك بـ Q على طرف الدايرة بعيد عن المينيونز عشان ياخد ضعف الضرر (Isolated Q).',
        'في التيم فايت، ادخل بـ E وسط الأعداء — ولو مت، اضغط Q-Q ثم R في آخر ثانيتين من الـ Passive عشان محدش يقدر يوقفك (Unstoppable)!',
        'حط جدار W للبطء وتقليل الـ Magic Resist قبل ما تضرب Q وR.'
      ],
      tipsEn: [
        'Clip single enemies with the edge of Q away from minions for double isolated damage.',
        'In fights, die inside the enemy team, spam Q, and channel R during Passive so no CC can cancel it.',
        'Drop W wall first to shred MR and guarantee Q hits.'
      ],
      summaryAr: 'تجنب تشتيت Q بالمينيونز وتشغيل R جوه الـ Passive يضمن أقصى ضرر.',
      summaryEn: 'Isolated Qs and uninterruptible Passive R casts top every damage chart.'
    }
  },
  Kayle: {
    lol: {
      titleAr: 'الوصول السالم لـ Level 6/11/16 وتوقيت R على Carry الفريق',
      titleEn: 'Kayle Wave Freeze Scaling & Clutch R Invulnerability',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'قبل Level 6: خد XP أهم من الجولد؛ اعمل Freeze قريب من برجك واضرب بـ Q وE فقط من بعيد.',
        'استخدم E كـ Auto-Attack Reset (AA → E) لإنهاء الأهداف بضرر % صحة مفقودة.',
        'في التيم فايت، تقدر تحط R (Divine Judgment) على حليفك اللي دخل وسط الخصوم أو على نفسك مع الاستمرار في الضرب بعد الثانية الأولى.'
      ],
      tipsEn: [
        'Pre-6, prioritize XP over risky CS; use Q and E safely until your ranged spike.',
        'Use E as an auto-reset execute when enemies drop low.',
        'Cast R proactively to absorb the main enemy burst onto yourself or your engage.'
      ],
      summaryAr: 'الصبر في اللين للوصول لـ Level 11/16 يحول Kayle لأقوى بطل في الجيم.',
      summaryEn: 'Safe early XP scaling into Level 16 unlocks unmatched AoE hypercarry DPS.'
    }
  },
  Kennen: {
    lol: {
      titleAr: 'تريكة E-Flash-R-W-Zhonya وتخبيئة الـ Stun',
      titleEn: 'Kennen Flash-R-W-Zhonya Teamfight Engage',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب E → Flash → R → W وسط الفريق + Zhonya’s Hourglass عشان تثبت الفريق كله بـ 3 شحنات Mark وتعيش.',
        'استخدم ضربة W المشحونة (كل 5 ضربات) مع Q وW لتثبيت خصمك في اللين بدون استخدام R.',
        'ادخل من الجنب (Flank) عبر الضباب أو بالـ TP من ورا التيم فايت.'
      ],
      tipsEn: [
        'Engage with E → Rocketbelt/Flash → R → W and press Zhonya’s Hourglass instantly.',
        'Prep your 5th-hit empowered W auto in lane for quick Q-W stuns.',
        'Look for Fog-of-War flanks or Teleport wards behind fights.'
      ],
      summaryAr: 'الدخول من الجوانب بالـ R + W + Zhonya يحسم التيم فايت في ثانيتين.',
      summaryEn: 'Flank Flash-R-W engages into Zhonya’s Hourglass win teamfights cleanly.'
    }
  },
  Khazix: {
    lol: {
      titleAr: 'استغلال الـ Isolation وتريكة القفز المزدوج (Double Jump)',
      titleEn: 'Kha’Zix Isolation Burst & Evolved E Double Jump',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'استنى لحظة ما المينيونز يموتوا أو الرامي يبعد عن السبورت عشان تاخد علامة Isolation وتضرب Q بضرر مضاعف.',
        'مع تطوير E (Leap): اقتل هدف بـ Q في الهوا واضغط E تاني قبل ما تنزل للخروج فوراً (Double Jump).',
        'استخدم R للاختفاء وإعادة تفعيل الـ Passive (Unseen Threat) البطيء والضرر الإضافي مرتين.'
      ],
      tipsEn: [
        'Wait for enemies to step away from minions/allies to unlock massive Isolated Q damage.',
        'With Evolved E, buffer your second jump mid-air right as Q scores a takedown.',
        'Use R stealth to reset your Passive slow and bonus damage twice per duel.'
      ],
      summaryAr: 'صيد الأهداف المعزولة واستغلال الـ R لتجديد الـ Passive أساس Kha’Zix.',
      summaryEn: 'Punishing isolated targets and chaining Evolved E resets snowballs hard.'
    }
  },
  Kled: {
    lol: {
      titleAr: 'توقيت النقطة التالتة بـ W لإعادة ركوب Skaarl فوراً',
      titleEn: 'Kled Dismounted Courage Bait & W Cooldown Hold',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لا ترفع نقطة W (Violent Tendencies) أول ما توصل Level 2 — خليها مش مرفوعة لحد ما تبدأ قتال فعلي عشان ما تضيعش على المينيونز!',
        'لما تنزل من على Skaarl، اضرب ضربات W السريعة + Q للخلف لملء عداد الشجاعة (100 Courage) والركوب تاني بنص دم!',
        'اربط Q (Bear Trap) ثم E مرتين لمتابعة أي Dash يعمله الخصم.'
      ],
      tipsEn: [
        'Hold your W skill point at Level 2 until you actually engage an enemy champion.',
        'When dismounted, save W + Pocket Pistol Q to quickly reach 100 Courage and remount mid-fight.',
        'Use E2 to follow targets back over walls after hitting E1.'
      ],
      summaryAr: 'طُعم إعادة الركوب بالـ Courage وتوفير شحنات W يفوز بأغرب القتالات.',
      summaryEn: 'Holding W until trade start and baiting remounts wins 1v2 skirmishes.'
    }
  },
  KogMaw: {
    lol: {
      titleAr: 'القتال فقط أثناء W والاعتماد على مدى W + Q Shred',
      titleEn: 'Kog’Maw W Window Discipline & Q Armor/MR Shred',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'قوتك كلها جوه مدة W (Bio-Arcane Barrage): ادخل القتال فقط لما W تكون جاهزة، وتراجع أول ما تخلص.',
        'اضرب Q على التانك اللي قدامك الأول لتقليل دروعه ومقاومته السحرية قبل ما تكمل ضرب.',
        'استخدم R (Living Artillery) لكشف الضباب وإنهاء الهاربين بدم قليل (ضرر مضاعف تحت 40% صحة).'
      ],
      tipsEn: [
        'Only commit to extended trades while W range steroid is active; back off when it expires.',
        'Open with Q on frontline tanks to shred their Armor and MR.',
        'Use R to scout brush and execute targets below 40% HP.'
      ],
      summaryAr: 'توقيت اللعب حوالين الـ W وتكسير دروع التانك بـ Q يحمي Kog’Maw ويضاعف ضرره.',
      summaryEn: 'Playing strictly around W windows and Q shred maximizes Kog’Maw’s DPS.'
    }
  },
  Leblanc: {
    lol: {
      titleAr: 'كمبو Q-R-W و W-Q-R-E مع العودة السريعة للعلامة',
      titleEn: 'LeBlanc W-Q-R-E Burst & Chain Snapback',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ادخل بـ W (Distortion) للمسافة بس، وبعدين اضغط Q → R → E، وارجع فوراً بالضغط على W تاني قبل ما الخصم يرد!',
        'تقدر ترجع بالـ W حتى لو السلسلة E لسه شغالة — السلسلة هتفضل مربوطة وتثبت الخصم وأنت في أمان.',
        'استخدم W أو RW لفتح مسار قريب من غير ما ترميها فوق الخصم لو معاه CC خطير.'
      ],
      tipsEn: [
        'Use W just to get in range, fire Q → R → E, then snap back to W safely.',
        'Your E chains stay tethered even after snapping back to your W pad.',
        'Hold R to mimic either W for double-dash mobility or Q/E for burst.'
      ],
      summaryAr: 'الدخول والخروج السريع بالـ W مع تثبيت E عن بُعد يسيطر على الميد.',
      summaryEn: 'Safe W snapbacks while E chains tether make LeBlanc impossible to catch.'
    }
  },
  Lillia: {
    lol: {
      titleAr: 'إصابة الحافة الخارجية لـ Q والحفاظ على 4 ستاكات سرعة',
      titleEn: 'Lillia Outer-Ring Q True Damage & R-Zhonya',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب دايماً بالحافة الخارجية من Q (Blooming Blows) لأنها بتضرب True Damage إضافي.',
        'حافظ على 4 ستاكات سرعة (Prance) من الكامبات أو المينيونز قبل ما تدخل الجينك أو التيم فايت.',
        'ادخل وسط الأعداء بـ Q-R واضرب W في المركز على النايمين أو Zhonya لو الفريق كله ركز عليك.'
      ],
      tipsEn: [
        'Always space enemies onto the outer ring of Q for bonus True Damage.',
        'Maintain 4 Prance speed stacks off camps or minions before entering fights.',
        'Tag multiple enemies with Q/E, cast R, and drop center W on sleeping targets.'
      ],
      summaryAr: 'الحفاظ على ستاكات السرعة والضرب بحافة Q يحول Lillia لإعصار في التيم فايت.',
      summaryEn: 'Maintained Prance stacks and outer-ring Q true damage melt teams.'
    }
  },
  Lissandra: {
    lol: {
      titleAr: 'تريكة E الخفية جوه الجدار و Self-R + Zhonya',
      titleEn: 'Lissandra Wall-Hidden E & Double-Stasis R-Zhonya',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'وجه مخلب E (Glacial Path) جوه جدار سميك عشان الخصم ما يشوفوش غير لحظة ما تنزل بـ W وR.',
        'في التيم فايت: E وسط الفريق → W → Q → R على نفسك (Self-Ult) للشفاء والضرر، وبعدين Zhonya لإطالة البقاء 5 ثوانٍ!',
        'استفد من الـ Passive (تمثال الجليد) اللي بينفجر بعد قتل كل خصم.'
      ],
      tipsEn: [
        'Hide your E claw inside thick walls so enemies cannot see your engage angle.',
        'Dive with E → W → Q → Self-R → Zhonya’s for 5 seconds of untargetable AoE damage.',
        'Use R onto an enemy assassin instead if you need guaranteed single-target lockdown.'
      ],
      summaryAr: 'إخفاء E في الجدار ومضاعفة الحماية بـ Self-R + Zhonya يحسم التيم فايت.',
      summaryEn: 'Wall-hidden E engages into Self-R + Zhonya’s shatter teamfights.'
    }
  },
  Locke: {
    lol: {
      titleAr: 'السيطرة على المسافات وإدارة الموارد في اللين',
      titleEn: 'Locke Cooldown Discipline & Wave Tempo',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'راقب توقيت الـ Cooldowns الأساسية قبل الدخول في أي تبادل طويل في اللين.',
        'ادفع موجة المينيونز بذكاء قبل التحرك للأهداف أو مساعدة الجنجلر في النهر.',
        'احفظ مهارة الهروب أو الحماية للحظة دخول قتلة الخصم عليك في التيم فايت.'
      ],
      tipsEn: [
        'Track key spell cooldowns before committing to extended lane trades.',
        'Secure wave push priority before rotating to river skirmishes or objectives.',
        'Hold defensive mobility/utility strictly for enemy dive threats.'
      ],
      summaryAr: 'إدارة الموجات وحفظ مهارة الأمان هما مفتاح الفوز في التيم فايت.',
      summaryEn: 'Clean wave priority and defensive cooldown discipline win fights.'
    }
  },
  Malzahar: {
    lol: {
      titleAr: 'نقل الـ E بـ Q وتوقيت R ضد أخطر قاتل',
      titleEn: 'Malzahar E-W Wave Push & Q Reset Duration',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب E على مينيون، ولما يبدأ ينزل استنى واضرب Q (Call of the Void) على البطل أو المينيون لتجديد مدة الـ E من جديد!',
        'ما تضغطش R غير بعد ما تتأكد إن درعك الـ Passive شغال أو محدش معاه CC يقطعك.',
        'استعمل E-W لمسح موجة الميد في ثانيتين والتحرك مع الجنجلر.'
      ],
      tipsEn: [
        'Cast Q on targets affected by E right before E expires to refresh its full duration.',
        'Clear waves effortlessly with E-W so you hold constant Mid priority.',
        'Save R Suppression strictly for the highest-threat diver or carry.'
      ],
      summaryAr: 'تجديد الـ E بالـ Q ومسك أخطر بطل بالـ R ينهي أي Snowball للخصم.',
      summaryEn: 'Refreshing E with Q and shutting down carries with R wins teamfights.'
    }
  },
  Maokai: {
    lol: {
      titleAr: 'الـ Root الآمن بـ W ووضع شجيرات E في الأعشاب',
      titleEn: 'Maokai Untargetable W Dodge & Empowered Brush E',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط W (Twisted Advance) لحظة ما مهارة قاتلة تقرب منك — Maokai بيكون Untargetable أثناء الـ W وبيتفادى الضرر!',
        'بعد W، امشِ خطوة قدام الخصم واضرب Q عشان تزقه في اتجاه فريقك (مش بعيد عنهم).',
        'ارمِ شجيرات E جوه الأعشاب فقط عشان تاخد مدة أطول وضرر % صحة مضاعف.'
      ],
      tipsEn: [
        'Use W’s untargetable dash frames to dodge key enemy skillshots.',
        'Step behind your W target before pressing Q to knock them back toward your team.',
        'Always toss E saplings into brush for double damage and slow.'
      ],
      summaryAr: 'تفادي المهارات بـ W وزق الخصم بـ Q للخلف يصنع جينكات مضمونة.',
      summaryEn: 'Untargetable W dodges and behind-target Q knockbacks guarantee picks.'
    }
  },
  Mel: {
    lol: {
      titleAr: 'عكس أخطر المهارات بـ W وتفجير الـ Execute بـ R',
      titleEn: 'Mel W Projectile Reflection & R Overwhelm Execute',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'احفظ W (Rebuttal) لعكس أقوى مهارات الخصم (زي Blitzcrank Q، Lux R، Morgana Q، Ashe R) وردها في وشهم!',
        'راكم علامات الـ Overwhelm على الخصوم بالـ Q والـ E والضربات العادية، ثم اضغط R لتفجيرها وإنهائهم.',
        'ارمِ E من بعيد لتثبيت الخصم جوه مجال الضرر قبل ما يضرب القذائف التانية من Q.'
      ],
      tipsEn: [
        'Save W Rebuttal specifically to reflect game-changing enemy projectiles back at them.',
        'Stack Overwhelm marks across enemies with Q, E, and autos before detonating R.',
        'Root targets with E center to guarantee every Q volley lands.'
      ],
      summaryAr: 'توقيت W لعكس المهارات القاتلة وتراكم علامات R يحسم كل تيم فايت.',
      summaryEn: 'Clutch W projectile reflects and stacked R executes dominate fights.'
    }
  },
  Milio: {
    lol: {
      titleAr: 'تنظيف الـ CC للفريق بـ R وتوسيع مدى الرامي بـ W',
      titleEn: 'Milio W Attack-Range Buff & R Team Cleanse',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'حط W (Cozy Campfire) على راميك أول ما يبدأ القتال عشان ياخد مدى هجوم أطول ويضرب بأمان، واستخدم W تانية لتحريك النار معاه.',
        'احفظ R (Breath of Life) اللحظة اللي خصمك يثبت فريقك فيها بـ Amumu R أو Leona R أو Seraphine R لفك الـ CC فوراً!',
        'استعمل Q (Ultra Mega Fire Kick) لصد أي بطل يندفع عليك في الهوا.'
      ],
      tipsEn: [
        'Cast W on your ADC to extend their Attack Range and recast W to follow them.',
        'Hold R strictly to cleanse multi-target hard CC for your team.',
        'Use Q knockback to interrupt incoming dashes.'
      ],
      summaryAr: 'مدى الـ W وتنظيف الفريق بالـ R يجعل راميك لا يُمس.',
      summaryEn: 'Extended W range and instant R team cleanses protect hypercarries.'
    }
  },
  MonkeyKing: {
    lol: {
      titleAr: 'تضليل الخصم بـ W وضربتين R في التيم فايت',
      titleEn: 'Wukong W Decoy Jukes & Double-Cast R Knockups',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استعمل W (Decoy) للعبور من الجدران الرفيعة أو اقفز فوقها بـ W واضغط S (Stop) لخداع الخصم يظنك النسخة!',
        'اضرب Q بعد الضربة العادية لتقليل دروع الخصم 10-30% قبل ما تفتح R.',
        'استغل شحنتي R (Cyclone) لرفع فريق الخصم مرتين مع تفعيل نسخة W اللي بتدور معاك.'
      ],
      tipsEn: [
        'Use W stealth dashes over thin walls or press S to fake being your own decoy.',
        'Open with E → AA → Q armor shred before spinning with double-cast R.',
        'Your W decoy mimics Q and R spins, doubling your teamfight knock-up zone.'
      ],
      summaryAr: 'خدع النسخة W والرفع المزدوج بالـ R يربكان أي تيم فايت.',
      summaryEn: 'Clever W decoy jukes and double R knock-ups decide skirmishes.'
    }
  },
  Naafiri: {
    lol: {
      titleAr: 'ضمان ضربتين Q للـ Bleed واستخدام الكلاب لصد المهارات',
      titleEn: 'Naafiri Double-Q Bleed & Packmate Skillshot Block',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'أهم مصدر ضرر هو إصابة Q1 ثم Q2 على نفس الهدف لتفجير النزيف وهيل الصحة.',
        'دائماً شغّل R قبل الدخول بـ W عشان تزود عدد الكلاب وسرعتك ودرع القتل.',
        'استعمل E للقفز فوق الجدران وإعادة ترتيب كلابك وحمايتهم من الموت.'
      ],
      tipsEn: [
        'Landing both Q1 and Q2 on the same target triggers huge bleed + heal burst.',
        'Cast R before committing W dash for extra Packmates and reset shields.',
        'Use E to hop walls and heal/reposition your Packmates.'
      ],
      summaryAr: 'إصابة Q المرتين مع تفعيل R قبل الدخول يضمن حذف الرامي فوراً.',
      summaryEn: 'Double-Q bleed hits and pre-dive R buffs guarantee clean picks.'
    }
  },
  Neeko: {
    lol: {
      titleAr: 'التنكر كمينيون لإخفاء شحن R المفاجئ',
      titleEn: 'Neeko Minion Disguise & Hidden R-Flash Engage',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تنكّر في شكل مينيون (Passive) وامشِ مع الموجة — الخصم مش هيحسبك بطل ومش هياخد باله غير لما تفجر R وسطهم!',
        'اضغط E (Tangle-Barbs) عبر مينيون الأول عشان تثبت البطل اللي وراه لمدة أطول.',
        'شغّل W للانقسام وإرسال نسختك تكشف الـ Bushes والـ Traps بدل ما تعرض نفسك للخطر.'
      ],
      tipsEn: [
        'Disguise as a minion and walk into lane with the wave for undetectable R engages.',
        'Pass E through at least one minion/target to empower its root duration.',
        'Send your W clone into brush to facecheck safely and block skillshots.'
      ],
      summaryAr: 'التنكر كمينيون أثناء شحن R يجعل مفاجآت Neeko مستحيلة التوقع.',
      summaryEn: 'Minion disguises hiding R channels create devastating surprise engages.'
    }
  },
  Nocturne: {
    lol: {
      titleAr: 'رمي Q أثناء طيران R وصد الـ CC بـ W',
      titleEn: 'Nocturne R-Q Mid-Flight & W Spellshield Timing',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q وأنت لسه طاير بالـ R (Paranoia) في اتجاه الخصم عشان تنزل على طول فوق مسار الضرر والسرعة.',
        'خلي W (Shroud of Darkness) جاهزة لحظة وصولك لصد أول Stun يرميه السبورت أو الميد، فتاخد ضعف سرعة الهجوم!',
        'استعمل R أحياناً فقط لإطفاء خريطة الخصم (Nearsight) ومنعهم من مساعدة حليفهم.'
      ],
      tipsEn: [
        'Cast Q mid-flight during R2 so you land directly onto your Dusk Trail.',
        'Time W spellshield against the enemy’s peel CC for huge bonus Attack Speed.',
        'Use R1 Nearsight just to deny vision during objective fights.'
      ],
      summaryAr: 'دمج Q في طيران R وصد أول CC بـ W يضمن القتل الفوري.',
      summaryEn: 'Mid-flight R-Q combos and clutch W spellshields delete backliners.'
    }
  },
  Nunu: {
    lol: {
      titleAr: 'كومبو Q + Smite للسرقة المضمونة ودوران كرة W',
      titleEn: 'Nunu Double-Smite (Q+Smite) & Snowball Gank Angles',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'على التنين والبارون اضرب Q ثم Smite في نفس الثانية (2000+ True Damage) — مستحيل أي جنجلر يسرق منك!',
        'ابعد وابدأ دحرجة كرة W من نص الجنجل عشان توصل للين بأقصى حجم وسرعة بدون ما تتكشف بالـ Ward بدري.',
        'ارمِ E لتبطيء وتثبيت الخصم بعد ما تصدمه بالكرة ثم اشحن R في الـ Bush (الخصم مش بيشوف دايرة R جوه الـ Bush!).'
      ],
      tipsEn: [
        'Combine Q + Smite simultaneously at Dragon/Baron for 2000+ instant True Damage.',
        'Start W snowballs early from fog to hit max size and speed before ganking.',
        'Channel R inside brush so enemies cannot see the ground indicator.'
      ],
      summaryAr: 'Q+Smite في الأهداف والـ R المخفي جوه الـ Bush يحسمان كل جيم.',
      summaryEn: 'Q+Smite objective locks and hidden brush R channels win games.'
    }
  },
  Poppy: {
    lol: {
      titleAr: 'إيقاف كل الداشات بـ W والدفع في الجدران بـ E',
      titleEn: 'Poppy W Dash Denial & E Wall-Pin Combos',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ارفع W (Steadfast Presence) عند دخول أبطال الداشات زي Lee Sin وRiven وYasuo وZac — هتمنعهم تماماً وتثبتهم!',
        'دايماً دور على زاوية تدفع بيها الخصم في جدار بـ E (Heroic Charge) لتضمن الضربتين بتوع Q.',
        'اضغط R بضغطة سريعة (Tap R) في القتال لرفع الخصم في الهوا ثانية واحدة بدل ما تطيره بعيد عن فريقك!'
      ],
      tipsEn: [
        'Pop W reactively against dashes (Lee Sin Q, Zac E, Tristana W) to ground and stop them cold.',
        'Angle E to pin enemies into walls, guaranteeing both Q shockwaves.',
        'Tap R instead of charging when you want an instant knock-up without knocking enemies away.'
      ],
      summaryAr: 'إلغاء الداشات بـ W والـ Tap R للفصل السريع يصنعان تفوقاً دفاعياً مذهلاً.',
      summaryEn: 'Reactive W anti-dash zones and Tap-R knock-ups shut down divers.'
    }
  },
  Quinn: {
    lol: {
      titleAr: 'تريكة E لإلغاء الداشات وتفجير علامتين Passive',
      titleEn: 'Quinn E Dash Interrupt & Double Harrier Proc',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'احفظ E (Vault) لإيقاف اندفاع الخصم عليك (زي Renekton E أو Camille E أو Jax Q) والارتداد لمسافة آمنة.',
        'لأقصى ضرر: استنى علامة Passive على الخصم → اضرب AA → E (علامة جديدة) → AA → Q (علامة تالتة) → AA!',
        'بعد Level 6، ادفع التوب وطر بـ R (Behind Enemy Lines) لاصطياد الميد أو البوت.'
      ],
      tipsEn: [
        'Save E Vault specifically to interrupt enemy gap-closers mid-dash.',
        'Chain Harrier procs: Passive AA → E → AA → Q → AA for huge burst.',
        'Shove Top post-6 and roam rapidly with R Move Speed.'
      ],
      summaryAr: 'حفظ E لردع الدخول وتتابع علامات الـ Passive يخنق أي توب لينر.',
      summaryEn: 'Reactive E interrupts and chained Harrier marks bully Top lane hard.'
    }
  },
  Rakan: {
    lol: {
      titleAr: 'تريكة R-W-Flash للـ Engage المستحيل الهروب منه',
      titleEn: 'Rakan R-W Instant Charm-Knockup & E Escape',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'فعل R (The Quickness) الأول ثم Flash → W وسط فريق الخصم عشان تسحرهم وترفعهم قبل ما يلمسوا Flash!',
        'اتأكد إن معاك حليف قريب في مدى الـ E عشان ترجع بأمان بعد الـ Engage، ولو معاك Xayah مدى E بيتضاعف.',
        'استخدم Q أثناء القتال وعالج حليفك بلمسه فوراً.'
      ],
      tipsEn: [
        'Activate R before Flashing and W-ing into enemies so they get Charmed before they can Flash your knock-up.',
        'Always verify an ally is in E dash range before diving in.',
        'Remember E range doubles when dashing to Xayah.'
      ],
      summaryAr: 'تشغيل R قبل W-Flash والخروج بـ E هو أسرع Engage في اللعبة.',
      summaryEn: 'Pre-cast R into Flash-W engages and safe E snapbacks win teamfights.'
    }
  },
  Rammus: {
    lol: {
      titleAr: 'تفعيل W بعد Taunt وكمبو Q-R بعيد المدى',
      titleEn: 'Rammus Q-E-W Taunt Lock & Long-Range R Slam',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ادخل بـ Q (Powerball) وصدم الخصم → اضرب E (Taunt) → وبعدين شغّل W (Defensive Ball Curl) عشان يعكس ضرر ضرباته عليه!',
        'كل ما سرعتك تزيد بـ Q، مدى قفزة الـ R (Soaring Slam) بيكبر بشكل ضخم — تقدر تنط من ورا الجدار مباشرةً.',
        'اضغط W مرة تانية لو عايز تلغيها وتجري بسرعة بعد ما الـ Taunt يخلص.'
      ],
      tipsEn: [
        'Open with Q knock-up → E Taunt → W curl so auto-attackers shred themselves.',
        'Higher Q Move Speed drastically increases R leap range over walls.',
        'Cancel W early if you need to chase or disengage at normal speed.'
      ],
      summaryAr: 'السرعة القصوى بـ Q قبل R ثم E-W تجعل Rammus كابوس الـ AD.',
      summaryEn: 'High-speed Q-R engages into E-W Taunt locks destroy AD teams.'
    }
  },
  Rell: {
    lol: {
      titleAr: 'كمبو Crash Down W-R و سرعة Mount Up E',
      titleEn: 'Rell W-R Magnet Pull & E Speed Engage',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب R (Magnet Storm) وأنت طاير في نص قفزة W (Crash Down) عشان تسحب الخصوم كلهم لنقطة الهبوط وتثبتهم.',
        'اضرب Q (Shattering Strike) قبل كل شي لو خصمك عنده درع كبير زي Sett أو Morgana أو Barrier لأنها بتكسر الدروع فوراً!',
        'استخدم E (Full Tilt) مع حليفك للجري بأقصى سرعة قبل ما تنط بـ W.'
      ],
      tipsEn: [
        'Cast R mid-W Crash Down leap to pull scattered enemies straight into your stun.',
        'Remember Q completely shatters enemy shields before dealing damage.',
        'Pair E Move Speed with Flash-W for unavoidable engages.'
      ],
      summaryAr: 'كسر الدروع بـ Q وسحب الفريق بـ W-R يحسم التيم فايت في ثانية.',
      summaryEn: 'Mid-leap W-R pulls and shield-breaking Qs control teamfights.'
    }
  },
  Renata: {
    lol: {
      titleAr: 'توقيت W لإنقاذ الـ Carry و R لعزل فريق الـ AD',
      titleEn: 'Renata W Bailout Timing & Q-Pull Peel',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط W (Bailout) على اللاعب اللي على وشك يموت وممكن يجيب Kill — لو قتل أي خصم خلال الثواني التلاتة بيرجع يعيش بدم حقيقي!',
        'لما تصيب Q (Handshake)، اضرب Q تانية عشان تسحب العدو في اتجاه زميله وتثبتهم الاتنين.',
        'استخدم R (Hostile Takeover) في الممرات الضيقة ضد أبطال الـ Attack Speed عشان يقتلوا بعض!'
      ],
      tipsEn: [
        'Time W Bailout right before your carry gets bursted so a takedown revives them.',
        'Recast Q to slam your hooked target into another enemy champion for a double stun.',
        'Fire R through narrow corridors against AA-heavy teams.'
      ],
      summaryAr: 'إنقاذ الـ Carry بـ W ورمي R في ممرات النهر يقلبان أي قتال.',
      summaryEn: 'Clutch W Bailouts and corridor R Berserks turn losing fights around.'
    }
  },
  Rumble: {
    lol: {
      titleAr: 'اللعب في المنطقة الصفراء (50+ Heat) وخطوط R المثالية',
      titleEn: 'Rumble Danger Zone Management & Equalizer Angles',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'حافظ على عداد الحرارة بين 50 و 80 (Danger Zone) قبل القتال عشان مهاراتك تاخد +50% ضرر وحجم.',
        'لو وصلت 100 Heat (Overheat) في قتال 1v1، استمر في الضرب العادي لأن ضرباتك العادية بتزيد بضرر سحري عالي وسرعة هجوم!',
        'ارمِ R (The Equalizer) بالعرض في ممرات الجنجل أو فوق فريق محصور لإجبارهم يمشوا في النار.'
      ],
      tipsEn: [
        'Hover between 50-80 Heat (Danger Zone) before trades for 50% bonus spell damage.',
        'Don’t fear Overheating in melee duels — your empowered autos deal massive magic DPS.',
        'Angle R across choke points or retreats so enemies walk the full length of the fire.'
      ],
      summaryAr: 'إدارة الحرارة في الـ Danger Zone ورسم خط R بالعرض يحرق التيم فايت.',
      summaryEn: 'Danger Zone heat control and choke-point Equalizers melt entire teams.'
    }
  },
  Ryze: {
    lol: {
      titleAr: 'تريكة Q-E-Q-W-Q-E-Q والـ Phase Rush للهروب',
      titleEn: 'Ryze E-Q Flux Spread & Phase Rush Kiting',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'للكومبو الكامل: Q → E → Q → W → Q → E → Q (كل E أو W بتصفر الـ Q فوراً!).',
        'استخدم E-W لتثبيت الخصم بسرعة وتفعيل Phase Rush للهروب من أي Gank.',
        'في القتال المتوسط، ادفع المينيونز بـ E-E-Q أو E-Q واستخدم R لنقل فريقك ورا الخصم أو للبارون.'
      ],
      tipsEn: [
        'Max DPS combo: Q → E → Q → W → Q → E → Q (every W/E resets Q cooldown).',
        'Cast E-W for an instant root to proc Phase Rush and escape ganks.',
        'Use R creatively to flank behind fights or rush Baron.'
      ],
      summaryAr: 'تصفير Q بين كل E و W والتموضع بسرعة Phase Rush أساس الاحتراف بـ Ryze.',
      summaryEn: 'Clean Q resets between E/W casts and Phase Rush kiting carry as Ryze.'
    }
  },
  Sejuani: {
    lol: {
      titleAr: 'تريكة Q-Flash والوصول لـ 4 ستاكات E بمساعدة Melee',
      titleEn: 'Sejuani AA-W-Q-E Stack Chain & Q-Flash',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب AA → W (بتدي شحنتين!) → AA → E (Stun) → AA لكسر الـ Icebreaker بنسبة 10% من صحة الخصم!',
        'استغل إن أي حليف Melee معاك (زي Yasuo أو Jax) بيشحنلك E بالضربات العادية.',
        'تقدر تضغط Q ثم Flash لنقل الـ Knock-up لهدف بعيد.'
      ],
      tipsEn: [
        'Fast stack chain: AA → W (2 stacks) → AA → E stun → shatter Icebreaker.',
        'Play around Melee teammates — their autos rapidly stack your E Frost.',
        'Q-Flash extends Arctic Assault cleanly for surprise picks.'
      ],
      summaryAr: 'اللعب مع حلفاء Melee وتتابع شحنات W-E يفوز بكل الـ 2v2.',
      summaryEn: 'Pairing with melee allies and chaining E-into-R stuns locks targets down.'
    }
  },
  Senna: {
    lol: {
      titleAr: 'خطف الأرواح بالـ AA-Q السريعة والـ Q عبر الـ Ward',
      titleEn: 'Senna AA-Q Soul Snatch & Ward-Extended Q Snipes',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب ضربة عادية ثم Q فوراً (AA → Q) على الخصم في اللين عشان تسحب الـ Soul وتاخد Fleet/Grasp في نص ثانية.',
        'حط Ward قدامك واضرب Q من خلالها لاصطياد هدف بعيد أو لقط أرواح بعيدة.',
        'في بداية الجيم حط W على مينيون على وشك يموت بضربة عشان ينفجر الـ Root على البطل اللي جنبه فوراً!'
      ],
      tipsEn: [
        'Weave AA → Q quickly on champions to rip Souls effortlessly in lane.',
        'Place a Ward and cast Q through it to snipe fleeing low-HP enemies.',
        'Throw W onto a 1-HP minion to trigger an instant AoE root around it.'
      ],
      summaryAr: 'كومبو AA-Q لسحب الأرواح والـ W على المينيون الضعيف يبنيان مدى لا نهائي.',
      summaryEn: 'Fast AA-Q soul snatches and dying-minion W roots scale Senna rapidly.'
    }
  },
  Seraphine: {
    lol: {
      titleAr: 'تمديد مدى R عبر الحلفاء والـ Echo W/E',
      titleEn: 'Seraphine Ally-Extended R & Double-Cast Echo E/W',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب R (Encore) من ورا حلفائك أو الأعداء — كل بطل بتلمسه الموجة بتمدد مدى الـ R من جديد!',
        'لو حليفك أو عدوك بطيء (بسبب Rylai’s أو مهارة تانية)، ضربة E واحدة بتثبته فوراً؛ ومع Echo E بتعمل Stun.',
        'احتفظ بالـ Echo (Passive) لـ W (علاج ودرع جماعي) في التيم فايت الطويل.'
      ],
      tipsEn: [
        'Fire R through allies and frontline enemies to extend its Charm range massively.',
        'Pair E with Rylai’s or ally slows for instant Roots/Stuns.',
        'Save Echo double-casts for W healing/shields in extended teamfights.'
      ],
      summaryAr: 'تمديد R من خلال الفريق وحفظ Echo لـ W يقلبان التيم فايت.',
      summaryEn: 'Extending R through teammates and Echo W team heals win late-game fights.'
    }
  },
  Shyvana: {
    lol: {
      titleAr: 'تجميع Fury بالضربات السريعة وقصف Dragon E',
      titleEn: 'Shyvana Fury Charging & Dragon-Form E Fireballs',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'بما إن الـ Fury بيشحن مع كل ضربة عادية، اضرب المينيونز أو الوحوش بسرعة بين القتالات لتجهيز R.',
        'أول ما تتحول لتنين بـ R، ضربة E (Flame Breath) بتبقى قذيفة نارية تنفجر وتحرق مساحة ضخمة — اضربها على التجمع.',
        'استعمل AA → Q (ضربتين مع بعض) كـ Reset لتفجير أقصى ضرر On-hit.'
      ],
      tipsEn: [
        'Basic attack camps and minions between fights to recharge R Fury rapidly.',
        'In Dragon form, aim E fireballs at clustered carries for huge AoE burst.',
        'Use AA-Q as an instant auto-reset to proc E’s %HP mark twice.'
      ],
      summaryAr: 'الحفاظ على شحن Fury وقصف التيم فايت بـ Dragon E يحسمان الأهداف.',
      summaryEn: 'Fast Fury resets and Dragon-form E fireballs dominate objective fights.'
    }
  },
  Singed: {
    lol: {
      titleAr: 'تريكة Sky Auto-Attack مع E والـ Proxy بين الأبراج',
      titleEn: 'Singed E-Goo Fling Root & Sky Auto-Attack',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط W (Mega Adhesive) على الأرض وارمِ الخصم جواها بـ E (Fling) عشان يتثبت فوراً (Root) وميقدرش يتحرك.',
        'أثناء رمي الخصم بـ E في الهوا، اعمل كليك يمين عليه (Sky Auto-Attack) عشان تضربه ضربة مجانية في الطيران!',
        'اضغط Q بذكاء وأنت بتتراجع قدام المينيونز لترك السّم في مسار مطارديك (قاعدة: ما تجريش ورا Singed).'
      ],
      tipsEn: [
        'Fling enemies with E straight onto your W adhesive pool for an instant Root.',
        'Right-click enemies mid-E fling to land a free "Sky Auto-Attack" in mid-air.',
        'Use R + Ghost + Proxy waves to draw 2-3 enemies away from objectives.'
      ],
      summaryAr: 'تثبيت الخصم بالـ E جوه W وضغط الماب بالـ Proxy يشتت الفريق كله.',
      summaryEn: 'W-E fling roots and disciplined proxy pressure warp the entire map.'
    }
  },
  Sivir: {
    lol: {
      titleAr: 'استغلال E للهيل وتصفير الـ W على الأهداف',
      titleEn: 'Sivir W Auto-Reset & Reactive E Spellshield',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط W (Ricochet) مباشرةً بعد الضربة العادية (AA → W) كـ Auto-Reset، والشفرات هترتد تضرب الخط الخلفي كله!',
        'استعمل E (Spell Shield) لصد أخطر مهارة جاية عليك (زي Blitzcrank Q أو Morgana Q) وهتاخد صحة إضافية فوراً.',
        'اضغط R أول ما فريقك يبدأ هجوم أو تراجع سريع عشان تدي سرعة للجميع.'
      ],
      tipsEn: [
        'Use W immediately after an auto-attack as a reset to bounce crits through the backline.',
        'Save E Spell Shield strictly for lethal hooks or burst CC to heal on block.',
        'Pop R proactively to accelerate team engages or disengages.'
      ],
      summaryAr: 'صد المهارات القاتلة بـ E والضرب الجماعي بالـ W-Reset يحمل أواخر الجيم.',
      summaryEn: 'Clutch E spellshields and W-reset Ricochets shred grouped teams.'
    }
  },
  Skarner: {
    lol: {
      titleAr: 'اندفاع E عبر الجدران وسحب 3 أبطال بالـ R',
      titleEn: 'Skarner Wall-Phase E Ganks & Multi-Target R Impale',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اندفع بـ E (Ixtal’s Impact) من جوه جدران الجنجل عشان تفاجئ اللينات من زوايا غير متوقعة وتدفعهم في جدار بـ Stun.',
        'امسك الصخرة بـ Q1 الأول قبل الدخول، واضرب Q2 على الخصم بعد ما تبطئه بالـ W أو تثبته.',
        'استخدم R (Impale) لسحب لحد 3 خصوم مع بعض في اتجاه فريقك أو تحت البرج.'
      ],
      tipsEn: [
        'Phase through jungle walls with E to angle surprise pin-stuns against lane walls.',
        'Pre-grab your Q1 boulder before entering skirmishes so Q2 is ready to throw.',
        'Line up R to impale up to 3 enemies and drag them into your team.'
      ],
      summaryAr: 'مفاجآت الـ E من جوه الجدران وسحب الـ R الجماعي يسيطرون على الخريطة.',
      summaryEn: 'Wall-phasing E ganks and multi-target R drags dominate objective fights.'
    }
  },
  Smolder: {
    lol: {
      titleAr: 'التركيز على 225 Stacks بـ Q والتفادي بـ E فوق الجدران',
      titleEn: 'Smolder 225-Stack Q Execute & E Wall Escape',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب W أو ضع المينيونز بدم قليل ثم اضرب Q عليهم عشان تجمع أكتر عدد Stacks في ضربة واحدة.',
        'الهدف الرئيسي هو الوصول لـ **225 Dragon Practice Stacks** — بعدها الـ Q بتضرب True Damage burn وExecute فوري تحت 6.5%!',
        'استخدم E (Flap, Flap, Flap) للطيران فوق الجدران الرفيعة للهروب من القتلة.'
      ],
      tipsEn: [
        'Prep multiple low-HP minions with W so Q splash executes them all for fast Stacks.',
        'Prioritize reaching 225 Stacks ASAP to unlock True Damage burn and Execute on Q.',
        'Use E flight over walls to escape melee divers safely.'
      ],
      summaryAr: 'تجميع 225 Stack بالـ Q والهروب بـ E يحول Smolder لأخطر Late-Game Dragon.',
      summaryEn: 'Clean multi-minion Q stacking into 225 True Damage burn wins late game.'
    }
  },
  Sona: {
    lol: {
      titleAr: 'استغلال Power Chord (الأخضر لتقليل الضرر / البنفسجي للبطء)',
      titleEn: 'Sona Power Chord Discipline (W Exhaust & E Slow)',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'مش كل Power Chord لازم يبقى أزرق (Q)! استخدم الأخضر (W Power Chord) على قاتل الخصم لتقليل ضرره 25%+، أو البنفسجي (E) لإبطائه 50%!',
        'اضرب W أو E في محيط حلفائك عشان الكل ياخد الـ Aura والـ Moonstone/Staff buffs.',
        'احتفظ بـ R (Crescendo) لصد دخول التانكات والقتلة على خطك الخلفي.'
      ],
      tipsEn: [
        'Use W Power Chord on diving assassins to shrink their damage, or E Power Chord to slow fleeing targets.',
        'Position centrally so your Q/W/E auras tag every nearby teammate.',
        'Save R to stun grouped divers in teamfights.'
      ],
      summaryAr: 'تبديل ألوان الـ Power Chord بذكاء يرفع مستوى Sona من عادي لـ Challenger.',
      summaryEn: 'Smart W/E Power Chord selection turns Sona into a teamfight anchor.'
    }
  },
  Soraka: {
    lol: {
      titleAr: 'إصابة Q قبل W لنقل Rejuvenation وحفظ E للـ Silence',
      titleEn: 'Soraka Q-Rejuvenation W Healing & E Silence Peel',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب Q على الخصم الأول عشان تاخد Rejuvenation، وبعدين اضغط W على راميك — كده الهيل مبياخدش من دمك وينقل له تجديد صحة إضافي!',
        'حط E (Equinox Silence) تحت أقدام القاتل اللي نط على راميك (زي Zed أو Katarina) عشان تلغي مهاراته فوراً.',
        'راقب الخريطة دايماً لإنقاذ التوب أو الميد بالـ R (Wish) من أي مكان.'
      ],
      tipsEn: [
        'Land Q before casting W so Rejuvenation transfers to your carry and cuts your health cost.',
        'Drop E Silence directly on divers or channels to shut down their combos.',
        'Watch top/mid skirmishes for cross-map R saves.'
      ],
      summaryAr: 'ربط Q مع W ووضع E في مسار القتلة يجعل فريقك لا يموت.',
      summaryEn: 'Landing Q before W and silencing divers with E keeps carries alive.'
    }
  },
  Swain: {
    lol: {
      titleAr: 'تمديد R بالبقاء قريب ومفاجأة سحب E-Passive',
      titleEn: 'Swain E Root Pull & Never-Ending R Drain',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ارمِ E (Nevermove) بزاوية بحيث تنفجر عند العودة على الخصم وتثبته، ثم اسحبه بـ E تاني وحط W تحت رجله.',
        'طول ما في أبطال أعداء جوه دايرة R (Demonic Ascension)، الـ R مش بتخلص أبداً — تحرك مع التيم فايت.',
        'استعمل W (Vision of Empire) من بعيد لقطع طريق الهروب وأخذ Soul Fragments.'
      ],
      tipsEn: [
        'Land returning E roots, recast to pull enemies, and drop W underneath them.',
        'Stay in range of enemy champions during R so Demonic Ascension drains indefinitely.',
        'Use long-range W to zone escapes or assist side-lane fights.'
      ],
      summaryAr: 'سحب الخصم بالـ E إلى فخ W والبقاء وسط الفايت بالـ R يبني صحة لا نهائية.',
      summaryEn: 'E-pull into W combos and sustained R drain dominate mid-game fights.'
    }
  },
  TahmKench: {
    lol: {
      titleAr: 'كومبو Q-W المفاجئ وبلع الحليف أو الخصم بـ R',
      titleEn: 'Tahm Kench 3-Stack Q-Stun / R Devour & W Dive',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب 3 ضربات (Passive) ثم اضغط Q للـ Stun، أو اضغط R لبلع الخصم ورميه تحت برجك!',
        'تقدر تضغط Q وأنت لسه جوه طيران الـ W أو تضرب Q من بعيد وبعدها تدخل بـ W في اللحظة اللي اللسان يلمس الخصم.',
        'في التيم فايت، تقدر تبلع راميك بالـ R لإنقاذه من أي قاتل أو Ult قاتلة.'
      ],
      tipsEn: [
        'Apply 3 Passive stacks to either stun with Q or Devour enemies with R into your turret.',
        'Always use R defensively to swallow and save your carry from assassins.',
        'Time E shield right after absorbing burst to retain maximum grey health.'
      ],
      summaryAr: 'بلع الخصم تحت البرج أو إنقاذ الرامي بالـ R يجعل Tahm Kench سداً منيعاً.',
      summaryEn: 'Clutch R Devours and 3-stack Q stuns control both lane and teamfights.'
    }
  },
  Taliyah: {
    lol: {
      titleAr: 'حجز الداشات بحقل E وسحب W-E السريع',
      titleEn: 'Taliyah E Anti-Dash Field & W-E Knockback Combo',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط E (Unraveled Earth) أولاً لما خصمك يكون معاه Dash — لو حاول ينط هيتثبت فوراً، وبعدين اسحبه بـ W لجواها!',
        'اضرب Q على دايرة الأرض المشغولة (Worked Ground) عشان تطلق صخرة واحدة ثقيلة بضرر مضاعف وبتكلفة مانا قليلة جداً.',
        'استعمل R (Weaver’s Wall) لقطع طريق هروب الخصم بعد التنين أو لعزل التيم فايت.'
      ],
      tipsEn: [
        'Place E first against dash champions so any dash stuns them, then flick W.',
        'Cast Q on Worked Ground for a low-mana, high-damage boulder slow.',
        'Wall off enemy retreats or split objective fights with R.'
      ],
      summaryAr: 'التصدي للداشات بـ E وسحب W-E من الجوانب يصنعون ضغطاً هائلاً.',
      summaryEn: 'Anti-dash E fields and clean W-E flicks control skirmishes.'
    }
  },
  Taric: {
    lol: {
      titleAr: 'توجيه E عبر حليف داش وتوقيت R قبل الانفجار بـ 2.5 ثانية',
      titleEn: 'Taric Bastion E Stun Angles & Proactive R Timing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'حط W (Bastion) على بطل بيدخل وسط الخصوم (زي Lee Sin أو Jarvan أو Samira) واضرب E — الشعاع هيطلع من الحليف ويثبت الأعداء!',
        'الـ R (Cosmic Radiance) بتاخد 2.5 ثانية قبل ما تفعل الحصانة — اضغطها **أول ما يبدأ القتال** مش بعد ما فريقك يموت!',
        'اضرب ضربتين عاديتين بعد كل مهارة (Bravado) لتصفير الـ Q والـ E بسرعة.'
      ],
      tipsEn: [
        'Bind W to an engaging ally so your E stun fires directly from their dash position.',
        'Press R proactively at fight start to account for its 2.5s delay.',
        'Weave 2 Bravado autos between every spell to reset Q and E rapidly.'
      ],
      summaryAr: 'ربط E بحليف داش وتفعيل R المبكر يحسمان أي تيم فايت.',
      summaryEn: 'Bastion-linked E stuns and proactive R invulnerability carry fights.'
    }
  },
  Trundle: {
    lol: {
      titleAr: 'سرقة الدروع بـ R بعد تفعيل تانك الخصم وقطع الداش بـ E',
      titleEn: 'Trundle Post-Buff R Tank Shred & E Pillar Interrupt',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ما تضغطش R (Subjugate) على تانك زي Rammus أو Leona أو Sejuani إلا **بعد** ما يشغلوا مهارة الدروع بتاعتهم عشان تسرق أقصى Armor/MR!',
        'اضغط AA → Q كـ Auto-Reset لتسريع هدم الأبراج وسرقة AD الخصم.',
        'حط عمود E (Pillar of Ice) مباشرةً ورا الخصم للهروب أو لقطع القفزات والـ Channels.'
      ],
      tipsEn: [
        'Hold R until enemy tanks pop their armor buffs (Rammus W, Sejuani Passive) to steal maximum stats.',
        'Weave AA → Q auto-resets to melt turrets and duels.',
        'Use E Pillar directly under enemies to interrupt dashes and channels.'
      ],
      summaryAr: 'توقيت سرقة دروع التانك بـ R وإسقاط عمود E تحت الخصم يحسمان القتال.',
      summaryEn: 'Stealing peak tank stats with R and clutch E pillars dominate skirmishes.'
    }
  },
  Twitch: {
    lol: {
      titleAr: 'الدخول من الاختفاء Q بـ R-Spray و E عند 6 ستاكات',
      titleEn: 'Twitch Q Stealth Ambush Angles & R Spacing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ادخل بالاختفاء (Q)، افتح من زاوية جانبية بعيد عن قتلة الخصم، واضغط R (Spray and Pray) لما تضمن إنهم متجمعين في خط واحد.',
        'تقدر تضرب W (السم) وأنت بتضغط Q، وتفجر E (Contaminate) فقط عند 6 ستاكات لأقصى ضرر.',
        'استفد من الـ Q Reset بعد كل قتل لإعادة الاختفاء أو الهروب.'
      ],
      tipsEn: [
        'Use Q stealth to find safe flank angles once enemy CC is spent, then open with R.',
        'Detonate E at full 6 Venom stacks for maximum execute damage.',
        'Abuse Q stealth resets after takedowns to reposition immediately.'
      ],
      summaryAr: 'انتظار صرف الـ CC ثم فتح R من زاوية القتل بـ Q يحذف الفريق كله.',
      summaryEn: 'Patient Q flank ambushes and piercing R lines wipe grouped teams.'
    }
  },
  Udyr: {
    lol: {
      titleAr: 'إدارة Awaken Passive (Awakened Q للـ 1v1 / Awakened R للـ Teamfight)',
      titleEn: 'Udyr Awakened Stance Choice & E Stun Cycling',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'في القتال الفردي (1v1): استخدم Awakened Q (ضربات برق % صحة) لتدمير أي خصم في ثانية؛ وفي التيم فايت استخدم Awakened R للبطء والـ AoE!',
        'اضرب E على كل بطل في القتال مرة لتثبيتهم كلهم بالترتيب.',
        'استعمل Awakened W عند انخفاض دمك للحصول على درع وهيل ضخم.'
      ],
      tipsEn: [
        'Use Awakened Q for insane isolated 1v1 burst, or Awakened R for teamfight slows and AoE.',
        'Cycle E Bear Stance across multiple targets to stun everyone once.',
        'Pop Awakened W when low for massive sustain.'
      ],
      summaryAr: 'اختيار الموقف الصح للـ Awaken (Q أو W أو R) يجعل Udyr متعدد المهام.',
      summaryEn: 'Choosing the right Awakened stance per fight unlocks Udyr’s full power.'
    }
  },
  Urgot: {
    lol: {
      titleAr: 'إلغاء الـ CC بـ E وتريكة الـ 3-AA + Toggle W (W-AA)',
      titleEn: 'Urgot W-Toggle DPS Trick & E-Flash Flip',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'بعد Level 9 (W Max): اعمل **3 ضربات W ثم طفي W، اضرب AA عادية، ثم افتح W تاني فوراً** — ده بيزود ضررك على الأبراج والأبطال 30%+!',
        'اضغط E (Disdain) لحظة ما يقرب منك Stun عشان تكمل الطيران وتقلب الخصم، وتقدر تعمل E-Flash لمفاجأته.',
        'امشِ حوالين الخصم أثناء W لتفجير كل أرجل الـ Shotgun (Passive) الستة.'
      ],
      tipsEn: [
        'At Level 9, toggle W off after 3 ticks for 1 normal auto-attack, then toggle W back on for massive extra DPS.',
        'Buffer E against incoming CC or use E-Flash to flip unsuspecting carries.',
        'Circle around flipped enemies to trigger all 6 Passive shotgun knees.'
      ],
      summaryAr: 'تريكة W-Toggle بعد Level 9 مع قلبة E-Flash تفجر أي توب لينر.',
      summaryEn: 'Level-9 W-toggling and E-Flash flips maximize Urgot’s skirmish DPS.'
    }
  },
  Varus: {
    lol: {
      titleAr: 'تفجير 3 شحنات Blight بـ WQ أو E وكمبو R-W-Q',
      titleEn: 'Varus 3-Stack Blight Pop & R-W-Q Execute',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب 3 ضربات عادية على الخصم الأول، ثم اضغط W + Q مشحونة لتفجير 3 ستاكات Blight مع ضرر % صحة مفقودة!',
        'بعد ما ترمي R (Chain of Corruption)، استنى ثانية لحد ما الـ R تشحن 3 ستاكات تلقائياً وبعدين اضرب E أو W-Q.',
        'ارمِ E لتبطيء الخصم وتطبيق Anti-Heal مبكر قبل إكمال الضربات.'
      ],
      tipsEn: [
        'Stack 3 Blight autos before releasing W-empowered Q for massive %missing-HP burst.',
        'Let R automatically build 3 Blight stacks before popping them with E or Q.',
        'Use E early for built-in Grievous Wounds against healing lanes.'
      ],
      summaryAr: 'تفجير 3 ستاكات Blight بالـ W-Q يذيب التانكات والراميين على حد سواء.',
      summaryEn: '3-stack Blight pops with W-Q and R-spread combos melt every target.'
    }
  },
  Velkoz: {
    lol: {
      titleAr: 'زوايا انقسام Q وتفجير الـ True Damage Passive',
      titleEn: 'Vel’Koz Geometry Q Splits & W-E-Q True Damage',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ارمِ Q بزاوية 45 درجة قدام موجة المينيونز وفجرها Q2 في الهوا عشان تلف من ورا المينيونز وتصيب الخصم!',
        'كومبو الانفجار: E (Knock-up) → W1 → Q → R؛ بمجرد ما تتفعل 3 علامات (Deconstruction)، الـ R بتضرب True Damage صافي!',
        'يمكنك رمي W بدون توقف أثناء المشي.'
      ],
      tipsEn: [
        'Angle Q diagonally and reactivate Q2 early to curve around minion waves.',
        'Combo E → W → Q into R so your target is Researched for pure True Damage Ult.',
        'W has zero cast-time lock — drop it while kiting backwards.'
      ],
      summaryAr: 'انقسام Q بزاوية 45 درجة وتفعيل Research قبل R يذيب التانكات بالـ True Damage.',
      summaryEn: 'Diagonal Q splits and Researched True Damage R casts shred tanks.'
    }
  },
  Vex: {
    lol: {
      titleAr: 'إيقاف كل الداشات بـ Passive Fear وكمبو R-W-E-Q',
      titleEn: 'Vex Anti-Dash Fear & R2-W Instant AoE Fear',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'لما الـ Fear (Doom) يبقى جاهز، اقرب بالـ R2 وسط الفريق واضغط **W** فوراً (أسرع وأوسع Fear مضمون ومستحيل يتفادوه!).',
        'اضرب دايماً علامات Gloom اللي بتظهر على الخصم كل ما يعمل Dash لتصفر الـ Fear أسرع.',
        'ما تصرفش الـ Fear على مينيونز لو جنجلر الخصم عنده Dash ومختفي.'
      ],
      tipsEn: [
        'With Doom Fear ready, recast R2 into enemies and press W immediately for an unavoidable AoE Fear.',
        'Detonate Gloom marks whenever dash champs jump to recharge Fear fast.',
        'Hold Fear safely when enemy divers are nearby.'
      ],
      summaryAr: 'تريكة R2-W مع الـ Fear الجاهز تحسم التيم فايت في ثانية واحدة.',
      summaryEn: 'R2-into-W Fear engages and anti-dash Gloom procs shut down mobile teams.'
    },
    wr: {
      titleAr: 'إيقاف كل الداشات بـ Passive Fear وكمبو الألتميت مع المهارة 2',
      titleEn: 'Vex Anti-Dash Fear & Ult Recast + Skill 2 AoE Fear (Wild Rift)',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'لما الـ Fear (Doom) يبقى جاهز، اقرب بإعادة الألتميت وسط الفريق واضغط المهارة 2 فوراً لعمل Fear واسع صعب يتفادوه.',
        'اضرب دايماً علامات Gloom اللي بتظهر على الخصم كل ما يعمل Dash لتصفر الـ Fear أسرع.',
        'ما تصرفش الـ Fear على مينيونز لو جانجلر الخصم عنده Dash ومختفي.'
      ],
      tipsEn: [
        'With Doom Fear ready, recast the ultimate into enemies and press Skill 2 immediately for an AoE Fear.',
        'Detonate Gloom marks whenever dash champions jump to recharge Fear fast.',
        'Hold Fear safely when enemy divers are nearby.'
      ],
      summaryAr: 'إعادة الألتميت مع المهارة 2 والـ Fear الجاهز تحسم التيم فايت في ثانية واحدة.',
      summaryEn: 'Ult-recast into Skill 2 Fear and anti-dash Gloom procs shut down mobile teams.'
    }
  },
  Xayah: {
    lol: {
      titleAr: 'سحب الريش بـ E-Flash وتجهيز Q-AA-E للـ Root السريع',
      titleEn: 'Xayah Q-AA-E Instant Root & E-Flash Redirect',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'للـ Root السريع في ثانية: اضرب Q → ضربة عادية واحدة (بسرعة W) → E فوراً (3 ريشات بتثبت الهدف!).',
        'اضغط E (Bladecaller) وبنفس اللحظة اعمل **Flash** لنقل مسار الريش لزاوية تانية تصيب خصم هرب!',
        'احفظ R (Featherstorm) لتفادي أخطر Ult أو Dive عليك (Untargetable).'
      ],
      tipsEn: [
        'Fast root: Q → single AA → instant E to pull 3 feathers cleanly.',
        'Cast E then Flash immediately to redirect returning feathers onto dodging carries.',
        'Save R strictly to dodge lethal burst and set up massive E pulls.'
      ],
      summaryAr: 'تغيير زاوية الريش بالـ E-Flash وحفظ R لتفادي الـ Burst أساس الخبرة بـ Xayah.',
      summaryEn: 'E-Flash feather redirects and defensive R dodges win fights.'
    }
  },
  Xerath: {
    lol: {
      titleAr: 'تجديد المانا بالـ Passive وتوقيت الـ E-W-Q ضد الـ Dive',
      titleEn: 'Xerath Passive Mana Sustain & E-W-Q Anti-Dive',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استعمل ضربة الـ Passive على بطل كل ما تكون جاهزة (ضعف المانا مقارنة بالمينيونز) عشان ما تخلصش مانا أبداً.',
        'ابدأ الكومبو بـ W (بطء المركز) الأول عشان تسهل إصابة E (Stun) وQ.',
        'عند R (Rite of the Arcane)، غير إيقاع ضرباتك (ما تضربش كل الطلقات بنفس السرعة) عشان الخصم ما يتوقعش التوقيت.'
      ],
      tipsEn: [
        'Proc Passive mana autos on champions whenever safe for double mana restore.',
        'Slow targets with W center first to guarantee E stun and Q.',
        'Vary the cadence of your R shots so enemies cannot rhythm-dodge them.'
      ],
      summaryAr: 'تبديل إيقاع طلقات الـ R وتبطيء W قبل E يزيدان دقة الإصابة.',
      summaryEn: 'Center W slows and varied R shot timings maximize long-range picks.'
    }
  },
  XinZhao: {
    lol: {
      titleAr: 'دخول E-AA-Q ثم عزل الفريق بـ R',
      titleEn: 'Xin Zhao W-Extended E Engage & R Zone Immunity',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'لو صبت الخصم بـ W من مسافة بعيدة، مدى القفز بـ E بيتضاعف — ادخل عليه من نص الشاشة!',
        'اضرب AA → Q فوراً كـ Auto-Reset لتسريع الـ Knock-up في الضربة التالتة.',
        'استعمل R (Crescent Guard) وسط الفايت عشان تبقى منيع من ضربات الأعداء اللي بره الدايرة.'
      ],
      tipsEn: [
        'Landing W from afar doubles your E Audacious Charge range onto that target.',
        'Use AA → Q as an instant reset to land the 3rd-hit knock-up fast.',
        'Position R carefully so enemy ranged carries stay outside the immunity circle.'
      ],
      summaryAr: 'تمديد مدى E بضربة W والحصانة من المدى البعيد بـ R تسيطر على الجينكات.',
      summaryEn: 'W-extended E dashes and R ranged immunity dominate early skirmishes.'
    }
  },
  Yorick: {
    lol: {
      titleAr: 'تجهيز 4 قبور ثم E + Maiden للدفع المزدوج في السايد لين',
      titleEn: 'Yorick 4-Grave E Burst & Maiden Split-Push',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اجمع 4 قبور (Graves) بالـ Q، وارمِ E على خصمك — القبور هتتحول وتنط عليه كلها مرة واحدة ثم احبسه بـ W!',
        'تقدر تطلق Maiden (R) في سايد لين فاضي (Recast R) وتروح تساعد فريقك في التنين عشان تضغط خطين في نفس الوقت!',
        'استعمل AA → Q لهدم الأبراج بسرعة خرافية.'
      ],
      tipsEn: [
        'Stack 4 graves with Q before landing E so all Mist Walkers leap onto the target.',
        'Release Maiden down an empty side lane to split-push while you group for objectives.',
        'Weave AA → Q auto-resets onto turrets to melt plates.'
      ],
      summaryAr: 'حبس الخصم بالـ W وسط 4 غيلان وإطلاق الـ Maiden يحطمان الأبراج.',
      summaryEn: '4-grave E-W traps and split-pushing Maidens tear down bases.'
    }
  },
  Yunara: {
    lol: {
      titleAr: 'إدارة المسافة واستغلال أوقات الذروة في الاشتباك',
      titleEn: 'Yunara Spacing, Combo Tempo & Objective Priority',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استغل أفضليتك الحركية وتابع ضرباتك الأساسية بين المهارات للحفاظ على أعلى DPS متواصل.',
        'امسح موجات المينيونز قبل التحرك مع الجنجلر لأي اشتباك حول النهر أو التنين.',
        'احفظ مهارة الأمان الخاصة بك للحظة اندفاع خط المواجهة أو القتلة نحوك.'
      ],
      tipsEn: [
        'Weave auto-attacks cleanly between spell casts to maintain peak DPS.',
        'Push waves first before rotating to river skirmishes and Dragon/Baron.',
        'Hold your defensive cooldown strictly for enemy dive threats.'
      ],
      summaryAr: 'التموضع الآمن وضغط الموجات يضاعفان تأثير Yunara في التيم فايت.',
      summaryEn: 'Clean spacing and wave priority maximize Yunara’s teamfight impact.'
    }
  },
  Yuumi: {
    lol: {
      titleAr: 'حماية الـ Best Friend واستخدام W-AA فقط وقت أمان الـ CC',
      titleEn: 'Yuumi Best-Friend Scaling & Safe E/Q Timing',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ركز على البقاء مع بطلك الـ Best Friend لأن كل مهاراتك (Q، E، R) بتاخد قوة إضافية معاه.',
        'ارمِ Q عبر انحناءة الماوس من ورا المينيونز عشان تصيب الخصم وتجيب هيل الـ Passive بدون ما تنزل.',
        'ما تنزلش من على حليفك أبداً لو خصمك معاه CC جاهز لأن W بتدخل في Cooldown 5 ثوانٍ لو اتثبتت!'
      ],
      tipsEn: [
        'Maximize Best Friend synergy on your hypercarry for bonus healing, shields, and on-hit.',
        'Curve Q around minion waves to proc Passive healing without detaching.',
        'Never detach near hard CC since getting immobilized puts W on a 5-second lockout.'
      ],
      summaryAr: 'توجيه Q من ورا المينيونز والبقاء بأمان على الـ Best Friend يحمل الـ Late Game.',
      summaryEn: 'Curved Q poke and smart R healing keep your Best Friend unstoppable.'
    }
  },
  Zaahen: {
    lol: {
      titleAr: 'إتقان إيقاع المهارات والسيطرة على اللين في الاشتباكات',
      titleEn: 'Zaahen Skirmish Windows & Cooldown Discipline',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استغل أفضليتك في التبادلات القصيرة (Short Trades) عند جاهزية الـ Passive والمهارة الأساسية.',
        'ادفع المينيونز بذكاء في وقت الأهداف الكبيرة لتجبر الخصم على الاختيار بين الـ Farm والفايت.',
        'احفظ الـ Ultimate للحظة الحسم في التيم فايت أو لقلب القتالات 1v2.'
      ],
      tipsEn: [
        'Play around short trades whenever your Passive and primary cooldowns are up.',
        'Establish wave priority before major objective spawns.',
        'Hold your Ultimate for decisive multi-target impact or 1v2 turnarounds.'
      ],
      summaryAr: 'الربط بين التبادلات القصيرة وتوقيت الـ Ultimate يمنح Zaahen سيطرة كاملة.',
      summaryEn: 'Disciplined short trades and decisive Ultimates control lane and fights.'
    }
  },
  Zeri: {
    lol: {
      titleAr: 'القفز فوق الجدران السميكة بـ E وشحن سرعة R',
      titleEn: 'Zeri Long-Wall E Escapes & R Overcharge Kiting',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط E بزاوية على جدار سميك (زي جدار البوت أو الجنجل) عشان تتزحلق طول الجدار كله وتهرب أو تهاجم من بعيد!',
        'اضرب R وسط الأعداء لتفعيل Overcharge وخلي ضربات Q سريعة متواصلة مع حركة عرضية للـ Kite.',
        'اضرب W عبر الجدار عشان يتحول لشعاع ليزر عريض بيعمل Crit مضمون!'
      ],
      tipsEn: [
        'Angle E into thick walls to grind across huge terrain distances for flanks or escapes.',
        'Fire W through terrain to turn it into a high-damage laser that always Crits.',
        'Keep hitting Q during R Overcharge to stack endless Move Speed.'
      ],
      summaryAr: 'التزحلق على الجدران الطويلة بـ E وتفجير ليزر W-Wall يصنعان الفارق.',
      summaryEn: 'Wall-grinding E mobility and terrain W lasers define high-elo Zeri.'
    }
  },
  Ziggs: {
    lol: {
      titleAr: 'تدمير الأبراج تحت 25-35% بـ W ورمي Q للـ Bounce',
      titleEn: 'Ziggs W Turret Execute & W Self-Peel',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'أول ما البرج يوصل تحت العلامة الحمراء (25-35% HP)، ارمِ W (Satchel Charge) عليه لتفجيره فوراً!',
        'احتفظ بـ W في اللين للدفاع عن نفسك — لو قاتل نط عليك، حط W بينك وبينه وفجرها لإبعاده وهروبك.',
        'ارمِ R (Mega Inferno Bomb) على موجات السايد لين البعيدة أو جوه أي تيم فايت.'
      ],
      tipsEn: [
        'Execute any turret below the threshold marker immediately with W Satchel Charge.',
        'Hold W defensively in lane to blast diving assassins away from you.',
        'Drop R onto clustered teamfights or cross-map waves.'
      ],
      summaryAr: 'إعدام الأبراج بالـ W وحفظها للدفاع يحول Ziggs لآلة هدم حصون.',
      summaryEn: 'W turret executes and self-peel satchels take towers faster than anyone.'
    }
  },
  Zilean: {
    lol: {
      titleAr: 'تريكة Q-W-Q السريعة للـ Stun وتبطيء E بنسبة 99%',
      titleEn: 'Zilean E-Slow into Guaranteed Q-W-Q Stun & R Timing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'بطّئ الخصم بـ E (99% Slow!) الأول، وبعدين ارمِ Q → W → Q على الهدف البطيء — الـ Stun مضمون 100%!',
        'اضغط R (Chronoshift) على الـ Carry في آخر جزء من الثانية قبل الموت عشان الخصم يكون صرف مهاراته عليه.',
        'تقدر تحط قنبلتين Q-W-Q على حليف بيدخل وسط الأعداء عشان ينفجروا مع دخوله.'
      ],
      tipsEn: [
        'Slow targets with E first (up to 99%) so landing Q-W-Q double-bomb stuns is effortless.',
        'Time R right before lethal damage hits so enemies waste burst.',
        'Attach double bombs onto an engaging melee ally for delivery.'
      ],
      summaryAr: 'تبطيء E بنسبة 99% قبل القنبلتين يجعل الـ Stun مستحيل التفادي.',
      summaryEn: 'E-slow setups into Q-W-Q stuns and clutch R revives carry teamfights.'
    }
  },
  Zoe: {
    lol: {
      titleAr: 'زيادة مدى Q بـ Q1 للخلف → R للأمام → Q2',
      titleEn: 'Zoe Q1-Backwards → R → Q2 Max-Range Nuke & Wall E',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ارمِ Q1 للخلف، امشِ للأمام واضغط R (Portal Jump)، ثم وجّه Q2 على الهدف — كده بتاخد أقصى مدى وأعلى ضرر في الجيم!',
        'ارمِ E (Sleepy Trouble Bubble) عبر الجدران السميكة لأن مداها بيكمل طول الجدار كله!',
        'اجمع الـ Summoner Spells اللي بتقع في اللين بالـ W لقلب التبادلات.'
      ],
      tipsEn: [
        'Cast Q1 behind you, walk forward + R forward, then fire Q2 for maximum Paddle Star damage.',
        'Fire E Bubbles through thick walls — terrain extends Bubble travel distance.',
        'Wait out enemy sleep with a max-range Q instead of waking them early with a weak auto.'
      ],
      summaryAr: 'رمي E من ورا الجدران وقذيفة Q1-R-Q2 الطويلة تحذف الخصم من الشاشة.',
      summaryEn: 'Wall-extended E Bubbles into max-range Q-R-Q nukes delete carries.'
    }
  },
  Zyra: {
    lol: {
      titleAr: 'وضع البذور W بعد رمي E أو Q (مش قبلها) لمفاجأة الخصم',
      titleEn: 'Zyra Cast-First E-W / Q-W & R Plant Enrage',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط E أو Q الأول وبعدين حط بذور W أثناء خروج المهارة! لو حطيت البذور قبل المهارة الخصم هيبعد عنهم بدري.',
        'استعمل نباتات E (البطيئة) أو Q (بعيدة المدى) لصد مهارات الخصم زي Blitzcrank Q أو Morgana Q (النبتة بتتضرب بدالك!).',
        'ارمِ R (Stranglethorns) فوق النباتات والخصوم لتكبير سرعة ضربات النباتات +50%.'
      ],
      tipsEn: [
        'Always cast E or Q first, then drop W seeds on top while the spell travels so enemies cannot dodge early.',
        'Block enemy hooks like Blitzcrank Q or Thresh Q by spawning a plant right in front of you.',
        'Cast R over your active plants to enrage their attack speed.'
      ],
      summaryAr: 'زرع البذور بعد إلقاء المهارة وصد الـ Hooks بالنباتات يسيطر على البوت.',
      summaryEn: 'Spell-then-seed combos and plant hook-blocks dominate Bot lane.'
    }
  },
};
