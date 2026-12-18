/** Original, concise story arcs for champions with a curated lore profile. */
export interface ChampionLoreStory {
  openingAr: string;
  turningPointAr: string;
  presentAr: string;
  openingEn: string;
  turningPointEn: string;
  presentEn: string;
}

export const CHAMPION_LORE_STORIES: Record<string, ChampionLoreStory> = {
  Ahri: {
    openingAr: 'كبرت أهري وهي تشعر أن فيها شيئًا لا يشبه البشر. كانت من الفاستايا، لكن سحرها يتجاوز مجرد تغيير الشكل: يلتقط مشاعر من حولها ويحوّلها إلى قوة. لم تكن تعرف أصلها ولا لماذا بقيت وحدها.',
    turningPointAr: 'في بداياتها، كان اقترابها من البشر ينتهي بمأساة؛ فكلما انجذبت إلى حياة أحدهم، سرق سحرها جزءًا منها. الصدمة لم تكن في القوة نفسها، بل في اكتشافها أنها تستطيع أن تؤذي من تتمنى أن تفهمهم.',
    presentAr: 'من هنا تبدأ رحلتها للبحث عن جذورها وعن طريقة تعيش بها من غير أن تكرر الأذى. علاقتها بياسuo وبالفاستايا المفقودين تفتح لها أبوابًا للماضي، لكن سؤالها الأصعب يظل: كيف تكون قريبة من الآخرين من غير أن تفقد نفسها أو تسرق منهم حياتهم؟',
    openingEn: 'Ahri grew up sensing that something in her was unlike other people. She is Vastaya, but her magic reaches beyond disguise: it draws on the emotions of those around her. She did not know where she came from or why she was alone.',
    turningPointEn: 'Early encounters with mortals ended in tragedy. The more she became drawn to someone’s life, the more her magic took from them. The shock was not simply her power, but learning that it could hurt the very people she wanted to understand.',
    presentEn: 'Her search for her origins is also a search for a way to live without repeating that harm. Yasuo and the scattered Vastaya connect her to the past, but her hardest question remains: how can she get close to others without losing herself or taking their lives?',
  },
  Yasuo: {
    openingAr: 'كان ياسو مبارزًا موهوبًا في أيونيا، لكنه لم يكن سهل الطباع. حين اتُّهم بقتل معلمه، فضّل الهرب على انتظار محاكمة لم يثق بها. فجأة صار السيف الذي تعلّمه للدفاع عن الناس سببًا في مطاردته.',
    turningPointAr: 'طوال هروبه، كان عليه أن يواجه عواقب غضبه وقراراته، لا خصومه فقط. عودته إلى أخيه يوني كشفت له أن النجاة من الاتهام لا تمحو ما تركه وراءه؛ فالمصالحة جاءت بعد خسارة لا يمكن التراجع عنها.',
    presentAr: 'بعد انكشاف الحقيقة، لم يجد سلامًا فوريًا. صار يتنقل محمّلًا بالذنب، ويحاول أن يجعل مهارته نافعة لمن يلتقيهم. علاقته بأهري تفتح طريقًا جديدًا، لكنها لا تمسح ماضيه: الحكاية هنا عن رجل يتعلم أن يواصل حياته من غير أن يدّعي أن أخطاءه اختفت.',
    openingEn: 'Yasuo was a gifted Ionian swordsman with a difficult temper. When accused of killing his master, he fled instead of trusting a trial. The sword he had learned to defend others suddenly became the reason he was hunted.',
    turningPointEn: 'During his flight, he had to face the consequences of his anger and choices, not only his pursuers. Meeting his brother Yone again showed him that clearing his name could not undo the damage he had caused; reconciliation came after an irreversible loss.',
    presentEn: 'The truth did not bring instant peace. Yasuo travels burdened by guilt and tries to use his skill to help those he meets. His bond with Ahri opens a new path, but does not erase his past: his story is about carrying on without pretending his mistakes vanished.',
  },
  Yone: {
    openingAr: 'كان يوني الأخ الأكبر لياسuo ومحاربًا ملتزمًا بقواعده. انتهت مواجهتهما بموت يوني على يد أخيه، وهي اللحظة التي ربطت مصير الاثنين بذنب لا يقدر أي منهما على تجاهله.',
    turningPointAr: 'عاد يوني من عالم الأرواح وقد التصق به كيان من الأزاكانا، وهي شياطين تتغذى على المشاعر التي يعجز أصحابها عن مواجهتها. بدل أن يهرب من هذا الجانب، تعلّم أن يصطاده؛ وصار قناعه علامة على حياة لم تعد بشرية بالكامل.',
    presentAr: 'يجوب أيونيا بحثًا عن الأزاكانا قبل أن تلتهم ضحاياها. مطاردته لها تمنحه هدفًا، لكنها لا تفك عقدة علاقته بأخيه. لذلك تتجاور في حكايته مهمتان: حماية الآخرين من الوحوش، وفهم الوحش الذي عاد به هو نفسه.',
    openingEn: 'Yone was Yasuo’s elder brother, a disciplined warrior. Their confrontation ended with Yone dead by his brother’s hand, binding both lives to a guilt neither could ignore.',
    turningPointEn: 'Yone returned from the spirit realm with an azakana attached to him—demons that feed on emotions people cannot face. Rather than flee this presence, he learned to hunt such spirits. His mask marks a life no longer wholly mortal.',
    presentEn: 'He roams Ionia seeking azakana before they consume their victims. The hunt gives him purpose, but does not untangle his bond with Yasuo. His story therefore holds two tasks together: protecting others from monsters and understanding the one he brought back.',
  },
  Zed: {
    openingAr: 'نشأ زِد داخل نظام الكينكو الذي يحرس التوازن بين عالم البشر وعالم الأرواح. كان شين أقرب منافسيه، لكن زِد ظل يشعر أن الالتزام بالقواعد قد يترك أيونيا بلا حماية حين يقترب الخطر.',
    turningPointAr: 'خلال غزو نوكسوس، رأى أن الدفاع عن بلاده يحتاج إلى وسائل أسرع وأقسى. ترك طريق الكينكو واستخدم سحر الظلال، ثم أنشأ تنظيمًا يقاتل من أجله. قراره أنقذ أرواحًا في نظره، لكنه فتح جرحًا بينه وبين شين وأكالي.',
    presentAr: 'يحاول زِد حماية أيونيا من تهديدات جديدة، بينما يواجه ثمن القوة التي اختارها والانقسام الذي خلّفه. علاقته بكين ليست علاقة قائد وتابع فقط؛ إنها اختبار دائم: هل يمكن استخدام سلاح خطير لحماية الناس من غير أن يصبح صاحبه خطرًا عليهم؟',
    openingEn: 'Zed grew up in the Kinkou order, which guards the balance between the material and spirit realms. Shen was his closest rival, yet Zed feared that strict adherence to tradition would leave Ionia undefended when danger arrived.',
    turningPointEn: 'During Noxus’s invasion, he decided his homeland needed harsher, faster methods. He left the Kinkou and embraced shadow magic, then built an order to fight for Ionia. In his eyes, the choice saved lives, but it opened a wound between him, Shen and Akali.',
    presentEn: 'Zed still seeks to protect Ionia from new threats while facing the cost of his power and the division he caused. His bond with Kayn is more than master and student: it tests whether a dangerous weapon can protect people without turning its wielder against them.',
  },
  Jinx: {
    openingAr: 'في زاون، كبرت جينكس وسط حياة صعبة وروابط عائلية كانت تعني لها كل شيء. كانت باودر تحاول أن تثبت أنها نافعة، لكن حادثًا مأساويًا قلب طفولتها ودمّر ما تبقى من بيتها.',
    turningPointAr: 'بعد الحادث، افترقت عن أختها ڤاي وبدأت حياة جديدة باسم جينكس. تحولت الألعاب والاختراعات إلى أدوات فوضى، وصار صوت الانفجارات طريقة تلفت بها انتباه مدينة لا ترى سكان زاون إلا حين يهددون النظام.',
    presentAr: 'كل مواجهة بينها وبين ڤاي تعيد فتح السؤال القديم: هل يمكن إصلاح ما كُسر، أم أن الرجوع صار مستحيلًا؟ جينكس ليست مجرد مجرمة تضحك وسط الدخان؛ إنها شخص يحاول أن يسبق الألم بالضجيج، بينما تدفع المدينة كلها ثمن صراع لم يُحسم.',
    openingEn: 'In Zaun, Jinx grew up amid hardship and family bonds that meant everything to her. As Powder, she tried to prove she could help, but a disastrous accident shattered her childhood and what remained of her home.',
    turningPointEn: 'Afterward she was separated from her sister Vi and began a new life as Jinx. Play and invention became tools of chaos, and explosions a way to make a city notice Zaun’s residents only when they threaten its order.',
    presentEn: 'Every clash with Vi reopens the old question: can what broke be repaired, or is returning impossible? Jinx is more than a criminal laughing in the smoke; she is someone trying to outrun pain with noise, while the whole city pays for a conflict left unresolved.',
  },
  Vi: {
    openingAr: 'كبرت ڤاي في شوارع زاون وتعلمت أن القوة قد تكون الطريقة الوحيدة لحماية من تحب. بعد الحادث الذي فرّقها عن باودر، عاشت سنوات وهي لا تعرف ماذا حدث لأختها ولا كيف تصلح ما تركته خلفها.',
    turningPointAr: 'انتقلت ڤاي إلى بيلتوفر وصارت تعمل مع كايتلين، مستخدمة قفازي الهيكستك لمواجهة الجريمة. لكنها كلما اقتربت من أختها جينكس، اختلط واجبها كشرطية برغبتها القديمة في استعادة عائلتها.',
    presentAr: 'تتحرك ڤاي بين مدينتين لا تثقان ببعضهما، وبين القانون الذي تمثله والعائلة التي خسرتها. صدامها مع جينكس ليس مهمة قبض عادية؛ إنه محاولة للعثور على أختها داخل شخص لا تعرف إن كان ما زال يريد أن يُعثر عليه.',
    openingEn: 'Vi grew up on Zaun’s streets and learned that strength could be the only way to protect people she loved. After the accident that separated her from Powder, she spent years not knowing what became of her sister or how to repair the damage.',
    turningPointEn: 'Vi moved to Piltover and began working with Caitlyn, using Hextech gauntlets against crime. But whenever she gets close to Jinx, her duty as an Enforcer collides with the old wish to recover her family.',
    presentEn: 'Vi moves between two cities that distrust one another, between the law she represents and the family she lost. Her pursuit of Jinx is not an ordinary arrest; it is an attempt to find her sister inside someone who may no longer want to be found.',
  },
  Garen: {
    openingAr: 'وُلد جارين في بيت كرونجارد النبيل، وتربى على أن خدمة ديماسيا شرف يسبق الرغبات الشخصية. صار قائدًا في الطليعة الباسلة، واختار أن يثق بالقانون الذي يحمي المملكة.',
    turningPointAr: 'لكن أخته لوكس تخفي سرًا يصطدم بما تعلّمه: إنها ساحرة في مملكة تخاف السحر. لم يختفِ ولاؤه لها، لكنه وجد نفسه ممزقًا بين عائلته وبين مؤسسة يعتقد أنها أساس الأمان.',
    presentAr: 'قوة جارين ليست في سيفه وحده، بل في محاولته أن يظل عادلًا حين تتعارض القاعدة مع الشخص الذي يحبه. ومع ازدياد التوتر داخل ديماسيا، يصبح عليه أن يقرر أي معنى للشرف يستحق أن يدافع عنه.',
    openingEn: 'Born into House Crownguard, Garen was taught that serving Demacia came before personal desire. He rose to command the Dauntless Vanguard and trusted the laws meant to protect the kingdom.',
    turningPointEn: 'His sister Lux hides a truth that clashes with his beliefs: she is a mage in a kingdom that fears magic. His loyalty to her did not disappear, but he found himself torn between family and an institution he believed was the foundation of safety.',
    presentEn: 'Garen’s strength lies not only in his sword, but in trying to remain just when law conflicts with someone he loves. As tensions grow within Demacia, he must decide which meaning of honor is worth defending.',
  },
  Lux: {
    openingAr: 'نشأت لوكس في عائلة كرونجارد وسط امتيازات ديماسيا وتوقعاتها. كانت تمتلك موهبة سحرية، لكن إظهارها قد يهدد مكانتها وحريتها في بلد يراقب السحرة ويخفيهم.',
    turningPointAr: 'أجبرها خوفها على إخفاء حقيقتها حتى عن المقربين منها. وعندما ظهرت حركة صيلس، رأت لوكس بعينيها كيف يتحول قانون الحماية إلى أداة قمع، وكيف يختلف أثر السحر حسب من يملكه ومكانته.',
    presentAr: 'تحاول لوكس أن تجد طريقًا يجمع بين حبها لبلادها ورفضها أن يعيش السحرة في الخوف. علاقتها بجارين وصيلس تضعها وسط نزاع لا تحله قوة سحرها وحدها؛ مستقبلها مرتبط بما إذا كانت ديماسيا قادرة على تغيير القوانين التي بنتها.',
    openingEn: 'Lux grew up in House Crownguard amid Demacia’s privilege and expectations. She possessed a gift for magic, but revealing it could endanger her standing and freedom in a kingdom that watches and hides mages.',
    turningPointEn: 'Fear forced her to conceal the truth, even from those closest to her. When Sylas’s movement emerged, Lux saw how a law framed as protection could become a tool of oppression—and how magic is treated differently depending on who wields it.',
    presentEn: 'Lux seeks a path that holds both her love for her homeland and her refusal to let mages live in fear. Her ties to Garen and Sylas place her inside a conflict her magic alone cannot solve; her future depends on whether Demacia can change the laws it built.',
  },
  Darius: {
    openingAr: 'بدأ داريوس حياته بعيدًا عن طبقة النبلاء، وتعلم مبكرًا أن البقاء في نوكسوس لا يُمنح لأحد. شق طريقه في الجيش بالقوة والانضباط، وصار مثالًا لفكرة الإمبراطورية: المكانة تُنتزع بالفعل.',
    turningPointAr: 'حين صار قائدًا، لم تعد المعارك تخصه وحده. قراراته تفتح أراضي جديدة لنوكسوس وتحوّل حياة من يسكنها، وفي الوقت نفسه تربطه بالجنرال سوين وبالسلطة التي أعادت تشكيل الإمبراطورية.',
    presentAr: 'يحمل داريوس لقب «يد نوكسوس» ويقود قواتها، لكنه يظل ممزقًا بين أخيه دريفن وبين الواجب العسكري. قصته تسأل عمّا تعنيه القوة حين تخدم فكرة أكبر من صاحبها، ومن يدفع ثمن الإمبراطورية التي يبنيها المنتصرون.',
    openingEn: 'Darius began far from the nobility and learned early that survival in Noxus was never guaranteed. He rose through the military by strength and discipline, embodying the empire’s belief that status is earned through action.',
    turningPointEn: 'Once he became a commander, battles no longer belonged to him alone. His decisions open new lands to Noxus and change the lives of those who live there, while binding him to General Swain and the power that reshaped the empire.',
    presentEn: 'As the Hand of Noxus, Darius leads its armies but remains torn between his brother Draven and military duty. His story asks what strength means when it serves an idea larger than its bearer—and who pays for the empire built by its victors.',
  },
  Viego: {
    openingAr: 'كان فيجو ملكًا لكامافور، وحين ماتت زوجته إيزولدي لم يتقبل أن يفقدها. لم يكن حبه منفصلًا عن سلطته: كان يتوقع من العالم أن ينحني لرغبته، حتى عندما صار طلبه مستحيلًا.',
    turningPointAr: 'قادته رحلة البحث عن علاج إلى الجزر المباركة. هناك حاول استخدام مياهها لإعادتها إلى الحياة، لكن لحظة عودتها تحولت إلى كارثة سحرية أطلقت الضباب الأسود وطمست الجزيرة، وغيّرت كل من علق بها.',
    presentAr: 'بعد قرون، لا يزال فيجو يطارد شظايا إيزولدي في أنحاء العالم، بينما يحمل الآخرون أثر اجتياح الضباب. مأساة القصة لا تبرر ما فعله؛ إنها تشرح كيف حوّل الحزن إلى هوس، وكيف دفع العالم ثمن رفضه أن يترك الموت يأخذ مجراه.',
    openingEn: 'Viego was king of Camavor, and when his wife Isolde died he could not accept losing her. His love was entangled with his power: he expected the world to bend to his desire, even when his demand became impossible.',
    turningPointEn: 'His search for a cure led him to the Blessed Isles. There he tried to use their waters to restore her, but the moment of her return became a magical catastrophe that unleashed the Black Mist, consumed the island and changed everyone caught within it.',
    presentEn: 'Centuries later, Viego still hunts fragments of Isolde across the world, while others carry the cost of the Mist’s spread. The tragedy does not excuse his actions; it shows how grief became obsession and how the world paid for his refusal to let death take its course.',
  },
  Aatrox: {
    openingAr: 'كان أتروكس من المحاربين الصاعدين في شوريما، ثم قاد جيوشًا في الحرب ضد الفراغ. خرج منها حيًا، لكن النصر لم يتركه كما كان: حوّلته الحرب إلى داركن، وصار جسده وقوته مرتبطين بسلاحه.',
    turningPointAr: 'بعد أن حُبس في نصل، ظل وعيه حاضرًا بينما انقطعت عنه حرية الحركة. كل حامل جديد يمنحه فرصة قصيرة لاستعادة هيئة، لكن الثمن يلتهم صاحبه. قرون السجن لم تصنع رغبة في العودة إلى الحياة، بل رغبة في إنهائها.',
    presentAr: 'يبحث أتروكس عن طريقة لكسر سجنه نهائيًا، حتى لو كان ذلك بتدمير العالم الذي صار سجنه. في قصته يلتقي مجد البطل القديم بعذاب طويل وغضب لا يهدأ؛ وهو تذكير بأن النجاة من الحرب لا تعني النجاة من آثارها.',
    openingEn: 'Aatrox was one of Shurima’s Ascended warriors and led armies against the Void. He survived, but victory left him changed: the war transformed him into a Darkin whose body and power became bound to his weapon.',
    turningPointEn: 'After being sealed in a blade, his consciousness remained while his freedom vanished. Each new wielder gives him a brief chance to regain form, at the cost of that host. Centuries of imprisonment did not make him seek life again, but its end.',
    presentEn: 'Aatrox seeks to break his prison forever, even if that means destroying the world that has become his cage. His story joins an old hero’s glory to endless torment and anger: surviving a war does not mean escaping its aftermath.',
  },
  RekSai: {
    openingAr: 'في صحراء شوريما، لا ترى ريك ساي القوافل كمسافرين؛ إنها تسمع حركتهم من تحت الرمال. تقود الـXer’Sai، كائنات مفترسة تتكيف مع الأنفاق، وتجعل عبور أراضيها مخاطرة يعرفها أهل الصحراء جيدًا.',
    turningPointAr: 'كبرت أسطورة ريك ساي مع اختفاء القوافل وظهور أنفاق لا يعرف أحد إلى أين تقود. لا تفاوضها ولا تردعها حدود الإمبراطوريات؛ من يدخل أرضها يصبح جزءًا من عالمها تحت الأرض.',
    presentAr: 'ما زالت تهدد طرق التجارة والقرى البعيدة، بينما يحاول الناجون فهم نمط هجماتها قبل فوات الأوان. ريك ساي ليست حاكمة تسعى للتوسع السياسي؛ إنها قوة صيد غريزية تجعل الصحراء نفسها تبدو كأنها تراقب كل عابر.',
    openingEn: 'In Shurima’s desert, Rek’Sai does not see caravans as travelers; she hears them moving above the sand. She leads the Xer’Sai, predators adapted to tunnels, making passage through their territory a risk desert folk understand well.',
    turningPointEn: 'Her legend grew alongside vanished caravans and tunnels whose destinations no one knows. Empires cannot negotiate with her or draw a border that stops her; those who enter her territory become part of her underground world.',
    presentEn: 'She still threatens trade routes and distant settlements, while survivors try to understand her attacks before it is too late. Rek’Sai is not a ruler seeking political expansion; she is a hunting force that makes the desert itself seem watchful.',
  },
  Jax: {
    openingAr: 'كان جاكس محاربًا من إيكاثيا، الدولة التي واجهت شوريما ثم فتحت بابًا على الفراغ. بعد سقوط وطنه، بقي وحيدًا مع ذكرى عالم لم يعد موجودًا، وشعور بأن ما حدث لا يجب أن يتكرر.',
    turningPointAr: 'حمل شعلة من نار غريبة وصار يجوب الأرض بحثًا عن مقاتلين قادرين على الوقوف في وجه الخطر القادم. لم يكن يبحث عن بطولة شخصية؛ كان يريد جيشًا لا ينهار حين يعود الفراغ للظهور.',
    presentAr: 'رحلته تجمع ناجين وأبطالًا مثل كايسا وكاسادين حول تهديد مشترك. لكنه لا يستطيع أن يعيد إيكاثيا، ولا أن يضمن أن أحدًا سيصدقه قبل فوات الأوان. لذا يقاتل جاكس ليمنح العالم فرصة أفضل من التي حصل عليها وطنه.',
    openingEn: 'Jax was a warrior of Icathia, the state that challenged Shurima and later opened a door to the Void. After his homeland fell, he was left alone with the memory of a world that no longer existed and the conviction that it must not happen again.',
    turningPointEn: 'He carried a strange flame and crossed the world seeking fighters who could face the coming danger. He was not chasing personal glory; he wanted an army that would not collapse when the Void returned.',
    presentEn: 'His journey brings survivors and champions such as Kai’Sa and Kassadin together against a shared threat. He cannot restore Icathia or guarantee anyone will believe him in time. Jax fights to give the world a better chance than his homeland had.',
  },
  Ziggs: {
    openingAr: 'زيجز يوردل يحب الاختراع، لكن صبره قليل وحماسه للمتفجرات أكبر من حرصه على جدران المختبر. انتقل بين مدن ومجتمعات وهو يبحث عن مكان يسمح له بتجربة أفكاره من غير أن يخاف كل من حوله من الانفجار التالي.',
    turningPointAr: 'وجد في زاون مساحة للفوضى والابتكار، وصار يختبر قنابله في مدينة اعتادت أصلًا على المخاطر. صداقته بجينكس تجمع بين شخصين لا يخافان الضجيج، لكنها لا تجعل كل تجربة آمنة أو كل نتيجة مضحكة.',
    presentAr: 'يواصل زيجز مطاردة الاختراع الأكبر، ويحوّل فضوله إلى مغامرة قد تتجاوز حدود ما حسبه. قصته أخف من حكايات الممالك والحروب، لكنها تكشف جانبًا من زاون: مدينة تجعل العبقرية ممكنة، وتترك الآخرين يتعاملون مع آثارها.',
    openingEn: 'Ziggs is a yordle who loves invention but has little patience and an even greater appetite for explosives than for intact laboratory walls. He moved between communities looking for a place where he could test ideas without everyone fearing the next blast.',
    turningPointEn: 'Zaun offered room for chaos and invention, and he began testing bombs in a city already accustomed to danger. His friendship with Jinx joins two people unafraid of noise, but it does not make every experiment safe or every result funny.',
    presentEn: 'Ziggs keeps chasing the bigger invention, turning curiosity into adventures that may exceed his plans. His story is lighter than kingdoms and wars, yet it reveals something about Zaun: a city that makes genius possible and leaves others to handle its aftermath.',
  },
};
