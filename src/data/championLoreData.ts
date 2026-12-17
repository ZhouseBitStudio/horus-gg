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
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/bltcea170f820e544c5/60ee0e19a471a34acb2c1f66/ionia-01.jpg',
    nameAr: 'أيونيا (Ionia)',
    nameEn: 'Ionia',
    color: '#ec4899',
    descAr: 'الأراضي الأولى — موطن التوازن الروحي والفنون القتالية والسحر القديم.',
    descEn: 'The First Lands — realm of spiritual balance, martial orders, and ancient magic.',
  },
  demacia: {
    id: 'demacia',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/bltd170f10ccce6ba7e/614cc12077d06a0c9835f862/demacia_splash.jpeg',
    nameAr: 'ديماسيا (Demacia)',
    nameEn: 'Demacia',
    color: '#facc15',
    descAr: 'مملكة الشرف والعدل والدروع المصنوعة من الـ Petricite المضاد للسحر.',
    descEn: 'Proud kingdom of honor, justice, and anti-magic Petricite steel.',
  },
  noxus: {
    id: 'noxus',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt9d0c487b98ba6b42/60ee0ffb975ffd4ff25ec2f5/noxus_splash.jpg',
    nameAr: 'نوكسوس (Noxus)',
    nameEn: 'Noxus',
    color: '#ef4444',
    descAr: 'إمبراطورية توسعية تقدّس القوة والطموح وتضم كل من يثبت جدارته.',
    descEn: 'Expansionist empire where strength, cunning, and ambition decide status.',
  },
  freljord: {
    id: 'freljord',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/bltc15ba510f02e7e45/60ee0d9185b042284396138b/freljord_splash.jpg',
    nameAr: 'فريليورد (Freljord)',
    nameEn: 'Freljord',
    color: '#0284c7',
    descAr: 'أرض الجليد الأبدي والقبائل المحاربة وآلهة الشمال الأسطورية.',
    descEn: 'Harsh frozen tundra ruled by warring tribes and ancient demigods.',
  },
  piltover: {
    id: 'piltover',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt5c307209ccbe2470/60ee10d06610ed4d42bc222e/piltover_splash.jpg',
    nameAr: 'بيلتوفر (Piltover)',
    nameEn: 'Piltover',
    color: '#fbbf24',
    descAr: 'مدينة التقدم والاختراعات وتقنية الـ Hextech.',
    descEn: 'The City of Progress powered by Hextech innovation.',
  },
  zaun: {
    id: 'zaun',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt3d038a51072c6d5a/614cc18164c8007a9bdec0e2/zaun_splash.jpeg',
    nameAr: 'زون (Zaun)',
    nameEn: 'Zaun',
    color: '#10b981',
    descAr: 'المدينة السفلية المليئة بالـ Chemtech والتجارب والنجاة وسط الدخان.',
    descEn: 'The Undercity beneath Piltover driven by Chemtech and grit.',
  },
  shurima: {
    id: 'shurima',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt5924e500520eabd9/60ee11fb94d70a1ef3123825/shurima_splash.jpg',
    nameAr: 'شوريما (Shurima)',
    nameEn: 'Shurima',
    color: '#d97706',
    descAr: 'إمبراطورية الصحراء القديمة ومهد الصاعدين (Ascended) وقرص الشمس.',
    descEn: 'Ancient desert empire of the Sun Disc and Ascended god-warriors.',
  },
  void: {
    id: 'void',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt4754fc6a91233824/60ee139d5397524ead38918f/void-an-unknowable-power.jpg',
    nameAr: 'الفراغ (The Void)',
    nameEn: 'The Void',
    color: '#a855f7',
    descAr: 'بُعد مظلم يلتهم كل ما في طريقه عبر مخلوقات متحولة لا تشبع.',
    descEn: 'An insatiable abyss of nightmares seeking to consume Runeterra.',
  },
  shadowisles: {
    id: 'shadowisles',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/bltd9cec6dc7ca0fc48/60ee11d22f7fa122fd574a11/shadow-isles_splash.jpg',
    nameAr: 'جزر الظلال (Shadow Isles)',
    nameEn: 'Shadow Isles',
    color: '#14b8a6',
    descAr: 'جزر ملعونة غارقة في الضباب الأسود منذ كارثة الـ Ruination.',
    descEn: 'Cursed archipelago consumed by the Black Mist after the Ruination.',
  },
  bilgewater: {
    id: 'bilgewater',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt8efd86a20a7fc6ca/60ee0bd126ed9249f5484b8c/bilgewater_splash.jpg',
    nameAr: 'بيلج ووتر (Bilgewater)',
    nameEn: 'Bilgewater',
    color: '#f97316',
    descAr: 'ميناء القراصنة وصائدي وحوش البحر حيث البقاء للأجرأ.',
    descEn: 'Lawless port city of pirates, sea-monster hunters, and bounty.',
  },
  targon: {
    id: 'targon',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt1ab39bfee4a3057d/60ee0f894fba2021cde587f6/mount-targon_splash.jpg',
    nameAr: 'جبل تارغون (Mount Targon)',
    nameEn: 'Mount Targon',
    color: '#818cf8',
    descAr: 'أعلى قمة في رونتيرا ومهبط الـ Aspects السماويين.',
    descEn: 'Towering cosmic peak where mortals ascend as celestial Aspects.',
  },
  ixtal: {
    id: 'ixtal',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt9a01601bbdff5c4a/60ee0e385fbfcb5e848229a5/ixtal_splash.jpg',
    nameAr: 'إيكستال (Ixtal)',
    nameEn: 'Ixtal',
    color: '#22c55e',
    descAr: 'غابات معزولة تحفظ أسرار السحر الأولي والعناصر الأربعة.',
    descEn: 'Secluded jungle civilization mastering elemental magic.',
  },
  bandle: {
    id: 'bandle',
    imageUrl: 'https://images.contentstack.io/v3/assets/blt187521ff0727be24/blt57ea8bb74f8733f3/60ee0b95bc44fe5b48ba2a02/bandle-city_splash.jpg',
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
