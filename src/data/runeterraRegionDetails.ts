/**
 * Hand-written, beginner-friendly region guides for the Lore page.
 * Facts follow Riot's official Universe region pages; the wording here is our
 * own plain-language explanation (Egyptian Arabic + English).
 * Positions are percentages on Riot's official Runeterra map texture.
 */
export interface RegionFact {
  labelAr: string;
  valueAr: string;
  labelEn: string;
  valueEn: string;
}

export interface RegionPlace {
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
}

export interface RegionDetail {
  id: string;
  emblem?: string;
  /** Percentage position on Riot's official world map. Missing = off-map realm. */
  map?: { x: number; y: number };
  taglineAr: string;
  taglineEn: string;
  /** Multi-paragraph plain-language explanation (separate paragraphs with \n\n). */
  summaryAr: string;
  summaryEn: string;
  facts: RegionFact[];
  places: RegionPlace[];
  startChampions: string[];
  startReasonAr: string;
  startReasonEn: string;
}

export const RUNETERRA_REGION_DETAILS: Record<string, RegionDetail> = {
  ionia: {
    id: 'ionia',
    emblem: '/lore/emblems/ionia.png',
    map: { x: 75, y: 39 },
    taglineAr: 'الأراضي الأولى: سحر وجمال وتوازن... وجرح لسه بيتداوى',
    taglineEn: 'The First Lands: magic, beauty, balance — and a wound still healing.',
    summaryAr: `أيونيا مش دولة عسكرية زي جيرانها؛ هي مجموعة مقاطعات وجزر متحالفة، وحياتها كلها مبنية على فكرة «التوازن» بين عالم البشر وعالم الأرواح. السحر هناك مش أداة بس، ده جزء من الطبيعة والناس، وعشان كده هتلاقي فيها أديرة محاربة وفنون قتالية وقساوسة وروحانيين عايشين جنب بعض.

من حوالي 12 سنة، نوكسوس غزت الأراضي الأولى ودمّرت أجزاء كبيرة منها. الأيونيون قدروا يطردوهم في الآخر، بس الثمن كان غالي جدًا، والغزو خلّف انقسام حقيقي: ناس زي رهبان شوجين والكينكو عايزة ترجع للعزلة والسلام، وناس تانية زي أخوية نافوري ووسام الظل شايفة إن السلام لوحده مش هيحمي البلد، وعايزة تستخدم السحر في بناء جيش موحّد يرد الصاع لنوكسوس.

الوضع الحالي: سلام هش. كل فصيل مقتنع إن طريقته هي الصح، والصراع على «روح أيونيا» نفسه ممكن يفتح الباب لغزو جديد.`,
    summaryEn:
      'Ionia is an allied archipelago of provinces built around balance between the material and spirit realms. Noxus invaded twelve years ago and was driven out at great cost, leaving the region split between isolationist traditions (Kinkou, Shojin) and militant factions (Navori Brotherhood, Order of Shadow) who want to weaponise Ionian magic.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'مقاطعات وأديرة متحالفة', labelEn: 'Government', valueEn: 'Allied provinces and orders' },
      { labelAr: 'البيئة', valueAr: 'أرخبيل غابات وجبال وأنهار سحرية', labelEn: 'Environment', valueEn: 'Archipelago of forests, mountains and spirit rivers' },
      { labelAr: 'مصدر القوة', valueAr: 'السحر الروحي والفنون القتالية', labelEn: 'Source of power', valueEn: 'Spirit magic and martial arts' },
      { labelAr: 'الوضع الحالي', valueAr: 'سلام هش بعد الغزو النوكسي', labelEn: 'Current situation', valueEn: 'Uneasy peace after the Noxian invasion' },
    ],
    places: [
      { nameAr: 'دير شوجين', nameEn: 'Shojin Monastery', descAr: 'دير محاربين عريق بيدافع عن قيم الشرف والتأمل والسلام.', descEn: 'An ancient warrior monastery devoted to honour, discipline and peace.' },
      { nameAr: 'حدائق الكينكو', nameEn: 'Kinkou Order', descAr: 'جماعة بتحرس التوازن بين عالم البشر وعالم الأرواح من غير ما تتدخل في السياسة.', descEn: 'Guardians of the balance between the material and spirit realms.' },
      { nameAr: 'بلاسيديوم', nameEn: 'Placidium', descAr: 'المدينة المقدسة المحايدة اللي بتجتمع فيها المقاطعات عشان تتفق.', descEn: 'The neutral sacred city where the provinces meet to decide their future.' },
    ],
    startChampions: ['Yasuo', 'Ahri', 'Irelia', 'Shen'],
    startReasonAr: 'قصصهم بتوريك أوجه أيونيا الأربعة: الشرف، السحر، الحرب، والتوازن.',
    startReasonEn: 'Their stories show the four faces of Ionia: honour, magic, war and balance.',
  },
  demacia: {
    id: 'demacia',
    emblem: '/lore/emblems/demacia.png',
    map: { x: 33, y: 46 },
    taglineAr: 'مملكة الشرف والعدل... اللي بتخاف من السحر',
    taglineEn: 'A kingdom of honour and justice — that fears magic.',
    summaryAr: `ديماسيا اتأسست بعد حروب الرون كملجأ للناس اللي عايزة تهرب من السحر. المدينة الكبرى اتبنت على حجر أبيض اسمه «بيتريكيت» (Petricite) بيمتص الطاقة السحرية، وده خلّى المملكة حصن منيع ضد أي ساحر. أهلها بيقدّسوا الشرف والعدل والواجب، وجيشهم من أقوى الجيوش في رونتيرا.

بس فيه تناقض كبير جوا المملكة: هي بتتكلم عن العدل والحرية، وفي نفس الوقت بتراقب السحرة وبتجبرهم يخفوا حقيقتهم. لوكس من أشهر الأمثلة: بنت عائلة نبيلة وبتخفي إنها ساحرة. وبعد ما سيلاس هرب من السجن، بقى واضح إن القانون نفسه هو اللي بيولّد الخوف والغضب.

الوضع الحالي: بعد موت الملك جارفان الثالث، ابنه الأمير جارفان الرابع لسه ما استلمش العرش رسميًا، والعائلات النبيلة مش متحمسة. مع صعود حركة الـ Mageseekers، المملكة واقفة على حافة صراع داخلي.`,
    summaryEn:
      'Founded after the Rune Wars as a refuge from sorcery, Demacia is built on petricite, a white stone that dampens magic. It prizes justice, honour and duty, yet treats mages with suspicion. After King Jarvan III’s death, the succession of Prince Jarvan IV is unresolved and the kingdom is divided over its anti-magic laws.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'ملكية وراثية وعائلات نبيلة', labelEn: 'Government', valueEn: 'Monarchy and noble houses' },
      { labelAr: 'البيئة', valueAr: 'سهول وغابات وجبال غنية بالمعادن', labelEn: 'Environment', valueEn: 'Farmland, forests and mineral mountains' },
      { labelAr: 'مصدر القوة', valueAr: 'جيش منظم + حجر Petricite', labelEn: 'Source of power', valueEn: 'Disciplined army and petricite' },
      { labelAr: 'الوضع الحالي', valueAr: 'أزمة خلافة وتوتر بين السحرة والقانون', labelEn: 'Current situation', valueEn: 'Succession crisis and mage unrest' },
    ],
    places: [
      { nameAr: 'المدينة الكبرى', nameEn: 'The Great City of Demacia', descAr: 'العاصمة المحصنة اللي بتحمي كل القرى والبلدات حوليها.', descEn: 'The fortified capital shielding the towns and farmlands around it.' },
      { nameAr: 'بحيرة سيلفرمير', nameEn: 'Silvermere', descAr: 'منطقة عائلات نبيلة زي عائلة كرونجارد، وفيها أسرار كتير عن السحرة.', descEn: 'A noble lake district tied to House Crownguard and its mage secrets.' },
      { nameAr: 'الحصون الحدودية', nameEn: 'Border Fortresses', descAr: 'خط الدفاع الأول ضد أي غزو من نوكسوس أو القبائل الشمالية.', descEn: 'The first line of defence against Noxus and the northern tribes.' },
    ],
    startChampions: ['Garen', 'Lux', 'JarvanIV', 'Fiora'],
    startReasonAr: 'من فارس الـ Dauntless للساحرة اللي بتخفي نفسها: دول بيوروكا قلب الصراع.',
    startReasonEn: 'From the Dauntless Vanguard to a hidden mage, they show the heart of Demacia’s conflict.',
  },
  noxus: {
    id: 'noxus',
    emblem: '/lore/emblems/noxus.png',
    map: { x: 52.2, y: 44.4 },
    taglineAr: 'القوة فوق كل شيء... والطموح بيفتح كل الأبواب',
    taglineEn: 'Strength above all — and ambition opens every door.',
    summaryAr: `نوكسوس إمبراطورية ضخمة سمعتها مرعبة، وده مش بدون سبب: جيشها بيوسّع حدودها كل سنة. بس اللي بيبص جوه الإمبراطورية هيكتشف حاجة مفاجئة — نوكسوس مجتمع بيحترم القوة والموهبة أكتر من النسب. أي حد، مهما كان أصله أو فلوسه، يقدر يوصل لمنصب كبير لو أثبت جدارته أو ذكائه أو قوته السحرية.

الجذور بدأت من قبائل «نوكسي» الوحشية اللي استولت على مدينة قديمة، ومنها اتبنى الحصن الخالد. وعشان كده النوكسيين عندهم فخر شديد بالبقاء والصراع. بس المثالية دي مش كاملة: البيوت النبيلة القديمة — ووراها «الوردة السوداء» — لسه مسيطرة على حاجات كتير من تحت لتحت.

الوضع الحالي: نوكسوس لسه بتتوسع، بس أكبر خطر عليها ممكن يكون من جواها مش من أعدائها.`,
    summaryEn:
      'Noxus is an expansionist empire that values strength, talent and ambition above birth. Anyone can rise through its ranks if they prove themselves, yet the old noble houses still hold hidden power. Its armies keep pushing outward while rivals scheme within the capital, the Immortal Bastion.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'إمبراطورية عسكرية بقيادة ثلاثية (Trifarix)', labelEn: 'Government', valueEn: 'Military empire ruled by the Trifarix' },
      { labelAr: 'البيئة', valueAr: 'قلوب جبلية ومدن صناعية وحصون', labelEn: 'Environment', valueEn: 'Highlands, industrial cities and fortresses' },
      { labelAr: 'مصدر القوة', valueAr: 'الجيش + السحر + الدهاء', labelEn: 'Source of power', valueEn: 'Army, magic and cunning' },
      { labelAr: 'الوضع الحالي', valueAr: 'توسع دائم وصراع خفي مع النبلاء', labelEn: 'Current situation', valueEn: 'Endless expansion and hidden noble rivalry' },
    ],
    places: [
      { nameAr: 'الحصن الخالد', nameEn: 'The Immortal Bastion', descAr: 'العاصمة القديمة اللي اتبنت فوق أنقاض مدينة أقدم منها بكتير.', descEn: 'The ancient capital built over the ruins of an even older city.' },
      { nameAr: 'ساحة الإثبات', nameEn: 'The Reckoning', descAr: 'حيث يتحدد مصير الأقوياء بالقتال أو الدهاء قدام الشعب.', descEn: 'The arena where the ambitious prove their worth before the empire.' },
      { nameAr: 'الأراضي المحتلة', nameEn: 'Conquered Lands', descAr: 'مناطق كتير دخلت تحت الحكم النوكسي وبتتغير ثقافتها مع الوقت.', descEn: 'Territories absorbed into the empire, slowly reshaped by its rule.' },
    ],
    startChampions: ['Darius', 'Katarina', 'Swain', 'Draven'],
    startReasonAr: 'من قائد الجيش لعراب السياسة: دول بيوروكا معنى القوة في نوكسوس.',
    startReasonEn: 'From the Hand of Noxus to its grand general, they show what power means here.',
  },
  freljord: {
    id: 'freljord',
    emblem: '/lore/emblems/freljord.png',
    map: { x: 41, y: 31 },
    taglineAr: 'أرض الجليد اللي مبتغفرش... ولا بتنسى',
    taglineEn: 'A frozen land that forgives nothing — and forgets nothing.',
    summaryAr: `فريليورد شمال رونتيرا، أرض قاسية من الثلج والجليد، وأهلها اتولدوا محاربين. القبائل هناك فخورة باستقلالها، وبتشوف إن الحضارات التانية ناعمة ومش فاهمة إن الشتاء هو اللي بيعلّم الناس الصبر والقوة.

من آلاف السنين، تحالف ثلاث أخوات — أفاروسا وسيريلدا وليساندرا — اتكسر في حرب كارثية، والنتيجة كانت شتاء شبه دائم وحرب أهلية مستمرة. دلوقتي القبائل متقسمة: الأفاروسان بقيادة آشي بتحاول توحّدهم، والمخلب الشتوي بقيادة سيجواني عايزة تغزو وتاخد اللي هما شايفينه حقهم، وحراس الصقيع بقيادة ليساندرا عندهم أسرار قديمة.

وفوق كل ده، في حكايات عن آلهة قديمة زي فوليبير وأورن وأنيفيا، ودم الـ Iceborn اللي بيمنح بعض البشر قوة الجليد. الوضع الحالي: الحرب راجعة، ومحدش هيعرف يهرب منها.`,
    summaryEn:
      'The Freljord is a brutal northern land of ice and snow ruled by rival tribes: Ashe’s Avarosans, Sejuani’s Winter’s Claw and Lissandra’s Frostguard. An ancient war between three sisters shattered the region and brought near-endless winter, while old gods and Iceborn blood still shape its fate.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'قبائل وعشائر متنافسة', labelEn: 'Government', valueEn: 'Rival tribes and clans' },
      { labelAr: 'البيئة', valueAr: 'جليد وثلوج وجبال بركانية', labelEn: 'Environment', valueEn: 'Ice, snow and volcanic mountains' },
      { labelAr: 'مصدر القوة', valueAr: 'الدم الجليدي (Iceborn) وآلهة قديمة', labelEn: 'Source of power', valueEn: 'Iceborn blood and old gods' },
      { labelAr: 'الوضع الحالي', valueAr: 'حرب أهلية على وشك الانفجار', labelEn: 'Current situation', valueEn: 'Civil war on the horizon' },
    ],
    places: [
      { nameAr: 'قلعة فروستجوارد', nameEn: 'Frostguard Citadel', descAr: 'معقل ليساندرا وأنصارها في قلب الجليد.', descEn: 'Lissandra’s frozen stronghold at the heart of the north.' },
      { nameAr: 'أراضي أفاروسان', nameEn: 'Avarosan Lands', descAr: 'قبائل بتجمعها آشي حول حلم السلام والوحدة.', descEn: 'Tribes gathered by Ashe around a dream of peace and unity.' },
      { nameAr: 'مخيم المخلب الشتوي', nameEn: 'Winter’s Claw Camps', descAr: 'معسكرات سيجواني اللي بتعيش على الغزو والحرب.', descEn: 'Sejuani’s warbands, living for raids and conquest.' },
    ],
    startChampions: ['Ashe', 'Braum', 'Lissandra', 'Volibear'],
    startReasonAr: 'آشي بتحاول توحّد الشمال، وبراوم بيحمي الناس، وليساندرا بتخفي أخطر سر.',
    startReasonEn: 'Ashe dreams of unity, Braum protects the weak, and Lissandra hides the darkest secret.',
  },
  piltover: {
    id: 'piltover',
    emblem: '/lore/emblems/piltover.png',
    map: { x: 56.2, y: 50.2 },
    taglineAr: 'مدينة التقدم: الاختراع هنا بيغيّر العالم... وبيدفع تمنه',
    taglineEn: 'The City of Progress: invention changes the world here — at a price.',
    summaryAr: `بيلتوفر مدينة متقدمة على جروف عالية فوق مدينة زون، ومكانتها مش جاية من جيشها قد ما جاية من التجارة والعلوم. هي مركز الفنون والصناعة في فالوران، وأقوى سلاح فيها هو الـ Hextech: تقنية بتمزج السحر بالآلة وتخلي الاختراعات الخيالية حقيقة.

المدينة بتجذب العقول اللامعة من كل حتة في العالم، والعائلات التجارية بتصرف ثروات على الأبحاث والأبراج والمشاريع الغريبة. أي حد عنده فكرة عبقرية ممكن يبقى ثري بين ليلة وضحاها. بس فيه ناحية تانية: الازدهار ده مبني على مدينة تحت الأرض هي زون، وكل ما بيلتوفر تعلو أكتر، الفرق بين اللي فوق واللي تحت بيكبر.

الوضع الحالي: بيلتوفر في أحسن أيامها، بس توترها مع زون واختراعات الـ Hextech اللي خرجت عن السيطرة بيهددوا الاستقرار.`,
    summaryEn:
      'Piltover is a wealthy, progressive city-state on the cliffs above Zaun. Its influence comes from trade, craftsmanship and Hextech — magic fused with machinery — rather than military might. The city’s merchant houses and academy chase the next breakthrough, while the undercity below pays much of the cost.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'مجلس من العائلات التجارية', labelEn: 'Government', valueEn: 'Council of merchant houses' },
      { labelAr: 'البيئة', valueAr: 'مدينة على الجروف بموانئ وبوابات بحرية', labelEn: 'Environment', valueEn: 'Cliffside city with sea-gates and harbours' },
      { labelAr: 'مصدر القوة', valueAr: 'الـ Hextech والعلوم والتجارة', labelEn: 'Source of power', valueEn: 'Hextech, science and commerce' },
      { labelAr: 'الوضع الحالي', valueAr: 'انفجار اختراعات وتوتر مع زون', labelEn: 'Current situation', valueEn: 'Tech boom and rising tension with Zaun' },
    ],
    places: [
      { nameAr: 'أكاديمية بيلتوفر', nameEn: 'The Academy', descAr: 'قلب العلم في المدينة، ومنها خرجت أعظم اختراعات الـ Hextech.', descEn: 'The beating heart of Piltover science and Hextech research.' },
      { nameAr: 'بوابات البحر', nameEn: 'The Sun Gates', descAr: 'بوابات ضخمة بتتحكم في حركة السفن والتجارة الداخلة للمدينة.', descEn: 'Colossal sea-gates controlling the trade fleets entering the city.' },
      { nameAr: 'قصر ميداردا', nameEn: 'House Medarda Estate', descAr: 'بيت من أقوى العائلات النبيلة وأكثرها نفوذًا في السياسة.', descEn: 'The estate of one of Piltover’s most powerful and political houses.' },
    ],
    startChampions: ['Jayce', 'Caitlyn', 'Vi', 'Ezreal'],
    startReasonAr: 'جيس بيبني المستقبل، وكايتلين وڤاي بيحموا المدينة، وإزريال بيدوّر على المجد.',
    startReasonEn: 'Jayce builds the future, Caitlyn and Vi protect the city, and Ezreal chases glory.',
  },
  zaun: {
    id: 'zaun',
    emblem: '/lore/emblems/zaun.png',
    map: { x: 61, y: 55.4 },
    taglineAr: 'تحت المدينة... حيث الدخان بيلد العباقرة والفرص',
    taglineEn: 'Beneath the city — where the smoke breeds genius and opportunity.',
    summaryAr: `زون مدينة صناعية كبيرة في الوديان والأنفاق تحت بيلتوفر. زمان كانت المدينة والمدينة اللي فوقها حتة واحدة، لكن دلوقتي بقوا مجتمعين منفصلين بس مرتبطين: بيلتوفر بتاخد الثروة، وزون بتاخد المخلفات والصناعة والأنشطة اللي ممنوعة فوق.

الحياة في زون صعبة: دخان سام، مياه ملوثة، وأنابيب صداها مالي المكان. بس في نفس الوقت، الناس هناك vibrant جدًا وذكاءهم حاد. الـ Chemtech — تقنية كيميائية خطيرة — بتخلي أي حد يقدر يعدّل جسمه أو يبني سلاح أو يخترع حاجة مفيدة. السوق السوداء بتوفر أي حاجة، والعصابات وأباطرة الكيماويات بيسيطروا على الأحياء.

الوضع الحالي: زون مش هادئة أبدًا؛ فيها صراع دائم على النفوذ، وتجارب علمية ممكن تنقذ أو تدمر.`,
    summaryEn:
      'Zaun is the sprawling undercity beneath Piltover, once part of the same settlement and now a separate but symbiotic society. Its canyons are choked with smog and toxic runoff, yet its people are inventive and vibrant. Chemtech, black markets and chem-barons shape daily life in the absence of real law.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'أباطرة الكيماويات والعصابات', labelEn: 'Government', valueEn: 'Chem-barons and gangs' },
      { labelAr: 'البيئة', valueAr: 'وديان وصناعات ودخان وأنابيب', labelEn: 'Environment', valueEn: 'Canyons, industry, smog and pipework' },
      { labelAr: 'مصدر القوة', valueAr: 'الـ Chemtech والسوق السوداء', labelEn: 'Source of power', valueEn: 'Chemtech and the black market' },
      { labelAr: 'الوضع الحالي', valueAr: 'فوضى منظمة وتجارب خطيرة', labelEn: 'Current situation', valueEn: 'Organised chaos and dangerous experiments' },
    ],
    places: [
      { nameAr: 'الوادي العميق', nameEn: 'The Sump', descAr: 'أعمق وأخطر أجزاء زون، حيث تتراكم المخلفات السامة.', descEn: 'The deepest, most toxic level of the undercity.' },
      { nameAr: 'السوق الأسود', nameEn: 'The Black Market', descAr: 'أي حاجة ممكن تتشرى هنا... لو معاك التمن.', descEn: 'Almost anything can be bought here — if you can pay.' },
      { nameAr: 'مصانع الكيمو', nameEn: 'Chemtech Refineries', descAr: 'قلب اقتصاد زون وموطن أخطر تجاربها.', descEn: 'The engines of Zaun’s economy and its most dangerous experiments.' },
    ],
    startChampions: ['Jinx', 'Ekko', 'Viktor', 'Warwick'],
    startReasonAr: 'جينكس بتمثل الفوضى، وإيكو الأمل، وفيكتور الطموح، ووارويك ضحية التجارب.',
    startReasonEn: 'Jinx is chaos, Ekko is hope, Viktor is ambition, and Warwick is what the city does to its people.',
  },
  shurima: {
    id: 'shurima',
    emblem: '/lore/emblems/shurima.png',
    map: { x: 54.4, y: 66.4 },
    taglineAr: 'إمبراطورية تحت الرمال... وشمس لسه بتشرق من جديد',
    taglineEn: 'An empire buried under the sands — and a sun rising again.',
    summaryAr: `شوريما كانت أعظم حضارة في جنوب رونتيرا، إمبراطورية امتدت على قارة كاملة وحكمها محاربون خالدون اسمهم «الصاعدون» (Ascended)، اللي منحتهم قوة قرص الشمس أجسادًا إلهية. الإمبراطورية فرضت سلام طويل، وأي دولة تفكر تتمرد — زي إيكاثيا — كانت بتسحق بلا رحمة.

بعد آلاف السنين من الازدهار، محاولة الإمبراطور أزير الأخيرة إنه يصعد للسماء فشلت بسبب خيانة زيراث، والنتيجة كانت انفجار قرص الشمس ودفن العاصمة تحت الرمال. الحضارة العظيمة بقت أسطورة، وأغلب أهل شوريما بقوا بدو ورحّالة وصيادين كنوز ومأجورين.

الوضع الحالي: الرياح اتغيرت. فيه همس في قلب الصحراء إن أزير رجع، وإن شوريما على وشك تنهض من جديد.`,
    summaryEn:
      'Shurima was once a continent-spanning empire ruled by the Ascended god-warriors, raised by the Sun Disc. Emperor Azir’s failed Ascension destroyed the capital and buried the empire in sand for millennia. Now nomads, treasure hunters and mercenaries roam the desert as whispers spread that Azir has returned.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'إمبراطورية إلهية قديمة بقيادة الصاعدين', labelEn: 'Government', valueEn: 'Ancient god-emperor and Ascended Host' },
      { labelAr: 'البيئة', valueAr: 'صحراء واسعة وواحات وآثار', labelEn: 'Environment', valueEn: 'Vast deserts, oases and ruins' },
      { labelAr: 'مصدر القوة', valueAr: 'قرص الشمس + دم الصاعدين', labelEn: 'Source of power', valueEn: 'The Sun Disc and Ascended blood' },
      { labelAr: 'الوضع الحالي', valueAr: 'نهضة جديدة بقيادة أزير', labelEn: 'Current situation', valueEn: 'A new rise under Azir' },
    ],
    places: [
      { nameAr: 'قرص الشمس', nameEn: 'The Sun Disc', descAr: 'المعجزة الذهبية اللي بتمنح البشر قوة الصعود.', descEn: 'The golden disc that can transform mortals into Ascended.' },
      { nameAr: 'مدينة شوريما القديمة', nameEn: 'Ancient Shurima', descAr: 'العاصمة اللي اتدفنت تحت الرمال لآلاف السنين.', descEn: 'The capital that lay buried beneath the sands for millennia.' },
      { nameAr: 'أيكاثيا', nameEn: 'Icathia', descAr: 'المدينة المتمردة اللي فتحت بوابات الفراغ على العالم.', descEn: 'The rebel city that opened the Void’s gates upon the world.' },
    ],
    startChampions: ['Azir', 'Nasus', 'Sivir', 'Taliyah'],
    startReasonAr: 'أزير بيحلم بالنهضة، وناسوس حارس الحكمة، وسيفير دمها مفتاح، وتاليا بتبحث عن مكانها.',
    startReasonEn: 'Azir dreams of rebirth, Nasus guards wisdom, Sivir’s blood is a key, and Taliyah seeks her place.',
  },
  targon: {
    id: 'targon',
    emblem: '/lore/emblems/targon.png',
    map: { x: 7.2, y: 35.6 },
    taglineAr: 'أعلى جبل في العالم... وباب السما',
    taglineEn: 'The highest mountain in the world — and the door to the heavens.',
    summaryAr: `جبل تارجون أعلى قمة في رونتيرا، مكان نائي جدًا وصعب الوصول ليه، بس أساطيره بتجذب الحالمين والمجانين والباحثين عن المجد. اللي بيقدر يوصل للقمة بيرجع غالبًا شخص تاني خالص: إما عينيه فضيت من اللي شافه، أو اتغيّر تمامًا لأنه اتحد مع كائن سماوي اسمه «Aspect».

الـ Aspects قوى إلهية بتمثل مفاهيم زي الشمس والقمر والحرب والنجوم، وكل واحد بيختار بشر معينين يحملوا قوته. من هنا طلع الصراع القديم بين السولاري (عبدة الشمس) واللوناري (عبدة القمر)، وكذلك قبائل الراكور المحاربة.

الوضع الحالي: تارجون لسه مكان مقدس ومغلق، بس اللي بيصعد القمة مش بيرجع زي ما كان أبدًا.`,
    summaryEn:
      'Mount Targon is the tallest, most remote peak in Runeterra. Few who climb it return unchanged: some are chosen by celestial Aspects and gain godlike power and a destiny they barely understand. The mountain is also home to the sun-worshipping Solari, the moon-worshipping Lunari and the warrior Rakkor tribes.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'قبائل وعقائد دينية (سولاري ولوناري)', labelEn: 'Government', valueEn: 'Tribes and religious orders (Solari, Lunari)' },
      { labelAr: 'البيئة', valueAr: 'قمم جبلية عالية وثلوج وسحاب', labelEn: 'Environment', valueEn: 'Towering peaks, snow and clouds' },
      { labelAr: 'مصدر القوة', valueAr: 'الـ Aspects السماوية وضوء الشمس والقمر', labelEn: 'Source of power', valueEn: 'Celestial Aspects, sun and moon light' },
      { labelAr: 'الوضع الحالي', valueAr: 'صراع قديم بين عبدة الشمس والقمر', labelEn: 'Current situation', valueEn: 'Old conflict between sun and moon followers' },
    ],
    places: [
      { nameAr: 'قمة تارجون', nameEn: 'The Peak', descAr: 'المكان اللي بيتم فيه الاتحاد بين البشر والـ Aspects.', descEn: 'Where mortals and Aspects are joined.' },
      { nameAr: 'معبد السولاري', nameEn: 'Solari Temple', descAr: 'معقل عبدة الشمس وحراس النور.', descEn: 'The stronghold of the sun-worshippers and their light-bearers.' },
      { nameAr: 'أراضي الراكور', nameEn: 'Rakkor Lands', descAr: 'قبائل محاربة عايشة على سفوح الجبل.', descEn: 'Warrior tribes living on the mountain’s slopes.' },
    ],
    startChampions: ['Leona', 'Diana', 'Pantheon', 'Zoe'],
    startReasonAr: 'ليونا وديانا بيوروكا صراع الشمس والقمر، وبانثيون وزوي بيوروكا معنى أن تبقى وعاء لقوة سماوية.',
    startReasonEn: 'Leona and Diana embody the sun–moon conflict, while Pantheon and Zoe show what carrying a celestial power costs.',
  },
  ixtal: {
    id: 'ixtal',
    emblem: '/lore/emblems/ixtal.png',
    map: { x: 68.6, y: 65.2 },
    taglineAr: 'أدغال مخفية... وأقدم سحر في العالم',
    taglineEn: 'Hidden jungles — and the oldest magic in the world.',
    summaryAr: `إيكستال حضارة قديمة مخفية في أدغال رونتيرا، وأهلها من أقوى مستخدمي السحر العنصري في العالم. ثقافتهم أقدم بكتير من شوريما، وكانت جزء من هجرة كبيرة غربًا ساهمت في حضارات زي البوهرو وهاليا وحتى نشأة أول الصاعدين.

عشان ينجوا من الفراغ والداركين، الإيكستاليون اختاروا يبعدوا عن العالم ويستخدموا الغابة كدرع. بنوا مدينة متطورة اسمها «إيكساوكان» عايشة في قلب الأدغال، وخلّوا حدودهم محمية بسحر قوي. المشكلة إن العزلة دي خلّتهم شايفين أي حد من بره كأنه أقل منهم أو مجرد مدّعي، فبقوا متشددين ومش سهلين أبدًا.

الوضع الحالي: إيكساوكان لسه شبه مستقلة تمامًا عن العالم، بس شباب زي كيانا بدأوا يتساءلوا عن مكانهم الحقيقي في عالم أكبر.`,
    summaryEn:
      'Ixtal is an ancient, secluded jungle civilisation renowned for elemental magic. Its people survived the Void and the Darkin by withdrawing behind a shield of wilderness, building the hidden arcology-city of Ixaocan. Ixtali culture considers outsiders upstarts and guards its secrets fiercely.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'طبقة حاكمة من الـ Yun Tal وعائلات نبيلة', labelEn: 'Government', valueEn: 'The Yun Tal ruling caste and noble houses' },
      { labelAr: 'البيئة', valueAr: 'أدغال كثيفة ومدينة إيكساوكان', labelEn: 'Environment', valueEn: 'Dense jungle and the city of Ixaocan' },
      { labelAr: 'مصدر القوة', valueAr: 'سحر العناصر الأربعة', labelEn: 'Source of power', valueEn: 'Elemental magic' },
      { labelAr: 'الوضع الحالي', valueAr: 'عزلة متعمدة وحذر من الغرباء', labelEn: 'Current situation', valueEn: 'Deliberate isolation and suspicion of outsiders' },
    ],
    places: [
      { nameAr: 'إيكساوكان', nameEn: 'Ixaocan', descAr: 'العاصمة المخفية اللي بتمزج العمارة المتطورة بالطبيعة.', descEn: 'The hidden capital blending advanced architecture with the jungle.' },
      { nameAr: 'معابد العناصر', nameEn: 'Elemental Temples', descAr: 'أماكن بيتعلم فيها الإيكستاليون التحكم في العناصر.', descEn: 'Where Ixtali mages learn to command the elements.' },
      { nameAr: 'الحدود المحمية', nameEn: 'The Warded Borders', descAr: 'خطوط سحرية بتمنع أي غريب من دخول الأدغال.', descEn: 'Magical wards that keep strangers out of the jungle.' },
    ],
    startChampions: ['Qiyana', 'Neeko', 'Rengar', 'Nidalee'],
    startReasonAr: 'كيانا بتحلم بالسلطة، ونيكو بتكتشف العالم، ورينجار ونيدالي أقرب للغابة من أي مدينة.',
    startReasonEn: 'Qiyana craves power, Neeko explores the world, and Rengar and Nidalee belong to the wild.',
  },
  bilgewater: {
    id: 'bilgewater',
    emblem: '/lore/emblems/bilgewater.png',
    map: { x: 45.6, y: 59.4 },
    taglineAr: 'ميناء بلا قانون... وفرصة لكل هارب',
    taglineEn: 'A lawless port — and a fresh start for anyone running from something.',
    summaryAr: `بيلج ووتر مدينة ميناء في أرخبيل «اللهب الأزرق»، ومفيش فيها حكومة رسمية ولا قوانين تجارة. هنا هتلاقي صيادي وحوش البحر، وعصابات الموانئ، ومهربين من كل حتة في العالم. أي حد هربان من دين أو محاكمة أو ماضي وحش يقدر يبدأ من جديد... بشرط ما يسألش حد عن ماضيه.

المدينة خطيرة جدًا: كل يوم ممكن تلاقي مسافر غافل طافي في الميناء وجيبه فاضي. بس في نفس الوقت مليانة فرص: الذهب بيشتري أي حاجة، من تقنيات Hextech ممنوعة لحد حماية أقوى رؤساء العصابات. الثقافة هناك خليط من كل بلاد رونتيرا، والأساطير البحرية جزء من الحياة اليومية.

الوضع الحالي: بعد إزاحة آخر «ريفر كينج»، القباطنة الكبار بيفاوضوا على شكل الحكم الجديد، والمدينة في مرحلة انتقالية.`,
    summaryEn:
      'Bilgewater is a lawless port city in the Blue Flame Isles, home to monster hunters, smugglers and fugitives. With no formal government, coin buys almost anything — from outlawed Hextech to a crime lord’s favour. After the fall of the last reaver king, its captains are jostling to decide the city’s future.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'فوضى وسيطرة قباطنة وعصابات', labelEn: 'Government', valueEn: 'No formal rule; captains and gangs' },
      { labelAr: 'البيئة', valueAr: 'جزر استوائية وميناء ومرافئ', labelEn: 'Environment', valueEn: 'Tropical islands, harbour and docks' },
      { labelAr: 'مصدر القوة', valueAr: 'الذهب والسلاح والتحالفات', labelEn: 'Source of power', valueEn: 'Gold, steel and alliances' },
      { labelAr: 'الوضع الحالي', valueAr: 'فراغ سلطة بعد سقوط آخر ريفر كينج', labelEn: 'Current situation', valueEn: 'Power vacuum after the last reaver king' },
    ],
    places: [
      { nameAr: 'ميناء بيلج ووتر', nameEn: 'Bilgewater Harbour', descAr: 'قلب المدينة وملتقى السفن والقباطنة والتجار.', descEn: 'The city’s heart, crowded with ships, captains and traders.' },
      { nameAr: 'أرصفة الصيد', nameEn: 'The Slaughter Docks', descAr: 'أرصفة صيادي وحوش البحر وبيع جلودها وذكرياتها.', descEn: 'The docks where sea monsters are butchered and sold.' },
      { nameAr: 'المرافئ العائمة', nameEn: 'The Floating Docks', descAr: 'أحياء كاملة مبنية فوق المراكب والعوامات.', descEn: 'Whole districts built over boats and pontoons.' },
    ],
    startChampions: ['MissFortune', 'Gangplank', 'Pyke', 'Illaoi'],
    startReasonAr: 'ميس فورتشن بتطارد السلطة، وجانجبلاك ملك القراصنة السابق، وبايك ضحيته، وإيلاوي كاهنة الإله.',
    startReasonEn: 'Miss Fortune hunts power, Gangplank ruled before her, Pyke is his victim, and Illaoi speaks for a god.',
  },
  shadowisles: {
    id: 'shadowisles',
    emblem: '/lore/emblems/shadowisles.png',
    map: { x: 15.8, y: 64.2 },
    taglineAr: 'جنة اتحولت لكابوس... والضباب الأسود لسه بيتوسع',
    taglineEn: 'A paradise turned nightmare — and the Black Mist keeps spreading.',
    summaryAr: `جزر الظلال كانت زمان اسمها «الجزر المباركة»، حضارة نبيلة ومتنورة مشهورة بالعلم والشفاء. من أكتر من ألف سنة، الملك فيجو حاول يرجع زوجته إيزولدي للحياة بأي طريقة، وده أطلق كارثة سحرية اسمها «الروينيشن» (The Ruination) خلطت عالم المادة بعالم الأرواح ودمّرت كل حاجة في لحظة.

من ساعتها، الضباب الأسود بيغطي الجزر بشكل دائم، وبيشفط حياة أي إنسان يدخلها. اللي بيموت جوا الضباب بيفضل محبوس كروح تايهة للأبد. والأسوأ إن قوة الضباب بتزيد كل سنة، والأرواح القوية بقت تقدر تخرج للعالم كله في هجمات معروفة باسم «الحصاد» (The Harrowing).

الوضع الحالي: جزر الظلال مش مجرد مكان بعيد؛ الضباب بيكبر، وتهديده بيوصل لشواطئ بيلج ووتر وغيرها.`,
    summaryEn:
      'The Shadow Isles were once the Blessed Isles, a noble civilisation destroyed over a thousand years ago when King Viego’s attempt to resurrect his wife unleashed the Ruination. Now the Black Mist shrouds the islands, drains the living and traps the dead — and its power grows every year.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'لا يوجد؛ أرواح وملك مدمر', labelEn: 'Government', valueEn: 'None; restless dead and the Ruined King' },
      { labelAr: 'البيئة', valueAr: 'جزر ملعونة مغطاة بالضباب الأسود', labelEn: 'Environment', valueEn: 'Cursed isles shrouded in Black Mist' },
      { labelAr: 'مصدر القوة', valueAr: 'الضباب الأسود وسحر الموت', labelEn: 'Source of power', valueEn: 'Black Mist and death magic' },
      { labelAr: 'الوضع الحالي', valueAr: 'الضباب بيتوسع ويهدد رونتيرا', labelEn: 'Current situation', valueEn: 'The Mist is spreading across Runeterra' },
    ],
    places: [
      { nameAr: 'أطلال هاليا', nameEn: 'Ruins of Helia', descAr: 'بقايا عاصمة الجزر المباركة القديمة.', descEn: 'The remnants of the Blessed Isles’ ancient capital.' },
      { nameAr: 'قلعة فيجو', nameEn: 'Viego’s Palace', descAr: 'المكان اللي بدأت منه الكارثة وفضل شاهد عليها.', descEn: 'Where the Ruination began and where its wounds still fester.' },
      { nameAr: 'شواطئ الضباب', nameEn: 'The Mistbound Shore', descAr: 'السواحل اللي بيوصل ليها الضباب الأسود ويخطف الأحياء.', descEn: 'The shores where the Black Mist reaches for the living.' },
    ],
    startChampions: ['Thresh', 'Yorick', 'Kalista', 'Hecarim'],
    startReasonAr: 'ثريش بيجمع الأرواح، ويوريك آخر حارس للحياة، وكاليستا انتقام، وهيكاريم فارس الكابوس.',
    startReasonEn: 'Thresh collects souls, Yorick clings to life, Kalista is vengeance, and Hecarim is the nightmare knight.',
  },
  void: {
    id: 'void',
    map: { x: 60.5, y: 74.5 },
    taglineAr: 'الجوع اللي مبيشبعش... ورا حدود العالم',
    taglineEn: 'The hunger that never ends — beyond the edges of the world.',
    summaryAr: `الفراغ (The Void) مش مكان عادي زي المدن أو الجزر؛ هو فراغ مظلم موجود «برا» العالم، تجسيد للعدم اللي مالوش شكل. وُلد مع بداية الكون، وهو قوة جوع مالها نهاية، بيقودها كيانات قديمة وغامضة اسمها «الواتشرز» (Watchers) اللي بتستنى اللحظة المناسبة عشان تمسح الخلق كله.

الكائنات اللي بتخرج من الفراغ مش أشرار بالمعنى البشري؛ غالبًا مخلوقات مصنوعة لغرض واحد: إنها تجيب الفناء الكامل لرونتيرا. أي بشر يتلوث بقوة الفراغ بيشوف لمحة من «اللاعقل» اللي بتكسر عقله، وده اللي حصل لضحايا كتير زي كاسادين وكاي'سا.

الوضع الحالي: الفراغ لسه بيهدد العالم من شقوق وبوابات ظهرت زمان في إيكاثيا، ومع كل جيل بيبقى أقرب.`,
    summaryEn:
      'The Void is a manifestation of nothingness beyond reality, driven by an insatiable hunger and ruled by mysterious Watchers. Its creatures exist to consume Runeterra. Mortals touched by its power glimpse an unbearable unreality — a fate that shaped Kassadin, Kai’Sa and many others.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'لا يوجد؛ كائنات بتخدم الـ Watchers', labelEn: 'Government', valueEn: 'None; creatures serving the Watchers' },
      { labelAr: 'البيئة', valueAr: 'بُعد مظلم بلا شكل', labelEn: 'Environment', valueEn: 'A formless dark realm' },
      { labelAr: 'مصدر القوة', valueAr: 'الالتهام والتعديل والجنون', labelEn: 'Source of power', valueEn: 'Consumption, mutation and madness' },
      { labelAr: 'الوضع الحالي', valueAr: 'بوابات الفراغ بتظهر من وقت للتاني', labelEn: 'Current situation', valueEn: 'Void rifts keep opening across the world' },
    ],
    places: [
      { nameAr: 'أيكاثيا', nameEn: 'Icathia', descAr: 'المدينة اللي فتحت أول بوابة كبيرة للفراغ.', descEn: 'The city that opened the first great Void gate.' },
      { nameAr: 'بطن الفراغ', nameEn: 'The Void’s Core', descAr: 'المكان اللي بيخرج منه الجوع والكائنات.', descEn: 'The unfathomable source of its hunger and creatures.' },
      { nameAr: 'مواقع التلوث', nameEn: 'Void-touched Sites', descAr: 'مناطق اتغيرت للأبد بسبب مرور الفراغ بيها.', descEn: 'Places forever twisted by the Void’s passing.' },
    ],
    startChampions: ['Kaisa', 'Kassadin', 'Velkoz', 'Chogath'],
    startReasonAr: 'كاسادين وكايسا بيوروكا صراع الإنسان مع الفراغ، وڤيلكوز وتشوغاث بيوروكا شكله الحقيقي.',
    startReasonEn: 'Kassadin and Kai’Sa show the human fight against the Void; Vel’Koz and Cho’Gath show what it really is.',
  },
  bandle: {
    id: 'bandle',
    taglineAr: 'عالم اليوردل: مرح... ومقالب مش بتخلص',
    taglineEn: 'The yordle realm: whimsy — and mischief without end.',
    summaryAr: `باندل سيتي هي موطن اليوردل (Yordles)، المخلوقات الصغيرة المرحة اللي بتحب المقالب والمغامرات. محدش متأكد بالظبط هي فين، لأنها مش موجودة على الخريطة العادية؛ هي عالم سحري «برا» عالم المادة، واليوردل بيوصلوا ليها من خلال طرق وبوابات مخفية.

الحكايات بتقول إن أي إنسان غير يوردل يدخل باندل سيتي بيتغير إحساسه لكل حاجة: الألوان بتبقى أزهى، والطعام ليه طعم ما يتنسيش، والشمس ذهبية دايمًا. والغريب إن الوقت هناك مش زي زماننا؛ الناس اللي بترجع بتلاقي نفسها كبرت كتير، وناس تانية ما بترجعش خالص.

الوضع الحالي: اليوردل عايشين في عالمهم وفي نفس الوقت منتشرين في كل رونتيرا، وبيرتبطوا بأحداث كبيرة حتى لو شكلهم يضحك.`,
    summaryEn:
      'Bandle City is the hidden realm of the yordles, said to lie beyond the material world and reachable through secret pathways. Mortals who visit describe heightened senses, golden sunlight and timelessness — though few return, and those who do often find years have passed.',
    facts: [
      { labelAr: 'الحكم', valueAr: 'مجتمعات يوردل فوضوية ومرحة', labelEn: 'Government', valueEn: 'Loose, whimsical yordle communities' },
      { labelAr: 'البيئة', valueAr: 'عالم سحري بألوان زاهية وطرق منخفضة', labelEn: 'Environment', valueEn: 'A bright magical realm of hidden low roads' },
      { labelAr: 'مصدر القوة', valueAr: 'سحر الفوضى والبوابات المخفية', labelEn: 'Source of power', valueEn: 'Wild magic and hidden portals' },
      { labelAr: 'الوضع الحالي', valueAr: 'خارج الصراعات غالبًا... إلا لما حد يستفزهم', labelEn: 'Current situation', valueEn: 'Mostly off the map — until someone stirs them' },
    ],
    places: [
      { nameAr: 'ساحة باندل سيتي', nameEn: 'Bandle City Square', descAr: 'قلب عالم اليوردل ومكان التجمعات والمقالب.', descEn: 'The heart of the yordle realm and its favourite stage for mischief.' },
      { nameAr: 'الطرق المنخفضة', nameEn: 'The Low Roads', descAr: 'مسارات سحرية مخفية بتوصل بين باندل سيتي وعالم المادة.', descEn: 'Secret magical paths linking Bandle City to the material world.' },
      { nameAr: 'البوابات المخفية', nameEn: 'Hidden Portals', descAr: 'أبواب بتظهر وتختفي، وبتلخبط أي حد مش يوردل.', descEn: 'Doors that appear and vanish, baffling anyone who is not a yordle.' },
    ],
    startChampions: ['Teemo', 'Tristana', 'Lulu', 'Veigar'],
    startReasonAr: 'تيمو أشهر يوردل، وتريستانا محاربة، ولولو ساحرة فوضى، وفايجار ضحية ظلم كبير.',
    startReasonEn: 'Teemo is the most famous yordle, Tristana a gunner, Lulu a chaos mage, and Veigar a victim of great cruelty.',
  },
};

export const getRegionDetail = (id: string): RegionDetail | undefined => RUNETERRA_REGION_DETAILS[id];
