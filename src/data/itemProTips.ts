// Concise, practical per-item gameplay tips ("تريكة:") for LoL PC & Wild Rift Items Encyclopedia.

export interface ItemProTip {
  ar: string;
  en: string;
}

export const ITEM_PRO_TIPS: Record<string, ItemProTip> = {
  // --- AD / Crit / Marksman ---
  'infinityedge': {
    ar: 'تضاعف ضرر الضربات الحرجة (Crit) بتاعتك — أساسية لكل الرماة.',
    en: 'Amplifies your Critical Strike damage — core spike for marksmen.',
  },
  'thecollector': {
    ar: 'تعدم أي خصم تحت 5% صحة فوراً وتمنحك ذهباً إضافياً للـ Snowball.',
    en: 'Executes targets under 5% HP and grants bonus gold on kills.',
  },
  'lorddominiksregard': {
    ar: 'قاهرة التانكات! تخترق الدروع وتضاعف ضررك ضد أصحاب الصحة العالية.',
    en: 'Shreds heavy Armor and boosts damage against high-HP tanks.',
  },
  'lorddominiksregards': {
    ar: 'قاهرة التانكات! تخترق الدروع وتضاعف ضررك ضد أصحاب الصحة العالية.',
    en: 'Shreds heavy Armor and boosts damage against high-HP tanks.',
  },
  'mortalreminder': {
    ar: 'تخترق الدروع وتمنع الشفاء (Anti-Heal) ضد Soraka وAatrox وWarwick.',
    en: 'Armor Pen + Grievous Wounds — must-buy against heavy healing.',
  },
  'bladeoftheruinedking': {
    ar: 'قاهرة التانكات! تضرب بنسبة من دم الخصم مع سرقة حياة وإبطاء.',
    en: 'Deals % current-HP damage on hit with lifesteal and a slow.',
  },
  'zhonyashourglass': {
    ar: 'تجمدك 2.5 ثانية بدون ضرر لتفادي الألتميتات القاتلة مثل Zed وLux.',
    en: '2.5s Stasis invulnerability dodges lethal ults and buys time.',
  },
  'rabadonsdeathcap': {
    ar: 'تضاعف القوى السحرية (AP) بنسبة ضخمة لتفجير الأعداء في نص ونهاية الجيم.',
    en: 'Massive % AP multiplier that spikes late-game magic burst.',
  },
  'ludensecho': {
    ar: 'تضيف انفجار سحري إضافي على مهارتك لتنظيف الموجات والـ Poke.',
    en: 'Burst splash proc on abilities for strong poke and waveclear.',
  },
  'krakenslayer': {
    ar: 'كل ثالث ضربة تضرب ضرراً إضافياً ضخماً — ممتازة لأبطال سرعة الهجوم في القتالات الطويلة.',
    en: 'Every 3rd attack bursts extra damage; ideal for fast auto-attackers.',
  },
  'bloodthirster': {
    ar: 'تمنحك سرقة حياة عالية ودرع إضافي يحميك في التيم فايت ويبقيك حياً لفترة أطول.',
    en: 'High lifesteal and overheal/safety sustain to survive burst in teamfights.',
  },
  'immortalshieldbow': {
    ar: 'تفتح درع إنقاذ تلقائي عندما تهبط صحتك للخطر — ممتازة ضد القتلة والـ Burst.',
    en: 'Lifeline shield saves you from assassin burst when dropping low.',
  },
  'runaanshurricane': {
    ar: 'تضرب 3 أهداف في نفس الوقت وتسرّع الفارم جداً — مثالية لـ Jinx وTwitch وAshe.',
    en: 'Fires bolts at 3 targets at once — insane waveclear and teamfight AoE on Jinx/Twitch.',
  },
  'rapidfirecannon': {
    ar: 'تطوّل مدى ضربتك المشحونة لتصطاد الخصم من مسافة آمنة دون الاقتراب من الخطر.',
    en: 'Extends attack range on energized shots for safe poke and picks.',
  },
  'phantomdancer': {
    ar: 'تعطيك سرعة هجوم وحركة رهيبة مع تجاهل التصادم لتتحرك وتعمل Kite بسهولة.',
    en: 'Huge Attack Speed + Move Speed + Ghosting for effortless kiting.',
  },
  'statikkshiv': {
    ar: 'تطلق برقاً يضرب عدة أهداف مع الضربة — تسرّع تنظيف المينيونز والفارم بشكل رهيب.',
    en: 'Chain lightning bounces across waves for ultra-fast farming and push.',
  },
  'stormrazor': {
    ar: 'ضربتك المشحونة تبطئ الخصم وتمنحك سرعة حركة فورية للملاحقة أو الهروب.',
    en: 'Energized shot slows enemies and bursts Move Speed for easy kiting.',
  },
  'essencereaver': {
    ar: 'تستعيد مانا مع كل ضربة وتقوّي الضربة بعد المهارة — أساسية لـ Lucian وXayah وSmolder.',
    en: 'Solves Mana issues and amplifies Spellblade/Ability-weaving carries.',
  },
  'navoriquickblades': {
    ar: 'كل ضربة عادية تقلل كولداون مهاراتك! تخلي Lucian وXayah وTryndamere يضربوا مهارات بلا توقف.',
    en: 'Critical strikes refund ability cooldowns for nonstop spell weaving.',
  },
  'guinsoosrageblade': {
    ar: 'تضاعف تأثيرات الـ On-Hit كل عدة ضربات — عمود أساسي لبيلدات Vayne وVarus وMaster Yi.',
    en: 'Applies on-hit effects twice; core engine for Vayne, Varus, and Yi.',
  },
  'terminus': {
    ar: 'تعطيك اختراق دروع وسحر معاً بالإضافة لدروع ومقاومة تتراكم أثناء القتال الطويل.',
    en: 'Dual Armor/Magic Pen plus stacking resistances during extended fights.',
  },
  'yuntalwildarrows': {
    ar: 'تزود نسبة الكريت وسرعة الهجوم تدريجياً مع الضربات — بداية قوية جداً لأبطال الكريت.',
    en: 'Ramps up Attack Speed and Crit chance rapidly in lane and skirmishes.',
  },
  'hexopticsc44': {
    ar: 'ترفع مدى الهجوم وتضاعف الضرر ضد الأهداف البعيدة — خيار قوي لـ Jinx وCaitlyn وSenna.',
    en: 'Boosts attack range and damage at distance for long-range marksmen.',
  },
  'galeforce': {
    ar: 'تمنحك Dash إضافي لخطف قتلة أو تفادي مهارة قاتلة في اللحظة الحاسمة.',
    en: 'Active dash lets immobile carries dodge lethal skillshots or finish kills.',
  },
  // --- AD Fighter / Assassin ---
  'trinityforce': {
    ar: 'تجمع كل شيء: صحة، سرعة هجوم، وضربة Spellblade مدمرة بعد كل مهارة لـ Camille وJax وIrelia.',
    en: 'All-in-one Spellblade core after every ability cast on Camille, Jax, and Vi.',
  },
  'blackcleaver': {
    ar: 'تكسر دروع الخصم بنسبة كبيرة مع كل ضربة وتفيد فريقك كله ضد الأهداف المدرعة.',
    en: 'Shreds up to 24–30% enemy Armor for your whole team while giving HP & haste.',
  },
  'eclipse': {
    ar: 'ضربتين سريعتين تعطيانك درع وضرر % من صحة الخصم — أقوى أداة للتريدات القصيرة.',
    en: 'Two quick hits grant a shield and %HP burst for winning short lane trades.',
  },
  'sunderedsky': {
    ar: 'أول ضربة على كل بطل بتضرب Crit وتعالجك! تجعل الفايتر شبه غير قابل للقتل في التيم فايت.',
    en: 'First hit on each champion guaranteed crits and heals — insane teamfight sustain.',
  },
  'deathsdance': {
    ar: 'تؤجل 30% من الضرر وتلغيه وتمسحه مع كل قتلة أو مساعدة — ضرورية في الفايتات المتلاحمة.',
    en: 'Delays burst damage into a bleed and cleanses it on takedowns.',
  },
  'steraksgage': {
    ar: 'تفتح درعاً عملاقاً ينقذك من الـ Burst عندما تتلقى ضرراً كبيراً وسط فريق العدو.',
    en: 'Massive Lifeline shield pops when diving into 5 enemies.',
  },
  'titanichydra': {
    ar: 'تحوّل صحتك العالية لضرر AD وتمنحك ضربة Reset للـ AA مع تنظيف سريع للموجات.',
    en: 'Converts bonus HP into AD and offers an AA-reset cleave for waveclear.',
  },
  'ravenoushydra': {
    ar: 'تضرب دائرة ضرر حولك مع Lifesteal عالي جداً لتنظيف المينيونز واستعادة الصحة.',
    en: 'Heavy AoE lifesteal cleave for pushing waves and sustaining in fights.',
  },
  'profanehydra': {
    ar: 'تنفيذ AoE مدمر للقتلة على الأهداف تحت 50% صحة مع تنظيف خارق للغابة والمسار.',
    en: 'Lethality AoE active deals huge execute damage below 50% HP.',
  },
  'stridebreaker': {
    ar: 'تبطئ الخصوم حولك وتمنحك سرعة حركة لتمنعهم من الهرب مثل Darius وSett وAatrox.',
    en: 'AoE slow + speed burst prevents enemies from kiting juggernauts.',
  },
  'goredrinker': {
    ar: 'تعالجك بنسبة كبيرة حسب عدد الأعداء حولك عند الضغط عليها — تقلب موازين الفايت القريب.',
    en: 'Active slash heals massively based on nearby enemy champions hit.',
  },
  'spearofshojin': {
    ar: 'تقلل كولداون مهاراتك الأساسية وترفع ضررها كلما طالت المعركة.',
    en: 'Amplifies basic ability damage and haste for spell-spamming bruisers.',
  },
  'guardianangel': {
    ar: 'تعطيك حياة ثانية عند الموت! اشترِها قبل فايت البارون أو التنين الحاسم.',
    en: 'Revives you on death — essential 4th/5th slot before game-deciding objectives.',
  },
  'mawofmalmortius': {
    ar: 'أفضل درع ضد الماجيك بيرست! يفتح درع سحر وOmnivamp عندما يضربك Mage بقوة.',
    en: 'Saves AD champs from AP burst with a magic shield + omnivamp.',
  },
  'youmuusghostblade': {
    ar: 'تعطيك سرعة حركة خارقة للـ Roam والوصول للفايتات قبل الخصم مع اختراق دروع.',
    en: 'Unmatched roaming speed + Lethality for catching targets out of position.',
  },
  'duskbladeofdraktharr': {
    ar: 'تقوّي أول ضربة بعد الاختفاء وتمنحك أماناً/تصفير بعد القتل في التيم فايت.',
    en: 'Bursts squishies out of stealth/untargetability on takedowns.',
  },
  'edgeofnight': {
    ar: 'تمنحك درع صد مهارة (Spell Shield) يحميك من أول CC مثل قوس Ashe أو Q Lux.',
    en: 'Spell shield blocks the first enemy CC spell when engaging.',
  },
  'serpentsfang': {
    ar: 'تحطم الدروع البيضاء بنسبة ضخمة! اشترِها فوراً ضد Lulu وJanna وKarma وSett.',
    en: 'Halves enemy shields — hard counter to enchanters and shield comps.',
  },
  'seryldasgrudge': {
    ar: 'تجعل كل مهاراتك تبطئ الخصم مع اختراق دروع عالي — مثالية لـ Jayce وZed وAatrox.',
    en: 'Armor Pen + every ability slows enemies, making escape impossible.',
  },
  'chempunkchainsword': {
    ar: 'تطبق مضاد الشفاء (Grievous Wounds) مع صحة وهجوم — حل عملي للمقاتلين ضد الهيل.',
    en: 'Bruiser anti-heal option with HP and Ability Haste.',
  },
  'hullbreaker': {
    ar: 'تقوّي المينيونز وتفجر الأبراج بسرعة جنونية عندما تدفع المسار وحدك (الدفع المنفرد / Split Push).',
    en: 'Turns split-pushers into unstoppable tower-melting threats.',
  },
  'overlordsbloodmail': {
    ar: 'تحوّل صحتك العالية إلى هجوم AD ضخم — كلما نقص دمك زاد ضررك أكثر!',
    en: 'Converts bonus HP into AD and ramps up damage at low health.',
  },
  // --- AP / Mages / Assassins ---
  'voidstaff': {
    ar: 'تخترق مقاومة السحر بنسبة عالية — ضرورية عندما يبدأ الخصوم ببناء Magic Resist.',
    en: 'High % Magic Pen to keep bursting tanks and MR stackers.',
  },
  'cryptbloom': {
    ar: 'تخترق مقاومة السحر وتنشر حلقة شفاء لفريقك عند كل قتلة أو مساعدة!',
    en: 'Magic Pen plus an AoE heal nova for your team on takedowns.',
  },
  'blackfiretorch': {
    ar: 'تحرق الأعداء بمرور الوقت وتزيد قوتك السحرية مع كل هدف محترق في الفايت.',
    en: 'DoT burn that stacks bonus AP per burning enemy champion.',
  },
  'liandrystorment': {
    ar: 'حرق مستمر بنسبة من صحة الخصم القصوى — قاهرة التانكات لكل الـ Mages.',
    en: '% max-HP burn melts frontline tanks over sustained fights.',
  },
  'riftmaker': {
    ar: 'تمنحك Omnivamp وضرراً حقيقياً متصاعداً كلما طال القتال — أساسية لـ Gwen وMordekaiser وSylas.',
    en: 'Ramping damage + true damage + omnivamp for AP bruisers.',
  },
  'lichbane': {
    ar: 'تجعل ضربتك التالية بعد أي مهارة تنفجر بضرر سحري عالي — عمود أساسي لـ Sylas وFizz وEkko.',
    en: 'Empowers your next basic attack after any skill — core on Sylas, Fizz, and Ekko.',
  },
  'infinityorb': {
    ar: 'مهاراتك تضرب Crit سحري على الخصوم أصحاب الصحة المنخفضة لتأكيد الإقصاء.',
    en: 'Abilities critically strike low-HP enemies for guaranteed finishes.',
  },
  'stormsurge': {
    ar: 'عند إلحاق ضرر سريع بخصم تنفجر صاعقة رعد تكمّل عليه وتمنحك سرعة حركة.',
    en: 'Lightning burst triggers after heavy combo damage for instant assassin kills.',
  },
  'shadowflame': {
    ar: 'تضرب Crit سحري على الأعداء تحت 40% صحة — تدمّر أي هدف هش في لحظة.',
    en: 'Magic damage crits low-HP targets for devastating burst.',
  },
  'nashorstooth': {
    ar: 'تعطيك سرعة هجوم عالية مع ضرر سحري على كل ضربة — أساسية لـ Kayle وAzir وDiana وGwen.',
    en: 'Attack Speed + AP on-hit synergy for Kayle, Azir, Diana, and Gwen.',
  },
  'morellonomicon': {
    ar: 'تطبق مضاد الشفاء السحري (Grievous Wounds) على كل من تصيبه مهاراتك.',
    en: 'Applies Grievous Wounds with magic damage vs healing comps.',
  },
  'bansheesveil': {
    ar: 'تمنحك درع صد مهارة (Spell Shield) يحميك من أول Hook أو Stun قاتل.',
    en: 'Spell shield absorbs the first enemy ability/CC before engaging.',
  },
  'cosmicdrive': {
    ar: 'تسريع مهارات ضخم مع سرعة حركة متواصلة أثناء القتال لتسهيل الـ Kite والدوران.',
    en: 'Heavy Ability Haste + Move Speed on ability hits for nonstop kiting.',
  },
  'rylaiscrystalscepter': {
    ar: 'تجعل كل مهاراتك تبطئ الأعداء تلقائياً — ممتازة لـ Morgana وBrand وZyra.',
    en: 'Every ability slows enemies, locking them inside AoE zones.',
  },
  'rodofages': {
    ar: 'تكبر قوتها مع مرور الدقائق وتمنحك صحة ومانا وقوة سحر مجانية للـ Late Game.',
    en: 'Scales over time with free HP, Mana, and AP for scaling mages.',
  },
  'seraphsembrace': {
    ar: 'تعطيك مخزون مانا هائل وتفتح درع أمان كبير عندما تنخفض صحتك.',
    en: 'Massive Mana pool + Lifeline shield for Kassadin, Ryze, and Cassiopeia.',
  },
  'malignance': {
    ar: 'تقلل كولداون الألتميت وتحرق الأرض تحت الأعداء عند استخدام R.',
    en: 'Ultimate Haste + burning hatefog zone on Ultimate hits.',
  },
  'horizonfocus': {
    ar: 'تكشف الأعداء وتضخم ضررك ضدهم عند إصابتهم من مدى بعيد أو بالـ CC.',
    en: 'Reveals and amplifies damage against targets hit from long range or immobilized.',
  },
  'oceanidstrident': {
    ar: 'مضاد الدروع السحري! تقلص كل الدروع البيضاء التي يحصل عليها الخصم عند ضربه بالمهارات.',
    en: 'AP shield-breaker — cuts enemy shields down with magic damage.',
  },
  'hextechrocketbelt': {
    ar: 'تمنحك Dash أمامي مع صواريخ سحرية — ممتازة لدخول التيم فايت مع Kennen وFiddlesticks.',
    en: 'Forward dash + missile burst for gap-closing engages.',
  },
  // --- Tanks & Supports ---
  'heartsteel': {
    ar: 'اضرب البطل عند اكتمال الشحنة لتاخد صحة دائمة للأبد وتتحول لعملاق لا يموت!',
    en: 'Proc charged hits on champions to stack permanent bonus HP all game.',
  },
  'sunfireaegis': {
    ar: 'تحرق كل من حولك باستمرار أثناء القتال وتسرع تنظيف المينيونز والوحوش.',
    en: 'Continuous AoE burn aura in close-range fights and waveclear.',
  },
  'hollowradiance': {
    ar: 'نسخة Sunfire بمقاومة سحر! تنفجر الموجة عند قتل المينيونز لتنظيف سريع ضد الماجيك.',
    en: 'MR-focused Sunfire waveclear aura that explodes minions on death.',
  },
  'thornmail': {
    ar: 'تعكس ضرراً سحرياً على المهاجم وتطبق مضاد الشفاء ضد الرماة والفايترز.',
    en: 'Reflects damage back at attackers and applies Grievous Wounds.',
  },
  'frozenheart': {
    ar: 'تبطئ سرعة هجوم الأعداء القريبين تلقائياً — أقوى كاونتر ضد الـ ADCs مثل Jinx وVayne.',
    en: 'Passive aura slows nearby enemy Attack Speed — hard counter to ADCs.',
  },
  'randuinsomen': {
    ar: 'تقلل ضرر الضربات الحرجة (Crit) بشكل كبير! ضرورية ضد Yasuo وYone وJinx.',
    en: 'Reduces incoming Critical Strike damage — best defense vs Crit carries.',
  },
  'forceofnature': {
    ar: 'تمنحك سرعة حركة ومقاومة سحر ضخمة عند تلقي ضربات سحرية متتالية.',
    en: 'Grants massive MR and Move Speed when soaking sustained magic damage.',
  },
  'spiritvisage': {
    ar: 'تزيد كل الشفاء والدروع التي تحصل عليها بنسبة 25% — مثالية لـ Aatrox وMundo وWarwick.',
    en: 'Amplifies all healing and shielding received by 25%.',
  },
  'warmogsarmor': {
    ar: 'تملأ دمك بسرعة خارقة بمجرد الخروج من القتال لتبقى في الخريطة بدون الرجوع للبيز!',
    en: 'Rapidly regenerates health out of combat for infinite map pressure.',
  },
  'iceborngauntlet': {
    ar: 'تنشئ منطقة جليد تبطئ الأعداء بعد كل مهارة وتمنحك دروعاً عالية للصمود.',
    en: 'Creates an AoE slow field after abilities while boosting Armor.',
  },
  'amaranthstwinguard': {
    ar: 'تضاعف دروعك ومقاومة السحر وتكبر حجمك أثناء القتال الطويل — وحش الصمود في وايلد ريفت.',
    en: 'Stacks massive bonus Armor, MR, and Tenacity during extended fights.',
  },
  'unendingdespair': {
    ar: 'تشفط صحة من الأعداء حولك كل عدة ثوانٍ لتبقي التانك حياً وسط 5 أعداء.',
    en: 'Periodically drains HP from nearby champions to sustain frontliners.',
  },
  'zekesconvergence': {
    ar: 'عند استخدام الألتميت تفتح عاصفة حولك تبطئ الأعداء وتحرقهم لحماية الـ Carry.',
    en: 'Casting Ultimate triggers a slowing burn storm around you.',
  },
  'gargoylestoneplate': {
    ar: 'تفتح درعاً ضخماً يتضاعف كلما زاد عدد الأعداء حولك عند بدء التيم فايت.',
    en: 'Grants a huge shield that scales with nearby enemy champions.',
  },
  'ardentcenser': {
    ar: 'كل درع أو شفاء تعطيه للـ Carry يرفع سرعة ضرباته ويضيف ضرراً سحرياً لهجماته.',
    en: 'Shielding/healing allies grants them Attack Speed and on-hit magic damage.',
  },
  'staffofflowingwaters': {
    ar: 'كل درع أو شفاء تمنحه لحليف يعطيه سرعة مهارات وقوة سحر إضافية له ولك.',
    en: 'Buffs both you and healed/shielded allies with Ability Power and Haste.',
  },
  'redemption': {
    ar: 'تسقط شعاع شفاء ضخم على مساحة واسعة يعالج فريقك كله ويضر الخصوم حتى لو متّ!',
    en: 'Long-range AoE heal beam turns teamfights and can be cast while dead.',
  },
  'locketoftheironsolari': {
    ar: 'تفتح درعاً جماعياً لكل فريقك في لحظة لصد انفجار الألتميتات الجماعية.',
    en: 'Instant AoE team shield to counter enemy burst combos.',
  },
  'mikaelsblessing': {
    ar: 'تفك الـ Stun والـ CC عن الـ Carry فوراً وتمنحه شفاءً — تنقذ المباريات في ثانية!',
    en: 'Cleanses crowd control off your carry and heals them instantly.',
  },
  'imperialmandate': {
    ar: 'توسم الخصم عند إبطائه أو شلّه لينفجر بضرر إضافي بمجرد أن يضربه حليفك.',
    en: 'Marks CC’d enemies so allies detonate them for bonus burst damage.',
  },
  'echoesofhelia': {
    ar: 'تخزن شحنات عند ضرب الخصوم وتفرغها تلقائياً كشفاء وضرر مع كل دعم لحليفك.',
    en: 'Converts poke stacks into extra healing and damage when shielding allies.',
  },
  'harmonicecho': {
    ar: 'بعد عدة خطوات أو مهارات، علاجك أو درعك القادم يقفز لعدة حلفاء في نفس الوقت.',
    en: 'Empowers your next heal or shield to bounce across nearby allies.',
  },
  // --- Boots & Tier 3 ---
  'platedsteelcaps': {
    ar: 'تقلل ضرر الهجمات العادية بنسبة ملموسة — أفضل دفاع مبكر ضد أبطال الـ AD والـ ADC.',
    en: 'Cuts incoming basic-attack damage — top early defense vs AD comps.',
  },
  'mercurystreads': {
    ar: 'تمنحك Tenacity لتقليل مدة الـ Stun والـ CC مع مقاومة سحر ضرورية.',
    en: 'Tenacity + Magic Resist reduces crowd control duration dramatically.',
  },
  'berserkersgreaves': {
    ar: 'أفضل حذاء سرعة هجوم للرماة لرفع الـ DPS والـ Kite من بداية الجيم.',
    en: 'Best early Attack Speed spike for Marksmen and auto-attackers.',
  },
  'ionianbootsoflucidity': {
    ar: 'تقلل كولداون المهارات والتعاويذ (Flash / Ignite) بسعر رخيص جداً.',
    en: 'Cheap Ability Haste + Summoner Spell Haste for spellcasters & supports.',
  },
  'bootsofmana': {
    ar: 'اختراق سحري + استعادة مانا تجعل ضرر المهارات في بداية الجيم أخطر بوضوح.',
    en: 'Magic Pen + Mana Regen gives mages strong early lane pressure.',
  },
  'gluttonousgreaves': {
    ar: 'تمنحك Omnivamp وهجوماً لتستعيد صحتك من المينيونز والقتالات المستمرة.',
    en: 'Omnivamp + AD keeps fighters and carries healthy through trades.',
  },
  'bootsofdynamism': {
    ar: 'تمنحك هجوماً واختراق دروع سريع للقتلة في بداية الجيم.',
    en: 'Flat Armor Pen + AD powers up early assassin roams.',
  },
  'spellslingersshoes': {
    ar: 'ترقية حذاء المانا (Tier 3) ترفع الاختراق السحري بنسبة إضافية لقوة هائلة في التيم فايت.',
    en: 'Tier 3 upgrade from Boots of Mana with % Magic Penetration.',
  },
  'armoredadvance': {
    ar: 'ترقية حذاء الدروع (Tier 3) تمنحك درع صد ضرر فيزيائي عند تلقي الهجمات.',
    en: 'Tier 3 Plated Steelcaps upgrade granting a physical damage shield.',
  },
  'chainlacedcrushers': {
    ar: 'ترقية ميركوري (Tier 3) تضيف درع مقاومة سحر يحميك من انفجار الـ Mages.',
    en: 'Tier 3 Mercury’s Treads upgrade with a reactive magic shield.',
  },
  'gunmetalgreaves': {
    ar: 'ترقية الهائج (Tier 3) تضيف سرعة هجوم أعلى وسرقة حياة للسيطرة في Late Game.',
    en: 'Tier 3 Berserker’s upgrade boosting Attack Speed and Lifesteal.',
  },
  'crimsonlucidity': {
    ar: 'ترقية أيونيا (Tier 3) ترفع تسريع المهارات واستعادة المانا لتكرار المهارات بلا توقف.',
    en: 'Tier 3 Ionian upgrade maximizing Ability Haste and Mana Regen.',
  },
  'immortaltreads': {
    ar: 'ترقية أحذية الشره (Tier 3) تعزز الصمود والاستمرارية بالـ Omnivamp والهجوم.',
    en: 'Tier 3 Gluttonous Greaves upgrade for sustained bruiser fighting.',
  },
  'armorcrusherboots': {
    ar: 'ترقية الديناميكية (Tier 3) تضيف اختراق دروع % إضافي لاختراق الأهداف المدرعة.',
    en: 'Tier 3 Dynamism upgrade adding % Armor Pen for burst finishers.',
  },
  // --- Additional LoL PC 16.24 & Wild Rift 7.3h Items ---
  'sorcerersshoes': {
    ar: 'حذاء الاختراق السحري الأساسي! يضاعف ضرر المهارات في بداية ومنتصف الجيم ضد الأعداء الهشين.',
    en: 'Core Magic Pen boots spiking mage and AP assassin burst early.',
  },
  'bootsofswiftness': {
    ar: 'أسرع حذاء للحركة ومقاومة الإبطاء — مثالي لـ Jhin وBard وSenna وHecarim.',
    en: 'Highest base Move Speed + Slow Resist for Jhin, Bard, Senna, and Hecarim.',
  },
  'symbioticsoles': {
    ar: 'يمنحك Recall سريع جداً ويتطور إلى Synchronized Souls لحركة خارقة في الخريطة.',
    en: 'Empowered fast Recall and evolves into Synchronized Souls for map roaming.',
  },
  'synchronizedsouls': {
    ar: 'حركة صاروخية خارج القتال مع Recall سريع — أفضل حذاء للـ Roam مثل Pyke وBard.',
    en: 'Massive out-of-combat Move Speed + fast Recall for roaming supports.',
  },
  'zephyr': {
    ar: 'التطوير النهائي لحذاء Berserker في Late Game! يعطيك سرعة هجوم وحركة ومقاومة إبطاء.',
    en: 'Late-game Berserker’s Greaves upgrade with Attack Speed, MS, and Slow Resist.',
  },
  'swiftmarch': {
    ar: 'ترقية حذاء السرعة المميزة — يمنحك سرعة تنقل عالية ويحول جزءاً من سرعتك لقوة هجومية.',
    en: 'Upgraded Swiftness boots converting Move Speed into adaptive offensive power.',
  },
  'abyssalmask': {
    ar: 'يقلل مقاومة السحر لكل الأعداء حولك! يضاعف ضرر الـ Mages في فريقك وأنت وسط الفايت.',
    en: 'Shreds nearby enemies’ Magic Resist — amplifies your whole team’s magic damage.',
  },
  'archangelsstaff': {
    ar: 'يجمع المانا مع كل مهارة ويتطور لـ Seraph’s Embrace ليمنحك درع إنقاذ ضخماً.',
    en: 'Stacks Mana on spellcasts and transforms into Seraph’s Embrace with a Lifeline shield.',
  },
  'manamune': {
    ar: 'يجمع المانا مع الضربات والمهارات ويتطور إلى Muramana ليرفع ضرر المهارات لـ Ezreal وJayce.',
    en: 'Stacks Mana and evolves into Muramana for huge spell & on-hit AD damage.',
  },
  'muramana': {
    ar: 'يضيف ضرراً فيزيائياً ضخماً على كل ضربة ومهارة حسب مخزون المانا — عمود Ezreal وCorki وJayce.',
    en: 'Adds heavy Shock bonus damage to attacks & abilities scaling off max Mana.',
  },
  'wintersapproach': {
    ar: 'يجمع المانا للتانك ويتحول إلى Fimbulwinter ليمنحك دروعاً متكررة مع كل CC.',
    en: 'Tank Tear item that evolves into Fimbulwinter for constant CC shields.',
  },
  'fimbulwinter': {
    ar: 'يمنحك درعاً مجانياً كلما أبطأت أو شلّيت حركة عدو — أساسي لـ Blitzcrank وMaokai وGragas.',
    en: 'Grants a shield whenever you slow or immobilize enemies — huge on tanky CC champs.',
  },
  'axiomarc': {
    ar: 'يرجع نسبة كبيرة من كولداون الألتميت عند كل قتلة أو مساعدة — مثالي لـ Nocturne وPyke وZed.',
    en: 'Refunds Ultimate cooldown on takedowns so assassins can ult every fight.',
  },
  'hubris': {
    ar: 'تمثال القتلة! كل قتلة تمنحك AD إضافياً يتراكم طوال الجيم للـ Snowball الخارق.',
    en: 'Grants stacking bonus AD after champion takedowns for massive snowballing.',
  },
  'opportunity': {
    ar: 'يعطيك Lethality إضافياً قبل الدخول في القتال وسرعة هروب بمجرد خطف القتلة.',
    en: 'Bonus Lethality on engage plus burst Move Speed after scoring a takedown.',
  },
  'voltaiccyclosword': {
    ar: 'شحنة الطاقة تبطئ الخصم بنسبة 99% مع ضربة إضافية — تضمن تثبيت الهدف لتكملة الكومبو.',
    en: 'Energized attack applies a massive 99% slow so combos never miss.',
  },
  'umbralglaive': {
    ar: 'يكشف ويدمر الكواشف بضربة واحدة أو ضربتين! أفضل أداة للتحكم في الرؤية لـ Pyke وGraves وRengar.',
    en: 'Automatically reveals and one-shots enemy wards for total vision dominance.',
  },
  'experimentalhexplate': {
    ar: 'يقلل كولداون الألتميت ويفجّر سرعة هجوم وحركة بمجرد الضغط على R — مثالي لـ Nocturne وOlaf وYi.',
    en: 'Ultimate Haste + huge Attack & Move Speed burst right when you press R.',
  },
  'deadmansplate': {
    ar: 'يجمع سرعة حركة مع المشي ويضرب الخصم بضربة ثقيلة تبطئه عند الوصول إليه.',
    en: 'Builds Move Speed momentum for catches and opens with a slowing heavy hit.',
  },
  'kaenicrookern': {
    ar: 'أقوى درع ضد الماجيك! يمنحك درع سحر يتجدد تلقائياً خارج القتال لصد الـ Poke السحري.',
    en: 'Massive regenerating Magic Shield out of combat — hard counter to AP poke.',
  },
  'jakshotheprotean': {
    ar: 'يزيد دروعك ومقاومتك للسحر كل ثانية في القتال ثم يرفعها بنسبة 30% في التيم فايت الطويل!',
    en: 'Stacks Armor & MR every second in combat and amplifies bonus resists by 30%.',
  },
  'knightsvow': {
    ar: 'تربط نفسك بالـ Carry لتحمل جزءاً من الضرر بدلاً عنه وتعالجه من ضررك!',
    en: 'Links to your carry, redirecting part of their incoming damage onto you.',
  },
  'shurelyasbattlesong': {
    ar: 'تمنحك زراً سحرياً يعطي فريقك كله سرعة حركة صاروخية للدخول أو الهروب من الفايت.',
    en: 'Active team-wide Move Speed burst for fast engages or disengages.',
  },
  'moonstonerenewer': {
    ar: 'كل علاج أو درع تعطيه لحليف ينعكس تلقائياً لحليف آخر قريب ويزيد قوته!',
    en: 'Chains every heal or shield onto a nearby ally for double teamfight sustain.',
  },
  'dawncore': {
    ar: 'أداة النهاية للسبورت! تحوّل استعادة المانا لقوة سحر وتقوية شفاء ودروع ضخمة.',
    en: 'Capstone enchanter item converting Mana Regen into massive Heal/Shield Power and AP.',
  },
  'staffofflowingwater': {
    ar: 'كل درع أو شفاء تمنحه لحليف يعطيه قوة سحر وسرعة حركة إضافية له ولك.',
    en: 'Empowers healed/shielded allies with bonus Ability Power and Move Speed.',
  },
  'mejaisoulstealer': {
    ar: 'مضاعف الـ Snowball! اجمع الشحنات مع كل قتلة ومساعدة لتصل إلى AP خيالي بسعر رخيص.',
    en: 'High-risk, high-reward Glory stacks grant massive cheap AP when ahead.',
  },
  'mejaissoulstealer': {
    ar: 'مضاعف الـ Snowball! اجمع الشحنات مع كل قتلة ومساعدة لتصل إلى AP خيالي بسعر رخيص.',
    en: 'High-risk, high-reward Glory stacks grant massive cheap AP when ahead.',
  },
  'ludenscompanion': {
    ar: 'يخزن طلقات سحرية تنفجر على الأعداء مع كل مهارة — مثالي للانفجار وتنظيف الموجات.',
    en: 'Loads up to 6 Shot charges that burst enemies on ability hits.',
  },
  'bloodletterscurse': {
    ar: 'تقلص مقاومة السحر عند الخصم مع كل مهارة تضربه — ممتازة لـ Swain وMordekaiser وBrand.',
    en: 'Shreds enemy Magic Resist per ability hit for sustained AP fighters.',
  },
  'mercurialscimitar': {
    ar: 'تفك الـ CC فوراً مثل Quicksilver وتمنحك سرعة هروب وضرر AD ومقاومة سحر.',
    en: 'Cleanses all crowd control instantly while giving AD, MR, and Lifesteal.',
  },
  'witsend': {
    ar: 'تجمع سرعة هجوم ومقاومة سحر وTenacity مع ضرر سحري على كل ضربة — رائعة ضد AP comps.',
    en: 'Attack Speed + Magic Resist + Tenacity + on-hit magic damage vs AP threats.',
  },
  'navoriflickerblade': {
    ar: 'كل ضربة عادية تقلل كولداون مهاراتك بنسبة 15% — تجعل مهارات Xayah وTristana وVayne لا تتوقف.',
    en: 'Basic attacks refund 15% remaining basic cooldowns for nonstop spell uptime.',
  },
  'hextechgunblade': {
    ar: 'تجمع AD وAP وOmnivamp مع زر صاعقة يبطئ الخصم فوراً — رائعة للأبطال الهجينة.',
    en: 'Hybrid AD/AP + Omnivamp with an instant slowing lightning active.',
  },
  'crownoftheshatteredqueen': {
    ar: 'تمنحك درع حماية يقلص الضرر القادم بنسبة كبيرة عند بداية الاشتباك لصد القتلة.',
    en: 'Safeguard shield massively reduces incoming burst right as assassins engage.',
  },
  'duskanddawn': {
    ar: 'ضربة Spellblade مزدوجة بعد كل مهارة تفعّل الـ On-Hit مرتين! أساسية لـ Jax وEkko وGwen.',
    en: 'Empowered Spellblade triggers on-hit effects twice after casting abilities.',
  },
  'fiendhunterbolts': {
    ar: 'بعد الألتميت تعطيك سرعة هجوم خارقة مع ضربات حرجة مضمونة لعدة ثوانٍ!',
    en: 'Unleashes rapid critical hits and Attack Speed right after casting Ultimate.',
  },
  'endlesshunger': {
    ar: 'ترفع الـ Omnivamp والهجوم مع كل تيم فايت وتمنح تسريع مهارات للقتال المستمر.',
    en: 'Grants strong Omnivamp, Ability Haste, and scaling AD for prolonged brawls.',
  },
  'dreammaker': {
    ar: 'تطوير أداة السبورت! كل شفاء أو درع تطلق فقاعة تقلل الضرر على الـ Carry وتزيد ضرره.',
    en: 'Support upgrade blowing Dream Bubbles that boost ally damage and reduce damage taken.',
  },
  'bloodsong': {
    ar: 'تطوير أداة السبورت الهجومية! تجعل ضربتك بعد المهارة تزيد ضرر فريقك على الخصم بنسبة 10%.',
    en: 'Support Spellblade upgrade amplifying all allied damage against the marked target.',
  },
  'celestialopposition': {
    ar: 'تطوير أداة السبورت الدفاعية! تمنحك درع تقليل ضرر ثم تنفجر لإبطاء القتلة حولك.',
    en: 'Defensive support upgrade absorbing initial burst and slowing nearby divers.',
  },
  'solsticesleigh': {
    ar: 'تطوير سبورت الـ Engage! عند شلّ حركة عدو تمنح نفسك وحليفك صحة وسرعة حركة فورية.',
    en: 'Immobilizing enemies grants bonus HP and Move Speed to you and an ally.',
  },
  'zazzaksrealmspike': {
    ar: 'تطوير سبورت الماجيك! مهاراتك تفجر ضرر % صحة حول الخصم للـ Poke القوي في اللين.',
    en: 'Mage support upgrade adding %HP Void explosions on ability hits.',
  },
  'divinesunderer': {
    ar: 'ضربتك بعد المهارة تضرب بنسبة من صحة الخصم القصوى وتعالجك — قاهرة التانكات للمقاتلين.',
    en: 'Spellblade deals % max-HP damage and heals you — destroys heavy tanks.',
  },
  'dawnshroud': {
    ar: 'عند شلّ حركة عدو أو تعرضك للـ CC تكشف الأعداء حولك وتلحق ضرراً سحرياً سريعاً.',
    en: 'Immobilizing enemies bursts magic damage around you and reveals nearby stealth.',
  },
  'diademofsongs': {
    ar: 'تشحن ألحاناً تزيد شفاءك ودروعك وتعالج الحليف الأقل صحة باستمرار.',
    en: 'Charges harmony stacks to automatically heal the lowest-HP nearby ally.',
  },
  'radiantvirtue': {
    ar: 'عند الضغط على R تزيد صحتك القصوى وتنشر نبضات شفاء لكل فريقك في الفايت!',
    en: 'Pressing Ultimate boosts your max HP and radiates healing pulses to allies.',
  },
  'mantleofthetwelfthhour': {
    ar: 'عند انخفاض صحتك تعالجك وتمنحك سرعة حركة وTenacity للنجاة من الموت.',
    en: 'Emergency Lifeline heals you and grants Move Speed + Tenacity when low.',
  },
  'yordletrap': {
    ar: 'فخ أو إزاحة للعدو تقلل دروعه وتمنحك ذهباً إضافياً عند المشاركة في القتل!',
    en: 'Displacing enemies shreds their resistances and grants bonus takedown gold.',
  },
  'blackmistscythe': {
    ar: 'أداة بداية السبورت الهجومي — تجمع ذهباً من ضرب الأبطال والأبراج وتمنحك كواشف إضافية.',
    en: 'Poke/AD support quest item generating gold and vision wards.',
  },
  'bulwarkofthemountain': {
    ar: 'أداة بداية السبورت التانك — تقتل المينيونز لمشاركة الذهب مع الـ Carry وتمنح كواشف.',
    en: 'Tank support quest item sharing minion gold with your ADC and granting wards.',
  },
  'bastionbreaker': {
    ar: 'تزيد ضررك ضد الأبراج والدروع لإنهاء الحصارات بسرعة في منتصف ونهاية الجيم.',
    en: 'Amplifies siege pressure against structures and shielded frontliners.',
  },
  'actualizer': {
    ar: 'ترفع سرعة المهارات وتفتح تأثيرات إضافية لأدوات السحر والسيطرة.',
    en: 'Boosts ability cycling and spell scaling in extended engagements.',
  },
  'bandlepipes': {
    ar: 'تقوّي الـ CC وتدعم فريقك بهالة سرعة ومقاومة إضافية في التيم فايت.',
    en: 'Enhances teamfight utility and aura buffs around engage supports.',
  },
  'whisperingcirclet': {
    ar: 'تمنحك استعادة مانا وصحة تدريجية للثبات في المسار أمام الـ Poke.',
    en: 'Steady Mana and sustain component for lane stability.',
  },
  'guardiansblade': {
    ar: 'أداة بداية قوية جداً في ARAM للمقاتلين — تمنح هجوماً وصحة وتسريع مهارات بسعر منخفض.',
    en: 'Cost-efficient ARAM bruiser starter with AD, HP, and Ability Haste.',
  },
  'guardianshammer': {
    ar: 'أداة بداية الرماة في ARAM — تمنح سرقة حياة وصحة وهجوماً ممتازاً من أول دقيقة.',
    en: 'ARAM marksman starter with Life Steal, Health, and Attack Damage.',
  },
  'guardianshorn': {
    ar: 'أقوى أداة بداية للتانك في ARAM! تقلص الضرر من كل ضربة ومهارة بشكل ثابت.',
    en: 'Best ARAM tank starter — flat damage block against poke and basic attacks.',
  },
  'guardiansorb': {
    ar: 'أداة بداية الـ Mages في ARAM — تعطيك قوة سحر وصحة واستعادة مانا عالية.',
    en: 'ARAM mage starter providing AP, Health, and constant Mana/HP regen.',
  },
  'trailblazer': {
    ar: 'تترك مسار سرعة حركة خلفك ليلحق بك فريقك كله وتبطئ الخصم بأول ضربة!',
    en: 'Leaves a Move Speed trail for allies and slows your first target on hit.',
  },
  'atmasreckoning': {
    ar: 'أداة Arena/Mayhem تحوّل صحتك العالية إلى نسبة ضربة حرجة (Crit) ضخمة للتانكات والفايترز.',
    en: 'Arena/Mayhem item converting Bonus HP into massive Critical Strike chance.',
  },
  'cloakofstarrynight': {
    ar: 'أداة Arena/Mayhem تقلل الضرر غير المباشر والـ DoT وتمنح مقاومة سحرية خرافية.',
    en: 'Arena/Mayhem defensive cloak reducing non-basic damage and magic burst.',
  },
  'cruelty': {
    ar: 'تُسقط نيزك ضرر سحري تلقائياً على أي عدو تصيبه بـ Immobilize أو CC!',
    en: 'Calls down a comet strike whenever you immobilize an enemy champion.',
  },
  'demonkingscrown': {
    ar: 'ترفع كل إحصائياتك مع كل جولة تفوز بها في Arena — مكافأة ضخمة على سلسلة الانتصارات.',
    en: 'Amplifies all your stats per round win in Arena for snowball dominance.',
  },
  'flesheater': {
    ar: 'تفجر شفاءً وتقلص دروع ومقاومة الأعداء حولك عند الإطاحة بأي هدف.',
    en: 'Shreds nearby resistances and bursts AoE healing on takedowns.',
  },
  'gamblersblade': {
    ar: 'تمنحك ذهباً مجانياً مع ضرب الأعداء وتضاعف ربحك للوصول للـ Full Build سريعاً.',
    en: 'Generates bonus gold on-hit against champions to accelerate your build.',
  },
  'immortalpath': {
    ar: 'أداة صمود وحركة تمنحك شفاءً مستمراً ودروعاً في المعارك الطويلة.',
    en: 'Sustain and defensive scaling tool for extended skirmishes.',
  },
  'protoplasmharness': {
    ar: 'درع إنقاذ وصحة ضخمة تجعل التانك والمقاتل يصمد أمام انفجار الفريق المعادي.',
    en: 'Massive HP and Lifeline defensive safety for frontline divers.',
  },
  'shieldofmoltenstone': {
    ar: 'تعكس الضرر الجسدي وتمنحك Chance لحجب الهجمات العادية في Arena.',
    en: 'Grants Attack Block chance and Armor scaling in Arena.',
  },
  'swordofblossomingdawn': {
    ar: 'تجعل سرعة هجومك تعالج الحليف الأقل صحة مع كل ضربة — رائعة لـ Senna وNami وSona في Arena.',
    en: 'Basic attacks heal the lowest-HP ally, scaling with Attack Speed and Heal Power.',
  },
  'swordofthedivine': {
    ar: 'تضمن ضربات حرجة فورية بمضاعف ضرر عالي لتفجير أي هدف في ثانية!',
    en: 'Guarantees massive Critical Strikes for instant burst windows.',
  },
  'veigarstalismanofascension': {
    ar: 'يزيد قوتك السحرية مع كل جولة ومستوى ليتضاعف الـ AP بلا سقف.',
    en: 'Ramps Ability Power infinitely across rounds and levels.',
  },
  // --- Basic, Starter & Component Items ---
  'doransblade': {
    ar: 'أفضل بداية لمسار الـ AD: تمنحك هجوماً وصحة وOmnivamp للفوز بالتريدات.',
    en: 'Best AD lane starter for early trades, HP, and sustain.',
  },
  'doransring': {
    ar: 'أفضل بداية للـ Mages: قوى سحرية وصحة واستعادة مانا لضرب المهارات.',
    en: 'Core mage starter providing AP, HP, and lane Mana regen.',
  },
  'doransshield': {
    ar: 'تحميك من الـ Poke وتجدد صحتك تلقائياً بعد كل ضربة تتلقاها.',
    en: 'Anti-poke starter regenerating HP after taking champion damage.',
  },
  'darkseal': {
    ar: 'تكبر قوتها السحرية مع كل قتلة ومساعدة وتُطوّر إلى Mejai’s عند التقدم.',
    en: 'Snowball AP starter stacking Glory on takedowns into Mejai’s.',
  },
  'cull': {
    ar: 'تعطيك ذهباً إضافياً مع كل مينيون وتمنحك 350 ذهب هدية عند إكمال 100 فارم.',
    en: 'Scaling farm starter granting bonus gold per minion and +350g at 100 CS.',
  },
  'longsword': {
    ar: 'قطعة AD رخيصة تُشترى في البداية وتُبنى منها معظم أدوات الهجوم.',
    en: 'Cheap early AD component building into almost every physical item.',
  },
  'pickaxe': {
    ar: 'ترفع ضرر الهجوم بقوة في بداية الجيم وتدخل في Infinity Edge وأدوات الكريت.',
    en: 'Mid-tier AD component building into Infinity Edge and crit cores.',
  },
  'bfsword': {
    ar: 'أكبر دفعة AD في قطعة واحدة لفرض السيطرة الكاملة في المسار.',
    en: 'Huge single-slot AD spike for dominating lane trades.',
  },
  'dagger': {
    ar: 'ترفع سرعة الهجوم في البداية وتُبنى منها أحذية Berserker وأدوات الرماة.',
    en: 'Basic Attack Speed component building into Berserker’s and carry items.',
  },
  'recurvebow': {
    ar: 'تضيف ضرر On-Hit وسرعة هجوم ممتازة لبناء BotRK أو Kraken أو Terminus.',
    en: 'On-hit + Attack Speed component for BotRK, Kraken, and Terminus.',
  },
  'cloakofagility': {
    ar: 'ترفع نسبة الضربة الحرجة فوراً وتكمل أدوات الكريت الكبيرة.',
    en: 'Pure Crit Chance component for finishing core Crit items.',
  },
  'zeal': {
    ar: 'تمنحك سرعة هجوم وكريت وسرعة حركة — قطعة سريعة ممتازة للرماة.',
    en: 'Attack Speed + Crit + Move Speed bridge component for marksmen.',
  },
  'noonquiver': {
    ar: 'تسهل الفارم بضرر إضافي وهجوم وسرعة حركة لبناء أدوات الرماة.',
    en: 'Smooth lane farming & carry component for marksman spikes.',
  },
  'vampiricscepter': {
    ar: 'تمنحك سرقة حياة مبكرة للبقاء في المسار والرجوع بالصحة من المينيونز.',
    en: 'Early Lifesteal component for sustaining through lane poke.',
  },
  'serrateddirk': {
    ar: 'دفعة Lethality قاتلة مبكراً! تجعل القتلة يخترقون الدروع في أول رجعة.',
    en: 'Massive early Lethality spike for assassins on first back.',
  },
  'sheen': {
    ar: 'تقوّي ضربتك التالية بعد كل مهارة — أول قطعة يشتريها أبطال Trinity وLich Bane.',
    en: 'Spellblade proc after casting abilities — first-back spike for Sheen users.',
  },
  'phage': {
    ar: 'تمنحك صحة وهجوماً وسرعة حركة عند ضرب الخصم لتسهيل الملاحقة.',
    en: 'Grants HP, AD, and Move Speed on-hit for bruiser sticking power.',
  },
  'tiamat': {
    ar: 'تنظف الموجات بضربة AoE وتمنح Reset للـ AA في القتال القريب.',
    en: 'AoE cleave active for fast waveclear and AA-reset trades.',
  },
  'executionerscalling': {
    ar: 'أرخص مضاد شفاء (Anti-Heal) للـ AD — اشترِها مبكراً ضد Aatrox وSoraka.',
    en: 'Cheap early AD Grievous Wounds — buy early against heavy healers.',
  },
  'lastwhisper': {
    ar: 'بداية اختراق الدروع للـ AD لتجهيز Lord Dominik’s أو Mortal Reminder.',
    en: 'Early Armor Pen component upgrading into LDR or Mortal Reminder.',
  },
  'hexdrinker': {
    ar: 'تفتح درع سحر ينقذك من الموت أمام قتلة السحر مثل Fizz وSyndra.',
    en: 'Lifeline magic shield saving AD champions from early AP burst.',
  },
  'amplifyingtome': {
    ar: 'أرخص قطعة قوى سحرية (AP) تُبنى منها أغلب أدوات الـ Mages.',
    en: 'Cheap starter AP component building into core mage items.',
  },
  'blastingwand': {
    ar: 'دفعة قوى سحرية متوسطة لتقوية ضرر مهاراتك في المسار.',
    en: 'Solid mid-tier AP boost for stronger mid-lane waveclear and trades.',
  },
  'needlesslylargerod': {
    ar: 'أعلى قوى سحرية في قطعة واحدة لبناء Rabadon’s Deathcap وShadowflame.',
    en: 'Highest raw AP component for Rabadon’s Deathcap and burst cores.',
  },
  'lostchapter': {
    ar: 'تحل مشكلة المانا نهائياً في المسار وتجدد مانا عند كل ترقية مستوى!',
    en: 'Solves lane Mana issues and restores Mana on every level-up.',
  },
  'hextechalternator': {
    ar: 'تضيف صعقة ضرر سحري إضافي على مهارتك للفوز بالتريدات القصيرة.',
    en: 'Adds a burst magic proc on ability hits for short lane trades.',
  },
  'fiendishcodex': {
    ar: 'تجمع قوى سحرية وتسريع مهارات لتكرار الضربات بشكل أسرع.',
    en: 'AP + Ability Haste component for faster skill cycling.',
  },
  'aetherwisp': {
    ar: 'تمنحك سرعة حركة وقوى سحرية ممتازة للـ Roam والتحرك في الخريطة.',
    en: 'Move Speed + AP component for roaming mages and assassins.',
  },
  'oblivionorb': {
    ar: 'أرخص مضاد شفاء سحري (Anti-Heal) — اشتريها ضد الشفاء ولا تطورها إلا أخيراً.',
    en: 'Cheap AP Grievous Wounds component — sit on it early vs healing.',
  },
  'seekersarmguard': {
    ar: 'تمنحك دروعاً وقوى سحرية وحماية Stasis واحدة لصد Zed أو Talon.',
    en: 'AP + Armor + one-time Stasis to survive early AD assassin burst.',
  },
  'verdantbarrier': {
    ar: 'تمنحك مقاومة سحر ودرع صد مهارة واحد قبل تطويرها إلى Banshee’s Veil.',
    en: 'MR + one-time Spell Shield component upgrading into Banshee’s.',
  },
  'fatedashes': {
    ar: 'تحرق الوحوش والأعداء بضرر سحري مستمر — تسرّع الجنجل للسحرة بشكل خرافي.',
    en: 'DoT burn component massively speeding up AP jungle clears.',
  },
  'hauntingguise': {
    ar: 'ترفع ضررك تدريجياً في القتال وتُطوّر إلى Liandry’s أو Riftmaker.',
    en: 'Ramping combat damage component building into Liandry’s or Riftmaker.',
  },
  'tearofthegoddess': {
    ar: 'تجمع المانا مع كل مهارة لتطويرها لاحقاً إلى Seraph’s أو Muramana أو Fimbulwinter.',
    en: 'Stacks bonus Mana on spellcasts into Seraph’s, Muramana, or Fimbulwinter.',
  },
  'rubycrystal': {
    ar: 'تزيد صحتك في بداية الجيم وتُبنى منها أدوات التانك والفايتر.',
    en: 'Basic Health component building into tank and bruiser items.',
  },
  'giantsbelt': {
    ar: 'دفعة صحة ضخمة مبكراً للصمود أمام الـ Burst وتجهيز أدوات التانك.',
    en: 'Large early Health boost for surviving burst and building tank cores.',
  },
  'clotharmor': {
    ar: 'أرخص دروع للحماية من ضرر الهجوم في المسار وبناء Plated Steelcaps.',
    en: 'Cheap early Armor component for lane defense and Steelcaps.',
  },
  'chainvest': {
    ar: 'تمنحك دروعاً عالية ضد الـ ADCs والفايترز في منتصف الجيم.',
    en: 'Strong mid-tier Armor spike against AD carries and duelists.',
  },
  'bramblevest': {
    ar: 'تعكس ضرراً وتطبق مضاد الشفاء على كل من يضربك بالـ AA — تدمّر Fiora وIrelia.',
    en: 'Reflects damage and applies Grievous Wounds vs auto-attackers.',
  },
  'wardensmail': {
    ar: 'تقلص الضرر الثابت من كل ضربة عادية — تقلل دمج الرماة السريع بشكل واضح.',
    en: 'Flat damage reduction per attack — shuts down rapid auto-attackers.',
  },
  'nullmagicmantle': {
    ar: 'أرخص مقاومة سحر للثبات في المسار أمام الـ Mages.',
    en: 'Cheap early Magic Resist against mage poke in lane.',
  },
  'negatroncloak': {
    ar: 'دفعة مقاومة سحر قوية بسعر ممتاز لصد انفجار السحرة.',
    en: 'High Magic Resist for its cost to shut down AP burst.',
  },
  'spectrescowl': {
    ar: 'تعطيك مقاومة سحر وصحة وتجديد صحة بعد تلقي الضرر السحري.',
    en: 'Grants MR, HP, and health regen after taking magic poke.',
  },
  'bamicinder': {
    ar: 'تحرق المينيونز والأعداء حولك تلقائياً وتسرّع الفارم والجنجل للتانكات.',
    en: 'Passive AoE burn Aura speeds up tank waveclear and jungle clears.',
  },
  'bamiscinder': {
    ar: 'تحرق المينيونز والأعداء حولك تلقائياً وتسرّع الفارم والجنجل للتانكات.',
    en: 'Passive AoE burn Aura speeds up tank waveclear and jungle clears.',
  },
  'caulfieldswarhammer': {
    ar: 'تمنحك ضرر هجوم + تسريع مهارات مبكراً لبناء أغلب أدوات الفايتر والأساسين.',
    en: 'Early AD + Ability Haste component for fighter and assassin cores.',
  },
  'thebrutalizer': {
    ar: 'تمنحك ضرر هجوم + اختراق دروع (Lethality) + تسريع مهارات للضغط المبكر.',
    en: 'Early AD, Lethality, and Ability Haste spike for burst assassins.',
  },
  'tunneler': {
    ar: 'تجمع بين الصحة وضرر الهجوم مبكراً لتجهيز أدوات الفايترز.',
    en: 'Combines Health and Attack Damage for bruiser core recipes.',
  },
  'rectrix': {
    ar: 'تمنحك ضرر هجوم وسرعة حركة إضافية للملاحقة والروتيشن في اللين.',
    en: 'AD + Move Speed component for aggressive kiting and roaming.',
  },
  'hearthboundaxe': {
    ar: 'ضرر هجوم + سرعة هجوم ترفع دمجك المستمر وتُبنى منها أدوات الرماة والفايترز.',
    en: 'AD + Attack Speed component building into marksman and fighter items.',
  },
  'steelsigil': {
    ar: 'تمنحك ضرر هجوم ودروع معاً للصمود والقتال أمام أبطال الضرر الجسدي.',
    en: 'Combines Attack Damage and Armor for early AD lane matchups.',
  },
  'wingedmoonplate': {
    ar: 'صحة + سرعة حركة تساعد التانكات والسبورت على المبادرة والدوران في الخريطة.',
    en: 'Health + Move Speed component for faster engages and map roams.',
  },
  'blightingjewel': {
    ar: 'تمنحك قوى سحرية + اختراق سحر مبكراً لاختراق مقاومة السحر عند الخصم.',
    en: 'AP + % Magic Penetration component against early Magic Resist.',
  },
  'shatteredarmguard': {
    ar: 'درع سحري يجمع قوى سحرية ودروعاً عالية (يتحول لـ Zhonya’s لاحقاً).',
    en: 'AP + Armor component that builds directly into Zhonya’s Hourglass.',
  },
  'bandleglassmirror': {
    ar: 'تجدد مانا + تسريع مهارات + قوى سحرية أساسية لأدوات السبورت والإنشانتر.',
    en: 'Mana Regen, Ability Haste, and AP component for enchanter supports.',
  },
  'forbiddenidol': {
    ar: 'تجدد مانا وتقوّي الشفاء والدروع (Heal & Shield Power) للسبورت.',
    en: 'Boosts Heal & Shield Power and Mana Regen for enchanter items.',
  },
  'glacialbuckler': {
    ar: 'مانا + دروع + تسريع مهارات ممتازة للتانك والسبورت ضد الضرر الجسدي.',
    en: 'Mana, Armor, and Ability Haste component against AD threats.',
  },
  'glowingmote': {
    ar: 'أرخص قطعة لتسريع المهارات (Ability Haste) بسعر 250 ذهب فقط.',
    en: 'Cheapest 250g component to grab early Ability Haste.',
  },
  'scoutsslingshot': {
    ar: 'تزيد سرعة الهجوم وتطلق ضربة سحرية إضافية على الأبطال كل عدة ثوانٍ.',
    en: 'Attack Speed component that fires bonus magic damage on champion hits.',
  },
  'sapphirecrystal': {
    ar: 'تزيد مخزون المانا مبكراً لأبطال السحر الذين يعتمدون على رمي المهارات كثيراً.',
    en: 'Early Mana boost for spell-heavy mages and Tear builds.',
  },
  'faeriecharm': {
    ar: 'قطعة رخيصة جداً تسرّع تجديد المانا للسبورت والسحرة في بداية الجيم.',
    en: 'Cheap Mana Regen charm for early lane sustain.',
  },
  'rejuvenationbead': {
    ar: 'تسرّع تجديد صحتك تلقائياً للصمود أمام الـ Poke في المسار.',
    en: 'Boosts base Health Regen to sustain through lane poke.',
  },
  'crystallinebracer': {
    ar: 'صحة + تجديد صحة مستمر تسهل البقاء في اللين وبناء أدوات التانك والسبورت.',
    en: 'Health + Health Regen component for tank and support sustain.',
  },
  'worldatlas': {
    ar: 'أداة السبورت الأساسية! تمنحك ذهباً إضافياً عند مساعدة الرامي أو ضرب الخصم وتتطور لترقية قوية.',
    en: 'Core Support starter item — generates gold and upgrades into ward & passive spikes.',
  },
  'gustwalkerhatchling': {
    ar: 'حيوان الجنجل الأزرق — يمنحك سرعة حركة إضافية عند الخروج من الأدغال لتسريع الجانك.',
    en: 'Blue Jungle pet — grants burst Move Speed in brush and river for fast ganks.',
  },
  'mosstomperseedling': {
    ar: 'حيوان الجنجل الأخضر — يمنحك درعاً ومقاومة للـ CC للبقاء حياً في التيم فايت.',
    en: 'Green Jungle pet — provides a protective Shield and Tenacity in fights.',
  },
  'scorchclawpup': {
    ar: 'حيوان الجنجل الأحمر — يضيف حرقاً وإبطاءً على هجماتك لرفع ضررك في الاشتباكات.',
    en: 'Red Jungle pet — adds bonus burn damage and a slow to your attacks.',
  },
  'doransbow': {
    ar: 'أداة بداية تمنحك صحة وضرر هجوم وسرعة هجوم للضغط والفارم في اللين.',
    en: 'Starter item granting Health, AD, and Attack Speed for early lane pressure.',
  },
  'doranshelm': {
    ar: 'أداة بداية دفاعية تمنحك صحة ودروعاً وتقليص ضرر للصمود في المسار الصعب.',
    en: 'Defensive starter item with Health and Armor for tough AD lanes.',
  },
  'healthpotion': {
    ar: 'تستعيد 120 صحة خلال 15 ثانية للبقاء في اللين بعد الاشتباكات المبكرة.',
    en: 'Restores 120 Health over 15s for early lane sustain.',
  },
  'refillablepotion': {
    ar: 'جرعة شفاء تتجدد مجاناً عند كل عودة للقاعدة — توفر ذهباً في الجنجل واللين.',
    en: 'Refills every Base visit for free — saves gold over multiple recalls.',
  },
  'elixirofiron': {
    ar: 'إكسير نهاية الجيم يرفع صحتك وحجمك ومقاومة الـ CC (Tenacity) لمدة 3 دقائق.',
    en: 'Late-game elixir granting Health, Size, and Tenacity for 3 minutes.',
  },
  'elixirorsorcery': {
    ar: 'إكسير نهاية الجيم يرفع القوى السحرية وتجديد المانا ويضيف ضرراً حقيقياً على الأبراج والأعداء.',
    en: 'Late-game elixir boosting AP, Mana Regen, and True Damage to champions/turrets.',
  },
  'elixirofsorcery': {
    ar: 'إكسير نهاية الجيم يرفع القوى السحرية وتجديد المانا ويضيف ضرراً حقيقياً على الأبراج والأعداء.',
    en: 'Late-game elixir boosting AP, Mana Regen, and True Damage to champions/turrets.',
  },
  'elixirofwrath': {
    ar: 'إكسير نهاية الجيم يرفع ضرر الهجوم ويمنحك سرقة حياة شاملة من ضررك الجسدي.',
    en: 'Late-game elixir granting Bonus AD and physical damage healing.',
  },
  'stealthward': {
    ar: 'ترينكيت الرؤية المجاني — يضع وردة مخفية لكشف الجانكات والتحكم في الخريطة.',
    en: 'Free Vision Trinket — places stealth wards to spot ganks and track enemies.',
  },
  'oraclelens': {
    ar: 'ترينكيت المسح — يكشف ويعطّل وردات الخصم والفخاخ المخفية حولك قبل الجانك والأهداف.',
    en: 'Sweeper Trinket — reveals and disables enemy wards and traps around you.',
  },
  'farsightalteration': {
    ar: 'ترينكيت المدى البعيد — يكشف منطقة بعيدة بأمان دون المخاطرة بدخول الأدغال المظلمة.',
    en: 'Long-range Trinket — safely scouts distant fog of war without face-checking.',
  },
  'controlward': {
    ar: 'وردة تحكم دائمة تكشف الأعداء والوردات المخفية وتمنع رؤية الخصم في منطقتها.',
    en: 'Permanent Control Ward that reveals camouflaged units and denies enemy vision.',
  },
  'cappajuice': {
    ar: 'جرعة مرحة من ARAM تمنحك قبعة ظريفة فوق رأس بطلك دون تأثير قتالي.',
    en: 'Fun cosmetic potion that puts a stylish hat on your champion.',
  },
  'kindlegem': {
    ar: 'صحة + تسريع مهارات رخيصة جداً تدخل في معظم أدوات التانك والسبورت.',
    en: 'Cheap HP + Ability Haste component for tanks, bruisers, and supports.',
  },
  'catalystofaeons': {
    ar: 'تحوّل الضرر الذي تتلقاه إلى مانا وإنفاق المانا إلى شفاء لصمود متواصل.',
    en: 'Converts damage taken to Mana and Mana spent into healing.',
  },
  'quicksilversash': {
    ar: 'تفك الـ Stun وSuppress مثل ألتميت Malzahar وMordekaiser بضغطة زر!',
    en: 'Instant active cleanse removes all CC including Malzahar & Mordekaiser ults.',
  },
  'bootsofspeed': {
    ar: 'الحذاء الأساسي لزيادة سرعة الحركة في بداية الجيم والتفادي.',
    en: 'Base Move Speed boots for dodging skillshots and roaming.',
  },
  'boots': {
    ar: 'الحذاء الأساسي لزيادة سرعة الحركة في بداية الجيم والتفادي.',
    en: 'Base Move Speed boots for dodging skillshots and roaming.',
  },
  'scarecroweffigy': {
    ar: 'ترينكيت Fiddlesticks الخاص — يضع دمية تخيف الأعداء أو تكشف الوردات مثل الـ Oracle.',
    en: 'Fiddlesticks unique trinket — places decoy effigies that grant vision and sweep wards.',
  },
  'kalistasblackspear': {
    ar: 'رمح Kalista الخاص لربط روحها مع حليف (عادة السبورت) لتفعيل الألتميت.',
    en: 'Kalista soul-bind spear used to link with an ally for her W passive and Ultimate.',
  },
};

const LOL_ITEM_ID_TO_TIP_KEY: Record<string, string> = {"1001": "boots", "1004": "faeriecharm", "1006": "rejuvenationbead", "1011": "giantsbelt", "1018": "cloakofagility", "1026": "blastingwand", "1027": "sapphirecrystal", "1028": "rubycrystal", "1029": "clotharmor", "1031": "chainvest", "1033": "nullmagicmantle", "1036": "longsword", "1037": "pickaxe", "1038": "bfsword", "1042": "dagger", "1043": "recurvebow", "1052": "amplifyingtome", "1053": "vampiricscepter", "1054": "doransshield", "1055": "doransblade", "1056": "doransring", "1057": "negatroncloak", "1058": "needlesslylargerod", "1082": "darkseal", "1083": "cull", "1086": "doransbow", "1101": "scorchclawpup", "1102": "gustwalkerhatchling", "1103": "mosstomperseedling", "1105": "mosstomperseedling", "1106": "gustwalkerhatchling", "1107": "scorchclawpup", "1120": "doranshelm", "2003": "healthpotion", "2019": "steelsigil", "2020": "thebrutalizer", "2021": "tunneler", "2022": "glowingmote", "2031": "refillablepotion", "2051": "guardianshorn", "2055": "controlward", "2065": "shurelyasbattlesong", "2138": "elixirofiron", "2139": "elixirofsorcery", "2140": "elixirofwrath", "2141": "cappajuice", "2420": "seekersarmguard", "2421": "shatteredarmguard", "2501": "overlordsbloodmail", "2502": "unendingdespair", "2503": "blackfiretorch", "2504": "kaenicrookern", "2508": "fatedashes", "2510": "duskanddawn", "2512": "fiendhunterbolts", "2517": "endlesshunger", "2520": "bastionbreaker", "2522": "actualizer", "2523": "hexopticsc44", "2524": "bandlepipes", "2525": "protoplasmharness", "2526": "whisperingcirclet", "3003": "archangelsstaff", "3004": "manamune", "3006": "berserkersgreaves", "3008": "gluttonousgreaves", "3009": "bootsofswiftness", "3020": "sorcerersshoes", "3024": "glacialbuckler", "3026": "guardianangel", "3031": "infinityedge", "3032": "yuntalwildarrows", "3033": "mortalreminder", "3035": "lastwhisper", "3036": "lorddominiksregards", "3041": "mejaissoulstealer", "3044": "phage", "3046": "phantomdancer", "3047": "platedsteelcaps", "3050": "zekesconvergence", "3051": "hearthboundaxe", "3053": "steraksgage", "3057": "sheen", "3065": "spiritvisage", "3066": "wingedmoonplate", "3067": "kindlegem", "3068": "sunfireaegis", "3070": "tearofthegoddess", "3071": "blackcleaver", "3072": "bloodthirster", "3073": "experimentalhexplate", "3074": "ravenoushydra", "3075": "thornmail", "3076": "bramblevest", "3077": "tiamat", "3078": "trinityforce", "3082": "wardensmail", "3083": "warmogsarmor", "3084": "heartsteel", "3085": "runaanshurricane", "3086": "zeal", "3087": "statikkshiv", "3089": "rabadonsdeathcap", "3091": "witsend", "3094": "rapidfirecannon", "3095": "stormrazor", "3100": "lichbane", "3102": "bansheesveil", "3107": "redemption", "3108": "fiendishcodex", "3109": "knightsvow", "3110": "frozenheart", "3111": "mercurystreads", "3112": "guardiansorb", "3113": "aetherwisp", "3114": "forbiddenidol", "3115": "nashorstooth", "3116": "rylaiscrystalscepter", "3118": "malignance", "3119": "wintersapproach", "3123": "executionerscalling", "3124": "guinsoosrageblade", "3133": "caulfieldswarhammer", "3134": "serrateddirk", "3135": "voidstaff", "3137": "cryptbloom", "3139": "mercurialscimitar", "3140": "quicksilversash", "3142": "youmuusghostblade", "3143": "randuinsomen", "3144": "scoutsslingshot", "3145": "hextechalternator", "3146": "hextechgunblade", "3147": "hauntingguise", "3152": "hextechrocketbelt", "3153": "bladeoftheruinedking", "3155": "hexdrinker", "3156": "mawofmalmortius", "3157": "zhonyashourglass", "3158": "ionianbootsoflucidity", "3161": "spearofshojin", "3165": "morellonomicon", "3168": "immortalpath", "3170": "swiftmarch", "3171": "crimsonlucidity", "3172": "gunmetalgreaves", "3173": "chainlacedcrushers", "3174": "armoredadvance", "3175": "spellslingersshoes", "3177": "guardiansblade", "3179": "umbralglaive", "3181": "hullbreaker", "3184": "guardianshammer", "3190": "locketoftheironsolari", "3211": "spectrescowl", "3222": "mikaelsblessing", "3302": "terminus", "3340": "stealthward", "3363": "farsightalteration", "3364": "oraclelens", "3504": "ardentcenser", "3508": "essencereaver", "3742": "deadmansplate", "3748": "titanichydra", "3801": "crystallinebracer", "3802": "lostchapter", "3803": "catalystofaeons", "3814": "edgeofnight", "3865": "worldatlas", "3869": "celestialopposition", "3870": "dreammaker", "3871": "zazzaksrealmspike", "3876": "solsticesleigh", "3877": "bloodsong", "3916": "oblivionorb", "4005": "imperialmandate", "4401": "forceofnature", "4628": "horizonfocus", "4629": "cosmicdrive", "4630": "blightingjewel", "4632": "verdantbarrier", "4633": "riftmaker", "4642": "bandleglassmirror", "4645": "shadowflame", "4646": "stormsurge", "6333": "deathsdance", "6609": "chempunkchainsword", "6610": "sunderedsky", "6616": "staffofflowingwater", "6617": "moonstonerenewer", "6620": "echoesofhelia", "6621": "dawncore", "6631": "stridebreaker", "6653": "liandrystorment", "6655": "ludensecho", "6657": "rodofages", "6660": "bamiscinder", "6662": "iceborngauntlet", "6664": "hollowradiance", "6665": "jakshotheprotean", "6670": "noonquiver", "6672": "krakenslayer", "6673": "immortalshieldbow", "6675": "navoriflickerblade", "6676": "thecollector", "6690": "rectrix", "6692": "eclipse", "6694": "seryldasgrudge", "6695": "serpentsfang", "6696": "axiomarc", "6697": "hubris", "6698": "profanehydra", "6699": "voltaiccyclosword", "8010": "bloodletterscurse", "8020": "abyssalmask", "322065": "shurelyasbattlesong", "322526": "whisperingcirclet", "323003": "archangelsstaff", "323004": "manamune", "323050": "zekesconvergence", "323070": "tearofthegoddess", "323075": "thornmail", "323107": "redemption", "323109": "knightsvow", "323110": "frozenheart", "323119": "wintersapproach", "323190": "locketoftheironsolari", "323222": "mikaelsblessing", "323504": "ardentcenser", "324005": "imperialmandate", "326616": "staffofflowingwater", "326617": "moonstonerenewer", "326620": "echoesofhelia", "326621": "dawncore", "326657": "rodofages", "328020": "abyssalmask", "663039": "atmasreckoning", "663056": "demonkingscrown", "663058": "shieldofmoltenstone", "663059": "cloakofstarrynight", "663060": "swordofthedivine", "663064": "veigarstalismanofascension", "663146": "hextechgunblade", "663172": "zephyr", "663193": "gargoylestoneplate", "664011": "swordofblossomingdawn", "664644": "crownoftheshatteredqueen", "667101": "gamblersblade", "667109": "cruelty", "667112": "flesheater", "667666": "thecollector", "3330": "scarecroweffigy", "3599": "kalistasblackspear", "3600": "kalistasblackspear"};

export function getItemProTip(
  name: string,
  lang: 'ar' | 'en' | 'eg',
  _fallbackBestFor?: string,
  fromCount = 0,
  intoCount = 0,
  itemId?: string,
): string {
  const idKey = itemId ? LOL_ITEM_ID_TO_TIP_KEY[itemId] : undefined;
  const nameKey = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const slugKey = itemId ? itemId.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  // The display name wins over the numeric id map: the same id is Luden's
  // Companion on LoL PC and Luden's Echo in Wild Rift, and Wild Rift slug
  // ids (amaranths-twinguard) normalize to the tip key directly.
  const key = ITEM_PRO_TIPS[nameKey] ? nameKey : idKey || (ITEM_PRO_TIPS[slugKey] ? slugKey : nameKey);
  const found = ITEM_PRO_TIPS[key];
  if (found) return found[lang === 'en' ? 'en' : 'ar'];
  if (intoCount > 0 && fromCount === 0) {
    return lang !== 'en'
      ? `قطعة بداية رخيصة تُبنى منها ${intoCount} أدوات أساسية.`
      : `Early component building into ${intoCount} core items.`;
  }
  if (intoCount > 0) {
    return lang !== 'en'
      ? `قطعة وسطية ترفع قوتك وتتطور إلى ${intoCount} أدوات أكبر.`
      : `Mid-tier component upgrading into ${intoCount} items.`;
  }
  return lang !== 'en'
    ? 'أداة قتالية متخصصة تُكمل بيلد بطلك حسب مجريات المباراة.'
    : 'Specialized item complementing your champion’s core build.';
}
