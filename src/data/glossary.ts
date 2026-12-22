// Glossary of the terms an esports fan actually hits on this site.
// The English term is the one people search for; the Arabic is the
// explanation for Arabic readers, written to be read once and understood,
// not to sound official. English mode reads the shortEn / detailEn fields.

export type GlossaryCategory = 'basics' | 'structure' | 'matches' | 'teams' | 'ingame' | 'valorant';

export type GlossaryTerm = {
  /** Stable slug, also the anchor on the page. */
  id: string;
  /** The term as it is written in English, which is how it is used in chat and on stream. */
  term: string;
  /** The Arabic name, only where Arabic speakers actually use one. */
  ar?: string;
  category: GlossaryCategory;
  /** One or two sentences: what it means, in plain Arabic. */
  short: string;
  /** Optional extra line for the terms that need an example to land (Arabic). */
  detail?: string;
  /** One or two sentences: what it means, in plain English. */
  shortEn: string;
  /** Optional extra line for the terms that need an example to land (English). */
  detailEn?: string;
};

export const GLOSSARY_CATEGORIES: { id: GlossaryCategory; ar: string; en: string }[] = [
  { id: 'basics', ar: 'أساسيات', en: 'Basics' },
  { id: 'structure', ar: 'شكل البطولة', en: 'Tournament structure' },
  { id: 'matches', ar: 'نظام المباريات', en: 'Match format' },
  { id: 'teams', ar: 'الفرق واللاعبين', en: 'Teams and players' },
  { id: 'ingame', ar: 'جوه اللعبة', en: 'In game' },
  { id: 'valorant', ar: 'فالورانت', en: 'VALORANT' },
];

export const GLOSSARY: GlossaryTerm[] = [
  // Basics
  {
    id: 'gg',
    term: 'GG',
    category: 'basics',
    short: 'اختصار good game، بتتقال آخر الماتش. لو الخصم قالها الأول معناها إنه معترف إنك كسبت بجدارة.',
    shortEn: 'Short for "good game" — said at the end of a match. If your opponent says it first, they are admitting you deserved the win.',
    detail: 'في الكورة الإلكترونية بقت تحية عادية: أول ما الماتش يخلص، الفريقين بيكتبوها في الشات. لو حد قالها وإنت لسه بتلعب، فده مش GG، ده استفزاز.',
    detailEn: 'In esports it has become a normal handshake: when the match ends, both teams type it in chat. If someone says it while the game is still going, that is not a GG — that is taunting.',
  },
  {
    id: 'ez',
    term: 'EZ',
    category: 'basics',
    short: 'اختصار easy، بتتقال بعد الفوز بمعنى "كانت سهلة". غالبًا بتتقال للاستفزاز، والرد عليها إنك تكمل تلعب.',
    shortEn: 'Short for "easy" — said after a win to mean "that was easy". It is usually meant as a taunt; the best reply is to just keep playing.',
  },
  {
    id: 'meta',
    term: 'Meta',
    ar: 'الميتا',
    category: 'basics',
    short: 'الطريقة اللي بيلعب بيها أحسن اللاعبين دلوقتي: الأبطال، الأسلحة، والخطط اللي بتكسب أكتر من غيرها في النسخة الحالية.',
    shortEn: 'The way the best players play right now: the champions, weapons and strategies that win more than anything else in the current patch.',
    detail: 'الميتا مش ثابتة. بتتغير مع كل تحديث، ولما فريق يلاقي حاجة جديدة تكسب، الباقي بيقلدها وتبقى هي الميتا.',
    detailEn: 'The meta is not fixed. It shifts with every patch, and when a team finds something new that wins, everyone copies it and it becomes the meta.',
  },
  {
    id: 'patch',
    term: 'Patch',
    ar: 'تحديث',
    category: 'basics',
    short: 'التحديث اللي بينزل من الشركة وبيغير أرقام اللعبة: قوة أبطال، أسعار أدوات، أو تصليحات.',
    shortEn: "An update from the developer that changes the game's numbers: champion power, item prices or bug fixes.",
  },
  {
    id: 'buff-nerf',
    term: 'Buff / Nerf',
    ar: 'تقوية / إضعاف',
    category: 'basics',
    short: 'Buff يعني اللعبة قوّت الحاجة. Nerf يعني ضعّفتها. الاتنين بيحصلوا في نفس التحديث عادة.',
    shortEn: 'Buff means the game made something stronger. Nerf means it made it weaker. Both usually happen in the same patch.',
  },

  // Tournament structure
  {
    id: 'playoffs',
    term: 'Playoffs',
    ar: 'الأدوار الإقصائية',
    category: 'structure',
    short: 'آخر مرحلة في البطولة، اللي فيها الخسارة معناها خروج. اللي بيكسب فيها بيكمل، واللي بيخسر بيرجع بيته.',
    shortEn: "The final stage of a tournament, where losing means you are out. Win and you move on; lose and you go home.",
    detail: 'قبلها بيكون فيه دور مجموعات أو دوري عادي، وده اللي بيحدد مين يتأهل للـ playoffs ومين لأ.',
    detailEn: 'Before it there is usually a group stage or regular season that decides who qualifies for the playoffs.',
  },
  {
    id: 'play-ins',
    term: 'Play-ins',
    ar: 'الدور التمهيدي',
    category: 'structure',
    short: 'مرحلة تمهيدية قبل الحدث الرئيسي. الفرق اللي مش متأهلة على طول بتلعب فيها عشان تاخد آخر أماكن المرحلة الأساسية (مش الـ playoffs مباشرة).',
    shortEn: "The entry gate to a big tournament. Teams that did not qualify directly play here for the last spots in the main event.",
  },
  {
    id: 'group-stage',
    term: 'Group stage',
    ar: 'دور المجموعات',
    category: 'structure',
    short: 'الفرق بتتقسم مجموعات، وكل مجموعة بتلعب فيما بينها، وأول اتنين أو تلاتة بيكملوا.',
    shortEn: 'Teams are split into groups and play each other inside their group; the top two or three advance.',
    detail: 'الميزة إن كل فريق بيلعب أكتر من ماتش، فماتش واحد وحش مش بيخرجك على طول.',
    detailEn: 'The upside is that every team plays several matches, so one bad game does not knock you out immediately.',
  },
  {
    id: 'upper-lower-bracket',
    term: 'Upper / Lower bracket',
    ar: 'الشجرة العلوية والسفلية',
    category: 'structure',
    short: 'في النظام ده الخسارة في الشجرة العلوية بتنزلك للسفلية مش بتخرجك. اللي بيخسر في السفلية بيخرج.',
    shortEn: 'In this format, losing in the upper bracket drops you to the lower bracket instead of eliminating you. Lose in the lower bracket and you are out.',
    detail: 'الفايز من العلوية بيوصل للنهائي وهو مرتاح. الفايز من السفلية بيوصل بعد ماتشات أكتر، وده اللي بيخلي القصص حلوة.',
    detailEn: 'The upper bracket winner reaches the final rested. The lower bracket winner gets there after more matches, which is what makes the run so dramatic.',
  },
  {
    id: 'seeding',
    term: 'Seeding',
    ar: 'التصنيف',
    category: 'structure',
    short: 'ترتيب الفرق قبل القرعة، عشان الأقوى ما يتقابلوش بدري. الأول بيلعب مع الأخير عادة.',
    shortEn: 'How teams are ordered before the draw so the strongest do not meet early. Usually the top seed plays the lowest seed.',
  },
  {
    id: 'qualifier',
    term: 'Qualifier',
    ar: 'التصفيات',
    category: 'structure',
    short: 'بطولة صغيرة، أو سلسلة منها، بتحدد مين ياخد مكان في البطولة الكبيرة.',
    shortEn: 'A smaller tournament, or a series of them, that decides who earns a place at the big event.',
  },
  {
    id: 'wildcard',
    term: 'Wildcard',
    ar: 'وايلد كارد (بطاقة دعوة)',
    category: 'structure',
    short: 'مكان في البطولة مش جاي من التصفيات ولا من الترتيب، بيتحدد بمعيار تاني أو بدعوة.',
    shortEn: 'A tournament spot that does not come from qualifiers or standings — it is given by another criterion or an invitation.',
  },
  {
    id: 'split',
    term: 'Split',
    ar: 'مرحلة (سبليت)',
    category: 'structure',
    short: 'الموسم بيتقسم مراحل (سبليتات). كل مرحلة ليها دوري وتصفيات وأدوار إقصائية، وبعدها النقاط بتتجمع على مدار الموسم.',
    shortEn: 'The season is divided into splits. Each split has its own regular season, qualifiers and playoffs, and points add up across the year.',
  },
  {
    id: 'kickoff',
    term: 'Kickoff',
    ar: 'الافتتاحية',
    category: 'structure',
    short: 'أول بطولة في الموسم. بتبدأ بعد فترة راحة، وبتكون أول مرة نشوف فيها تشكيلات الفرق الجديدة.',
    shortEn: "The first tournament of the season. It starts after the break and is the first time we see the teams' new rosters.",
  },
  {
    id: 'regular-season',
    term: 'Regular season',
    ar: 'الدوري',
    category: 'structure',
    short: 'الجزء الطويل من الموسم: كل فريق بيلعب مع الكل، والترتيب بيتحدد بالنقاط.',
    shortEn: 'The long part of the season: every team plays everyone, and the standings are decided by points.',
  },
  {
    id: 'tier',
    term: 'Tier',
    ar: 'المستوى',
    category: 'structure',
    short: 'تصنيف غير رسمي لقوة البطولة. Tier 1 أعلى مستوى في العالم، وبعده Tier 2 وهكذا. الرقم أقل = مستوى أعلى.',
    shortEn: 'An unofficial ranking of tournament strength. Tier 1 is the top level in the world, then Tier 2 and so on. Lower number = higher level.',
  },
  {
    id: 'vct',
    term: 'VCT',
    category: 'valorant',
    short: 'Valorant Champions Tour، السلسلة الرسمية اللي بتنظمها Riot لفالورانت في كل العالم.',
    shortEn: 'Valorant Champions Tour — the official Riot-run series for VALORANT around the world.',
  },
  {
    id: 'vcl',
    term: 'VCL',
    category: 'valorant',
    short: 'Valorant Challengers، المستوى اللي تحت الـ VCT مباشرة. منه الفرق بتطلع للـ VCT.',
    shortEn: 'Valorant Challengers — the level directly below the VCT. Teams climb from here into the VCT.',
  },
  {
    id: 'erl',
    term: 'ERL',
    category: 'structure',
    short: 'ERL (EMEA Regional League): دوري إقليمي تابع لمنطقة EMEA (أوروبا والشرق الأوسط وأفريقيا) في ليج أوف ليجيندز، زي الدوري العربي.',
    shortEn: 'ERL (EMEA Regional League): a regional league in League of Legends covering Europe, the Middle East and Africa — the Arabian League is one of them.',
  },
  {
    id: 'masters-champions',
    term: 'Masters / Champions',
    category: 'valorant',
    short: 'أكبر بطولتين في فالورانت. Masters في وسط الموسم، وChampions في آخره وهي أهمهم.',
    shortEn: 'The two biggest VALORANT tournaments. Masters is mid-season, and Champions is at the end of the year and the most important of the two.',
  },

  // Match format
  {
    id: 'bo3-bo5',
    term: 'Best of 3 / Best of 5',
    ar: 'الفوز بـ 2 من 3 خرائط / 3 من 5 خرائط',
    category: 'matches',
    short: 'الفريق اللي بيكسب أغلبية الماتشات بيكسب السلسلة. في Bo3 محتاج اتنين، وفي Bo5 محتاج تلاتة.',
    shortEn: 'The team that wins the majority of the maps wins the series. In a Bo3 you need two map wins; in a Bo5 you need three.',
  },
  {
    id: 'match-point',
    term: 'Match point',
    ar: 'نقطة الحسم',
    category: 'matches',
    short: 'الفريق بقى على جولة واحدة من حسم الخريطة (في فالورانت: 12 جولة). ولو على خريطة واحدة من حسم السلسلة كلها بيتقال عليها series point.',
    shortEn: 'A team is one round away from closing the map (12 rounds in VALORANT). One map away from the series is a series point.',
  },
  {
    id: 'overtime',
    term: 'Overtime',
    ar: 'وقت إضافي',
    category: 'matches',
    short: 'في فالورانت، التعادل 12-12 بيوديك لوقت إضافي: جولتين كل مرة (هجوم ودفاع) لحد ما فريق يكسب الجولتين مع بعض. في ليج مفيش overtime، الماتش بيكمل لحد ما حد يدمر القاعدة.',
    shortEn: 'In VALORANT, a 12-12 tie goes to overtime: pairs of rounds (attack and defense) until one team wins both. League has no overtime — the game runs until a Nexus falls.',
  },
  {
    id: 'map-pool',
    term: 'Map pool',
    ar: 'الخرائط المتاحة',
    category: 'matches',
    short: 'مجموعة الخرائط المتاحة للعب التنافسي في الفترة دي (في فالورانت 7 خرائط بتدور). البطولة بتتلعب عليها، وكل فريق بيحضرها وبيستبعد منها في الـ veto.',
    shortEn: 'The set of maps available for competitive play right now (7 rotating maps in VALORANT). Events are played on them, and teams prepare and veto from this pool.',
  },
  {
    id: 'veto',
    term: 'Veto',
    ar: 'الاستبعاد',
    category: 'matches',
    short: 'الفريقين بيشيلوا خرائط بالتبادل قبل الماتش، لحد ما تفضل الخرائط اللي هيتلعبوا. كل فريق بيشيل الخريطة اللي مش بيلعبها.',
    shortEn: 'The two teams take turns removing maps before the match until only the maps to be played remain. Each team bans the map it does not want to play.',
  },
  {
    id: 'lan-online',
    term: 'LAN / Online',
    ar: 'حضوري (LAN) / أونلاين',
    category: 'matches',
    short: 'LAN يعني الفرق في مكان واحد على أجهزة البطولة. Online يعني كل واحد بيلعب من مكانه. الـ LAN هي المقياس الحقيقي.',
    shortEn: "LAN means the teams are in one place on the tournament's own PCs. Online means everyone plays from wherever they are. LAN is the true test.",
    detail: 'في الأونلاين فيه بينج وقطع نت، فنتيجة الماتش مش دايمًا بتعكس المستوى. عشان كده بطولات الـ LAN ليها وزن أكبر.',
    detailEn: 'Online brings ping and connection drops, so a result does not always reflect the real level. That is why LAN titles carry more weight.',
  },

  // Teams and players
  {
    id: 'roster',
    term: 'Roster',
    ar: 'التشكيلة',
    category: 'teams',
    short: 'قايمة اللاعبين المسجلين في الفريق دلوقتي.',
    shortEn: 'The list of players currently signed to a team.',
  },
  {
    id: 'sub',
    term: 'Sub',
    ar: 'بديل',
    category: 'teams',
    short: 'لاعب على الدكة، بينزل مكان واحد من الأساسيين لما يحصل ظرف أو لما الخطة تتغير.',
    shortEn: 'A bench player who steps in for a starter when something comes up or the plan changes.',
  },
  {
    id: 'benched',
    term: 'Benched',
    ar: 'على الدكة',
    category: 'teams',
    short: 'لاعب لسه في الفريق بس مش بيلعب. مش خروج، بس مش مشاركة.',
    shortEn: 'A player still on the team but not playing. Not a release — just not in the starting lineup.',
  },
  {
    id: 'free-agent',
    term: 'Free agent',
    ar: 'لاعب حر',
    category: 'teams',
    short: 'لاعب من غير فريق، وممكن أي حد يتعاقد معاه من غير ما يدفع لفريق تاني.',
    shortEn: 'A player without a team who can be signed by anyone without paying another team.',
  },
  {
    id: 'transfer-window',
    term: 'Transfer window',
    ar: 'فترة الانتقالات',
    category: 'teams',
    short: 'الفترة اللي الفرق مسموح لها تغير فيها التشكيلة. براها التغيير ممنوع أو محتاج موافقة.',
    shortEn: 'The period when teams are allowed to change their roster. Outside it, changes are banned or need approval.',
  },
  {
    id: 'scrim',
    term: 'Scrim',
    ar: 'تمرين',
    category: 'teams',
    short: 'ماتش تدريبي بين فريقين، مش بيتذاع ومش بيتحسب. الفرق بتستخدمه تجرب خطط قبل البطولة.',
    shortEn: 'A practice match between two teams, not streamed and not counted. Teams use it to test strategies before a tournament.',
  },
  {
    id: 'mvp',
    term: 'MVP',
    category: 'teams',
    short: 'أحسن لاعب في الماتش أو البطولة، حسب التصويت أو الأرقام.',
    shortEn: 'The best player of a match or tournament, decided by votes or stats.',
  },
  {
    id: 'igl',
    term: 'IGL',
    ar: 'قائد الفريق',
    category: 'teams',
    short: 'In-game leader، اللاعب اللي بياخد القرارات في الماتش: إمتى نهجم، إمتى نستنى، ونروح فين.',
    shortEn: 'In-game leader — the player who makes the calls during a match: when to attack, when to wait, and where to go.',
  },
  {
    id: 'entry-fragger',
    term: 'Entry fragger',
    ar: 'فاتح الهجوم',
    category: 'valorant',
    short: 'أول واحد بيدخل الموقع في الهجوم. شغله إنه يفتح الطريق، وغالبًا بيموت الأول.',
    shortEn: 'The first player into a site on attack. Their job is to open the way, and they usually die first.',
  },
  {
    id: 'lurker',
    term: 'Lurker',
    ar: 'المتسلل',
    category: 'valorant',
    short: 'لاعب بيلعب بعيد عن فريقه، بيستنى الفرصة ويضرب من ورا أو من ناحية تانية.',
    shortEn: 'A player who plays away from the team, waits for the moment and hits from behind or from another side.',
  },

  // In game
  {
    id: 'ace',
    term: 'Ace',
    ar: 'إيس',
    category: 'ingame',
    short: 'لاعب واحد يقتل الخمسة في الجولة لوحده. أندر حاجة في الماتش.',
    shortEn: 'One player killing all five enemies in a single round. The rarest thing in a match.',
  },
  {
    id: 'clutch',
    term: 'Clutch',
    ar: 'كلاتش',
    category: 'ingame',
    short: 'موقف صعب جدًا والفريق كله ميت، ولاعب واحد بيقلبه ويكسب الجولة.',
    shortEn: 'A very tough spot where the rest of the team is dead and one player turns it around to win the round.',
  },
  {
    id: 'eco-round',
    term: 'Eco round',
    ar: 'جولة اقتصادية',
    category: 'ingame',
    short: 'جولة الفريق بيلعبها بأقل فلوس، عشان يوفر للجولة اللي بعدها. الخسارة فيها مقبولة لو الفلوس اتحفظت.',
    shortEn: 'A round a team plays with very little money to save up for the next one. Losing it is fine as long as the cash is kept.',
  },

  {
    id: 'gank',
    term: 'Gank',
    ar: 'جانك',
    category: 'ingame',
    short: 'الجانجلر (أو أي حد من لين تاني) يروح يفاجئ لين ويهجم على اللي فيه. نجاح الجانك بيبقى بقتلة أو بفلاش الخصم.',
    shortEn: 'The jungler (or a laner) roaming to ambush a lane. A good gank ends in a kill or a burned Flash.',
  },
  {
    id: 'cs-farm',
    term: 'CS / Farm',
    ar: 'فارم',
    category: 'ingame',
    short: 'عدد المينيونز والوحوش اللي قتلتها بنفسك (الضربة الأخيرة). الفارم هو دخلك الأساسي من الذهب.',
    shortEn: 'Creep score: minions and monsters you last-hit yourself. Farming is your main gold income.',
  },
  {
    id: 'lane-jungle',
    term: 'Lane / Jungle',
    ar: 'لين / جانجل',
    category: 'ingame',
    short: 'اللينات هي الطرق التلاتة اللي عليها الأبراج والمينيونز. الجانجل هي المنطقة اللي بينهم، وفيها الوحوش والجانجلر.',
    shortEn: 'Lanes are the three paths with turrets and minions. The jungle is the area between them, with camps and the jungler.',
  },
  {
    id: 'cc',
    term: 'CC',
    ar: 'تقييد / تعطيل',
    category: 'ingame',
    short: 'Crowd control: أي تأثير بيوقفك أو يبطأك، زي الستان والروت والسلو. أهم حاجة في فتح أي قتال.',
    shortEn: 'Crowd control: anything that stops or slows you — stuns, roots, slows. It starts most fights.',
  },
  {
    id: 'kda',
    term: 'KDA',
    category: 'ingame',
    short: 'القتلات والموت والمساعدات بتاعتك في الماتش. رقم حلو لوحده مش معناه إنك لعبت صح.',
    shortEn: 'Your kills, deaths and assists. A pretty KDA alone does not mean you played well.',
  },
  {
    id: 'pentakill',
    term: 'Pentakill',
    ar: 'بينتا كيل',
    category: 'ingame',
    short: 'لاعب واحد يقتل الخمسة بتوع الخصم في قتال واحد. مقابل الـ Ace في فالورانت.',
    shortEn: 'One player killing all five enemies in a single fight — League’s version of an ace.',
  },
  {
    id: 'ward-vision',
    term: 'Ward / Vision',
    ar: 'وارد / رؤية',
    category: 'ingame',
    short: 'الوارد بيكشف حتة من الخريطة لفريقك. الرؤية هي اللي بتخليك تعرف الجانجلر فين قبل ما يوصلك.',
    shortEn: 'A ward reveals part of the map for your team. Vision is how you know where the jungler is before he arrives.',
  },
  {
    id: 'baron-dragon',
    term: 'Baron / Dragon',
    ar: 'بارون / تنين',
    category: 'ingame',
    short: 'أهداف كبيرة في النهر. التنين بيدي فريقك مزايا دايمة، والبارون بيقوي المينيونز وبيفتح الحصار آخر الجيم.',
    shortEn: 'Major river objectives. Dragons give permanent team buffs; Baron empowers minions and breaks sieges late.',
  },
  {
    id: 'split-push',
    term: 'Split push',
    ar: 'سبليت بوش',
    category: 'ingame',
    short: 'بطل يضغط لين لوحده بعيد عن فريقه، فيجبر الخصم يبعت له حد ويفتح مساحة لباقي الفريق.',
    shortEn: 'One champion pressuring a side lane alone, forcing a response and opening space for the rest of the team.',
  },
  {
    id: 'scaling',
    term: 'Scaling',
    ar: 'السكيلينج',
    category: 'ingame',
    short: 'قد إيه البطل بيقوى مع الوقت والذهب والمستويات. بطل سكيلينجه عالي ضعيف بدري ووحش آخر الجيم.',
    shortEn: 'How much a champion grows with time, gold and levels. High-scaling champions are weak early and monsters late.',
  },
  {
    id: 'teamfight',
    term: 'Teamfight',
    ar: 'تيم فايت',
    category: 'ingame',
    short: 'قتال الفريقين كاملين (5 ضد 5). اللي بيكسبه غالبًا بياخد الهدف اللي بعده.',
    shortEn: 'A full 5v5 fight. Whoever wins it usually takes the next objective.',
  },
  {
    id: 'ad-ap',
    term: 'AD / AP',
    category: 'ingame',
    short: 'AD ضرر هجوم فيزيائي بيقوي الضربات العادية ومهارات معينة. AP قوة سحر بتقوي المهارات السحرية. كل بطل بيتبني على واحد منهم غالبًا.',
    shortEn: 'AD is physical attack damage for autos and some abilities. AP is ability power for magic abilities. Most champions build one of the two.',
  },

  // VALORANT
  {
    id: 'duelist',
    term: 'Duelist',
    ar: 'المبارز',
    category: 'valorant',
    short: 'دور في فالورانت شغله إنه يفتح القتل. عنده أدوات بتساعده يدخل وياخد دويلات.',
    shortEn: 'A VALORANT role built around getting the first kill. Their kit helps them enter and take duels.',
  },
  {
    id: 'initiator',
    term: 'Initiator',
    ar: 'المبادر',
    category: 'valorant',
    short: 'دور بيكشف للفريق ويجهز الدخول: فلاشات، معلومات عن مكان الخصم، وضغط قبل الهجوم.',
    shortEn: 'A role that reveals for the team and sets up the entry: flashes, info on enemy positions and pressure before the push.',
  },
  {
    id: 'controller',
    term: 'Controller',
    ar: 'المتحكم',
    category: 'valorant',
    short: 'دور مسؤول عن الدخان، بيقطع الرؤية ويقفل الممرات عشان الفريق يعدي بأمان.',
    shortEn: 'The role in charge of smokes, cutting vision and blocking lanes so the team can cross safely.',
  },
  {
    id: 'sentinel',
    term: 'Sentinel',
    ar: 'الحارس',
    category: 'valorant',
    short: 'دور بيحمي الموقع بأدوات ثابتة: كاميرات، فخاخ، وجدران. شغله إنه يخلي الخصم يدفع التمن لو دخل.',
    shortEn: 'A role that locks down a site with stationary tools: cameras, traps and walls. Their job is to make the enemy pay for entering.',
    // Agents page uses الحارس for Sentinel; keep the glossary aligned.
  },
];

/** Normalised search: lower case, and Arabic diacritics and alef variants folded. */
export function searchGlossary(query: string, terms: GlossaryTerm[] = GLOSSARY): GlossaryTerm[] {
  const q = String(query || '')
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
  if (!q) return terms;
  return terms.filter((t) => {
    const hay = [t.term, t.ar || '', t.short, t.detail || '', t.shortEn, t.detailEn || '']
      .join(' ')
      .toLowerCase()
      .replace(/[\u064B-\u0652]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه');
    return hay.includes(q);
  });
}
