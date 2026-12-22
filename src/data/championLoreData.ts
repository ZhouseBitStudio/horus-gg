import { CHAMPION_RELATED_CHARACTERS } from './championRelatedCharacters';

export interface RuneterraRegionMeta {
  id: string;
  nameAr: string;
  nameEn: string;
  color: string;
  /** Official region splash art from the League of Legends Universe site. */
  imageUrl?: string;
  descAr: string;
  descEn: string;
}

export const RUNETERRA_REGIONS: Record<string, RuneterraRegionMeta> = {
  ionia: {
    id: 'ionia',
    imageUrl: '/lore/regions/ionia-hero.webp',
    nameAr: 'أيونيا (أيونيا)',
    nameEn: 'Ionia',
    color: '#ec4899',
    descAr: 'الأراضي الأولى — موطن التوازن الروحي والفنون القتالية والسحر القديم.',
    descEn: 'The First Lands — realm of spiritual balance, martial orders, and ancient magic.',
  },
  demacia: {
    id: 'demacia',
    imageUrl: '/lore/regions/demacia-hero.webp',
    nameAr: 'ديماسيا (ديماسيا)',
    nameEn: 'Demacia',
    color: '#facc15',
    descAr: 'مملكة الشرف والعدل والدروع المصنوعة من الـ بيتريكيت المضاد للسحر.',
    descEn: 'Proud kingdom of honor, justice, and anti-magic Petricite steel.',
  },
  noxus: {
    id: 'noxus',
    imageUrl: '/lore/regions/noxus-hero.webp',
    nameAr: 'نوكسوس (نوكسوس)',
    nameEn: 'Noxus',
    color: '#ef4444',
    descAr: 'إمبراطورية توسعية تقدّس القوة والطموح وتضم كل من يثبت جدارته.',
    descEn: 'Expansionist empire where strength, cunning, and ambition decide status.',
  },
  freljord: {
    id: 'freljord',
    imageUrl: '/lore/regions/freljord-hero.webp',
    nameAr: 'فريليورد (فريليورد)',
    nameEn: 'Freljord',
    color: '#0284c7',
    descAr: 'أرض الجليد الأبدي والقبائل المحاربة وكائنات أسطورية عظيمة الشمال الأسطورية.',
    descEn: 'Harsh frozen tundra ruled by warring tribes and ancient ascended giants.',
  },
  piltover: {
    id: 'piltover',
    imageUrl: '/lore/regions/piltover-hero.webp',
    nameAr: 'بيلتوفر (بيلتوفر)',
    nameEn: 'Piltover',
    color: 'var(--amber-hover)',
    descAr: 'مدينة التقدم والاختراعات وتقنية الـ هيكستك.',
    descEn: 'The City of Progress powered by Hextech innovation.',
  },
  zaun: {
    id: 'zaun',
    imageUrl: '/lore/regions/zaun-hero.webp',
    nameAr: 'زون (زاون)',
    nameEn: 'Zaun',
    color: '#10b981',
    descAr: 'المدينة السفلية المليئة بالـ كيمتك والتجارب والنجاة وسط الدخان.',
    descEn: 'The Undercity beneath Piltover driven by Chemtech and grit.',
  },
  shurima: {
    id: 'shurima',
    imageUrl: '/lore/regions/shurima-hero.webp',
    nameAr: 'شوريما (شوريما)',
    nameEn: 'Shurima',
    color: '#d97706',
    descAr: 'إمبراطورية الصحراء القديمة ومهد الصاعدين (الصاعدون) وقرص الشمس.',
    descEn: 'Ancient desert empire of the Sun Disc and Ascended great spirit-warriors.',
  },
  void: {
    id: 'void',
    imageUrl: '/lore/regions/void-hero.webp',
    nameAr: 'الفراغ (الفراغ)',
    nameEn: 'The Void',
    color: '#a855f7',
    descAr: 'بُعد مظلم يلتهم كل ما في طريقه عبر مخلوقات متحولة لا تشبع.',
    descEn: 'An insatiable abyss of nightmares seeking to consume Runeterra.',
  },
  shadowisles: {
    id: 'shadowisles',
    imageUrl: '/lore/regions/shadowisles-hero.webp',
    nameAr: 'جزر الظلال (جزر الظلال)',
    nameEn: 'Shadow Isles',
    color: '#14b8a6',
    descAr: 'جزر ملعونة غارقة في الضباب الأسود منذ كارثة الـ الروينا.',
    descEn: 'Cursed archipelago consumed by the Black Mist after the Ruination.',
  },
  bilgewater: {
    id: 'bilgewater',
    imageUrl: '/lore/regions/bilgewater-hero.webp',
    nameAr: 'بيلج ووتر (بيلج ووتر)',
    nameEn: 'Bilgewater',
    color: '#f97316',
    descAr: 'ميناء القراصنة وصائدي وحوش البحر حيث البقاء للأجرأ.',
    descEn: 'Lawless port city of pirates, sea-monster hunters, and bounty.',
  },
  targon: {
    id: 'targon',
    imageUrl: '/lore/regions/targon-hero.webp',
    nameAr: 'جبل تارغون (جبل تارغون)',
    nameEn: 'Mount Targon',
    color: '#818cf8',
    descAr: 'أعلى قمة في رونتيرا ومهبط الـ الأسبكت السماويين.',
    descEn: 'Towering cosmic peak where mortals ascend as celestial Aspects.',
  },
  ixtal: {
    id: 'ixtal',
    imageUrl: '/lore/regions/ixtal-hero.webp',
    nameAr: 'إيكستال (إيكستال)',
    nameEn: 'Ixtal',
    color: '#22c55e',
    descAr: 'غابات معزولة تحفظ أسرار السحر الأولي والعناصر الأربعة.',
    descEn: 'Secluded jungle civilization mastering elemental magic.',
  },
  bandle: {
    id: 'bandle',
    imageUrl: '/lore/regions/bandle-hero.webp',
    nameAr: 'باندل سيتي (مدينة باندل)',
    nameEn: 'Bandle City',
    color: '#f472b6',
    descAr: 'عالم اليوردل السحري المليء بالمقالب والألوان والبوابات.',
    descEn: 'Whimsical spirit realm home to the mischievous yordles.',
  },
  runeterra: {
    id: 'runeterra',
    nameAr: 'رونتيرا (رونتيرا)',
    nameEn: 'Runeterra',
    color: '#94a3b8',
    descAr: 'كيانات وأساطير تتجول عبر قارات رونتيرا خارج حدود أي مملكة.',
    descEn: 'Wandering legends and cosmic forces unbound by borders.',
  },
};

const CHAMP_REGION_MAP: Record<string, string> = {
  Ahri: 'ionia', Akali: 'ionia', Hwei: 'ionia', Irelia: 'ionia', Ivern: 'ionia',
  Jhin: 'ionia', Karma: 'ionia', Kayn: 'ionia', Kennen: 'ionia', LeeSin: 'ionia',
  Lillia: 'ionia', MasterYi: 'ionia', Sett: 'ionia', Shen: 'ionia', Syndra: 'ionia',
  Varus: 'ionia', MonkeyKing: 'ionia', Xayah: 'ionia', Rakan: 'ionia',
  Yasuo: 'ionia', Yone: 'ionia', Zed: 'ionia', Aurora: 'freljord', Yunara: 'ionia',
  Locke: 'demacia', Nami: 'runeterra', Zaahen: 'runeterra',
  Aatrox: 'runeterra', Alistar: 'runeterra', Annie: 'noxus', Bard: 'runeterra',
  Brand: 'runeterra', Evelynn: 'runeterra', Fiddlesticks: 'runeterra',
  Kindred: 'runeterra', Nocturne: 'runeterra', Ryze: 'runeterra', Shaco: 'runeterra',
  Smolder: 'runeterra', Zilean: 'runeterra',

  Fiora: 'demacia', Galio: 'demacia', Garen: 'demacia', JarvanIV: 'demacia',
  Kayle: 'demacia', Lucian: 'demacia', Lux: 'demacia', Morgana: 'demacia',
  Poppy: 'demacia', Quinn: 'demacia', Shyvana: 'demacia', Sona: 'demacia',
  Sylas: 'demacia', Vayne: 'demacia', XinZhao: 'demacia',

  Ambessa: 'noxus', Briar: 'noxus', Cassiopeia: 'noxus', Darius: 'noxus',
  Draven: 'noxus', Katarina: 'noxus', Kled: 'noxus', Leblanc: 'noxus',
  Mel: 'noxus', Mordekaiser: 'noxus', Rell: 'noxus', Riven: 'noxus',
  Samira: 'noxus', Sion: 'noxus', Swain: 'noxus', Talon: 'noxus', Vladimir: 'noxus',

  Anivia: 'freljord', Ashe: 'freljord', Braum: 'freljord', Gnar: 'freljord',
  Gragas: 'freljord', Lissandra: 'freljord', Nunu: 'freljord', Olaf: 'freljord',
  Ornn: 'freljord', Sejuani: 'freljord', Trundle: 'freljord', Tryndamere: 'freljord',
  Udyr: 'freljord', Volibear: 'freljord',

  Caitlyn: 'piltover', Camille: 'piltover', Ezreal: 'piltover', Heimerdinger: 'piltover',
  Jayce: 'piltover', Orianna: 'piltover', Seraphine: 'piltover', Vi: 'piltover',

  Blitzcrank: 'zaun', DrMundo: 'zaun', Ekko: 'zaun', Janna: 'zaun', Jinx: 'zaun',
  Renata: 'zaun', Singed: 'zaun', Twitch: 'zaun', Urgot: 'zaun', Viktor: 'zaun',
  Warwick: 'zaun', Zac: 'zaun', Zeri: 'zaun', Ziggs: 'zaun',

  Akshan: 'shurima', Amumu: 'shurima', Azir: 'shurima', Jax: 'shurima', KSante: 'shurima',
  Naafiri: 'shurima', Nasus: 'shurima', Rammus: 'shurima', Renekton: 'shurima',
  Sivir: 'shurima', Skarner: 'shurima', Taliyah: 'shurima', Xerath: 'shurima',

  Belveth: 'void', Chogath: 'void', Kaisa: 'void', Kassadin: 'void',
  Khazix: 'void', KogMaw: 'void', Malzahar: 'void', RekSai: 'void', Velkoz: 'void',

  Elise: 'shadowisles', Gwen: 'shadowisles', Hecarim: 'shadowisles', Kalista: 'shadowisles',
  Karthus: 'shadowisles', Maokai: 'shadowisles', Senna: 'shadowisles', Thresh: 'shadowisles',
  Vex: 'shadowisles', Viego: 'shadowisles', Yorick: 'shadowisles',

  Fizz: 'bilgewater', Gangplank: 'bilgewater', Graves: 'bilgewater', Illaoi: 'bilgewater',
  MissFortune: 'bilgewater', Nautilus: 'bilgewater', Nilah: 'bilgewater',
  Pyke: 'bilgewater', TahmKench: 'bilgewater', TwistedFate: 'bilgewater',

  Aphelios: 'targon', AurelionSol: 'targon', Diana: 'targon', Leona: 'targon',
  Pantheon: 'targon', Soraka: 'targon', Taric: 'targon', Zoe: 'targon',

  Malphite: 'ixtal', Milio: 'ixtal', Neeko: 'ixtal', Nidalee: 'ixtal', Qiyana: 'ixtal', Rengar: 'ixtal', Zyra: 'ixtal',

  Corki: 'bandle', Lulu: 'bandle', Rumble: 'bandle', Teemo: 'bandle',
  Tristana: 'bandle', Veigar: 'bandle', Yuumi: 'bandle',
};

const CHAMP_CONNECTIONS: Record<string, { allies: string[]; rivals: string[]; related?: string[]; summaryAr: string; summaryEn: string; relationshipsAr?: string; relationshipsEn?: string }> = {
  RekSai: {
    allies: [],
    rivals: ['Taliyah', 'Kaisa'],
    summaryAr: 'ملكة الـ Xer\'Sai المفترسة في صحراء شوريما؛ تحفر أنفاقاً تحت الرمال وتنقضّ على القوافل من الأسفل دون سابق إنذار.',
    summaryEn: 'Apex predator of the Shuriman sands, tunneling beneath dunes to ambush caravans from below.',
    relationshipsAr: 'تاليّة وكايسا واجهتا خطر ريكساي في صحراء شوريما؛ الصلة بينهن صراع بقاء مع مفترس الفراغ، لا عداوة شخصية ولا حلف متكافئ. أزلنا أسماء الكيانات الأخرى التي لم يثبت أنها حليفة لها.',
    relationshipsEn: 'Taliyah and Kai’Sa have faced Rek’Sai’s threat in the Shuriman desert. Their link is a survival conflict with a Void predator, not a personal feud or equal alliance. Other entities without an established ally relationship are omitted.',
  },
  Ahri: {
    allies: ['Yasuo', 'MissFortune'],
    rivals: ['Thresh'],
    summaryAr: 'فاستايا من أيونيا تبحث عن حقيقة ماضيها وأصول قبيلتها المفقودة بعد رحلة مع الـ الروينا.',
    summaryEn: 'Vastayan mage of Ionia seeking the truth of her lost tribe and mastering her essence magic.',
    relationshipsAr: 'آري سافرت مع ياسوو بحثًا عن حقيقة ماضيها، ثم تعاونا في مواجهة خطر الخراب. ميْس فورتشن قائدة بيلج ووتر التي تقاطعت معها رحلتها خلال أحداث الملك المدمّر. ثريش سجّان الأرواح وعدو واجهته آري ورفاقها في تلك المواجهة؛ لم ندرج علاقات لا يثبتها السرد.',
    relationshipsEn: 'Ahri traveled with Yasuo while seeking her past, and they faced the Ruination together. Miss Fortune is Bilgewater’s captain whose path crossed Ahri’s during The Ruined King. Thresh, the soul-torturing jailer, became an enemy Ahri and her companions confronted in that conflict; unsupported links are omitted.',
  },
  Yasuo: {
    allies: ['Ahri', 'Taliyah', 'Yone'],
    rivals: [],
    related: ['Riven'],
    summaryAr: 'سياف الرياح الذي اتُهم ظلماً بقتل معلمه، وبعد رحلة طويلة من التكفير يسعى الآن لحماية الضعفاء مع يون.',
    summaryEn: 'Wandering Ionian swordsman cleared of his master\'s murder, now walking a path of atonement.',
    relationshipsAr: 'يوني أخوه الأكبر؛ قاتله ياسوو بعدما ظنّه قاتل المعلم سوما، ثم تركه يوني حيًا حين التقيا مجددًا بعد عودته من عالم الأرواح. تاليّة تلميذته في تشكيل الرياح والحجر، أما آري فصارت رفيقته في رحلة بعيدة عن أيونيا. ريفن ليست عدوة ياسوو: هي من قتلت سوما دون قصد، واعترفت بالحقيقة وطلبت الصفح.',
    relationshipsEn: 'Yone is Yasuo’s elder brother: Yasuo killed him while believing he had murdered Master Souma, and Yone later spared him when they met again after returning from the spirit realm. Taliyah became his student in wind and stone shaping; Ahri later traveled with him. Riven is not his enemy: she accidentally killed Souma, confessed, and sought forgiveness.',
  },
  Yone: {
    allies: ['Yasuo'],
    rivals: [],
    related: ['Lillia'],
    summaryAr: 'عاد من عالم الأرواح حاملاً سيف الـ أزاكانا ليطارد الشياطين التي تتغذى على مشاعر البشر.',
    summaryEn: 'Returned from the spirit realm wielding an Azakana blade to hunt parasitic demons.',
    relationshipsAr: 'ياسوو أخو يوني الأصغر. طارده يوني بعد مقتل المعلم سوما، ثم قاتله ومات على يده؛ وبعد عودته من عالم الأرواح، التقيا مجددًا وواجها أزاكانا معًا، فاختار يوني أن يترك أخاه يمضي. ليليا روح أحلام أيونية يطمئنها يوني ويقف إلى جانبها حين يقترب خطر الأزاكانا. الرابط بينهما حماية وثقة، لا خصومة.',
    relationshipsEn: 'Yasuo is Yone’s younger brother. Yone pursued him after Master Souma’s death and died by his hand; after returning from the spirit realm, they met again and faced an azakana together, and Yone let his brother go. Lillia is an Ionian dream spirit whom Yone reassures and stands beside when azakana threaten. Their bond is protective, not hostile.',
  },
  Zed: {
    allies: ['Kayn'],
    rivals: ['Jhin'],
    related: ['Shen', 'Akali', 'Kennen'],
    summaryAr: 'وُلد باسم جُفوس، وصار أوسان بتسمية كوشو، ثم اختار اسم زِد حين انشق عن الكينكو وأسّس تنظيم الظل.',
    summaryEn: 'Born Govos and renamed Usan by Kusho, he chose the name Zed after leaving the Kinkou to build the Order of Shadow.',
    relationshipsAr: 'زيد اسمه الذي اختاره؛ وُلد جُفوس (Govos)، ثم منحه كوشو اسم أوسان (Usan). شين أخوه بالتربية وأقرب أصدقائه: تدربا معًا وطاردَا جين، ثم افترقا بعد انشقاق زيد عن الكينكو. اتفق زيد وكوشو سرًا على تمثيل موت كوشو، لكن شين صدّق أن أباه قُتل. وبعدما أطلق كوشو جين من السجن، اجتمع زيد وشين وأكالي لمطاردته؛ انكشف السر، ثم قتل زيد كوشو فعلًا حين صار خطرًا على أيونيا. أكالي هربت بعد الانقلاب مع أمها وشين وكينن، الذي درّبها منذ طفولتها، ثم تركت الكينكو لتدافع عن وطنها بطريقتها. أما كاين، فأنقذه زيد بعد مجزرة نوكسية ودرّبه ليكون خليفته، لكن كاين يطمح إلى تجاوز أستاذه.',
    relationshipsEn: 'Zed is the name he chose: he was born Govos, then Kusho gave him the name Usan. Shen was his foster brother and closest friend; they trained together and hunted Jhin before splitting when Zed left the Kinkou. Zed and Kusho secretly staged Kusho’s death, but Shen believed his father had been killed. After Kusho released Jhin, Zed, Shen, and Akali joined forces to hunt him; the secret came out, and Zed later killed Kusho for real when he became a threat to Ionia. After the coup, Akali fled with her mother, Shen, and Kennen, who had trained her since childhood. She later left the Kinkou to defend her home her own way. Zed rescued Kayn after a Noxian massacre and trained him as a possible successor, though Kayn hopes to surpass him.',
  },
  Hwei: {
    allies: [],
    rivals: [],
    related: ['Jhin', 'Shen', 'Zed'],
    summaryAr: 'رسام أيوني يحوّل مشاعره إلى سحر لوني، ويطارد إجابة عن المأساة التي دمّرت معبد كويهين.',
    summaryEn: 'An Ionian painter who turns emotion into color magic and seeks answers to the tragedy that destroyed Koyehn Temple.',
    relationshipsAr: 'جين هو الرابط المباشر والأشد ألمًا: أقام في معبد كويهين، اقترب من هوي فنيًا، ثم دمّر المعبد وقتل معلميه وغادر، فصار هوي يتعقبه طالبًا تفسيرًا ومواجهة. شين وزيد شخصيتان محوريتان في صراعات أيونيا والكينكو وتنظيم الظل، لكن القصة المنشورة لا تثبت لقاءً مباشرًا بينهما وبين هوي حتى الآن؛ لذلك يظهران كروابط للعالم لا كصديقين أو خصمين شخصيين.',
    relationshipsEn: 'Jhin is Hwei’s direct and most painful connection: he stayed at Koyehn Temple, drew close to Hwei through art, then destroyed the temple, killed its masters, and left. Hwei now follows him, seeking an answer and a confrontation. Shen and Zed are central figures in Ionia’s conflicts and the Kinkou and Order of Shadow, but the published story does not establish a direct meeting with Hwei; they are world connections, not personal friends or enemies.',
  },
  Nautilus: {
    allies: [],
    rivals: [],
    related: ['Fizz', 'Illaoi', 'Nami', 'TahmKench'],
    summaryAr: 'غواص إنقاذ خانه قبطانه وابتلعه ظلام البحر، فعاد عملاقًا يطالب السفن بنذر البحر.',
    summaryEn: 'A salvage diver betrayed by his captain and swallowed by the deep, returned as a giant who demands the sea’s tithe.',
    relationshipsAr: 'قبل تحوله، كان ناوتيلوس يغوص لاستعادة الكنوز ويطلب من القبطان رمي قطعة نقدية للبحر قبل الإبحار. القبطان الجديد وعده بالنذر ثم قطع السلسلة وتركه يغرق؛ لذلك صار يلاحق السفن التي تتجاهل حق البحر. فيز يستفزه ويسخر منه، وناوتيلوس يكرهه؛ أما إيلاوي ونَامي وتَم كِنش فتربطهم به حكايات البحر أو قائمة الشخصيات المرتبطة رسميًا، من دون قصة منشورة تؤكد أنهم رفاقه.',
    relationshipsEn: 'Before his transformation, Nautilus salvaged treasure and asked each captain to offer a coin to the sea before sailing. A new captain promised the tithe, then cut the chain and left him to drown; Nautilus now hunts ships that ignore the sea’s due. Fizz mocks and provokes him, and Nautilus hates him. Illaoi, Nami, and Tahm Kench share sea-related lore or appear among Riot’s related characters, but no published story establishes them as his companions.',
  },
  Annie: {
    allies: [],
    rivals: [],
    related: ['Leblanc', 'Mordekaiser'],
    summaryAr: 'طفلة نوكسية تحمل سحرًا ناريًا هائلًا، وتتمسك بدبها تيبرز بعد أن فقدت بيتها وأسرتها.',
    summaryEn: 'A Noxian child with immense fire magic who clings to Tibbers after losing her home and family.',
    relationshipsAr: 'تيبرز لعبة أمولين، أم آني، وفي داخله تايباولك؛ كيان ناري ارتبط بأمولين عبر معهد رافنبْلوم التابع لجماعة الوردة السوداء. ليبلانك والوردة السوداء مرتبطتان بهذا الماضي، بينما كان موردكايزر سيد تايباولك قبل أسره؛ آني لم تقابل أيًا منهما بنفسها. غريغوري أبوها، وليانا زوجته الثانية، وديزي ابنتها. أما اختفاء أمولين، فلا نعرف له نهاية مؤكدة.',
    relationshipsEn: 'Tibbers was made by Annie’s mother, Amoline, and contains Tybaulk, a fire entity bound to Amoline during her time at Ravenbloom Conservatory. LeBlanc and the Black Rose are connected to that history; Mordekaiser once commanded Tybaulk, though Annie has never met either champion. Gregori is her father; Leanna was his second wife, and Daisy was Leanna’s daughter. Amoline’s disappearance has no confirmed resolution.',
  },
  Renata: {
    allies: [],
    rivals: [],
    related: ['Camille', 'Ekko', 'Viktor', 'Zeri'],
    summaryAr: 'بارونة كيمياء بنت إمبراطوريتها على المال والنفوذ والوعود التي تربط زون بمصالحها.',
    summaryEn: 'A chem-baron who built an empire of money, influence, and promises that make Zaun indebted to her.',
    relationshipsAr: 'كاميلا مرتبطة بأكبر سؤال يطارد ريناتا: من المسؤول عن موت والديها؟ ريناتا تواجهها بإشارة مباشرة إلى مقتل كيميائيين قبل عقود، لكن المسؤولية لا تُحسم في قصتها. إيكو وزيري ينقذان والدي إيكو من رجال ريناتا، لذلك يقفان في مواجهة نفوذ مصانعها. أما فيكتور، فتقول ريناتا إن أموالها ساهمت في صعوده؛ رابطهما مبني على النفوذ والمصلحة، لا على صداقة.',
    relationshipsEn: 'Camille is tied to the question Renata cannot let go: who was responsible for her parents’ deaths? Renata confronts her with a direct reference to two alchemists murdered decades earlier, but her story does not settle Camille’s responsibility. Ekko and Zeri rescue Ekko’s parents from Renata’s men, putting them against her factory influence. Renata tells Viktor that her money helped make him; their connection is about leverage and interest, not friendship.',
  },
  Lillia: {
    allies: [],
    rivals: [],
    related: ['Ivern', 'Yone'],
    summaryAr: 'روح أحلام وُلدت من شجرة سحرية في أيونيا، تسافر لتعيد الأحلام إلى أصحابها وتحافظ على حياة أمها الشجرة.',
    summaryEn: 'A dream spirit born from a magical Ionian tree, traveling to return dreams and keep her mother tree alive.',
    relationshipsAr: 'إيفرن ساعد في رعاية شجرة الأحلام التي خرجت منها ليليا، ولذلك هو أقرب إلى جدّها الروحي. يوني يطمئنها ويحميها من الأزاكانا؛ جمعتهما رغبة في حماية الأرواح من الكيانات التي تتغذى على الخوف.',
    relationshipsEn: 'Ivern helped nurture the Dreaming Tree from which Lillia was born, making him a grandfather-like figure. Yone reassures and protects her from azakana; both seek to shield spirits and people from entities that feed on fear.',
  },
  Jinx: {
    allies: [],
    rivals: ['Vi', 'Caitlyn', 'Ekko'],
    summaryAr: 'مخترعة فوضوية من زون تعيش لإشعال الفوضى وتحدّي أختها في وشرطية بيلتوفر كايتلين.',
    summaryEn: 'Manic Zaunite anarchic inventor tearing through Piltover to taunt Vi and Caitlyn.',
    relationshipsAr: 'في أخت جينكس؛ علاقتهما تحولت من حماية وارتباط عائلي إلى مطاردة وصدام بعد سلسلة خسارات وقرارات مؤلمة. كايتلين تعمل مع في لملاحقتها، بينما إيكو صديق طفولتها الذي يحاول حماية زون، لذلك يقفان غالبًا على طرفين مختلفين رغم ماضيهما المشترك.',
    relationshipsEn: 'Vi is Jinx’s sister. Their bond shifted from childhood closeness to pursuit and conflict after painful losses and choices. Caitlyn works with Vi to stop Jinx, while Ekko—Jinx’s childhood friend—tries to protect Zaun, placing them on opposing sides despite their shared past.',
  },
  Vi: {
    allies: ['Caitlyn', 'Ekko'],
    rivals: ['Jinx', 'Urgot', 'Sevika'],
    summaryAr: 'شرطية بيلتوفر السابقة من شوارع زون، تضرب بقفازيها الـ هيكستك لحماية المدينة وإيقاف جينكس.',
    summaryEn: 'Former Zaunite street tough turned Piltover Enforcer wielding massive Hextech gauntlets.',
    relationshipsAr: 'جينكس أخت في الصغرى؛ تحاول في إيقافها من غير أن تتخلى عن أمل استعادتها. كايتلين شريكتها في عملها كحامية لبيلتوفر، وعلاقتهما مبنية على الثقة رغم اختلاف خلفيتيهما. إيكو يعرف في من أيام شوارع زون، لكن واجبه في حماية المدينة يضعه في مواجهة جينكس.',
    relationshipsEn: 'Jinx is Vi’s younger sister; Vi tries to stop her without giving up hope of reaching her. Caitlyn is Vi’s partner as an Enforcer, and their trust bridges very different backgrounds. Ekko knew Vi in Zaun’s streets, but his effort to protect the city puts him against Jinx.',
  },
  Darius: {
    allies: ['Draven', 'Swain'],
    rivals: ['Garen'],
    summaryAr: 'قائد جيوش نوكسوس ورمز القوة العسكرية الصارمة في الإمبراطورية.',
    summaryEn: 'Hand of Noxus and commander of the Trifarian Legion, embodying Noxian might.',
    relationshipsAr: 'درايفن أخوه الأصغر؛ دافع عنهما داريوس منذ طفولتهما، ثم قاتلا معًا في جيوش نوكسوس. سْوين حليف سياسي وعسكري اختاره داريوس بعد انقلاب إسقاط داركويل، وصارا شريكين في حكم نوكسوس ضمن مجلس الثلاثي. غارين قائد ديماسيا الذي يواجه جيوش داريوس في الحرب، لا خصومة شخصية موثقة بينهما.',
    relationshipsEn: 'Draven is Darius’s younger brother. Darius protected him from childhood, and they later fought together in Noxian armies. Swain became Darius’s political and military ally after overthrowing Darkwill; both rule through the Trifarix. Garen leads Demacia against Darius’s forces, though no personal feud between them is established.',
  },
  Garen: {
    allies: ['Lux', 'JarvanIV', 'XinZhao'],
    rivals: ['Sylas'],
    summaryAr: 'قائد الطليعة الباسلة في ديماسيا وحامي العرش، يواجه صراعاً داخلياً بسبب سحر أخته Lux.',
    summaryEn: 'Exemplar of the Dauntless Vanguard defending Demacia with unwavering resolve.',
    relationshipsAr: 'لوكس أخته الصغرى؛ يحميها غارين، لكنه لا يعرف في البداية أنها تخفي سحرها في مملكة تضطهد السحرة. جارفان الرابع صديق طفولته والأمير الذي أقسم غارين على حمايته. سيلَس كان سجينًا من السحرة، وهروبه وثورته يجبران غارين على مواجهة حقيقة نظام ديماسيا وموقف عائلته منه.',
    relationshipsEn: 'Lux is Garen’s younger sister. He protects her without initially knowing she hides magic in a kingdom that persecutes mages. Jarvan IV is his childhood friend and the prince Garen swore to protect. Sylas, a mage prisoner turned revolutionary, forces Garen to confront Demacia’s order and his family’s place within it.',
  },
  Viego: {
    allies: [],
    rivals: ['Lucian', 'Senna', 'Gwen', 'Akshan'],
    related: ['Hecarim', 'Thresh'],
    summaryAr: 'الملك المدمّر الذي تسبب هوسه بإحياء زوجته Isolde في إطلاق الضباب الأسود وكارثة الـ الروينا.',
    summaryEn: 'The Ruined King whose obsession with resurrecting Isolde unleashed the Black Mist.',
    relationshipsAr: 'إيزولد زوجة فييغو ومحور هوسه؛ محاولته إعادتها من الموت فجّرت كارثة الخراب. هِيكاريم وثريش لم يكونا حليفين بريئين: خدم هِيكاريم جيش الملك ثم خانه، واستغل ثريش فاجعة الجزر ومشاعر فييغو لمصلحته. لوسيان وسينا وغوين واجهوه خلال عودة الضباب الأسود، وكل منهم ارتبطت حكايته مباشرة بنتائج الخراب.',
    relationshipsEn: 'Isolde was Viego’s wife and the focus of his obsession; his attempt to resurrect her caused the Ruination. Hecarim and Thresh were not straightforward allies: Hecarim served the king before betraying him, while Thresh exploited the catastrophe and Viego’s grief. Lucian, Senna, and Gwen confronted Viego as the Black Mist returned, each directly tied to the Ruination’s aftermath.',
  },
  Aatrox: {
    allies: [],
    rivals: ['Pantheon', 'Tryndamere'],
    related: ['Naafiri', 'Varus'],
    summaryAr: 'من أقدم الـ Darkin؛ محارب صاعد سقط في الجنون ويحاول تدمير العالم بحثاً عن نهايته.',
    summaryEn: 'Fallen Shuriman Ascended trapped in a cursed blade, seeking oblivion through war.',
    relationshipsAr: 'بانثيون هو خصمه الأشد ارتباطًا بقصته: حين قتل أترُكس مضيفه أرتو، صار أترُكس يواجه إرادة بانثيون السماوية التي رفضت أن تنطفئ. تريدامير ناجٍ من هجمات أترُكس، ويطارده الداركن بسبب مقاومته غير الطبيعية. نافعيري وفاروس من الداركن مثل أترُكس، لكن الأصل المشترك لا يجعلهم حلفاء؛ لكل منهم إرادته وهدفه.',
    relationshipsEn: 'Pantheon is Aatrox’s central nemesis: after Aatrox killed Atreus’s host, the Darkin faced the celestial will that refused to die. Tryndamere survived Aatrox’s attacks and is hunted for his unusual resilience. Naafiri and Varus are fellow Darkin, but shared origins do not make them allies; each has a separate will and goal.',
  },
  Malphite: {
    allies: [],
    rivals: [],
    summaryAr: 'شظية حية من صرح Monolith قديم في إيكستال؛ يجوب باطن الأرض لحماية التوازن ومواجهة مخلوقات الـ الفراغ.',
    summaryEn: 'Living shard of the ancient Ixtal Monolith who roams Runeterra to crush Void threats.',
  },
  Jax: {
    allies: [],
    rivals: [],
    summaryAr: 'آخر الناجين من إيكاثيا وحامل شعلة النار الأخيرة؛ يجوب العالم باحثاً عن محاربين يضاهونه لمواجهة الـ الفراغ.',
    summaryEn: 'Grandmaster at Arms and last survivor of Icathia, searching for warriors worthy to fight the Void.',
  },
  Ziggs: {
    allies: [],
    rivals: [],
    summaryAr: 'يوردل مهووس بالمتفجرات في زون؛ جمع بين العبقرية والفوضى في صناعة قنابل Hexplosives مدمرة.',
    summaryEn: 'Zaunite Yordle explosives expert obsessed with ever-bigger Hexplosives.',
  },
};

export function getChampionLoreProfile(champId: string, tags: string[], champName: string) {
  const cleanId = champId.replace(/[^a-zA-Z0-9]/g, '');
  const regionKey = CHAMP_REGION_MAP[cleanId] || CHAMP_REGION_MAP[champId] || 'runeterra';
  const region = RUNETERRA_REGIONS[regionKey] || RUNETERRA_REGIONS.runeterra;
  const conn = CHAMP_CONNECTIONS[cleanId];

  const primaryRoleAr =
    tags[0] === 'Assassin' ? 'قاتل سريع (Assassin)' :
    tags[0] === 'Mage' ? 'ساحر متحكم (Mage)' :
    tags[0] === 'Marksman' ? 'رامي بعيد المدى (Marksman)' :
    tags[0] === 'Tank' ? 'تانك خط أمامي (Tank)' :
    tags[0] === 'Support' ? 'داعم وحامي (Support)' : 'مقاتل اشتباك (Fighter)';

  const primaryRoleEn = tags.join(' / ') || 'Fighter';

  return {
    region,
    primaryRoleAr,
    primaryRoleEn,
    // Only show relationships explicitly recorded in the lore dataset. Shared
    // region is not evidence that two champions are allies or rivals.
    allies: conn?.allies || [],
    rivals: conn?.rivals || [],
    related: [...new Set([...(conn?.related || []), ...(CHAMPION_RELATED_CHARACTERS[cleanId] || [])])],
    summaryAr:
      conn?.summaryAr ||
      `${champName} شخصية لها أثر في حكايات رونتيرا، وتتشابك قراراته مع مصائر أبطال وأحداث كثيرة.`,
    summaryEn:
      conn?.summaryEn ||
      `${champName} is part of Runeterra’s stories, where their choices cross the paths of many champions and events.`,
    relationshipsAr: conn?.relationshipsAr || '',
    relationshipsEn: conn?.relationshipsEn || '',
  };
}
