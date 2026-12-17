/**
 * The broad arc of Runeterra's story, in order, with a couple of concrete
 * details per era. Facts are kept to what Riot's own lore pages state; the
 * wording is our own plain Arabic/English summary.
 */
export interface RuneterraEra {
  id: string;
  eraAr: string;
  eraEn: string;
  titleAr: string;
  titleEn: string;
  textAr: string;
  textEn: string;
  detailsAr: string[];
  detailsEn: string[];
}

export const RUNETERRA_TIMELINE: RuneterraEra[] = [
  {
    id: 'helia',
    eraAr: 'ما قبل التاريخ',
    eraEn: 'Prehistory',
    titleAr: 'عصر هيليا والأبراج',
    titleEn: 'The Age of Helia',
    textAr: 'كانت رونتيرا بتتحكم من خلال أبراج المعرفة، وأقواها هيليا. انهيارها ساب وراه قوى سحرية هائلة اتوزعت على العالم.',
    textEn: 'Runeterra was once guided by great knowledge towers, chief among them Helia. Its fall scattered immense magical power across the world.',
    detailsAr: [
      'أبراج المعرفة كانت بتحفظ أسرار السحر القديم، وسقوطها هو اللي فتح باب حروب الرون بعد كده.',
      'الأبراج السماوية (Aspects) زي ليونا وديانا وبانثيون لسه بترتبط بالبشر على قمة تارجون.',
    ],
    detailsEn: [
      'The knowledge towers guarded ancient magic, and their fall opened the door to the later Rune Wars.',
      'Celestial Aspects such as Leona, Diana and Pantheon still bind themselves to mortals atop Mount Targon.',
    ],
  },
  {
    id: 'shurima',
    eraAr: 'قديمًا',
    eraEn: 'Ancient era',
    titleAr: 'إمبراطورية شوريما',
    titleEn: 'The Shuriman Empire',
    textAr: 'شوريما بقت إمبراطورية عظيمة بفضل قرص الشمس اللي رفع محاربين للسماء كـ Ascended (صاعدين). خيانة زيراث لـ أزير حرقت الإمبراطورية ودفنتها في الرمال.',
    textEn: "Shurima rose as a great empire through the Sun Disc, which Ascended its warriors. Xerath's betrayal of Azir burned the empire into the sands.",
    detailsAr: [
      'الصاعدون (Ascended) كانوا بشر اتغيروا بقوة الشمس لأشكال خالدة، ومنهم ناسوس ورينيكتون.',
      'سقوط العاصمة حوّل شوريما لصحراء، وحكايتها بقت أسطورة لآلاف السنين لحد ما رجعت تظهر تاني.',
    ],
    detailsEn: [
      'The Ascended were mortals transformed by the Sun Disc into immortal god-warriors, among them Nasus and Renekton.',
      'The capital’s fall turned Shurima into desert, and its story became myth for thousands of years.',
    ],
  },
  {
    id: 'icathia',
    eraAr: 'قديمًا',
    eraEn: 'Ancient era',
    titleAr: 'إيكاثيا تفتح الفراغ',
    titleEn: 'Icathia Opens the Void',
    textAr: 'إيكاثيا استخدمت سحر الفراغ ضد شوريما، فاتفتحت بوابات الـ Void اللي لسه بتهدد العالم، وده أصل Kassadin و Kai\'Sa و Malzahar.',
    textEn: 'Icathia unleashed the Void against Shurima, opening rifts that still threaten the world and shaping Kassadin, Kai\'Sa and Malzahar.',
    detailsAr: [
      'إيكاثيا كانت دولة تابعة لشوريما وتمردت عليها، فاستعانت بقوى مش مسيطر عليها.',
      'الفراغ مش مكان عادي: كائناته بتخدم كيانات أقدم اسمها Watchers، وهدفها التهام رونتيرا.',
    ],
    detailsEn: [
      'Icathia was a Shuriman subject state that rebelled and reached for forces it could not control.',
      'The Void is not a normal place: its creatures serve older beings called the Watchers, aiming to consume Runeterra.',
    ],
  },
  {
    id: 'darkin',
    eraAr: 'قديمًا',
    eraEn: 'Ancient era',
    titleAr: 'الداركين وحروبهم',
    titleEn: 'The Darkin Wars',
    textAr: 'محاربون صاعدون اتلوثوا بالفراغ وحربوا العالم. اتسجنوا في أسلحة سحرية، ومنهم Aatrox و Rhaast (Kayn) و Varus.',
    textEn: 'Ascended warriors corrupted by the Void warred on the world and were sealed inside living weapons: Aatrox, Rhaast (Kayn), Varus and more.',
    detailsAr: [
      'بعد حروب الفراغ اتشوه الصاعدون وبقوا الداركين، وحربوا ضد بعض وضد البشر.',
      'اتسجنوا في أسلحتهم بسحر الدم؛ وناس زي Kayn بتصارع الضحية اللي جواه.',
    ],
    detailsEn: [
      'After the Void wars, the corrupted Ascended became the Darkin and turned on each other and on mortals.',
      'They were sealed in their weapons with blood magic; some, like Kayn, wrestle the weapon’s will.',
    ],
  },
  {
    id: 'runwars',
    eraAr: 'بعد سقوط الأبراج',
    eraEn: 'After the towers',
    titleAr: 'حروب الرون (Rune Wars)',
    titleEn: 'The Rune Wars',
    textAr: 'الصراع على رونات سحرية قوية كاد يدمّر رونتيرا. بعدها ظهرت مملكة ديماسيا الحصينة وإمبراطورية نوكسوس الطموحة.',
    textEn: 'Wars over powerful World Runes nearly destroyed Runeterra, and afterwards fortified Demacia and expansionist Noxus rose.',
    detailsAr: [
      'الرونات كانت قطع سحر خام قادرة على دمار هائل، والصراع عليها دمر مدن كاملة.',
      'هروب البشر من دمار السحر هو اللي أسّس ديماسيا بعد كده على أرض فيها حجر Petricite.',
    ],
    detailsEn: [
      'World Runes were raw magic capable of immense destruction, and fighting over them ruined whole cities.',
      'Refugees from that magical devastation later founded Demacia around Petricite stone.',
    ],
  },
  {
    id: 'demacia',
    eraAr: 'بعد حروب الرون',
    eraEn: 'After the Rune Wars',
    titleAr: 'تأسيس ديماسيا',
    titleEn: 'The Founding of Demacia',
    textAr: 'ديماسيا اتأسست ملجأ من السحر، على حجر Petricite اللي بيمتص الطاقة السحرية. دلوقتي بتمر بأزمة بسبب تناقضاتها الداخلية.',
    textEn: 'Demacia was founded as a refuge from magic, built on Petricite that dampens it. Today it is in turmoil over its own contradictions.',
    detailsAr: [
      'Petricite حجر أبيض بيضعف السحر، واتبنى منه سور المدينة والأسلحة المضادة للسحرة.',
      'المملكة بتحارب السحر ومع ذلك فيها سحرة زي Lux و Sylas، وده أصل أكبر صراع داخلها.',
    ],
    detailsEn: [
      'Petricite is a white stone that dampens magic, used for the capital’s walls and anti-mage gear.',
      'The kingdom persecutes magic while mages like Lux and Sylas live inside it, its deepest internal conflict.',
    ],
  },
  {
    id: 'ruination',
    eraAr: 'قريب',
    eraEn: 'Recent history',
    titleAr: 'كارثة الروينيشن (The Ruination)',
    titleEn: 'The Ruination',
    textAr: 'الملك Viego حاول يرجع زوجته Isolde للحياة، فانفجر الضباب الأسود اللي حوّل جزر بليس إلى جزر الظلال.',
    textEn: 'King Viego tried to resurrect Isolde, unleashing the Black Mist that turned the Blessed Isles into the Shadow Isles.',
    detailsAr: [
      'Viego كان ملك كامافور، وجزر بليس الحليفة كانت مركز المعرفة والعلاج بعد هيليا.',
      'الضباب الأسود بياخد أرواح الأحياء ويحوّلهم لأرواح تايهة، وساكني جزر الظلال بقوا بين عالمين.',
    ],
    detailsEn: [
      'Viego was the king of Camavor, and the allied Blessed Isles were a center of knowledge and healing after Helia.',
      'The Black Mist drains the living and binds the dead; the Shadow Isles are caught between worlds.',
    ],
  },
  {
    id: 'piltover',
    eraAr: 'قريب',
    eraEn: 'Recent history',
    titleAr: 'نهضة بيلتوفر وزون',
    titleEn: 'The Rise of Piltover & Zaun',
    textAr: 'التقدم الصناعي والـ Hextech بنى مدينة بيلتوفر فوق، وزون تحت الأرض، وده اللي جاب Jinx و Vi و Jayce و Viktor.',
    textEn: 'Industry and Hextech built Piltover above and Zaun below, the world of Jinx, Vi, Jayce and Viktor.',
    detailsAr: [
      'مدينة بيلتوفر فوق الجروف، ومدينة زون في الوديان تحتها، وكل واحدة بتعتمد على التانية بشكل غريب.',
      'الهيكستيك تقنية سحرية/علمية، وزون بتستخدم الكيمتك اللي أكتر خطرًا.',
    ],
    detailsEn: [
      'Piltover sits atop the cliffs while Zaun threads the valleys below, each depending on the other.',
      'Hextech mixes magic and science; Zaun leans on volatile Chemtech.',
    ],
  },
  {
    id: 'noxus',
    eraAr: 'قريب',
    eraEn: 'Recent history',
    titleAr: 'نوكسوس والصعود الإمبراطوري',
    titleEn: 'The Rise of Noxus',
    textAr: 'قبائل Noxii القديمة سيطرت على مدينة عظيمة وحوّلتها لإمبراطورية بتقدّس القوة، وكل واحد فيها يقدر يوصل لو أثبت جدارته.',
    textEn: 'The old Noxii tribes seized a great city and forged an empire that prizes strength, where anyone can rise by proving themselves.',
    detailsAr: [
      'الإمبراطورية شعارها القوة مش الأصل؛ ده اللي بيخليها تجذب مواهب من كل مكان.',
      'البيت النبيل القديم و«الوردة السوداء» بيمسكوا نفوذ كبير من وراء الكواليس.',
    ],
    detailsEn: [
      'Noxus values strength over birth, which draws talent from everywhere.',
      'Old noble houses and the Black Rose still wield hidden influence.',
    ],
  },
  {
    id: 'ionia',
    eraAr: 'قريب',
    eraEn: 'Recent history',
    titleAr: 'حرب نوكسوس على أيونيا',
    titleEn: 'The Noxian Invasion of Ionia',
    textAr: 'نوكسوس هجمت على أيونيا، «الأراضي الأولى» اللي بتحكمها موازنة الروح والمادة. أيونيا صمدت بثمن كبير، وبعدها انقسمت بين العزلة والعسكرة.',
    textEn: 'Noxus invaded Ionia, the First Lands where spirit and matter balance. Ionia survived at great cost, then split between isolationists and militarists.',
    detailsAr: [
      'الحرب خلّقت أبطال زي Irelia و Yasuo و Zed، وكل واحد فيهم اختلف رد فعله عن التاني.',
      'بعد الحرب انقسمت أيونيا بين ناس عايزة تعود للسلام وناس عايزة ترد بقوة على نوكسوس.',
    ],
    detailsEn: [
      'The war shaped champions like Irelia, Yasuo and Zed, each reacting differently.',
      'Afterwards Ionia split between those seeking peace and those demanding a stronger response to Noxus.',
    ],
  },
  {
    id: 'present',
    eraAr: 'الحاضر',
    eraEn: 'Present day',
    titleAr: 'صراع النفوذ',
    titleEn: 'A World of Conflict',
    textAr: 'دلوقتي العالم منقسم بين قوى كبرى: ديماسيا، نوكسوس، أيونيا، شوريما، والفراغ اللي بيترصد. وكل بطل ليه حكايته جوه الصراع ده.',
    textEn: 'Today the world stands between great powers - Demacia, Noxus, Ionia, Shurima - and the watching Void, with every champion part of the struggle.',
    detailsAr: [
      'شوريما بدأت ترجع للحياة بعد آلاف السنين، والفراغ لسه بيفتح شقوق جديدة.',
      'كل بطل ليه صفحته الكاملة في الموقع، عليها قصته من المصدر الرسمي وتفاصيل مهاراته.',
    ],
    detailsEn: [
      'Shurima is stirring back to life after millennia, while the Void keeps opening new rifts.',
      'Every champion has a full page on the site with their official lore and kit details.',
    ],
  },
];
