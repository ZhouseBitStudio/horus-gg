/** Short, original editorial copy for the Runeterra region reading path. */
export interface RegionStoryCopy {
  place: { ar: string; en: string };
  people: { ar: string; en: string };
  wound: { ar: string; en: string };
  nextReason: { ar: string; en: string };
}

export const RUNETERRA_REGION_COPY: Record<string, RegionStoryCopy> = {
  ionia: {
    place: { ar: 'أيونيا أرخبيل من مقاطعات وجزر، والطبيعة والسحر جزء من شكل الحياة فيه.', en: 'Ionia is an archipelago of provinces and islands where magic is woven into everyday life.' },
    people: { ar: 'أهلها يحاولون حفظ التوازن بين عالم البشر وعالم الأرواح، ولكل جماعة طريقتها في ذلك.', en: 'Its people seek balance between the material and spirit realms, though they disagree on how to protect it.' },
    wound: { ar: 'غزو نوكسوس ترك أثرًا عميقًا. فريق يريد الانعزال، وفريق يرى أن الاستعداد للحرب ضرورة.', en: 'The Noxian invasion left a deep mark. Some favor isolation; others believe the land must be ready to fight.' },
    nextReason: { ar: 'من مجتمع يحاول استعادة توازنه، ننتقل إلى مملكة بنت هويتها على النظام والشرف.', en: 'From a land rebuilding its balance, we move to a kingdom built around order and honor.' },
  },
  demacia: {
    place: { ar: 'ديمسيا مملكة محصنة، وحجر البترسايت حاضر في مبانيها وسياستها.', en: 'Demacia is a fortified kingdom whose petricite stone shapes its buildings and politics.' },
    people: { ar: 'الشرف والواجب قيم أساسية، لكن الخوف من السحر وضع أصحاب القدرات في مواجهة الحكم.', en: 'Honor and duty matter deeply, yet fear of magic puts those who wield it at odds with the law.' },
    wound: { ar: 'انكشاف أسرار السحر أشعل خلافًا داخل المملكة، وغيّر شكل السلطة والعائلة الحاكمة.', en: 'The exposure of hidden magic has sharpened divisions within the kingdom and its ruling family.' },
    nextReason: { ar: 'بعد المملكة التي تخشى السحر، نرى إمبراطورية تعتبر القوة والتوسع طريقًا للحكم.', en: 'After a kingdom wary of magic, we turn to an empire that treats strength and expansion as tools of rule.' },
  },
  noxus: {
    place: { ar: 'نوكسوس إمبراطورية واسعة، ومركزها مدينة بُنيت داخل آثار حضارة أقدم.', en: 'Noxus is a far-reaching empire whose capital rose within the remains of an older civilization.' },
    people: { ar: 'المكانة تُكتسب بالقدرة والإنجاز؛ الأصل وحده لا يحدد من يستطيع الصعود.', en: 'Status is meant to be earned through ability and achievement; birth alone does not set one’s limits.' },
    wound: { ar: 'التوسع يفرض ثمنًا على الأراضي التي تدخلها الإمبراطورية، ويغذي مقاومة لا تهدأ.', en: 'Expansion costs the lands brought under imperial rule and fuels resistance that does not easily fade.' },
    nextReason: { ar: 'من إمبراطورية تتحرك إلى الخارج، نصعد شمالًا إلى أرض تختبر أهلها بقسوة الطبيعة.', en: 'From an empire pressing outward, we head north to a land where nature tests everyone.' },
  },
  freljord: {
    place: { ar: 'فريليورد أرض شمالية قاسية، تجمع قبائلها الثلوج والجبال والموارد النادرة.', en: 'Freljord is a harsh northern land where snow, mountains and scarce resources shape tribal life.' },
    people: { ar: 'القبائل تتبع قادة ومعتقدات مختلفة، والتحالف بينها يتبدل مع الصراع على البقاء.', en: 'Its tribes follow different leaders and beliefs, and alliances shift with the struggle to survive.' },
    wound: { ar: 'المنافسة على الأرض والقيادة تجعل الوحدة حلمًا صعبًا، رغم الخطر المشترك.', en: 'Rival claims to land and leadership make unity difficult, even when danger is shared.' },
    nextReason: { ar: 'من صراع القبائل على البقاء، نصل إلى مدينتين متجاورتين صنعهما الابتكار وعدم المساواة.', en: 'From tribal survival, we move to two neighboring cities shaped by invention and inequality.' },
  },
  piltover: {
    place: { ar: 'بيلتوفر مدينة تجارية مرتفعة، تربط طرق البحر بين مناطق بعيدة.', en: 'Piltover is an elevated trade city whose sea routes connect distant regions.' },
    people: { ar: 'العائلات التجارية والمخترعون يدفعون المدينة إلى الأمام، وتمنحهم تقنية الهيكستك نفوذًا جديدًا.', en: 'Merchant families and inventors drive the city forward, while hextech gives them new influence.' },
    wound: { ar: 'الازدهار لا يصل للجميع؛ فالمدينة العليا تعتمد على مدينة زاون الواقعة تحتها.', en: 'Prosperity is uneven: the upper city depends on Zaun, the city beneath it.' },
    nextReason: { ar: 'لفهم ثمن التقدم في بيلتوفر، ننزل إلى زاون ونرى أثره على حياة سكانها.', en: 'To see the cost of Piltover’s progress, we descend into Zaun and its residents’ lives.' },
  },
  zaun: {
    place: { ar: 'زاون مدينة كثيفة تحت بيلتوفر، تتشابك فيها المصانع والممرات والهواء الملوث.', en: 'Zaun is a dense city beneath Piltover, threaded with factories, narrow passages and polluted air.' },
    people: { ar: 'سكانها يبتكرون ويقاومون في ظروف صعبة، بينما تتنافس قوى محلية على النفوذ.', en: 'Its residents invent and endure under difficult conditions as local powers compete for control.' },
    wound: { ar: 'الفجوة مع المدينة العليا تظهر في الصحة والفرص، وتحوّل كل اختراع إلى سؤال عن ثمنه.', en: 'The divide with the upper city is felt in health and opportunity, making every invention carry a cost.' },
    nextReason: { ar: 'من مدينة تخترع مستقبلها، نذهب إلى صحراء تحاول استعادة إرث إمبراطورية قديمة.', en: 'From a city inventing its future, we cross to a desert seeking the legacy of an ancient empire.' },
  },
  shurima: {
    place: { ar: 'شوريما صحراء واسعة تخفي مدنًا وآثارًا من إمبراطورية حكمها الصاعدون.', en: 'Shurima is a vast desert hiding the ruins of an empire once ruled by the Ascended.' },
    people: { ar: 'الرحالة والباحثون عن الكنوز يعيشون بين آثار الماضي ومحاولات بناء حياة جديدة.', en: 'Nomads and treasure seekers live among the remains of the past and attempts to build anew.' },
    wound: { ar: 'سقوط العاصمة بدّد الإمبراطورية، وعودة أزير تفتح سؤالًا عن شكل النهضة القادمة.', en: 'The capital’s fall scattered the empire; Azir’s return raises the question of what a new rise will mean.' },
    nextReason: { ar: 'من أسرار الصحراء المدفونة، نصعد إلى جبل تارجون حيث تلتقي حياة البشر بقوى سماوية.', en: 'From buried desert history, we climb Mount Targon, where mortal lives meet celestial power.' },
  },
  targon: {
    place: { ar: 'جبل تارجون أعلى قمم رونتيرا، والطريق إلى قمته شاق ونادرًا ما يمر بلا تغيير.', en: 'Mount Targon is Runeterra’s tallest peak, and few make the difficult climb unchanged.' },
    people: { ar: 'تعيش عند سفوحه قبائل الراكوور، وبين أتباع الشمس والقمر خلاف قديم.', en: 'Rakkor tribes live on its slopes, alongside followers of the sun and moon in an old conflict.' },
    wound: { ar: 'اختيار بعض البشر لقوى سماوية يمنحهم قدرة هائلة، لكنه يضعهم أمام مصير لم يختاروه كاملًا.', en: 'Celestial power can transform those chosen to carry it, while binding them to a destiny they did not fully choose.' },
    nextReason: { ar: 'من القمة وممراتها الخفية، نتجه إلى غابات إيكتال المحمية عن أعين الغرباء.', en: 'From the mountain’s heights, we turn to Ixtal’s forests, guarded from outside eyes.' },
  },
  ixtal: {
    place: { ar: 'إيكتال حضارة قديمة تحيط بها غابات كثيفة، وظلت بعيدة عن قوى العالم الأخرى.', en: 'Ixtal is an ancient civilization surrounded by dense forests and kept apart from outside powers.' },
    people: { ar: 'يتقن أهلها سحر العناصر، وتدير بيوتها الحاكمة شؤونها من داخل حدود مغلقة.', en: 'Its people master elemental magic, while ruling houses govern from behind closed borders.' },
    wound: { ar: 'العزلة تحمي إيكتال، لكنها تجعل كل محاولة خارجية للوصول إليها مصدر تهديد.', en: 'Isolation protects Ixtal, but every outside attempt to reach it becomes a threat.' },
    nextReason: { ar: 'من غابة تخفي مداخلها، نبحر إلى ميناء لا يخفي صراعاته عن أحد.', en: 'From a forest that conceals its borders, we sail to a port whose conflicts are out in the open.' },
  },
  bilgewater: {
    place: { ar: 'بيلجووتر ميناء وجزر قاسية، يجتمع فيها البحارة والتجار وصائدو الوحوش البحرية.', en: 'Bilgewater is a rough port and chain of islands where sailors, traders and sea-monster hunters meet.' },
    people: { ar: 'لا يحكم المدينة ملك واحد؛ النفوذ يتغير مع الصفقات والجرأة والقدرة على النجاة.', en: 'No single ruler commands the city; influence shifts with deals, nerve and the ability to survive.' },
    wound: { ar: 'الثروة تأتي من البحر، لكنه يجلب أخطارًا وديونًا وصراعات لا تنتهي عند الرصيف.', en: 'The sea brings wealth, but also dangers, debts and conflicts that never stop at the docks.' },
    nextReason: { ar: 'من جزيرة تحكمها المصالح، ننتقل إلى جزر غيّرها سحر كارثي.', en: 'From islands ruled by shifting interests, we move to islands transformed by a magical disaster.' },
  },
  shadowisles: {
    place: { ar: 'جزر الظل أرض يكسوها ضباب قاتل، وامتد أثره إلى كل ما فيها.', en: 'The Shadow Isles are covered by a deadly mist whose reach has changed everything there.' },
    people: { ar: 'أرواح كثيرة عالقة بين الحياة والموت، بينما يقترب آخرون من الجزر بحثًا عن أسرارها.', en: 'Many spirits are trapped between life and death, while outsiders approach in search of the Isles’ secrets.' },
    wound: { ar: 'الكارثة التي بدأت من سحر ممنوع جعلت العودة إلى الحياة الطبيعية شبه مستحيلة.', en: 'A disaster born of forbidden magic made a return to ordinary life nearly impossible.' },
    nextReason: { ar: 'من تهديد خرج من ماضٍ بشري، نواجه خطرًا لا ينتمي إلى عالم البشر أصلًا.', en: 'From a threat born of mortal history, we turn to a danger that does not belong to the mortal world.' },
  },
  void: {
    place: { ar: 'الفراغ قوة من خارج رونتيرا، وتظهر آثاره عند الشقوق التي تصل بين العالمين.', en: 'The Void is a force beyond Runeterra, felt where cracks open between the two realms.' },
    people: { ar: 'لا يشبه ما يخرج منه شعوب رونتيرا؛ إنه تهديد يغيّر الكائنات التي يلمسها.', en: 'What emerges from it is unlike Runeterra’s peoples, and can change the creatures it touches.' },
    wound: { ar: 'كل شق يترك احتمالًا لامتداد الخطر، لذلك صار إغلاقه مسؤولية من يعرف بوجوده.', en: 'Every breach risks spreading the danger, making its discovery a call to contain it.' },
    nextReason: { ar: 'بعد عالم غريب عن البشر، نصل إلى باندل: موطن يمر بين الأماكن بطرق سحرية.', en: 'After a realm alien to mortals, we reach Bandle: a home that connects places through magic.' },
  },
  bandle: {
    place: { ar: 'باندل مدينة يوردل سحرية لا تظهر على الخريطة المادية، ومداخلها لا تثبت في مكان.', en: 'Bandle City is a magical yordle home beyond the material map, with entrances that do not stay put.' },
    people: { ar: 'اليوردل كائنات صغيرة العمر طويل، ولكل واحد منهم طريقته في التنقل بين العوالم.', en: 'Yordles are small, long-lived beings, each with their own way of moving between worlds.' },
    wound: { ar: 'المدينة تخفي طرقها عن الغرباء؛ ومن لا يعرف بواباتها قد يضل الطريق بين العوالم.', en: 'The city hides its paths from outsiders; without its gates, travelers can lose their way between worlds.' },
    nextReason: { ar: 'من مدينة لا تستقر على الخريطة، نعود إلى أيونيا لنكمل الحكاية من بداية المسار.', en: 'From a city that resists the map, we return to Ionia and begin the reading path again.' },
  },
};
