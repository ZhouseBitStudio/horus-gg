import { EXTRA_CHAMPION_TRICKS } from './championTricksExtra';
import { EXTRA_CHAMPION_TRICKS_2 } from './championTricksExtra2';

export interface ChampionProTrick {
  titleAr: string;
  titleEn: string;
  level: 'أساسي' | 'متوسط' | 'احترافي';
  levelEn: 'Basic' | 'Intermediate' | 'Pro';
  tipsAr: string[];
  tipsEn: string[];
  summaryAr: string;
  summaryEn: string;
}

export const CURATED_CHAMPION_TRICKS: Record<string, { lol: ChampionProTrick; wr?: ChampionProTrick }> = {
  Ahri: {
    lol: {
      titleAr: 'إتقان الـ True Damage والـ Charm المفاجئ',
      titleEn: 'True Damage Q Spacing & Charm Angles',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استخدم اندفاعات R للتحرك بالعرض أثناء عودة كرة Q فتصيب الخصم بضرر العودة الحقيقي (True Damage) حتماً.',
        'ألقِ E (Charm) ثم اضغط Flash للأمام فوراً فتخرج المهارة من موقعك الجديد بدون فرصة للتفادي.',
        'احفظ الشحنة الثالثة من R للهروب أو مطاردة قتلة آخرين بعد أخذ الـ Reset.'
      ],
      tipsEn: [
        'Reposition sideways with R charges so the returning Q orb lands pure True Damage.',
        'Buffer E into Flash to launch Charm from your post-Flash position with minimal reaction time.',
        'Hold your final R charge to escape or chase after scoring a takedown reset.'
      ],
      summaryAr: 'أقصى مدى لـ Q يضرب الضرر السحري والحقيقي في نفس اللحظة تقريباً.',
      summaryEn: 'Max-range Q hits both the magic and true damage ticks nearly simultaneously.'
    },
    wr: {
      titleAr: 'إتقان الـ True Damage وزاوية المهارة 3',
      titleEn: 'True Damage Skill 1 & Charm Angles',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'تحرك بالعرض بشحنات الألتميت (Ult) أثناء عودة كرة المهارة 1 لتصيب الخصم بالضرر الحقيقي.',
        'يمكنك إلقاء المهارة 3 (Charm) ثم Flash فوراً للأمام لاصطياد الخصم من زاوية مفاجئة.',
        'احفظ آخر شحنة من Ult للهروب الآمن بعد القتل.'
      ],
      tipsEn: [
        'Use Ult dashes sideways so the returning Skill 1 orb lands True Damage.',
        'Buffer Skill 3 into Flash for an unexpected catch angle.',
        'Save your last Ult dash to disengage safely.'
      ],
      summaryAr: 'أقصى مدى للمهارة 1 يضرب الضررين السحري والحقيقي معاً.',
      summaryEn: 'Max-range Skill 1 lands both magic and true damage ticks almost together.'
    }
  },
  Akali: {
    lol: {
      titleAr: 'استغلال حلقة الـ Passive ودخان الـ Shroud',
      titleEn: 'Passive Ring Weaving & Shroud Control',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'بعد كل مهارة اخرج فوراً من حافة الحلقة لتشحن الضربة المعززة (Passive) قبل الضربة التالية.',
        'ضع دخان W دائماً فوق مكان خروجك أو لانتظار كولداون الطاقة والمهارات، وليس عشوائياً.',
        'تستطيع إلقاء E1 للخلف أو على الدخان ثم العودة بـ E2 في أي وقت حتى عبر الخريطة.'
      ],
      tipsEn: [
        'Step across the edge of your Passive ring after every skill to empower your next auto.',
        'Drop Shroud (W) to restore Energy and wait for cooldowns rather than opening blindly with it.',
        'Mark your own Shroud with E1 as a guaranteed safety anchor.'
      ],
      summaryAr: 'أقوى لاعبي Akali يجمعون بين شحن الـ Passive بين كل مهارتين بدل التسرع.',
      summaryEn: 'Great Akali players weave Passive empowered autos between abilities instead of button-mashing.'
    },
    wr: {
      titleAr: 'استغلال حلقة الـ Passive والدخان (المهارة 2)',
      titleEn: 'Passive Ring Weaving & Shroud Control',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تحرك لخارج حافة الحلقة بعد كل مهارة لشحن الضربة المعززة وزيادة مدى الهجوم.',
        'المهارة 2 (Shroud) تمنحك طاقة إضافية وتخفيك — استخدمها لتهدئة القتال واسترجاع الكولداون.',
        'تستطيع تمييز الدخان بالمهارة 3 للرجوع إليه بأمان إذا دخلت وسط الخصوم.'
      ],
      tipsEn: [
        'Cross your Passive ring edge after each skill for empowered burst.',
        'Use Skill 2 (Shroud) to recover Energy and stall for cooldowns.',
        'Mark your Shroud with Skill 3 as a safe escape anchor.'
      ],
      summaryAr: 'لا تضيع المهارة 3 قبل التأكد من إصابتها لأنها مصدر ضررك الرئيسي.',
      summaryEn: 'Never waste Skill 3 blindly — it carries a massive portion of your burst.'
    }
  },
  Aatrox: {
    lol: {
      titleAr: 'تعديل زوايا Q بالـ Dash والـ W القاتل',
      titleEn: 'Q Sweetspot Spacing with E & W Pull',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استخدم E أثناء أنيميشن Q1 وQ2 وQ3 لتضبط موقع الحافة القاطعة (Sweetspot) على الخصم وهو يتحرك.',
        'ألقِ W ثم اضرب Q1 أو Q2 مباشرةً لتبطئه وتجبره على الانجذاب لوسط السلاسل.',
        'الـ R يزيد كل شفاء تأخذه بنسبة ضخمة — ادخل القتال فور تفعيله ولا تخف من الاشتباك.'
      ],
      tipsEn: [
        'Use E mid-Q animation to reposition sweetspots onto moving targets.',
        'Hit Q1/Q2 right after W lands so enemies cannot walk out of the pull zone.',
        'R amplifies all healing — commit aggressively while World Ender is active.'
      ],
      summaryAr: 'إصابة الـ Sweetspot على Q ترفع ضررك وشفاءك أضعافاً مضاعفة.',
      summaryEn: 'Landing Q sweetspots multiplies both your damage output and Passive/E healing.'
    }
  },
  Caitlyn: {
    lol: {
      titleAr: 'وضع الـ Traps خلف الأبراج وتحت الـ CC',
      titleEn: 'Hidden Turret Traps & Headshot Chaining',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ضع فخاخ W خلف الأبراج التي تهاجمها مباشرةً في الزاوية العمياء فلا يراها الخصم وهو يدافع.',
        'لا تضع W عشوائياً في القتال — ضع الفخ تحت قدم أي خصم يضربه السبورت بـ CC لتكسب Headshot مجاني.',
        'يمكنك إطلاق Q أو W أثناء حركة تراجع E (Net) لتضرب Headshot مزدوجة.'
      ],
      tipsEn: [
        'Hide W traps directly behind enemy turrets where camera angles obscure them.',
        'Place traps under CC\'d targets to chain Headshots.',
        'Cast Q or W mid-E backflip for instant double Headshot burst.'
      ],
      summaryAr: 'استغل مدى هجومك الأطول (650) لمعاقبة رامي الخصم كلما اقترب لمينيون.',
      summaryEn: 'Abuse your 650 base attack range to punish every enemy last-hit.'
    }
  },
  Camille: {
    lol: {
      titleAr: 'انتظار تحول Q2 للـ True Damage والهوك من الجدران',
      titleEn: 'Q2 True Damage Timing & Hookshot Angles',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'لا تستعجل ضغط Q2! انتظر 1.5 ثانية حتى تضيء الأيقونة باللون الذهبي لتتحول الضربة بالكامل إلى True Damage.',
        'تستطيع إلقاء W للخارج أثناء الطيران بالـ E لتضرب الحافة الخارجية وتشفي نفسك.',
        'استخدم R لتفادي مهارات قاتلة أو تثبيت بطل هارب بدون خروج من الدائرة.'
      ],
      tipsEn: [
        'Wait 1.5s for Q2 to charge gold so 100% of it converts to True Damage.',
        'Cast W while flying with Hookshot (E) to guarantee the outer-cone slow and heal.',
        'Use R invulnerability frames to dodge lethal ultimates.'
      ],
      summaryAr: 'Q2 المشحونة مع Sheen/Trinity Force تكسر التانكات والرماة في ضربة واحدة.',
      summaryEn: 'Charged Q2 paired with Spellblade melts both tanks and carries.'
    }
  },
  Garen: {
    lol: {
      titleAr: 'توقيت W لصد الـ CC والـ Silencing قبل الألتميت',
      titleEn: 'W Tenacity Timing & Q Silence Execute',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضغط W قبل وصول الـ Stun أو الـ Burst بـ 0.2 ثانية لتحصل على درع و60% Tenacity تقلل مدة الـ CC.',
        'اضرب Q للصمت (Silence) قبل R مباشرةً حتى لا يستخدم الخصم Flash أو Zhonya\'s أو دروعاً للنجاة.',
        'مهارة E تكسر 25% من دروع الخصم بعد 6 ضربات — افتح بها القتال ضد التانكات.'
      ],
      tipsEn: [
        'Press W right before incoming CC to gain a Shield and 60% Tenacity.',
        'Silence with Q right before R so enemies cannot Flash, Barrier, or Zhonya\'s.',
        'E shreds 25% Armor after 6 spins — great into tanky bruisers.'
      ],
      summaryAr: 'الصمت بـ Q قبل R يمنع الخصم من أي رد فعل دفاعي.',
      summaryEn: 'Q Silence guarantees your R execute lands without shields or Stasis.'
    }
  },
  Irelia: {
    lol: {
      titleAr: 'شحن 4 علامات Passive وإخفاء أول نصل E',
      titleEn: '4-Stack Passive & Hidden E1 Placement',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اقتل 3 مينيونز ضعاف بـ Q ثم ادخل على الخصم بعلامة E/Q الرابعة لتصل إلى 4 Passive Stacks فتفوز بأي 1v1.',
        'أخفِ E1 داخل الأدغال أو تحت موجة المينيونز أو أثناء Q1 على مينيون حتى لا يتوقع الخصم اتجاه الـ Stun.',
        'اضغط W لامتصاص أكبر ضربة Burst من الخصم وتجهيز المينيونز للداش بـ Q.'
      ],
      tipsEn: [
        'Prep 3 low-HP minions with Q before engaging so you hit 4 Passive stacks instantly.',
        'Hide E1 inside Q animations or brush so the stun line is unpredictable.',
        'Hold W through enemy burst while softening caster minions for Q resets.'
      ],
      summaryAr: 'لا تقاتل أبداً بدون 4 Passive Stacks — الفارق في سرعة الهجوم والضرر السحري هائل.',
      summaryEn: 'Never take extended trades without 4 Passive stacks active.'
    }
  },
  Katarina: {
    lol: {
      titleAr: 'استخدام الـ E على الخناجر والـ Reset في التيم فايت',
      titleEn: 'Dagger Edge E-Shunpo & Reset Patience',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تستطيع القفز بـ E على أي طرف من حافة الخنجر الساقط على الأرض وليس وسطه فقط، مما يعطيك مدى أبعد.',
        'لا تدخل أول واحد في التيم فايت — انتظر صرف مهارات الـ CC من الخصم ثم ادخل لتأخذ الـ Resets.',
        'الضرر السحري وAD/On-Hit يعملان مع R — التقط الخناجر باستمرار لتقليص كولداون E فوراً.'
      ],
      tipsEn: [
        'Shunpo (E) to the far edge of a dropped dagger to hit enemies safely from further away.',
        'Wait out hard enemy CC before committing in teamfights so your resets flow.',
        'Pick up daggers immediately to refund E cooldown.'
      ],
      summaryAr: 'الصبر 2 ثانية حتى تُصرف مهارات التثبيت يصنع الفارق بين الموت والـ Pentakill.',
      summaryEn: 'Waiting 2 seconds for enemy CC cooldowns is the difference between dying and a Pentakill.'
    }
  },
  MasterYi: {
    lol: {
      titleAr: 'حفظ Q لتفادي الـ CC وإلغاء الضربة بـ W',
      titleEn: 'Hold Q to Dodge CC & W Auto-Reset',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'أكبر خطأ هو الدخول على الخصم بـ Q فوراً — اركض بالـ R واضرب، واحفظ Q لتتفادى به مهارة الـ Stun أو Root أو Flash الخصم!',
        'اضغط W لثانية واحدة بعد ضربة عادية لإلغاء الأنيميشن (Auto-Reset) وامتصاص ضربة قاتلة بتقليص الضرر.',
        'فعّل E أثناء الضرب المستمر لإضافة True Damage على كل ضربة عادية.'
      ],
      tipsEn: [
        'Never open ganks with Alpha Strike (Q) — run in with R and hold Q to dodge CC or follow Flash.',
        'Tap W briefly between autos as an auto-attack reset and burst damage reduction.',
        'Activate E while sticking to targets for pure True Damage.'
      ],
      summaryAr: 'حفظ Q لتفادي مهارة واحدة قاتلة يفوزك بالقتال بالكامل.',
      summaryEn: 'Holding Q to dodge one key CC ability wins entire teamfights.'
    },
    wr: {
      titleAr: 'حفظ المهارة 1 لتفادي الـ CC وإلغاء الضربة بالمهارة 2',
      titleEn: 'Hold Skill 1 to Dodge CC & Skill 2 Auto-Reset',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لا تبدأ الاشتباك بالمهارة 1 فوراً — ادخل بالألتميت (Ult) واحفظ المهارة 1 لتتفادى بها الـ Stun أو تلحق بـ Flash الخصم!',
        'اضغط المهارة 2 للحظة بعد ضربة عادية لتقليص الضرر وتنفيذ ضربة فورية ثانية.',
        'فعّل المهارة 3 لإضافة True Damage على كل ضربة.'
      ],
      tipsEn: [
        'Run in with Ult and hold Skill 1 to dodge hard CC or follow enemy Flash.',
        'Tap Skill 2 briefly after an auto-attack to tank burst and reset your swing.',
        'Activate Skill 3 during all-ins for True Damage.'
      ],
      summaryAr: 'حفظ المهارة 1 لتفادي الـ CC هو الفارق بين لاعب محترف ومبتدئ.',
      summaryEn: 'Saving Skill 1 to dodge CC separates great Yi players from beginners.'
    }
  },
  Sett: {
    lol: {
      titleAr: 'تحويل درع وضرر W بعد امتلاء الشريط والـ E على المينيونز',
      titleEn: 'Max-Grit W True Damage & E Stun Angles',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'اضرب E فقط عندما يكون هناك خصم أو مينيون على *كلا* جانبي Sett ليتحول السحب إلى Stun مضمون.',
        'لا تضغط W إلا عندما يمتلئ شريط الغضب (Grit) باللون الذهبي/الأبيض لتحصل على أكبر درع وأقصى True Damage.',
        'اركل التانك صاحب الصحة العالية بالـ R داخل باقي فريقه لأن ضرر السقوط يعتمد على صحة الهدف المرفوع!'
      ],
      tipsEn: [
        'Angle E so there is a target on both sides of Sett to trigger the guaranteed Stun.',
        'Hold W until your Grit bar is full so the center line deals massive True Damage.',
        'R the enemy tank into their backline — slam damage scales with the grabbed target\'s bonus HP.'
      ],
      summaryAr: 'رمي التانك بـ R على رماة الخصم يفجر نصف صحتهم دفعة واحدة.',
      summaryEn: 'Ulting a high-HP tank onto the enemy backline chunks the entire team.'
    }
  },
  Sylas: {
    lol: {
      titleAr: 'استغلال شحنات الـ Passive وسرقة الألتميت الأنسب',
      titleEn: 'Passive Auto Weaving & Optimal Ult Stealing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'تحصل على شحنة Passive بعد كل مهارة (حتى 3 شحنات) — اضرب ضربة عادية بين كل مهارتين ولا تهدر الشحنات.',
        'احفظ W عندما ينخفض دمك تحت 40% لتستفيد من مضاعفة الشفاء وتفاجئ الخصم.',
        'اختر الألتميتات التي تغير التيم فايت مثل Malphite وAmumu وAlistar وLissandra.'
      ],
      tipsEn: [
        'Weave a Passive-empowered auto between abilities to maximize burst and waveclear.',
        'Hold W (Kingslayer) until below 40% HP for maximum unexpected healing.',
        'Prioritize game-changing ultimates like Malphite, Alistar, Amumu, or Lissandra.'
      ],
      summaryAr: 'W عند انخفاض الصحة تقلب القتالات الفردية رأساً على عقب.',
      summaryEn: 'Low-HP W healing turns losing 1v1s into guaranteed kills.'
    }
  },
  Viego: {
    lol: {
      titleAr: 'الصبر قبل الاستحواذ واستخدام E على الجدران الطويلة',
      titleEn: 'Possession Timing & Long-Wall Mist Placement',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'الاستحواذ على روح بطل مقتول يعطيك شفاءً ومناعة لحظية + تجديد R مجاناً — استخدمه لتفادي المهارات القاتلة.',
        'عند ضرب E على جدار، يمتد الضباب على طول الجدار بالكامل ليموّه الخصم حول اتجاه دخولك.',
        'اشحن W داخل الأدغال أو الضباب ثم اضغط W+Flash للمباغتة بـ Stun فوري.'
      ],
      tipsEn: [
        'Possessing a soul grants brief untargetability, healing, and a free R reset — time it to dodge burst.',
        'Cast E into long jungle walls to disguise your exact gank angle.',
        'Charge W out of vision and buffer Flash for instant gank stuns.'
      ],
      summaryAr: 'كل استحواذ يعيد شحن R ويمنحك مناعة لحظية — لا تضغط على الروح قبل أن تحتاجها أو تفقد قتلة.',
      summaryEn: 'Each soul possession resets R and grants untargetability frames.'
    }
  },
  Yone: {
    lol: {
      titleAr: 'استغلال E كـ Unstoppable للعودة وتخزين Q3',
      titleEn: 'E2 Unstoppable Cleanse & Q3 Engage',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'الرجوع بـ E2 لا يمكن إيقافه بأي CC إذا ضغطت E2 في نفس اللحظة التي يضربك فيها Sleep أو Stun (مثل Zoe E أو Lillia R)!',
        'اشحن Q3 على المينيونز ثم ادخل بـ E + Q3 + W لتضرب تريد مجاني وترجع بأمان.',
        'يمكنك توجيه R للخلف أو للأمام بعد Q3 لضمان إصابة أهداف بلا Flash.'
      ],
      tipsEn: [
        'Recasting E2 makes Yone unstoppable during the snap-back, cleansing sleep/CC if timed properly.',
        'Stack Q3 on minions, E forward for a free Q3+W trade, then snap back safely.',
        'Follow Q3 knockup immediately into R for an undodgeable chain.'
      ],
      summaryAr: 'E تمنحك أماناً غير طبيعي للقتال والعودة لبر الأمان — استغلها كلما توفرت.',
      summaryEn: 'E lets you take aggressive trades and snap back before enemies can retaliate.'
    }
  },
  RekSai: {
    lol: {
      titleAr: 'إلغاء أنيميشن الـ Unburrow وكمين الأنفاق (Tunnel Angles)',
      titleEn: 'Flash-W Knockup & Burrowed Q Vision Scout',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تحت الأرض اضغط (W) + Flash مباشرة على الخصم لعمل Knockup فوري بدون أن يرى الخصم أنيميشن الخروج.',
        'استخدم (Q) تحت الأرض لكشف الأدغال والبارون والتنين من بعيد وتجهيز (R) على أي هدف مصاب من مسافة بعيدة.',
        'فوق الأرض اضرب AA ثم (Q) فوراً لعمل Auto-Attack Reset، وعند امتلاء الـ Fury اضرب (E) لضرر حقيقي (True Damage) مضاعف.'
      ],
      tipsEn: [
        'Burrowed (W) + Flash guarantees an instant knockup with zero reaction window.',
        'Use Burrowed (Q) to scout bushes and tag fleeing targets so you can snap onto them with (R).',
        'Reset your auto-attack with unburrowed (Q) and save (E) for 100 Fury true damage.'
      ],
      summaryAr: 'كومبو الخروج: AA + (Q) + AA + (E) بأقصى Fury ثم (R) لتفادي ضربة الخصم القاضية.',
      summaryEn: 'Always dump 100-Fury (E) after your (Q) auto-reset, then use (R) to dodge key enemy cooldowns.'
    },
    wr: {
      titleAr: 'كمين الأنفاق وإلغاء أنيميشن الخروج على الخصم',
      titleEn: 'Burrowed (2) Flash Knockup & True Damage (3)',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ادخل تحت الأرض بـ (2) واقترب بنفق (3) ثم اضغط Flash للخروج الفوري ورفع الخصم في الهواء بلا مهرب.',
        'استخدم (1) تحت الأرض لكشف الأدغال وتحديد مكان الجنجلر أو الرامي قبل تفعيل (Ult) للقفز عليه.',
        'فوق الأرض اضرب هجمة عادية ثم (1) فوراً لتسريع الضربات، ولا تضغط (3) إلا عند امتلاء الغضب (100 Fury).'
      ],
      tipsEn: [
        'Tunnel in with (3) while burrowed, then Flash + unburrow (2) for an instant knockup.',
        'Scout fog with burrowed (1) to mark targets for an unstoppable (Ult) dive.',
        'Weave an auto-attack into unburrowed (1) reset and cast (3) at max Fury for True Damage.'
      ],
      summaryAr: 'استخدم (Ult) في اللحظة التي يرمي فيها الخصم مهارة التثبيت أو الدمج العالي لأنك تصبح لا تُستهدف.',
      summaryEn: 'Time (Ult) to dodge enemy CC or burst since you become untargetable during the leap.'
    }
  },
  Riven: {
    lol: {
      titleAr: 'إلغاء أنيميشن Fast Q Combo و Doublecast',
      titleEn: 'Fast Q Combo & E-W-Q Doublecast Burst',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'في Fast Q Combo: اضرب AA ثم (Q) ثم انقر حركة على الأرض لإلغاء أنيميشن (Q) ثم AA فوراً — هذا يضاعف سرعة الضرر.',
        'الـ Doublecast: اضغط (E) ثم انتظر 0.3 ثانية واضغط (W)+(Q) معاً لتنفيذ المهارتين في نفس اللحظة.',
        'اضغط (E)+(R) معاً لإخفاء أنيميشن فتح السيف، وألقِ (R2) ثم (Q) معاً لدمج الضرر.'
      ],
      tipsEn: [
        'Cancel (Q) recovery with a move click before each AA for the Fast Q Combo.',
        'Use (E) -> brief pause -> (W)+(Q) to doublecast stun and damage simultaneously.',
        'Mask (R1) animation inside (E), and fire (R2)+(Q) together.'
      ],
      summaryAr: 'إلغاء الأنيميشن بـ (E) يختصر كومبو القتل لأقل من ثانية واحدة.',
      summaryEn: 'Animation cancelling with (E) turns Riven into an instant burst assassin.'
    }
  },
  Fiora: {
    lol: {
      titleAr: 'ضرب الـ 4 نقاط ضعف في ثانية (Fast Vital Combo) وصد الـ CC بـ W',
      titleEn: 'W Riposte CC Parry & 1-Second R Vital Proc',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'عند تفعيل (R) على الخصم: اضرب النقطة الأولى بـ AA، الثانية بـ (E1)، الثالثة بـ (Q) للجهة المقابلة، والرابعة بـ Flash أو التمركز.',
        'تستطيع ضرب (Q) ثم (W) معاً (Slide Parry) لتمر فوق فخاخ مثل Caitlyn (W) أو Veigar (E) وتعكسها Stun للخصم!',
        'إذا ظهرت علامة (P) في زاوية صعبة، ابتعد خطوة خارج مدى الرؤية فتتجدد في مكان أقرب لك.'
      ],
      tipsEn: [
        'Slide-parry by casting (Q)+(W) together into traps like Caitlyn or Veigar cages for a free stun.',
        'Reset awkward (P) vital spawns by walking just out of range and back in.',
        'Use (E) slow and Flash to finish all 4 (R) vitals in under 1.5 seconds.'
      ],
      summaryAr: 'توجيه (W) بعد صد أي CC يحول المواجهة لصالحك فوراً بنسبة 100%.',
      summaryEn: 'Landing a parried (W) stun wins almost any 1v1 duel instantly.'
    }
  },
  Syndra: {
    lol: {
      titleAr: 'دفع الكرة بـ E قبل Q (E-Q Combo) وزيادة كرات R',
      titleEn: 'E-Q Invisible Stun & Multi-Sphere R Setup',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط (E) أولاً ثم (Q) في أقصى المدى بسرعة فتُدفع الكرة فور ظهورها دون أن يتوقع الخصم زاوية الـ Stun.',
        'قبل تفعيل (R)، التقط كرة قديمة بـ (W) وألقها ثم (Q) لتصل إلى 6 أو 7 كرات وتضاعف ضرر (R) ثم انفجر بالجميع بـ (E) لعمل Stun جماعي!',
        'كرات (Q) و(W) تمنحك Stacks للـ (P) عند إصابة الأبطال؛ ركز على جمع 40 و100 Stack مبكراً.'
      ],
      tipsEn: [
        'Cast (E) then immediately (Q) at max range for an almost undodgeable stun.',
        'Scatter spheres on the ground before (R), then sweep all spheres forward with (E) for an AoE stun.',
        'Farm (P) splinters aggressively via (Q)+(E) trades in lane.'
      ],
      summaryAr: 'تشتيت الكرات بعد (R) باستخدام (E) يثبت كل الفريق المعادي دفعة واحدة.',
      summaryEn: '(R) into (E) turns single-target burst into a massive teamwide stun.'
    }
  },
  Viktor: {
    lol: {
      titleAr: 'إلغاء أنيميشن Q2 بالتحرك السريع وقطع القنوات بـ R',
      titleEn: 'Fast Q-AA Animation Cancel & R Channel Interrupt',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'بعد (Q) مباشرة اضغط حركة على الأرض ثم انقر على الخصم لإلغاء أنيميشن القفاز وضرب ضربة (Q2) المعززة فوراً.',
        'أول لحظة لتفعيل (R) تقطع أي قناة مهارة للخصم (مثل Katarina (R) أو Malzahar (R)).',
        'ضع (W) فوق نفسك عند هجوم القتلة، وابدأ (E) من خلفك باتجاه المينيونز لتنظيف الموجة بضربة واحدة بعد الترقية.'
      ],
      tipsEn: [
        'Issue a move command right after (Q) to snap the empowered auto instantly.',
        '(R) initial cast interrupts enemy channels immediately.',
        'Drop (W) directly on your own feet when assassins dive you.'
      ],
      summaryAr: 'ترقية (E) أولاً تمنحك تفوقاً كاملاً في دفع الموجة والتجول.',
      summaryEn: 'Augmenting (E) first unlocks instant waveclear and lane priority.'
    }
  },
  Orianna: {
    lol: {
      titleAr: 'إخفاء الكرة داخل الحلفاء و R-Flash المفاجئ',
      titleEn: 'R-Flash Shockwave & Hidden Ally Ball Delivery',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'ضع الكرة على بطل دخول من فريقك بـ (E) (مثل Malphite أو Jarvan) وانتظر دخوله وسط الأعداء لتفجير (R) بأمان.',
        'تستطيع إخفاء الكرة داخل الجدران أو الأبراج بحيث لا يراها الخصم قبل سحبه بـ (R).',
        'للمفاجأة الفردية: اضغط (R) والكرة عليك ثم Flash وسط الأعداء قبل اكتمال الدوران (R-Flash)!'
      ],
      tipsEn: [
        'Attach the Ball with (E) onto an engaging ally to deliver a safe (R) Shockwave.',
        'Hide the Ball inside towers or terrain edges to conceal your (R) threat.',
        'Buffer (R) on yourself then Flash into enemies for an instant R-Flash.'
      ],
      summaryAr: 'تثبيت الكرة خلف موجة المينيونز يحرم خصمك من الفارم بدون أي مخاطرة.',
      summaryEn: 'Parking the Ball between the wave and enemy mage zones them off CS.'
    }
  },
  Leblanc: {
    lol: {
      titleAr: 'خطف الأهداف بـ W-Q-R-E والعودة التلقائية لنسخة الـ Passive',
      titleEn: 'W Gap-Close Q-R-E & Double Chain Lockdown',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'إذا كان الخصم بعيداً: اندفع بـ (W) فقط للاقتراب ثم اضرب (Q) + (R) + (E) وارجع بـ (W2) بأمان.',
        'في الاشتباك القريب استخدم (E) ثم (R) لتطبيق سلسلتين متتاليتين تثبتان الخصم 3 ثوانٍ كاملة!',
        'عند انخفاض صحتك وظهور النسخة (P)، اضغط Alt أو اسحبها في الاتجاه المعاكس لتضليل الخصم.'
      ],
      tipsEn: [
        'Use (W) purely as a gap-closer so (Q)+(R)+(E) lands safely, then snap back with (W2).',
        'Chain (E) into (R) mimic-chain for 3 seconds of root against bruisers.',
        'Micro-control your (P) clone in the opposite direction to bait enemy ultimates.'
      ],
      summaryAr: 'تنوع ترتيب (R) بين نسخ (Q) للدمج ونسخ (W) للهروب ونسخ (E) للتثبيت هو سر احتراف LeBlanc.',
      summaryEn: 'Adapting (R) between (Q) burst, (W) mobility, and (E) lockdown defines great LeBlanc play.'
    }
  },
  Khazix: {
    lol: {
      titleAr: 'القفز المزدوج (Double Jump E-Q) واستغلال عزلة الهدف',
      titleEn: 'Mid-Air Q Reset & E Double-Jump',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'بعد تطوير (E): اقفز على هدف منخفض الصحة واضغط (Q) وأنت في الهواء — إذا مات في الهواء يتجدد (E) فتقفز مرة ثانية فوراً!',
        'دخولك في أي عش أو تفعيل (R) يعيد شحن ضربة (P) البطيئة والدامجة؛ اضرب AA بعد كل اختفاء.',
        'راقب علامة العزلة (Isolation) أسفل الخصم؛ إذا ابتعد عن المينيونز بخطوة واحدة تضاعف ضرر (Q) بشكل مرعب.'
      ],
      tipsEn: [
        'With evolved (E), cast (Q) mid-leap to kill low targets and immediately leap again.',
        'Re-trigger (P) bonus damage and slow every time you exit (R) stealth or brush.',
        'Wait for the Isolation ring before committing (Q) for massive bonus damage.'
      ],
      summaryAr: 'استخدام (R) لشحن (P) بين الضربات يمنحك تفوقاً كاسحاً في الـ 1v1.',
      summaryEn: 'Weaving (R) stealth between autos maximizes (P) procs in every duel.'
    }
  },
  Rengar: {
    lol: {
      titleAr: 'كومبو القفزة الواحدة (One-Shot Leap Combo) وتنقية الـ CC بـ W',
      titleEn: 'Mid-Air Q-E-W Combo & Empowered W Cleanse',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'قبل القفز من العش أو بـ (R): فعّل (Q) قبل القفز، وأثناء الطيران ألقِ (E) و(W) فتصل للأرض بـ 4 شحنات Ferocity جاهزة!',
        'اضغط (W) المعززة فور تلقي أي Stun أو Root لتنقّي نفسك وتستعيد 50% من الضرر المتلقى.',
        'عند 0 Ferocity، القفز من العش يمنحك شحنة إضافية (P) — استفد من العش في التوب أو الجنجل باستمرار.'
      ],
      tipsEn: [
        'Pre-cast (Q) before leaping, then throw (E) and (W) mid-air to hit 4 Ferocity on landing.',
        'Save Empowered (W) to cleanse crowd control and heal burst damage.',
        'Jumping from brush at 0 Ferocity grants a bonus stack from (P).'
      ],
      summaryAr: 'إلقاء (E) في منتصف القفزة يضمن إصابة الهدف بالإبطاء أو التثبيت لحظة الهبوط.',
      summaryEn: 'Mid-air (E) removes all reaction time for your snare or burst combo.'
    }
  },
  Kayn: {
    lol: {
      titleAr: 'اختراق الجدران بـ E ومضاعفة الضرر من داخل الحائط',
      titleEn: 'Wall-Glide W Cast & R Cooldown Reset',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'تستطيع إلقاء (W) وأنت تمشي داخل الجدران بـ (E) في شكل الـ Shadow Assassin دون أن يتوقف تحركك!',
        'في شكل Rhaast (الأحمر): احتفظ بـ (R) للحظة انخفاض صحتك تحت 25% لتمتص شفاءً ضخماً من التانك وتنتظر كولداون (Q) و(W).',
        'اضرب (Q) باتجاه جدار رفيع فتخترق الضربتان في نفس اللحظة بدون أنيميشن الاندفاع الطويل.'
      ],
      tipsEn: [
        'Blue Kayn can cast (W) smoothly while moving inside walls with (E).',
        'Hold (R) on Rhaast until low HP to heal massively off high-HP tanks.',
        'Dash (Q) into a wall to shorten the animation and deal both damage ticks instantly.'
      ],
      summaryAr: 'ضرب (Q) في الجدار يسرّع الفارم والقتال الفردي بنسبة كبيرة.',
      summaryEn: 'Wall-cancelling (Q) speeds up both jungle clears and 1v1 DPS.'
    }
  },
  Lucian: {
    lol: {
      titleAr: 'تصفير كولداون E عبر ضربات الـ Passive (AA-E-AA-W-AA-Q)',
      titleEn: 'E Cooldown Reset & R Culling While Dashing',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'كل طلقة من (P) تقلص كولداون (E)؛ ابدأ بـ (W)+AA+(E)+AA+(Q)+AA لتجد أن (E) رجعت جاهزة للهروب أو المطاردة!',
        'اضرب (E) مسافة قصيرة جداً قريباً من قدمك ليخرج أنيميشن الاندفاع بأسرع وقت وتضرب طلقات (P) فوراً.',
        'تستطيع استخدام (E) أثناء إطلاق (R) لإعادة ضبط زاوية الطلقات وتفادي مهارات الخصم دون إيقاف الألتميت.'
      ],
      tipsEn: [
        'Short-dash (E) right next to your feet to reset autos and trigger (P) faster.',
        'Weave (P) double-shots between every skill to reset (E) twice in one trade.',
        'Dash with (E) while channeling (R) to keep your bullets locked onto moving targets.'
      ],
      summaryAr: 'قِصَر مسافة (E) عند القتال يضاعف سرعة الـ DPS بشكل هائل.',
      summaryEn: 'Short-dashing (E) minimizes animation downtime between (P) procs.'
    }
  },
  Kaisa: {
    lol: {
      titleAr: 'إطلاق W-Flash وقذائف Q المنفردة (Isolated Q)',
      titleEn: 'Isolated Q Burst & W-R Long-Range Snipe',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'تتحول قذائف (Q) لضرر هائل إذا كان الخصم وحيداً بعيداً عن المينيونز — اصبر لحظة حتى يبتعد عن الموجة ثم اضغط (Q).',
        'اضغط (W) ثم Flash فوراً لإخفاء أنيميشن الإطلاق وإصابة هدف بعيد بـ 2 Plasma Stacks.',
        'عند القفز بـ (R)، تستطيع ضرب (Q) و(E) أثناء الطيران فتصل للأرض مختفياً أو وسط انفجار كامل.'
      ],
      tipsEn: [
        'Wait until enemies step away from minions so all (Q) missiles hit one target.',
        'Cast (W) then Flash to launch a surprise Plasma mark.',
        'Use (R) to reposition behind carries and fire (Q) mid-dash.'
      ],
      summaryAr: 'انتظر تفعيل 4 Stacks من (P) ثم اضغط (W) لتفجير النسبة المفقودة من الصحة.',
      summaryEn: 'Procing 5th (P) stack with (W) deals massive missing-health burst.'
    }
  },
  Blitzcrank: {
    lol: {
      titleAr: 'تدمير الدروع بـ R قبل القتل و Hook مفاجئ بالـ Flash',
      titleEn: 'R Shield-Break & E-Buffered Hook',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ألتميت (R) تدمر كل الدروع البيضاء (Shields) قبل حساب الضرر — اضغطها فوراً ضد Sett أو Shieldbow أو Barrier!',
        'اضغط (E) أثناء طيران سحبة (Q) أو قبلها فتضرب الخصم Knockup تلقائياً فور وصوله إليك بدون فرصة للـ Flash.',
        'ارمِ (Q) من الزوايا غير المتوقعة أو في نفس لحظة موت آخر مينيون أمام الخصم!'
      ],
      tipsEn: [
        '(R) destroys all shields before dealing damage—save it for Sterak\'s, Shieldbow, or Barrier.',
        'Activate (E) before or during (Q) flight for an instant guaranteed knockup.',
        'Hook through dying minions right as your ADC clears them.'
      ],
      summaryAr: 'أحياناً مجرد الجري بـ (W) نحو الخصم يجعله يضيع الـ Flash خوفاً من (Q) قبل أن ترميها أصلاً.',
      summaryEn: 'Running at enemies with (W) often forces their Flash before you even throw (Q).'
    }
  },
  Pyke: {
    lol: {
      titleAr: 'خطاف الهروب + E-Flash Stun في التيم فايت',
      titleEn: 'E-Flash Curved Stun & R Execute Reset',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضغط (E) ثم انتظر ثانية واحدة واضغط Flash أو (R) على هدف بعيد فتغير مسار الشبح ليضرب Stun لـ 3 أعداء في نفس الخط!',
        'سحبة (Q) السريعة (بدون شحن) تبطئ الخصم وتسمح لك بالاقتراب، أما (Q) المشحونة فتجذبه مسافة ثابتة للخلف.',
        'إذا اختفى مؤشر القتل بالـ (R) لحظة التنفيذ بسبب Heal، ما زلت تنتقل لمكان الخصم فتستطيع استغلال ذلك لتنفيذ (E)!'
      ],
      tipsEn: [
        'Redirect your (E) phantom return with Flash or (R) to stun multiple backline targets.',
        'Tap (Q) for an instant slow or hold (Q) to flip enemies behind you.',
        'Use (W) stealth in lane brush to regenerate grey health from (P) rapidly.'
      ],
      summaryAr: 'استخدم (E) مع (R) لتحويل كل عملية إعدام إلى Stun مجاني على باقي الفريق.',
      summaryEn: 'Chaining (E) into (R) turns every execute into a multi-man stun.'
    }
  },
  Nautilus: {
    lol: {
      titleAr: 'تقليل كولداون Q عبر الجدران وإلغاء أنيميشن AA بـ W',
      titleEn: 'W Auto-Reset & Q Wall Escape',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'سحب (Q) في الجدار يعيد 50% من الكولداون والمانا — استخدمها دائماً للهروب أو التنقل السريع في الخريطة.',
        'اضرب AA لتثبيت الخصم بالـ (P) ثم اضغط (W) فوراً كـ Auto-Attack Reset، ثم (E) لتبطئ هروبه.',
        'اضغط (R) على الرامي أو الساحر الخلفي لتمر الموجة وتضرب كل الخط الأمامي في الهواء في طريقها!'
      ],
      tipsEn: [
        'Hooking terrain with (Q) refunds 50% cooldown and mana for fast roams and escapes.',
        'Trigger (P) root AA then immediately press (W) for a clean auto-attack reset.',
        'Aim (R) at the backline carry so the shockwave knocks up the entire enemy frontline on the way.'
      ],
      summaryAr: 'توجيه (R) على أبعد هدف يضاعف عدد الأعداء المرفوعين في الهواء.',
      summaryEn: 'Targeting the furthest enemy with (R) maximizes AoE knockups.'
    }
  },
  Morgana: {
    lol: {
      titleAr: 'تريكات التشالينجر: رد فعل Black Shield (E) وربط R مع Zhonya',
      titleEn: 'Challenger Morgana: Reactive E Black Shield & R-Zhonya Lockdown',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'لا تضع (E) (Black Shield) قبل القتال عشوائياً؛ احتفظ بها لرد الفعل الفوري في جزء من الثانية لحظة خروج هوك Blitzcrank أو Thresh أو ألت Leona لإلغاء الـ CC بالكامل.',
        'في التيم فايت: ادخل بـ Flash وسط الأعداء واضغط (R) ثم Zhonya\'s Hourglass فوراً — تستمر سلاسل (R) في الشد والـ Stun حتى وأنت متجمد!',
        'كل ضرر تسببه بـ (Q) و(W) و(R) يقلص كولداون (W) ويعالجك عبر (P)؛ ضع (W) تحت المينيون الكانون أو وحوش الأدغال للشفاء أثناء اللين.'
      ],
      tipsEn: [
        'Hold (E) Black Shield reactively for enemy engage hooks/CC rather than pre-shielding.',
        'Flash into the enemy team, cast (R), then immediately trigger Zhonya\'s—(R) chains still complete while in stasis.',
        '(P) heals off (W) damage on champions and large monsters; drop (W) on cannon waves for sustain.'
      ],
      summaryAr: 'رد فعل سريع بـ (E) يلغي أقوى مهارات فتح القتال عند الخصم ويحمي الكاري مجاناً.',
      summaryEn: 'Reactive (E) Black Shield single-handedly shuts down engage supports and picks.'
    },
    wr: {
      titleAr: 'تريكات التشالينجر: درع (3) التفاعلي وربط (Ult) مع التجميد',
      titleEn: 'Challenger Morgana: Reactive (3) Black Shield & (Ult) Stasis',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'احتفظ بالمهارة (3) (Black Shield) لوضعها في نفس لحظة خروج خطاف Blitzcrank أو Thresh على الرامي لإبطال الـ CC تماماً.',
        'في التيم فايت: اضغط Flash + (Ult) وسط الفريق المعادي ثم فعّل ترقية التجميد (Stasis) فوراً لتكمل السلاسل وتضرب Stun جماعي بأمان.',
        'ارمِ (2) تحت الوحوش الكبيرة أو الأعداء المثبتين بـ (1) لتقليص كولداون (2) وأخذ شفاء إضافي من (Passive).'
      ],
      tipsEn: [
        'Save (3) Black Shield to reactively block hooks and hard CC onto your carry.',
        'Flash + (Ult) into the enemy team and activate Stasis immediately so the chains finish safely.',
        'Cast (2) under targets rooted by (1) to maximize damage and (Passive) healing.'
      ],
      summaryAr: 'التجميد (Stasis) أثناء (Ult) يجبر الأعداء إما على صرف Flash أو تلقي Stun جماعي.',
      summaryEn: '(Ult) + Stasis forces enemies to burn mobility or eat a teamwide stun.'
    }
  },
  Yasuo: {
    lol: {
      titleAr: 'تريكات المحترفين: Beyblade و Airblade وتنويع E',
      titleEn: 'Beyblade (E+Q+Flash), Airblade & Wall Dashes',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'Beyblade: اضغط E على منيون أو خصم ثم Q3 وفوراً Flash فوق الهدف ليضرب الإعصار الدائري في الموقع الجديد بلا فرصة للتفادي.',
        'Airblade: عند رفع خصم بالهواء (Q3)، اضغط E+Q سريعاً على منيون أو هدف قريب ثم R فوراً لتدخل الـ R بشحنة Q جاهزة وتضاعف الضرر.',
        'يمكنك اختراق الجدران نحو وحوش الجنجل (مثل Raptors و Krugs) باستخدام W للكشف ثم E عبر الجدار.'
      ],
      tipsEn: [
        'Beyblade: Cast E+Q3 then immediately Flash onto your target to relocate the circular knockup.',
        'Airblade: After landing a knockup, E+Q a nearby target right before pressing R to carry extra damage and a Q stack.',
        'Use Wind Wall (W) for jungle camp vision and dash over walls with E to escape or flank.'
      ],
      summaryAr: 'دمج Airblade مع R يمنحك شحنة Q مجانية فور هبوطك من الألتميت.',
      summaryEn: 'Weaving an Airblade (E+Q) before R deals extra burst and grants an instant Q stack on landing.'
    },
    wr: {
      titleAr: 'تريكات المحترفين: E+Q+Flash ومراوغة المينيونز',
      titleEn: 'Beyblade (3+1+Flash), Airblade & Wave Dashing',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تستطيع تنفيذ (3) + (1 بالإعصار) ثم Flash فوراً فوق العدو لتغيير مكان الضربة الدائرية وإسقاطه بالهواء فجأة.',
        'قبل ضغط (Ult) على خصم مرفوع، يمكنك ضرب (3)+(1) على منيون قريب لإضافة ضرر إضافي وشحنة جاهزة.',
        'احتفظ بمينيون خلفي غير مضروب بـ (3) ليكون مسار هروبك بعد التريد في اللين.'
      ],
      tipsEn: [
        'Buffer Skill 3 + Skill 1 (tornado) into Flash to surprise enemies with an instant circular knockup.',
        'Cast Skill 3 + Skill 1 on a nearby target right before Ult for bonus Airblade damage.',
        'Always leave one backline minion unmarked by Skill 3 as your retreat dash.'
      ],
      summaryAr: 'إتقان الاندفاع بالمهارة (3) عبر المينيونز يجعل الإمساك بك مستحيلاً.',
      summaryEn: 'Disciplined Skill 3 wave pathing gives you safe trades and an immediate exit.'
    }
  },
  Zed: {
    lol: {
      titleAr: 'تريكات الظلال: مثلث WEQ وتبديل الظل الآمن',
      titleEn: 'WEQ Triangle Combo & Instant R Snap-Back',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اضرب W للأمام ثم E فوراً (تبطئ الخصم في نفس اللحظة) ثم Q من الزاويتين ليصعب تفادي النجمتين.',
        'عند الدخول بـ R، ضع W في اتجاه الهروب قبل أن تضغط R أو فور الظهور ليكون لديك ظل آمن ترجع له بضغطة W.',
        'إذا ضربت نفس الهدف بـ E من ظلّين مختلفين تقلل كولداون W بشكل كبير وتستمر في القتال.'
      ],
      tipsEn: [
        'Cast W -> E -> Q rapidly: E slows immediately from the shadow, guaranteeing double Shuriken hits.',
        'Drop W in a safe angle before or right after R so you always have an instant escape swap.',
        'Hitting enemies with E reduces W cooldown, letting you chain multiple shadow rotations.'
      ],
      summaryAr: 'إصابة نجمتين أو ثلاث من Q بعد R هي ما يفصل بين قتل مضمون وهروب الخصم.',
      summaryEn: 'Landing multi-Shuriken Qs during the Death Mark window is the key to guaranteed kills.'
    },
    wr: {
      titleAr: 'تريكات الظلال: بوك (2)+(3)+(1) وتبديل الظل',
      titleEn: 'Shadow Poke (2+3+1) & Safe Ult Swaps',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'في اللين: ارمِ الظل (2) ثم فعّل (3) للتبطيء الفوري واضرب النجمتين بـ (1) لضمان تفعيل Electrocute.',
        'عند تفعيل (Ult)، اترك ظل (2) في الخلف أو بزاوية جانبية لتعود إليه فوراً بعد وضع علامة الموت.',
        'اضرب خصماً دمه أقل من 50% بضربة عادية واحدة لتفعيل ضرر الـ Passive السحري وإنهاء القتل.'
      ],
      tipsEn: [
        'Poke with Skill 2 -> Skill 3 (instant slow) -> double Skill 1 to proc Electrocute cleanly.',
        'Place Skill 2 safely before/during Ult so you can swap out immediately after stacking mark damage.',
        'Always weave one auto attack below 50% HP to trigger your Passive magic execute.'
      ],
      summaryAr: 'ضربة عادية واحدة مع علامة الـ Passive تنهي الخصم بعد انفجار Ult.',
      summaryEn: 'One Passive-empowered auto attack secures kills right as Death Mark pops.'
    }
  },
  Lux: {
    lol: {
      titleAr: 'تريكات التثبيت: E قبل Q وتفعيل الـ Passive بالـ R',
      titleEn: 'E Slow into Q Root & Ult Passive Detonation',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'ارمِ E أولاً ولا تفجرها فوراً؛ التبطيء يجبر الخصم على المشي ببطء فيسهل إصابة Q بعدها مباشرة.',
        'ألتميت R يفجر علامة الـ Passive ويجددها تلقائياً — فجّر الـ Passive بضربة عادية إذا كان الخصم قريباً لرفع الضرر.',
        'في الدرع W، تحرك نحو حليفك أثناء عودة العصا لتمنحه الدرع مرتين بسرعة.'
      ],
      tipsEn: [
        'Hold E on the ground to slow enemies first, making Q root nearly impossible to dodge.',
        'Final Spark (R) automatically detonates and reapplies your Passive mark for massive burst.',
        'Move toward teammates as your W wand returns to double-shield them faster.'
      ],
      summaryAr: 'تبطيء E أولاً يضاعف نسبة نجاح Q في اللين والتيم فايت.',
      summaryEn: 'Using E’s slow zone before throwing Q dramatically increases your root accuracy.'
    },
    wr: {
      titleAr: 'تريكات التثبيت: اختراق المينيونز بـ (1) والألتميت العالمي',
      titleEn: 'Minion-Bypass Skill 1 & Global Ult Snipes',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'في وايلد ريفت، المهارة (1) تمر عبر المينيونز وتثبت الأبطال مباشرة — استغل ذلك لمفاجأة الخصم خلف الموجه.',
        'استخدم (3) للتبطيء والكشف داخل الأعشاب قبل التقدم، ثم أطلق (1) + (Ult) فوراً عند التثبيت.',
        'تستطيع قنص الأهداف (Dragon/Baron) أو خطف القتلات في اللينات البعيدة بمدى (Ult) العالمي.'
      ],
      tipsEn: [
        'In Wild Rift, Skill 1 passes through minions to snare champions — catch enemies hiding behind waves.',
        'Scout bushes with Skill 3’s vision and slow before chaining Skill 1 into Ult.',
        'Watch side lanes and objectives to snipe low-HP targets with your global Ult.'
      ],
      summaryAr: 'المهارة (1) تخترق المينيونز في وايلد ريفت فلا تمنح خصمك أي أمان خلف الموجة.',
      summaryEn: 'Skill 1 passes straight through minions in Wild Rift, punishing careless positioning.'
    }
  },
  Darius: {
    lol: {
      titleAr: 'تريكات اللين: إلغاء أنيميشن W+Q والـ E+Flash',
      titleEn: 'W+Q Animation Cancel & 5-Stack Bleed Control',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب ضربة عادية ثم W (تبطئ وتضيف نزيفاً) واضغط Q فوراً لإلغاء أنيميشن W وضمان إصابة الحافة الخارجية (Sweetspot).',
        'عند جذب الخصم بـ E، هو يتعرض لـ Airborne قصير يمنعه من التحرك — اضغط Q فوراً أو ضربة + W.',
        'عند الوصول لـ 5 شحنات نزيف (Noxian Might)، كل ضربة أو Q تنقل الشحنات الكاملة لأي خصم جديد.'
      ],
      tipsEn: [
        'Auto -> W -> immediate Q cancels the W animation while the slow guarantees your outer Q heal.',
        'Use E’s brief pull stun to guarantee outer Q edge hits against mobile champions.',
        'Once Noxian Might (5 stacks) activates, spread full stacks onto new targets with a single hit.'
      ],
      summaryAr: 'تباطؤ W يضمن لك الحافة الخارجية لـ Q والشفاء الكامل في كل اشتباك.',
      summaryEn: 'Crippling Strike (W) slow guarantees the outer Decimate (Q) blade and full heal.'
    },
    wr: {
      titleAr: 'تريكات اللين: (2)+(1) وتفعيل شحنات النزيف الـ 5',
      titleEn: 'Skill 2 into Outer Skill 1 & 5-Stack Reset',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'اضرب ضربة عادية ثم فعّل (2) لتبطئ الخصم واضغط (1) فوراً لتأخذ الشفاء والضرر من الحافة الخارجية.',
        'احفظ السحب (3) لتعطيل اندفاعات الخصم أو لسحبه داخل مدى الحافة الخارجية لـ (1).',
        'اقتل أول هدف بـ (Ult) عند 5 شحنات نزيف لتحصل على Reset فوري وتدخل في الفريق كله بالضرر الحقيقي.'
      ],
      tipsEn: [
        'Auto -> Skill 2 -> immediate Skill 1 locks down the enemy for a guaranteed outer-edge heal.',
        'Hold Skill 3 to interrupt dashes or pull fleeing enemies back into Skill 1’s blade.',
        'Executing with Ult at 5 stacks resets Ult and grants massive bonus AD for the whole fight.'
      ],
      summaryAr: 'لا تضغط Ult قبل أن تصل لـ 5 شحنات نزيف أو تتأكد أنه سينفذ القتل ليعمل الـ Reset.',
      summaryEn: 'Save Ult for 5-stack execution so you trigger Noxian Might and keep resetting.'
    }
  },
  LeeSin: {
    lol: {
      titleAr: 'تريكات الجنجل: Insec Kick (Q2+Ward+W+R) و R+Flash',
      titleEn: 'Insec Kick, R+Flash Angle Redirect & Passive Weaving',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'R+Flash: اضغط R على الخصم ثم اضغط Flash فوراً خلفه أثناء الأنيميشن لتوجيه الركلة نحو فريقك بدون أي وقت رد فعل.',
        'اضرب ضربتين عاديتين بين كل مهارتين لتستفيد من سرعة الضرب واسترجاع الطاقة من الـ Passive.',
        'الركلة R تسبب ضرراً إضافياً لكل الأعداء الذين يمر بهم الهدف المركول — اركل التانك في خط الفريق الخلفي.'
      ],
      tipsEn: [
        'R+Flash: Press R then immediately Flash behind the target to redirect the kick angle with zero reaction window.',
        'Weave two autos between ability casts to maximize Passive attack speed and Energy return.',
        'Kick high-HP frontliners straight through enemy carries for massive bonus AoE knockup damage.'
      ],
      summaryAr: 'تنفيذ R ثم Flash أسرع وأضمن من وضع Warda في اللحظات الحرجة.',
      summaryEn: 'R-into-Flash is faster and harder to dodge than a ward-hop Insec in clutch fights.'
    },
    wr: {
      titleAr: 'تريكات الجنجل: اندفاع (2) الحر وركلة (Ult)+Flash',
      titleEn: 'Free Dash (2) Insec & Ult+Flash Redirect',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'في وايلد ريفت المهارة (2) تندفع مباشرة بدون الحاجة لـ Ward — استغلها للدخول خلف الخصم وركله بـ (Ult) نحو فريقك.',
        'اضغط (Ult) ثم Flash فوراً خلف الخصم لتغيير زاوية الركلة قبل أن يلمس الأرض.',
        'ارمِ (1) الثانية فقط بعد أن تصيب ضربتين عاديتين للاستفادة من الـ Execute (الضرر يزيد كلما قل دم الخصم).'
      ],
      tipsEn: [
        'Skill 2 dashes freely without wards in Wild Rift — hop behind targets to kick them into your team.',
        'Buffer Ult into Flash to instantly redirect your kick angle mid-animation.',
        'Hold the second cast of Skill 1 until you weave autos so its missing-HP execute hits harder.'
      ],
      summaryAr: 'ركلة (Ult) + Flash تحسم التيم فايت بسحب الكاري المعادي لوسط فريقك.',
      summaryEn: 'Ult-into-Flash wins teamfights by delivering the enemy carry straight to your team.'
    }
  },
  Jinx: {
    lol: {
      titleAr: 'تريكات الرامي: التبديل بين Minigun و Rockets والفخاخ E',
      titleEn: 'Q Weapon Swapping, Chompers Follow-up & Reset Snowball',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استعمل Minigun (3 ضربات) لبناء سرعة الضرب أو تدمير هدف واحد قريب، ثم بدّل لـ Rockets لضرب التيم فايت من مدى آمن.',
        'لا ترمِ فخاخ E عشوائياً؛ ضعها مباشرة تحت الخصم المثبت بـ CC من السبورت لإطالة الـ CC وقتله.',
        'فور أخذ أول Kill أو تدمير برج، فعّل سرعة الـ Passive (Get Excited!) للانقضاض أو إعادة التموضع فوراً.'
      ],
      tipsEn: [
        'Stack Minigun attack speed on frontliners or towers, then swap to Rockets for safe AoE range.',
        'Chain Flame Chompers (E) directly underneath teammate CC to lock enemies in place.',
        'Use Get Excited! takedown speed to either kite away or chase the entire fight.'
      ],
      summaryAr: 'التبديل الذكي بين الصواريخ والرشاش مع فخاخ المتابعة يصنع الفارق في كل فايت.',
      summaryEn: 'Smart Q swapping paired with CC-chained Chompers maximizes both safety and DPS.'
    },
    wr: {
      titleAr: 'تريكات الرامي: التبديل بـ (1) وقنص (Ult) العالمي',
      titleEn: 'Skill 1 Swap Discipline & Global Execute Ult',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'استعمل الرشاش في (1) لتسريع تدمير الأبراج وقتال 1v1، وبدّل للبازوكا في التيم فايت لضرب عدة خصوم بمدى طويل.',
        'ضع فخاخ (3) على مداخل الجنجل أو تحت قدم العدو بعد مهارة السبورت لمنع هروبه.',
        'صاروخ (Ult) يزداد ضرره كلما سافر لمسافة أبعد — استعمله لقنص الأعداء الهاربين بدم قليل.'
      ],
      tipsEn: [
        'Use Minigun for towers and 1v1 DPS, then switch to Rockets for safe long-range teamfight splash.',
        'Drop Skill 3 chompers directly onto CC’d targets or choke points to block escapes.',
        'Ult gains damage over travel distance — snipe low-HP recalls or contested objectives.'
      ],
      summaryAr: 'الـ Passive بعد أول Kill أو برج يحول Jinx لأسرع رامي في الجيم.',
      summaryEn: 'One takedown or tower resets your tempo via Get Excited! movement and attack speed.'
    }
  },
  Thresh: {
    lol: {
      titleAr: 'تريكات السبورت: الـ Flay العكسي و Lantern+Flash',
      titleEn: 'E-First Flay into Q, Lantern Plays & Dash Interrupts',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'لا تبدأ دائماً بـ Q؛ امشِ واضرب E (Flay) للخلف أولاً لتبطئ الخصم وتضمن إصابة Q بعدها بنسبة 100%.',
        'استخدم E بالاتجاه المعاكس لإلغاء قفزات الأعداء في الهواء (مثل Tristana W و Leona E و Zac E).',
        'ارمِ المصباح W لحليفك ثم اضغط Flash للأمام لتسحبه معك لمسافة مضاعفة.'
      ],
      tipsEn: [
        'Walk up and E (Flay) backward first — the slow guarantees an easy follow-up Hook (Q).',
        'Time Flay mid-air to cancel enemy dashes like Tristana, Leona, or Lee Sin.',
        'Toss Lantern (W) to a teammate then Flash forward to pull them across double the distance.'
      ],
      summaryAr: 'البدء بـ Flay ثم Hook أضمن بكثير من رمي Hook عشوائي من بعيد.',
      summaryEn: 'Leading with Flay into Hook is far more reliable than fishing with blind max-range hooks.'
    },
    wr: {
      titleAr: 'تريكات السبورت: السحب بـ (3) ثم (1) والمصباح المنقذ',
      titleEn: 'Skill 3 Flay into Hook & Clutch Lantern Saves',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'اقترب واضرب (3) للخلف لتبطيء الخصم أولاً، ثم اضرب (1) ليصعب تفاديه.',
        'المهارة (3) تعطل اندفاعات الخصوم مثل Leona و Tristana إذا ضغطتها في نفس لحظة دخولهم.',
        'ارمِ المصباح (2) خلف الرامي أو داخل عشب آمن قبل أن تبدأ الاشتباك ليتمكن من الهروب فوراً.'
      ],
      tipsEn: [
        'Lead with backward Skill 3 to slow targets before throwing Skill 1.',
        'Use Skill 3 reactively to cancel incoming dashes mid-flight.',
        'Drop Skill 2 Lantern behind your carry before engaging so they always have an escape.'
      ],
      summaryAr: 'إلغاء قفزات الخصم بـ (3) يحمي الرامي ويجعل الخصم هدفاً سهلاً.',
      summaryEn: 'Interrupting dashes with Skill 3 turns enemy engages into free picks.'
    }
  },
  Ezreal: {
    lol: {
      titleAr: 'تريكات الرامي: الضرب العادي بين المهارات و E لتفادي الـ CC',
      titleEn: 'Passive Auto Weaving & E Buffer Against CC',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'لا تكتفِ برمي Q من بعيد؛ ادخل بضربات عادية بين كل Q وW لتستغل سرعة الضرب الـ 50% من الـ Passive.',
        'إذا بدأت قفزة E في نفس لحظة إصابة خطاف Blitzcrank أو Thresh، سيكمل E الانتقال ويلغي السحب!',
        'اضغط W على البرج ثم Q أو ضربة عادية لتفجيرها وأخذ ذهب وسرعة تدمير عالية.'
      ],
      tipsEn: [
        'Always weave basic attacks between Q and W casts to maximize your 50% Passive attack speed.',
        'Buffer Arcane Shift (E) as hooks connect — the blink finishes after the cast time and breaks the pull.',
        'Attach W to towers and detonate it with an auto or Q for rapid siege damage.'
      ],
      summaryAr: 'استخدام E في لحظة تلقي الخطاف ينجيك من الموت المحقق.',
      summaryEn: 'Buffering E against hooks lets you blink out even after the hook lands.'
    },
    wr: {
      titleAr: 'تريكات الرامي: تفجير (2)+(1) وتقليل الكولداون',
      titleEn: 'Skill 2+1 Detonation & E Hook Buffering',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        'ارمِ (2) على البطل أو البرج ثم فجرها بـ (1) أو ضربة عادية لاسترجاع المانا ومضاعفة الضرر.',
        'كل إصابة بـ (1) تقلل كولداون جميع مهاراتك بما فيها (3) و(Ult) — استمر في رميها على المينيونز والوحوش أثناء الهروب.',
        'تستطيع تفعيل (3) لحظة وصول خطاف الخصم لتخرج من السحب بأمان.'
      ],
      tipsEn: [
        'Stick Skill 2 onto champions or towers and pop it with Skill 1 or an auto for burst and Mana refund.',
        'Keep hitting Skill 1 on minions or monsters while retreating to refresh Skill 3 and Ult faster.',
        'Buffer Skill 3 right before enemy hooks hit to blink out cleanly.'
      ],
      summaryAr: 'إصابة (1) باستمرار تمنحك هروباً أسرع بتقليل كولداون (3).',
      summaryEn: 'Consistent Skill 1 hits dramatically cut Skill 3 cooldown in skirmishes.'
    }
  },
  Vayne: {
    lol: {
      titleAr: 'تريكات المبارزة: الـ Condemn+Flash والاختفاء بـ R+Q',
      titleEn: 'E+Flash Wall Pin & R+Q Stealth Juking',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'E+Flash: اضغط E على الخصم ثم Flash فوراً للزاوية التي تجعله يرتطم بالجدار — هذا يغير زاوية الدفع بلا رد فعل.',
        'أثناء R، استخدم Q للتحرك بالعرض أو للخلف (وليس للأمام دائماً) واستفد من الاختفاء لثانية كاملة لإرباك الخصم.',
        'ضربة عادية -> Q (إعادة ضبط أنيميشن) -> E تفجر الـ 3 شحنات True Damage بسرعة هائلة في اللين.'
      ],
      tipsEn: [
        'E+Flash: Cast Condemn (E) then immediately Flash to change the knockback angle into a wall.',
        'During Final Hour (R), use Q stealth sideways or backward to break enemy target lock.',
        'Auto -> Q auto-reset -> E procs all 3 Silver Bolts stacks almost instantly for lane trades.'
      ],
      summaryAr: 'التحرك في غير المتوقع أثناء اختفاء R+Q هو سر نجاة Vayne في التيم فايت.',
      summaryEn: 'Unpredictable sideways R+Q stealth tumbles keep Vayne alive against divers.'
    },
    wr: {
      titleAr: 'تريكات المبارزة: تثبيت الجدار بـ (3)+Flash والاختفاء بـ (Ult)+(1)',
      titleEn: 'Skill 3+Flash Wall Stun & Ult Stealth Spacing',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        'تستطيع ضغط (3) ثم Flash فوراً لتغيير زاوية الدفع وإلصاق الخصم بأقرب جدار وإعطائه Stun مفاجئ.',
        'فعّل (2) النشطة في وايلد ريفت لرفع سرعة الضرب وأخذ شفاء إضافي أثناء المبارزات.',
        'مع (Ult)، تحرك بالعرض عند كل شقلبة (1) لتستغل ثانية الاختفاء في تفادي المهارات الموجهة.'
      ],
      tipsEn: [
        'Buffer Skill 3 into Flash to redirect the knockback into a surprise wall stun.',
        'Activate Skill 2 during duels for bonus attack speed and Silver Bolts sustain.',
        'Tumble sideways during Ult to maximize stealth evasion against skillshots.'
      ],
      summaryAr: 'تنفيذ (3) ثم Flash يصنع Stun مضموناً من زوايا لا يتوقعها الخصم.',
      summaryEn: 'Skill 3 into Flash creates guaranteed wall-stun angles out of nowhere.'
    }
  },
  Malphite: {
    lol: {
      titleAr: 'تريكات التانك: التحكم في درع الـ Passive و R على الـ Carries',
      titleEn: 'Passive Shield Trades & Patient Unstoppable Force (R)',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'لا تأخذ ضرراً مجانياً في آخر ثانية قبل تجدد درع الـ Passive؛ انتظر الدرع ثم ادخل التريد.',
        'لا تضغط R على التانك الأمامي — انتظر تجمّع الرامي والساحر معاً، أو استعمل الرؤية من الجنب (Flank).',
        'اضرب E فوراً بعد R لتقليل سرعة ضرب الرامي المعادي بنسبة ضخمة وتحييد ضرره.'
      ],
      tipsEn: [
        'Wait for your Passive Granite Shield to refresh before stepping up for lane trades.',
        'Hold R for enemy carries rather than solo-ulting the enemy tank.',
        'Cast E immediately after landing R to cripple enemy ADC attack speed.'
      ],
      summaryAr: 'وجود R معك يرهب الخصم — مجرد التهديد به يمنح فريقك مساحة مجانية.',
      summaryEn: 'Holding your R threat forces enemy carries to play far back, giving your team free space.'
    },
    wr: {
      titleAr: 'تريكات التانك: انتظار درع الـ Passive و R+Flash',
      titleEn: 'Passive Shield Pacing & Patient Ult Engages',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'تأكد من تجدد درعك الحجري (Passive) قبل أن تدخل في تبادل ضربات في اللين.',
        'استخدم (1) لسرقة سرعة حركة الخصم والهروب أو اللحاق به قبل أن تضغط (Ult).',
        'عند الهبوط بـ (Ult)، اضغط (3) فوراً لتقليل سرعة ضرب الرماة وتشتيت ضررهم.'
      ],
      tipsEn: [
        'Time lane trades around your Passive shield refresh for free HP advantages.',
        'Steal movement speed with Skill 1 to close distance or kite before committing Ult.',
        'Follow every Ult immediately with Skill 3 to cripple enemy attack speed.'
      ],
      summaryAr: 'ضرب (3) بعد (Ult) يقلل سرعة هجوم الرامي المعادي ويحسم القتال.',
      summaryEn: 'Casting Skill 3 right after Ult shuts down enemy Marksman DPS.'
    }
  }
};

const ALL_CURATED_MAP: Record<string, { lol: ChampionProTrick; wr?: ChampionProTrick }> = {
  ...CURATED_CHAMPION_TRICKS,
  ...EXTRA_CHAMPION_TRICKS,
  ...EXTRA_CHAMPION_TRICKS_2,
};

const ALL_CURATED_BY_LOWER = new Map<string, { lol: ChampionProTrick; wr?: ChampionProTrick }>(
  Object.entries(ALL_CURATED_MAP).map(([k, v]) => [k.toLowerCase(), v])
);

export function findCuratedChampionTrick(champId: string): { lol: ChampionProTrick; wr?: ChampionProTrick } | undefined {
  const cleanId = champId.replace(/[^a-zA-Z0-9]/g, '');
  return ALL_CURATED_MAP[cleanId] || ALL_CURATED_BY_LOWER.get(cleanId.toLowerCase());
}

export function getChampionTricks(
  champId: string,
  tags: string[],
  passiveName: string | undefined,
  spellNames: string[],
  game: 'lol-pc' | 'wild-rift',
  lang: 'ar' | 'en' | 'eg',
): ChampionProTrick[] {
  const curated = findCuratedChampionTrick(champId);
  if (curated && game !== 'wild-rift') return [curated.lol];
  // Wild Rift: use its own variant when it exists, otherwise fall through and
  // generate a Wild Rift trick from the Wild Rift kit instead of showing the
  // LoL PC trick on a Wild Rift page.
  if (curated?.wr) return [curated.wr];

  const primaryTag = tags[0] || 'Fighter';
  const s1 = spellNames[0] || (game === 'wild-rift' ? (lang !== 'en' ? 'المهارة 1' : 'Skill 1') : 'Q');
  const s2 = spellNames[1] || (game === 'wild-rift' ? (lang !== 'en' ? 'المهارة 2' : 'Skill 2') : 'W');
  const s3 = spellNames[2] || (game === 'wild-rift' ? (lang !== 'en' ? 'المهارة 3' : 'Skill 3') : 'E');
  const ult = spellNames[3] || (game === 'wild-rift' ? '4' : 'R');
  const pass = passiveName || (lang !== 'en' ? 'الـ Passive' : 'Passive');

  if (primaryTag === 'Marksman') {
    return [{
      titleAr: `تريكات ${champId} — استغلال (${pass}) والتموضع`,
      titleEn: `${champId} Spacing, (${pass}) Uptime & Target Focus`,
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        `اربط (${s1}) مع (${s2}) لتفعيل (${pass}) بأعلى كفاءة مع ضرب أقرب هدف آمن لك.`,
        'بين كل ضربة وأخرى تحرك خطوة للخلف أو بالعرض (Orb Walking) للحفاظ على أقصى مدى.',
        `احتفظ بـ (${s3}) أو (${ult}) للحظة اندفاع قتلة الخصم نحوك وليس كبداية عشوائية.`
      ],
      tipsEn: [
        `Pair (${s1}) and (${s2}) to maximize (${pass}) uptime while focusing the closest safe target.`,
        'Move between every auto-attack (Orb Walking) to maintain max spacing.',
        `Hold (${s3}) or (${ult}) defensively for incoming divers unless a kill is guaranteed.`
      ],
      summaryAr: `إبقاء ${champId} حياً 5 ثوانٍ إضافية بالـ (${s3}) يضاعف ضرر التيم فايت.`,
      summaryEn: `Staying alive 5 extra seconds with (${s3}) doubles ${champId}’s teamfight DPS.`
    }];
  }

  if (primaryTag === 'Mage') {
    return [{
      titleAr: 'تريكات المهارات والسيطرة على المسافة (Poke & Tether)',
      titleEn: 'Spell Spacing, Cooldown Discipline & Tether',
      level: 'متوسط',
      levelEn: 'Intermediate',
      tipsAr: [
        `ارمِ (${s1}) لحظة وقوف الخصم لضرب المينيون (Trading Stance) لتضمن الإصابة بدون خسارة مانا.`,
        `لا تصرف مهارة الحماية والـ CC (${s3}) وأنت غير متأكد من مكان جنجلر الخصم — احتفظ بها لإيقاف الـ Dive.`,
        `ادفع موجة الميد أولاً قبل التحرك لأي هدف أو استخدام (${ult}) من الضباب (Fog of War).`
      ],
      tipsEn: [
        `Cast (${s1}) right as enemies lock into last-hit animations for guaranteed poke.`,
        `Never waste your defensive CC (${s3}) when the enemy jungler is missing on the map.`,
        `Push wave first before roaming or casting (${ult}) from Fog of War.`
      ],
      summaryAr: 'الساحر بدون مهارة الـ CC يصبح هدفاً سهلاً — احتفظ بها لردع الدخول عليك.',
      summaryEn: 'Hold your primary CC cooldown until an enemy actually commits onto you.'
    }];
  }

  if (primaryTag === 'Assassin') {
    return [{
      titleAr: 'تريكات الدخول من الضباب وصيد الأهداف المنعزلة',
      titleEn: 'Flank Angles, Fog Pressure & Target Selection',
      level: 'احترافي',
      levelEn: 'Pro',
      tipsAr: [
        `استغل (${pass}) وتفوّقك الحركي للدخول من الجوانب (Flank) عبر الضباب بدل السير أمام التانكات مباشرةً.`,
        `انتظر صرف مهارات التثبيت والدروع لدى الخصم ثم نفّذ انفجار (${ult}) على الرامي أو الساحر.`,
        `احفظ مهارة الهروب (${s3}) أو خطوة تراجع للخروج فور قتل الهدف الرئيسي.`
      ],
      tipsEn: [
        `Pair (${pass}) with Fog of War flank angles instead of walking straight through frontline tanks.`,
        `Wait for enemy CC and shields to be spent before committing (${ult}) onto carries.`,
        `Keep (${s3}) or an escape route ready immediately after bursting your target.`
      ],
      summaryAr: 'الصبر في الضباب لثانيتين قبل الدخول يحولك من مجرد مقاتل لمفجر التيم فايت.',
      summaryEn: 'Waiting 2 seconds in Fog of War turns risky dives into clean assassinations.'
    }];
  }

  if (primaryTag === 'Support') {
    return [{
      titleAr: 'تريكات الحماية والرؤية والتموضع المتوازي',
      titleEn: 'Parallel Positioning, Vision Control & Peel',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        'تحرك في خط متوازٍ مع الرامي (Parallel Positioning) لكي تصنعا تهديداً مشتركاً ولا ينفرد بكما الخصم.',
        `استخدم (${s1}) و(${s3}) إما لبدء قتال مضمون أو لحماية راميك (Peel) فور دخول القتلة.`,
        'ضع الوردات في النهر وممرات الجنجل قبل ظهور التنين والبارون بـ 40 ثانية.'
      ],
      tipsEn: [
        'Maintain parallel positioning with your carry so every trade is a 2v1 or 2v2.',
        `Use (${s1}) and (${s3}) decisively to lock targets or peel divers off your carry.`,
        'Establish river and jungle vision 40 seconds prior to major objectives.'
      ],
      summaryAr: 'حماية اللاعب الأقوى في فريقك في منتصف ونهاية الجيم أهم من مطاردة الخصوم.',
      summaryEn: 'Peeling your strongest carry wins more late-game fights than chasing low-HP enemies.'
    }];
  }

  if (primaryTag === 'Tank') {
    return [{
      titleAr: 'تريكات فتح القتال وامتصاص المهارات (Frontline Control)',
      titleEn: 'Frontline Spacing, Engage Timing & Peel',
      level: 'أساسي',
      levelEn: 'Basic',
      tipsAr: [
        `قف أمام فريقك لتعطيه المساحة وتجذب مهارات الخصم مع تفعيل (${pass}) دون أن تنفصل عن مدى فريقك.`,
        `عند فتح القتال بـ (${ult}) أو (${s3}) تأكد أولاً أن فريقك جاهز وقريب لمتابعة الضرر.`,
        'إذا كان لدى الخصم قتلة يطاردون راميك، ارجع لحمايته بالـ CC بدل اللحاق بتانك الخصم.'
      ],
      tipsEn: [
        `Anchor the frontline with (${pass}) while staying within your carries\' follow-up range.`,
        `Check teammate positions before committing (${ult}) or (${s3}) so you never engage alone.`,
        'Pivot back to peel divers off your carry whenever enemy assassins flank.'
      ],
      summaryAr: 'المبادرة الذكية تتحقق عندما يكون فريقك في مدى الضرب، وليس عندما تكون بعيداً عنهم.',
      summaryEn: 'A great engage only works when your damage dealers are actually in range to follow up.'
    }];
  }

  // Fighter default
  return [{
    titleAr: 'تريكات الاشتباك وإدارة الـ Cooldown في اللين',
    titleEn: 'Duel Discipline, Wave Control & Skirmish Windows',
    level: 'متوسط',
    levelEn: 'Intermediate',
    tipsAr: [
      `ادمج ضرباتك العادية بين (${s1}) و(${s3}) لتعظيم الاستفادة من (${pass}) والفوز في القتالات الفردية.`,
      'لا تلاحق الخصم في الضباب بدون رؤية، بل استغل قوتك في دفع السايد لين وسحب خصمين نحوك (Split Push).',
      `تأكد من جاهزية (${ult}) قبل أي قتال 1v1 أو اشتباك حول الأهداف الكبيرة.`
    ],
    tipsEn: [
      `Weave basic attacks between (${s1}) and (${s3}) to maximize (${pass}) value in duels.`,
      'Apply side-lane Split Push pressure whenever Teleport or team vision is available.',
      `Track your (${ult}) cooldown before forcing 1v1s or objective skirmishes.`
    ],
    summaryAr: 'الضغط الذكي على السايد لين يجبر الخصم على التشتت ويمنح فريقك أهدافاً مجانية.',
    summaryEn: 'Disciplined side-lane pressure forces enemies to split and opens free objectives.'
  }];
}
