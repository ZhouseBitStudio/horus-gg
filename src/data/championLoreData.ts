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
    nameAr: 'أيونيا (Ionia)',
    nameEn: 'Ionia',
    color: '#ec4899',
    descAr: 'الأراضي الأولى — موطن التوازن الروحي والفنون القتالية والسحر القديم.',
    descEn: 'The First Lands — realm of spiritual balance, martial orders, and ancient magic.',
  },
  demacia: {
    id: 'demacia',
    imageUrl: '/lore/regions/demacia-hero.webp',
    nameAr: 'ديماسيا (Demacia)',
    nameEn: 'Demacia',
    color: '#facc15',
    descAr: 'مملكة الشرف والعدل والدروع المصنوعة من الـ Petricite المضاد للسحر.',
    descEn: 'Proud kingdom of honor, justice, and anti-magic Petricite steel.',
  },
  noxus: {
    id: 'noxus',
    imageUrl: '/lore/regions/noxus-hero.webp',
    nameAr: 'نوكسوس (Noxus)',
    nameEn: 'Noxus',
    color: '#ef4444',
    descAr: 'إمبراطورية توسعية تقدّس القوة والطموح وتضم كل من يثبت جدارته.',
    descEn: 'Expansionist empire where strength, cunning, and ambition decide status.',
  },
  freljord: {
    id: 'freljord',
    imageUrl: '/lore/regions/freljord-hero.webp',
    nameAr: 'فريليورد (Freljord)',
    nameEn: 'Freljord',
    color: '#0284c7',
    descAr: 'أرض الجليد الأبدي والقبائل المحاربة وآلهة الشمال الأسطورية.',
    descEn: 'Harsh frozen tundra ruled by warring tribes and ancient demigods.',
  },
  piltover: {
    id: 'piltover',
    imageUrl: '/lore/regions/piltover-hero.webp',
    nameAr: 'بيلتوفر (Piltover)',
    nameEn: 'Piltover',
    color: '#fbbf24',
    descAr: 'مدينة التقدم والاختراعات وتقنية الـ Hextech.',
    descEn: 'The City of Progress powered by Hextech innovation.',
  },
  zaun: {
    id: 'zaun',
    imageUrl: '/lore/regions/zaun-hero.webp',
    nameAr: 'زون (Zaun)',
    nameEn: 'Zaun',
    color: '#10b981',
    descAr: 'المدينة السفلية المليئة بالـ Chemtech والتجارب والنجاة وسط الدخان.',
    descEn: 'The Undercity beneath Piltover driven by Chemtech and grit.',
  },
  shurima: {
    id: 'shurima',
    imageUrl: '/lore/regions/shurima-hero.webp',
    nameAr: 'شوريما (Shurima)',
    nameEn: 'Shurima',
    color: '#d97706',
    descAr: 'إمبراطورية الصحراء القديمة ومهد الصاعدين (Ascended) وقرص الشمس.',
    descEn: 'Ancient desert empire of the Sun Disc and Ascended god-warriors.',
  },
  void: {
    id: 'void',
    imageUrl: '/lore/regions/void-hero.webp',
    nameAr: 'الفراغ (The Void)',
    nameEn: 'The Void',
    color: '#a855f7',
    descAr: 'بُعد مظلم يلتهم كل ما في طريقه عبر مخلوقات متحولة لا تشبع.',
    descEn: 'An insatiable abyss of nightmares seeking to consume Runeterra.',
  },
  shadowisles: {
    id: 'shadowisles',
    imageUrl: '/lore/regions/shadowisles-hero.webp',
    nameAr: 'جزر الظلال (Shadow Isles)',
    nameEn: 'Shadow Isles',
    color: '#14b8a6',
    descAr: 'جزر ملعونة غارقة في الضباب الأسود منذ كارثة الـ Ruination.',
    descEn: 'Cursed archipelago consumed by the Black Mist after the Ruination.',
  },
  bilgewater: {
    id: 'bilgewater',
    imageUrl: '/lore/regions/bilgewater-hero.webp',
    nameAr: 'بيلج ووتر (Bilgewater)',
    nameEn: 'Bilgewater',
    color: '#f97316',
    descAr: 'ميناء القراصنة وصائدي وحوش البحر حيث البقاء للأجرأ.',
    descEn: 'Lawless port city of pirates, sea-monster hunters, and bounty.',
  },
  targon: {
    id: 'targon',
    imageUrl: '/lore/regions/targon-hero.webp',
    nameAr: 'جبل تارغون (Mount Targon)',
    nameEn: 'Mount Targon',
    color: '#818cf8',
    descAr: 'أعلى قمة في رونتيرا ومهبط الـ Aspects السماويين.',
    descEn: 'Towering cosmic peak where mortals ascend as celestial Aspects.',
  },
  ixtal: {
    id: 'ixtal',
    imageUrl: '/lore/regions/ixtal-hero.webp',
    nameAr: 'إيكستال (Ixtal)',
    nameEn: 'Ixtal',
    color: '#22c55e',
    descAr: 'غابات معزولة تحفظ أسرار السحر الأولي والعناصر الأربعة.',
    descEn: 'Secluded jungle civilization mastering elemental magic.',
  },
  bandle: {
    id: 'bandle',
    imageUrl: '/lore/regions/bandle-hero.webp',
    nameAr: 'باندل سيتي (Bandle City)',
    nameEn: 'Bandle City',
    color: '#f472b6',
    descAr: 'عالم اليوردل السحري المليء بالمقالب والألوان والبوابات.',
    descEn: 'Whimsical spirit realm home to the mischievous yordles.',
  },
  runeterra: {
    id: 'runeterra',
    nameAr: 'رونتيرا (Runeterra)',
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

const CHAMP_CONNECTIONS: Record<string, { allies: string[]; rivals: string[]; summaryAr: string; summaryEn: string }> = {
  RekSai: {
    allies: ['Belveth', 'Khazix'],
    rivals: ['Taliyah', 'Kaisa', 'Sivir'],
    summaryAr: 'ملكة الـ Xer\'Sai المفترسة في صحراء شوريما؛ تحفر أنفاقاً تحت الرمال وتنقضّ على القوافل من الأسفل دون سابق إنذار.',
    summaryEn: 'Apex predator of the Shuriman sands, tunneling beneath dunes to ambush caravans from below.',
  },
  Ahri: {
    allies: ['Yasuo', 'MissFortune'],
    rivals: ['Thresh', 'Evelynn'],
    summaryAr: 'فاستايا من أيونيا تبحث عن حقيقة ماضيها وأصول قبيلتها المفقودة بعد رحلة مع الـ Ruination.',
    summaryEn: 'Vastayan mage of Ionia seeking the truth of her lost tribe and mastering her essence magic.',
  },
  Yasuo: {
    allies: ['Ahri', 'Taliyah', 'Yone'],
    rivals: ['Riven', 'Zed'],
    summaryAr: 'سياف الرياح الذي اتُهم ظلماً بقتل معلمه، وبعد رحلة طويلة من التكفير يسعى الآن لحماية الضعفاء مع Yone.',
    summaryEn: 'Wandering Ionian swordsman cleared of his master\'s murder, now walking a path of atonement.',
  },
  Yone: {
    allies: ['Yasuo', 'Shen'],
    rivals: ['Kayn', 'Lillia'],
    summaryAr: 'عاد من عالم الأرواح حاملاً سيف الـ Azakana ليطارد الشياطين التي تتغذى على مشاعر البشر.',
    summaryEn: 'Returned from the spirit realm wielding an Azakana blade to hunt parasitic demons.',
  },
  Zed: {
    allies: ['Kayn'],
    rivals: ['Shen', 'Jhin', 'Akali'],
    summaryAr: 'قائد تنظيم الظلال الذي تخلى عن تقاليد الكينكو لحماية أيونيا بالقوة المحرمة.',
    summaryEn: 'Master of the Order of Shadow who embraced forbidden shadow magic to defend Ionia.',
  },
  Jinx: {
    allies: ['Ziggs'],
    rivals: ['Vi', 'Caitlyn', 'Ekko'],
    summaryAr: 'مخترعة فوضوية من زون تعيش لإشعال الفوضى وتحدّي أختها Vi وشرطية بيلتوفر Caitlyn.',
    summaryEn: 'Manic Zaunite anarchic inventor tearing through Piltover to taunt Vi and Caitlyn.',
  },
  Vi: {
    allies: ['Caitlyn', 'Ekko'],
    rivals: ['Jinx', 'Urgot', 'Sevika'],
    summaryAr: 'شرطية بيلتوفر السابقة من شوارع زون، تضرب بقفازيها الـ Hextech لحماية المدينة وإيقاف Jinx.',
    summaryEn: 'Former Zaunite street tough turned Piltover Enforcer wielding massive Hextech gauntlets.',
  },
  Darius: {
    allies: ['Draven', 'Swain'],
    rivals: ['Garen', 'Lux'],
    summaryAr: 'قائد جيوش نوكسوس ورمز القوة العسكرية الصارمة في الإمبراطورية.',
    summaryEn: 'Hand of Noxus and commander of the Trifarian Legion, embodying Noxian might.',
  },
  Garen: {
    allies: ['Lux', 'JarvanIV', 'XinZhao'],
    rivals: ['Darius', 'Sylas', 'Katarina'],
    summaryAr: 'قائد الطليعة الباسلة في ديماسيا وحامي العرش، يواجه صراعاً داخلياً بسبب سحر أخته Lux.',
    summaryEn: 'Exemplar of the Dauntless Vanguard defending Demacia with unwavering resolve.',
  },
  Viego: {
    allies: ['Hecarim', 'Thresh'],
    rivals: ['Lucian', 'Senna', 'Gwen', 'Akshan'],
    summaryAr: 'الملك المدمّر الذي تسبب هوسه بإحياء زوجته Isolde في إطلاق الضباب الأسود وكارثة الـ Ruination.',
    summaryEn: 'The Ruined King whose obsession with resurrecting Isolde unleashed the Black Mist.',
  },
  Aatrox: {
    allies: ['Naafiri', 'Varus'],
    rivals: ['Pantheon', 'Tryndamere', 'Kayle'],
    summaryAr: 'من أقدم الـ Darkin؛ محارب صاعد سقط في الجنون ويحاول تدمير العالم بحثاً عن نهايته.',
    summaryEn: 'Fallen Shuriman Ascended trapped in a cursed blade, seeking oblivion through war.',
  },
  Malphite: {
    allies: ['Taliyah', 'Qiyana'],
    rivals: ['RekSai', 'Velkoz'],
    summaryAr: 'شظية حية من صرح Monolith قديم في Ixtal؛ يجوب باطن الأرض لحماية التوازن ومواجهة مخلوقات الـ Void.',
    summaryEn: 'Living shard of the ancient Ixtal Monolith who roams Runeterra to crush Void threats.',
  },
  Jax: {
    allies: ['KaiSa', 'Kassadin'],
    rivals: ['Aatrox', 'Malzahar'],
    summaryAr: 'آخر الناجين من إيكاثيا وحامل شعلة النار الأخيرة؛ يجوب العالم باحثاً عن محاربين يضاهونه لمواجهة الـ Void.',
    summaryEn: 'Grandmaster at Arms and last survivor of Icathia, searching for warriors worthy to fight the Void.',
  },
  Ziggs: {
    allies: ['Jinx', 'Corki'],
    rivals: ['Heimerdinger', 'Vi'],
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

  const fallbackAllies = Object.entries(CHAMP_REGION_MAP)
    .filter(([cid, rk]) => rk === regionKey && cid.toLowerCase() !== cleanId.toLowerCase())
    .slice(0, 3)
    .map(([cid]) => cid);

  return {
    region,
    primaryRoleAr,
    primaryRoleEn,
    allies: conn?.allies || fallbackAllies.slice(0, 2),
    rivals: conn?.rivals || fallbackAllies.slice(2, 3),
    summaryAr:
      conn?.summaryAr ||
      `${champName} أحد أبطال ${region.nameAr}؛ يعتمد في أسلوب قتاله على دور ${primaryRoleAr} ضمن صراعات رونتيرا.`,
    summaryEn:
      conn?.summaryEn ||
      `${champName} hails from ${region.nameEn}, fighting as a ${primaryRoleEn} across the conflicts of Runeterra.`,
  };
}
