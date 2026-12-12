// Glossary of the terms an Arabic-speaking esports fan actually hits on this
// site. The English term is the one people search for; the Arabic is the
// explanation, written to be read once and understood, not to sound official.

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
  /** Optional extra line for the terms that need an example to land. */
  detail?: string;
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
    detail: 'في الكورة الإلكترونية بقت تحية عادية: أول ما الماتش يخلص، الفريقين بيكتبوها في الشات. لو حد قالها وانت لسه بتلعب، فده مش GG، ده استفزاز.',
  },
  {
    id: 'ez',
    term: 'EZ',
    category: 'basics',
    short: 'اختصار easy، بتتقال بعد الفوز بمعنى "كانت سهلة". غالبًا بتتقال للاستفزاز، والرد عليها إنك تكمل تلعب.',
  },
  {
    id: 'meta',
    term: 'Meta',
    ar: 'الميتا',
    category: 'basics',
    short: 'الطريقة اللي بيلعب بيها أحسن اللاعبين دلوقتي: الأبطال، الأسلحة، والخطط اللي بتكسب أكتر من غيرها في النسخة الحالية.',
    detail: 'الميتا مش ثابتة. بتتغير مع كل تحديث، ولما فريق يلاقي حاجة جديدة تكسب، الباقي بيقلدها وتبقى هي الميتا.',
  },
  {
    id: 'patch',
    term: 'Patch',
    ar: 'تحديث',
    category: 'basics',
    short: 'التحديث اللي بينزل من الشركة وبيغير أرقام اللعبة: قوة أبطال، أسعار أدوات، أو تصليحات.',
  },
  {
    id: 'buff-nerf',
    term: 'Buff / Nerf',
    ar: 'تقوية / إضعاف',
    category: 'basics',
    short: 'Buff يعني اللعبة قوّت الحاجة. Nerf يعني ضعّفتها. الاتنين بيحصلوا في نفس التحديث عادة.',
  },

  // Tournament structure
  {
    id: 'playoffs',
    term: 'Playoffs',
    ar: 'الأدوار الإقصائية',
    category: 'structure',
    short: 'آخر مرحلة في البطولة، اللي فيها الخسارة معناها خروج. اللي بيكسب فيها بيكمل، واللي بيخسر بيرجع بيته.',
    detail: 'قبلها بيكون فيه دور مجموعات أو دوري عادي، وده اللي بيحدد مين يتأهل للـ playoffs ومين لأ.',
  },
  {
    id: 'play-ins',
    term: 'Play-ins',
    ar: 'الدور التمهيدي',
    category: 'structure',
    short: 'بوابة دخول للبطولة الكبيرة. الفرق اللي مش متأهلة على طول بتلعب فيه عشان تاخد آخر أماكن الـ playoffs.',
  },
  {
    id: 'group-stage',
    term: 'Group stage',
    ar: 'دور المجموعات',
    category: 'structure',
    short: 'الفرق بتتقسم مجموعات، وكل مجموعة بتلعب فيما بينها، وأول اتنين أو تلاتة بيكملوا.',
    detail: 'الميزة إن كل فريق بيلعب أكتر من ماتش، فماتش واحد وحش مش بيخرجك على طول.',
  },
  {
    id: 'upper-lower-bracket',
    term: 'Upper / Lower bracket',
    ar: 'الشجرة العلوية والسفلية',
    category: 'structure',
    short: 'في النظام ده الخسارة في الشجرة العلوية بتنزلك للسفلية مش بتخرجك. اللي بيخسر في السفلية بيخرج.',
    detail: 'الفايز من العلوية بيوصل للنهائي وهو مرتاح. الفايز من السفلية بيوصل بعد ماتشات أكتر، وده اللي بيخلي القصص حلوة.',
  },
  {
    id: 'seeding',
    term: 'Seeding',
    ar: 'التصنيف',
    category: 'structure',
    short: 'ترتيب الفرق قبل القرعة، عشان الأقوى ما يتقابلوش بدري. الأول بيلعب مع الأخير عادة.',
  },
  {
    id: 'qualifier',
    term: 'Qualifier',
    ar: 'التصفيات',
    category: 'structure',
    short: 'بطولة صغيرة، أو سلسلة منها، بتحدد مين ياخد مكان في البطولة الكبيرة.',
  },
  {
    id: 'wildcard',
    term: 'Wildcard',
    ar: 'بطاقة استثنائية',
    category: 'structure',
    short: 'مكان في البطولة مش جاي من التصفيات ولا من الترتيب، بيتحدد بمعيار تاني أو بدعوة.',
  },
  {
    id: 'split',
    term: 'Split',
    ar: 'شوط',
    category: 'structure',
    short: 'الموسم بيتقسم شطور. كل شوط ليه دوري وتصفيات وأدوار إقصائية، وبعدها النقاط بتتجمع على مدار الموسم.',
  },
  {
    id: 'kickoff',
    term: 'Kickoff',
    ar: 'الافتتاحية',
    category: 'structure',
    short: 'أول بطولة في الموسم. بتبدأ بعد فترة راحة، وبتكون أول مرة نشوف فيها تشكيلات الفرق الجديدة.',
  },
  {
    id: 'regular-season',
    term: 'Regular season',
    ar: 'الدوري',
    category: 'structure',
    short: 'الجزء الطويل من الموسم: كل فريق بيلعب مع الكل، والترتيب بيتحدد بالنقاط.',
  },
  {
    id: 'tier',
    term: 'Tier',
    ar: 'المستوى',
    category: 'structure',
    short: 'تصنيف غير رسمي لقوة البطولة. Tier 1 أعلى مستوى في العالم، وبعده Tier 2 وهكذا. الرقم أقل = مستوى أعلى.',
  },
  {
    id: 'vct',
    term: 'VCT',
    category: 'structure',
    short: 'Valorant Champions Tour، السلسلة الرسمية اللي بتنظمها Riot لفالورانت في كل العالم.',
  },
  {
    id: 'vcl',
    term: 'VCL',
    category: 'structure',
    short: 'Valorant Challengers، المستوى اللي تحت الـ VCT مباشرة. منه الفرق بتطلع للـ VCT.',
  },
  {
    id: 'erl',
    term: 'ERL',
    category: 'structure',
    short: 'دوري إقليمي أوروبي في ليج أوف ليجيندز. كل منطقة ليها ERL بتغذي الدوري الأوروبي الكبير.',
  },
  {
    id: 'masters-champions',
    term: 'Masters / Champions',
    category: 'structure',
    short: 'أكبر بطولتين في فالورانت. Masters في وسط الموسم، وChampions في آخره وهي أهمهم.',
  },

  // Match format
  {
    id: 'bo3-bo5',
    term: 'Best of 3 / Best of 5',
    ar: 'أفضل من ٣ / أفضل من ٥',
    category: 'matches',
    short: 'الفريق اللي بيكسب أغلبية الماتشات بيكسب السلسلة. في Bo3 محتاج اتنين، وفي Bo5 محتاج تلاتة.',
  },
  {
    id: 'match-point',
    term: 'Match point',
    ar: 'نقطة الحسم',
    category: 'matches',
    short: 'الفريق بقى على خريطة واحدة من الفوز بالسلسلة. كل جولة بعد كده ممكن تحسم.',
  },
  {
    id: 'overtime',
    term: 'Overtime',
    ar: 'وقت إضافي',
    category: 'matches',
    short: 'التعادل في نهاية الخريطة بيوديك لوقت إضافي. كل فريق بيلعب جولات زيادة لحد ما حد يسبق بفارق نقطتين.',
  },
  {
    id: 'map-pool',
    term: 'Map pool',
    ar: 'الخرايط المتاحة',
    category: 'matches',
    short: 'الخرايط اللي البطولة بتتلعب عليها. كل فريق بيلعب على جزء منها بس، وده اللي بيخلي التحضير مهم.',
  },
  {
    id: 'veto',
    term: 'Veto',
    ar: 'الاستبعاد',
    category: 'matches',
    short: 'الفريقين بيشيلوا خرايط بالتبادل قبل الماتش، لحد ما تفضل الخرايط اللي هيتلعبوا. كل فريق بيشيل الخريطة اللي مش بيلعبها.',
  },
  {
    id: 'lan-online',
    term: 'LAN / Online',
    ar: 'على أرض الملعب / أونلاين',
    category: 'matches',
    short: 'LAN يعني الفرق في مكان واحد على أجهزة البطولة. Online يعني كل واحد بيلعب من مكانه. الـ LAN هي المقياس الحقيقي.',
    detail: 'في الأونلاين فيه بينج وقطع نت، فنتيجة الماتش مش دايمًا بتعكس المستوى. عشان كده بطولات الـ LAN ليها وزن أكبر.',
  },

  // Teams and players
  {
    id: 'roster',
    term: 'Roster',
    ar: 'التشكيلة',
    category: 'teams',
    short: 'قايمة اللاعبين المسجلين في الفريق دلوقتي.',
  },
  {
    id: 'sub',
    term: 'Sub',
    ar: 'بديل',
    category: 'teams',
    short: 'لاعب على الدكة، بينزل مكان واحد من الأساسيين لما يحصل ظرف أو لما الخطة تتغير.',
  },
  {
    id: 'benched',
    term: 'Benched',
    ar: 'على الدكة',
    category: 'teams',
    short: 'لاعب لسه في الفريق بس مش بيلعب. مش خروج، بس مش مشاركة.',
  },
  {
    id: 'free-agent',
    term: 'Free agent',
    ar: 'لاعب حر',
    category: 'teams',
    short: 'لاعب من غير فريق، وممكن أي حد يتعاقد معاه من غير ما يدفع لفريق تاني.',
  },
  {
    id: 'transfer-window',
    term: 'Transfer window',
    ar: 'فترة الانتقالات',
    category: 'teams',
    short: 'الفترة اللي الفرق مسموح لها تغير فيها التشكيلة. براها التغيير ممنوع أو محتاج موافقة.',
  },
  {
    id: 'scrim',
    term: 'Scrim',
    ar: 'تمرين',
    category: 'teams',
    short: 'ماتش تدريبي بين فريقين، مش بيتذاع ومش بيتحسب. الفرق بتستخدمه تجرب خطط قبل البطولة.',
  },
  {
    id: 'mvp',
    term: 'MVP',
    category: 'teams',
    short: 'أحسن لاعب في الماتش أو البطولة، حسب التصويت أو الأرقام.',
  },
  {
    id: 'igl',
    term: 'IGL',
    ar: 'قائد الفريق',
    category: 'teams',
    short: 'In-game leader، اللاعب اللي بياخد القرارات في الماتش: امتى نهجم، امتى نستنى، ونروح فين.',
  },
  {
    id: 'entry-fragger',
    term: 'Entry fragger',
    ar: 'فاتح الهجوم',
    category: 'teams',
    short: 'أول واحد بيدخل الموقع في الهجوم. شغله إنه يفتح الطريق، وغالبًا بيموت الأول.',
  },
  {
    id: 'lurker',
    term: 'Lurker',
    ar: 'اللي بيلف لوحده',
    category: 'teams',
    short: 'لاعب بيلعب بعيد عن فريقه، بيستنى الفرصة ويضرب من ورا أو من ناحية تانية.',
  },

  // In game
  {
    id: 'ace',
    term: 'Ace',
    ar: 'إيس',
    category: 'ingame',
    short: 'لاعب واحد يقتل الخمسة في الجولة لوحده. أندر حاجة في الماتش.',
  },
  {
    id: 'clutch',
    term: 'Clutch',
    ar: 'كلاتش',
    category: 'ingame',
    short: 'موقف صعب جدًا والفريق كله ميت، ولاعب واحد بيقلبه ويكسب الجولة.',
  },
  {
    id: 'eco-round',
    term: 'Eco round',
    ar: 'جولة اقتصادية',
    category: 'ingame',
    short: 'جولة الفريق بيلعبها بأقل فلوس، عشان يوفر للجولة اللي بعدها. الخسارة فيها مقبولة لو الفلوس اتحفظت.',
  },

  // VALORANT
  {
    id: 'duelist',
    term: 'Duelist',
    ar: 'المبارز',
    category: 'valorant',
    short: 'دور في فالورانت شغله إنه يفتح القتل. عنده أدوات بتساعده يدخل وياخد دويلات.',
  },
  {
    id: 'initiator',
    term: 'Initiator',
    ar: 'المبادر',
    category: 'valorant',
    short: 'دور بيكشف للفريق ويجهز الدخول: فلاشات، معلومات عن مكان الخصم، وضغط قبل الهجوم.',
  },
  {
    id: 'controller',
    term: 'Controller',
    ar: 'المتحكم',
    category: 'valorant',
    short: 'دور مسؤول عن الدخان، بيقطع الرؤية ويقفل الممرات عشان الفريق يعدي بأمان.',
  },
  {
    id: 'sentinel',
    term: 'Sentinel',
    ar: 'الحامي',
    category: 'valorant',
    short: 'دور بيحمي الموقع بأدوات ثابتة: كاميرات، فخاخ، وجدران. شغله إنه يخلي الخصم يدفع التمن لو دخل.',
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
    const hay = [t.term, t.ar || '', t.short, t.detail || '']
      .join(' ')
      .toLowerCase()
      .replace(/[\u064B-\u0652]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه');
    return hay.includes(q);
  });
}
