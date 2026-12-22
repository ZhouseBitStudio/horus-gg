/**
 * Official Runeterra world data pulled from Riot's Universe API
 * (universe-meeps.leagueoflegends.com/v1/en_us/factions/*) and bundled with
 * locally hosted, optimised copies of the official artwork. Text is Riot's
 * own; the Arabic summaries are our plain-language explanations.
 */
export interface WorldGalleryImage {
  src: string;
  title: string;
  description: string;
  gallery: string;
}

export interface WorldVideo {
  title: string;
  description: string;
  url: string;
  image?: string;
}

export interface WorldStory {
  title: string;
  description: string;
  url: string;
  image?: string;
  isComic?: boolean;
}

export interface WorldRegion {
  id: string;
  slug: string;
  nameEn: string;
  hero: string;
  overviewEn: string;
  overviewAr: string;
  gallery: WorldGalleryImage[];
  videos: WorldVideo[];
  stories: WorldStory[];
}

export const RUNETERRA_WORLD: Record<string, WorldRegion> = {
  "ionia": {
    "id": "ionia",
    "slug": "ionia",
    "nameEn": "Ionia",
    "hero": "/lore/regions/ionia-hero.webp",
    "overviewEn": "Surrounded by treacherous seas, Ionia is composed of a number of allied provinces scattered across a massive archipelago, known to many as the First Lands. Since Ionian culture has long been shaped by the pursuit of balance in all things, the border between the material and spirit realms tends to be more permeable here, especially in the wild forests and mountains.\n\nAlthough these lands’ enchantments can be fickle, its creatures dangerous and fae, for many centuries most Ionians led lives of plenty. The warrior monasteries, provincial militias—and even Ionia itself—had been enough to protect them.\n\nBut that ended twelve years ago, when Noxus attacked the First Lands. The empire’s seemingly endless warhosts savaged Ionia, and were only defeated after many years, and at great cost.\n\nNow, Ionia exists in an uneasy peace. Different reactions to the war have divided the region—some groups, such as the Shojin monks or the Kinkou, seek a return to isolationist pacifism, and pastoral traditions. Other more radical factions, such as the Navori Brotherhood and the Order of Shadow, demand a militarization of the land’s magic, to create a single, unified nation that can take vengeance on Noxus.\n\nThe fate of Ionia hangs in a delicate balance that few are willing to overturn, but all can feel shifting uneasily beneath their feet.",
    "overviewAr": "أيونيا — «الأراضي الأولى» — أرخبيل من المقاطعات المتحالفة بيحكمه التوازن بين عالم الروح وعالم المادة. السحر فيها جزء من الحياة اليومية، والأديرة المحاربة زي الكينكو بتحرس السلام. غزو نوكسوس من 12 سنة جرح الأرض وقسم أهلها بين ناس عايزة تعزل نفسها وناس عايزة ترد بالقوة.",
    "gallery": [
      {
        "src": "/lore/regions/ionia-g1.webp",
        "title": "The First Lands",
        "description": "Magic suffuses every part of Ionia—its people, its history, and most of all the land itself. All aspects of life there hang in a balance, with still so much left to be discovered and explored. Those who call this vast continent home strive to find harmony among the diverse races and habitats, far older than most others on Runeterra.",
        "gallery": "Life in Ionia"
      },
      {
        "src": "/lore/regions/ionia-g2.webp",
        "title": "Market",
        "description": "",
        "gallery": "Environments of Ionia"
      },
      {
        "src": "/lore/regions/ionia-g3.webp",
        "title": "The Kinkou",
        "description": "The Kinkou are the self-appointed keepers of Ionia’s sacred balance. Their acolytes walk both Runeterra and the spirit realm, mediating conflicts between them and, when necessary, intervening by force. During the war with Noxus, the Kinkou Order was ousted from its ancient temple by the followers of Zed, himself a former acolyte.",
        "gallery": "People of Ionia"
      },
      {
        "src": "/lore/regions/ionia-g4.webp",
        "title": "Life As One",
        "description": "The people of Ionia’s many provinces have always seen themselves as part of the natural world, and adapted their ways to live alongside all manner of fantastical flora and fauna. To outsiders, such a close relationship may appear strange, but it is through this interdependence that both the land and its inhabitants have thrived for countless generations.",
        "gallery": "Life in Ionia"
      },
      {
        "src": "/lore/regions/ionia-g5.webp",
        "title": "The Rainbowed Canyons of Shi",
        "description": "",
        "gallery": "Environments of Ionia"
      },
      {
        "src": "/lore/regions/ionia-g6.webp",
        "title": "Fruit Merchant",
        "description": "",
        "gallery": "People of Ionia"
      },
      {
        "src": "/lore/regions/ionia-g7.webp",
        "title": "An Ancient And Respected History",
        "description": "It is certain Ionia has a much longer and richer history than any living soul could claim to know. Indeed, in the more remote mountain passes, the landscape is still littered with evidence of great wars from ages past—but instead of clearing the ruins, the Ionians choose to respect what remains, even if they no longer fully understand what it represents.",
        "gallery": "Life in Ionia"
      },
      {
        "src": "/lore/regions/ionia-g8.webp",
        "title": "The Luonn-Kon",
        "description": "",
        "gallery": "Environments of Ionia"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Ionia",
        "description": "When an outsider threatens Ionia, Akali restores balance in her own way.",
        "url": "https://www.youtube.com/watch?v=HGPoGtSBhu0",
        "image": "/lore/media/ionia-m1.webp"
      },
      {
        "title": "Discover Ionia /dev diary",
        "description": "Boogergames and WAAARGHbobo explore Ionia, a land saturated with magic and fractured by a Noxian invasion.",
        "url": "https://youtu.be/_cwMFzp1Ou0",
        "image": "/lore/media/ionia-m3.webp"
      }
    ],
    "stories": [
      {
        "title": "Varus: Heartlight",
        "description": "Ionia. A land of magic. A land of balance. A land of light.\n\nBut not always a land of peace.\n\nJust as there are creatures within Ionia who seek to upset its order, so too are there those who fight to preserve it; Arrows of Protection, hunters of monsters.\n\nValmar and Kai are two such hunters.\n\nBut not all monsters can be defeated with bow and steel.\n\nAnd not all darkness can be so easily banished by the light.",
        "url": "https://universe.leagueoflegends.com/en_US/comic/varus/issue-1",
        "image": "/lore/media/ionia-m2.webp",
        "isComic": true
      }
    ]
  },
  "demacia": {
    "id": "demacia",
    "slug": "demacia",
    "nameEn": "Demacia",
    "hero": "/lore/regions/demacia-hero.webp",
    "overviewEn": "A strong, lawful kingdom with a prestigious military history, Demacia’s people have always valued the ideals of justice, honor, and duty most highly, and are fiercely proud of their cultural heritage. But in spite of these lofty principles, this largely self-sufficient nation has grown more insular and isolationist in recent centuries.\n\nNow, Demacia is a kingdom in turmoil.\n\nThe capital, the Great City of Demacia, was founded as a refuge from sorcery after the nightmare of the Rune Wars, and built upon the riddle of petricite—a peculiar white stone that dampens magical energy. It is from here that the royal family has long seen to the defense of the outlying towns and villages, farmland, forests, and mountains rich with mineral resources.\n\nHowever, following the sudden death of King Jarvan III, the other noble families have not yet approved the succession of his sole heir, young Prince Jarvan, to the throne.\n\nThose who dwell beyond the heavily guarded borders are increasingly viewed with suspicion, and many former allies have begun to look elsewhere for protection, in these uncertain times. Some dare to whisper that the golden age of Demacia has passed, and unless its people are willing to adapt to a changing world—something many believe they are simply incapable of doing—the kingdom’s decline may be inevitable.\n\nAnd all the petricite in the land will not protect Demacia from itself.",
    "overviewAr": "ديماسيا مملكة حصينة اتأسست ملجأً من السحر بعد حروب الرون، واتبنت على حجر Petricite الأبيض اللي بيمتص الطاقة السحرية. شعارها الشرف والعدل والنظام، لكن جواها سحرة بيخفوا قوتهم زي لوكس، والصراع بين القانون والسحر بيهدد استقرارها.",
    "gallery": [
      {
        "src": "/lore/regions/demacia-g1.webp",
        "title": "High Silvermere, a city in the rocky highlands of Demacia’s north-west",
        "description": "",
        "gallery": "Visions of Demacia"
      },
      {
        "src": "/lore/regions/demacia-g2.webp",
        "title": "Demacia Raptors",
        "description": "Native to the high crags, raptors are voracious predators. Nevertheless, rare individuals have been known to forge such a bond with these creatures that the raptor may permit itself to be ridden. These riders serve in the Demacian military, scouting and harassing the enemy lines.",
        "gallery": "Demacian Raptors"
      },
      {
        "src": "/lore/regions/demacia-g3.webp",
        "title": "Prince Jarvan IV",
        "description": "",
        "gallery": "Demacian Army"
      },
      {
        "src": "/lore/regions/demacia-g4.webp",
        "title": "The Citadel of Dawn, palace of Jarvan III",
        "description": "",
        "gallery": "Visions of Demacia"
      },
      {
        "src": "/lore/regions/demacia-g5.webp",
        "title": "Demacia Raptors",
        "description": "",
        "gallery": "Demacian Raptors"
      },
      {
        "src": "/lore/regions/demacia-g6.webp",
        "title": "Demacia Elite Guard",
        "description": "",
        "gallery": "Demacian Army"
      },
      {
        "src": "/lore/regions/demacia-g7.webp",
        "title": "The Hall of Valor, where fallen Demacian Warriors are remembered for their sacrifice",
        "description": "",
        "gallery": "Visions of Demacia"
      },
      {
        "src": "/lore/regions/demacia-g8.webp",
        "title": "Raptor Wingspan",
        "description": "",
        "gallery": "Demacian Raptors"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Demacia",
        "description": "Two aspiring young warriors sneak into a Demacian training arena, hoping to walk in the footsteps of their heroes, Garen Crownguard and Fiora Laurent.",
        "url": "https://www.youtube.com/watch?v=oKt58b7AwJc",
        "image": "/lore/media/demacia-m1.webp"
      }
    ],
    "stories": []
  },
  "noxus": {
    "id": "noxus",
    "slug": "noxus",
    "nameEn": "Noxus",
    "hero": "/lore/regions/noxus-hero.webp",
    "overviewEn": "Noxus is a powerful empire with a fearsome reputation. To those beyond its borders, it is brutal, expansionist, and threatening, yet those who look past its warlike exterior see an unusually inclusive society, where the strengths and talents of its people are respected and cultivated.\n\nThe Noxii were once fierce barbarian tribes, until they stormed the ancient city that now lies at the heart of their domain. Under threat from all sides, they aggressively took the fight to their enemies, pushing their borders outward with each passing year. This struggle for survival has made modern Noxians a deeply proud people who value strength above all—though that strength can manifest in many different forms.\n\nAnyone can rise to a position of power and respect within Noxus if they display the necessary aptitude, regardless of social standing, background, homeland, or wealth. Those who are able to wield magic are held in particularly high esteem, and are actively sought out in order that their special talents may be honed and best harnessed for the benefit of the empire.\n\nBut in spite of this meritocratic ideal, the old noble houses still wield considerable power… and some fear that the greatest threat to Noxus comes not from its enemies, but from within.",
    "overviewAr": "نوكسوس إمبراطورية عسكرية بتقدّس القوة فوق الأصل والنسب؛ أي حد يقدر يعلو فيها لو أثبت جدارته. اتأسست على أنقاض مدينة قديمة ولسه بتتوسع وبتضم مواهب من كل مكان، وورا حكمها بيوت نبيلة قديمة و«الوردة السوداء».",
    "gallery": [
      {
        "src": "/lore/regions/noxus-g1.webp",
        "title": "Layers of History",
        "description": "The Immortal Bastion, at the heart of Noxus, is far more ancient than the empire itself. It is said that it was constructed on the order of the dread revenant Mordekaiser, and parts of it have been razed and rebuilt over the centuries, such that there are layers to its streets, and some districts now lie below ground. Few dare walk these streets after dark without guards to protect them.",
        "gallery": "Environments"
      },
      {
        "src": "/lore/regions/noxus-g2.webp",
        "title": "Culturally Inclusive",
        "description": "As Noxus expands and defeats neighboring cultures and cities, it offers the conquered people a choice; swear loyalty to Noxus and be judged solely on your worth, or be destroyed. This is not subterfuge or any kind of ruse; the Noxians are as good as their word, and many who have embraced their conquerors' way of life find their prospects greatly improved. But those who refuse to bend the knee are crushed without mercy.",
        "gallery": "Life in Noxus"
      },
      {
        "src": "/lore/regions/noxus-g3.webp",
        "title": "The Warbands of Noxus",
        "description": "Noxus has one of the largest armies in the known world, composed of elite troops such as the Trifarian Legion, as well as hundreds of individual, localized warbands. Led by their own chieftains, marshals, and captains, each warband is unique, with its own culture, hierarchy and favored way of war. They fulfill specific roles as part of a much larger warhost, perhaps fighting as frontline shock troops, heavy infantry, scouts, assassins or cavalry—whatever best suits their skills.",
        "gallery": "Military"
      },
      {
        "src": "/lore/regions/noxus-g4.webp",
        "title": "Noxian Presence in Shurima",
        "description": "A number of ports and cities in northern Shurima were voluntarily assimilated into the empire. The original inhabitants of these settlements live in relative peace with their Noxian counterparts, seeing the exchange of food and preferential trade as a price worth paying for military protection from raiders.",
        "gallery": "Environments"
      },
      {
        "src": "/lore/regions/noxus-g5.webp",
        "title": "Old Blood, New Blood",
        "description": "Anyone can prosper in Noxus, no matter their background, so long as they have the strength of will, and the drive to succeed. The warlord Darius is a perfect example of this, rising from nothing to become one of the empire’s most powerful leaders. Despite this meritocratic ideal, the old noble families still wield considerable power at the heart of the empire, and some fear that the greatest threat to Noxus comes not from its enemies, but from within.",
        "gallery": "Life in Noxus"
      },
      {
        "src": "/lore/regions/noxus-g6.webp",
        "title": "Strength in Variety",
        "description": "Even within the Trifarian Legion, there is little uniformity within the ranks. In Noxus, a warrior’s natural talents and specialities are embraced, rather than forcing them to conform to a certain way of waging war. This carries across into all aspects of Noxian life—they believe in discovering what you are good at, and then finding a way to utilize that to make the empire stronger.",
        "gallery": "Military"
      },
      {
        "src": "/lore/regions/noxus-g7.webp",
        "title": "Life is a Battle",
        "description": "Noxians respect strength above all things, and the only way to remain strong is to be constantly tested. They relish the opportunity to compete with one another, since to not be challenged is to grow weak, and even those at the peak of power must always seek new ways to challenge themselves... or they will not remain in power for long. It is not just physical or martial strength that Noxians admire—those who demonstrate expertise in politics, craftsmanship, trade, and magic all help to create a stronger Noxus.",
        "gallery": "Environments"
      },
      {
        "src": "/lore/regions/noxus-g8.webp",
        "title": "Drake-hounds",
        "description": "Drake-hounds are a species of wingless, wolf-sized carnivores that lair in the mountains to the north of the Noxian capital. They are vicious pack hunters, and much favored in Noxus as war-beasts, guard creatures, and expensive (albeit dangerous) pets. To own one or more drake-hounds is a visible symbol of wealth and power.",
        "gallery": "Life in Noxus"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Noxus",
        "description": "The king of the land and the Hand of Noxus. Only one will leave alive.",
        "url": "https://www.youtube.com/watch?v=FGlhWPwrkDg",
        "image": "/lore/media/noxus-m1.webp"
      },
      {
        "title": "Surviving in Noxus | /dev diary",
        "description": "Whren and Ant in Oz take you through Runeterra’s most brutal region: Noxus.",
        "url": "https://youtu.be/TD3J57yFuas",
        "image": "/lore/media/noxus-m3.webp"
      }
    ],
    "stories": [
      {
        "title": "Darius: Blood of Noxus",
        "description": "In all Runeterra, there is no army more feared than that of the Noxian empire.\n\n In all Noxus, there is no soldier more respected than Darius.\n\n Of all the commandments that have kept Noxus strong, one rule stands above all others:\n\n Loyalty is everything.",
        "url": "https://universe.leagueoflegends.com/en_US/comic/darius/bloodofnoxus",
        "image": "/lore/media/noxus-m2.webp",
        "isComic": true
      }
    ]
  },
  "freljord": {
    "id": "freljord",
    "slug": "freljord",
    "nameEn": "The Freljord",
    "hero": "/lore/regions/freljord-hero.webp",
    "overviewEn": "The Freljord is a harsh and unforgiving place—where the people are born warriors, who must persevere against all odds.\n\nProud and fiercely independent, the tribes of the Freljord are often considered wild, rugged, and “uncivilized” by their neighbors across Valoran, who do not know the ancient traditions that shaped them. Many thousands of years ago, the alliance between the sisters Avarosa, Serylda, and Lissandra was shattered in a war that unknowingly threatened all of Runeterra, plunging the northern lands into chaos, and near-constant winter. Now, only those truly exceptional mortals who seem immune to the ravages of fire or ice seem destined, or able, to lead.\n\nDespite the best efforts of the Frostguard, myths and legends still endure of the old great spirits, the enigmatic yetis, and restless spirit walker shamans. The raiders of the Winter’s Claw range further with each passing year, harrying the borders of Demacia to the south, and the frontiers of Noxus to the east. Finally, seeking a more peaceful future, the fractious independent tribes and clans have begun to offer their allegiance to Ashe, young queen of the Avarosans.\n\nEven so, the portents are grim. War is surely returning to the Freljord, and none can hope to escape it.",
    "overviewAr": "فريليورد أرض متجمدة قاسية في الشمال، مقسومة بين قبائل وعشائر متحاربة زي أفاروسان ووينترز كلو. فيها قوى قديمة وسحر جليد، وأبطالها بيعيشوا على الصيد والشرف والحرب.",
    "gallery": [
      {
        "src": "/lore/regions/freljord-g1.webp",
        "title": "DOMAIN OF THE ICE WITCH",
        "description": "In the deepest halls of the Frostguard Citadel, Lissandra spends most of her waking hours in this grand, vaulted audience chamber. It is from here that she delivers her chilling sermons, hears the reports of her priests... and passes judgment on the fate of heretics among the tribes they serve.",
        "gallery": "The Frostguard"
      },
      {
        "src": "/lore/regions/freljord-g2.webp",
        "title": "RAIDERS AND REAVERS",
        "description": "Death stalks the Freljord in a thousand guises—with fangs, blades, numbing frostbite, and bitter starvation. To survive is to fight every death, crush every threat, steal every advantage, and each new dawn brings a choice to the Winter’s Claw: do whatever it takes to survive, or die.",
        "gallery": "The Winter's Claw"
      },
      {
        "src": "/lore/regions/freljord-g3.webp",
        "title": "Frostguard Citadel",
        "description": "",
        "gallery": "Visions of the Freljord"
      },
      {
        "src": "/lore/regions/freljord-g4.webp",
        "title": "People of the Tribes",
        "description": "",
        "gallery": "Concept Art"
      },
      {
        "src": "/lore/regions/freljord-g5.webp",
        "title": "THE DRAKLORN",
        "description": "As the highest tier of the priesthood—answering only to the Ice Witch herself—Draklorn are among the most zealous and learned of all Frostguard. Some of them rarely set foot outside the Citadel’s walls, and they are no doubt privy to secrets that would never be entrusted to the lower ranks.",
        "gallery": "The Frostguard"
      },
      {
        "src": "/lore/regions/freljord-g6.webp",
        "title": "SEASONAL SETTLEMENTS",
        "description": "During the months of summer raiding, warriors of the Winter’s Claw range far across the northern lands, taking and repurposing whatever they need. As winter approaches, they will ground their ships, establish temporary homesteads, and prepare to wait out the longer, colder nights until the thaw comes around again.",
        "gallery": "The Winter's Claw"
      },
      {
        "src": "/lore/regions/freljord-g7.webp",
        "title": "The ruined Fortress of the Iceborn",
        "description": "",
        "gallery": "Visions of the Freljord"
      },
      {
        "src": "/lore/regions/freljord-g8.webp",
        "title": "Freljordian Home",
        "description": "",
        "gallery": "Concept Art"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: The Freljord",
        "description": "When the people of the Freljord are threatened, its Heart will always be there to protect them.",
        "url": "https://www.youtube.com/watch?v=BTnVvmqB9fY",
        "image": "/lore/media/freljord-m1.webp"
      },
      {
        "title": "Freljord",
        "description": "",
        "url": "https://www.youtube.com/watch?v=bksHYuuz9_0",
        "image": "/lore/media/freljord-m3.webp"
      },
      {
        "title": "The Making of Freljord Music",
        "description": "",
        "url": "https://www.youtube.com/watch?v=F1kdc_9L6Sk&list=PLbAFXJC0J5GZS4aNqACmUbuGE7KHSQB3q&index=18",
        "image": "/lore/media/freljord-m4.webp"
      }
    ],
    "stories": [
      {
        "title": "Warmother",
        "description": "Raised in the savage wilds of the north, Ashe is an Iceborn, a warrior gifted with a magical connection to her frozen homeland--and burdened by her mother’s fanatical expectations. When they set out on a dangerous quest for the truth behind an ancient myth, bonds are broken, secrets come to light, and Runeterra is forever changed. Will young Ashe become the leader her people need? Or is destiny merely an empty dream? To find a comic shop near you, visit www.comicshoplocator.com",
        "url": "https://universe.leagueoflegends.com/en_US/comic/ashewarmother",
        "image": "/lore/media/freljord-m2.webp",
        "isComic": true
      }
    ]
  },
  "piltover": {
    "id": "piltover",
    "slug": "piltover",
    "nameEn": "Piltover",
    "hero": "/lore/regions/piltover-hero.webp",
    "overviewEn": "Piltover is a thriving, progressive city whose power and influence is on the rise. It is Valoran’s cultural center, where art, craftsmanship, trade and innovation walk hand in hand. Its power comes not through military might, but the engines of commerce and forward thinking. Situated on the cliffs above the district of Zaun and overlooking the ocean, fleets of ships pass through its titanic sea-gates, bringing goods from all over the world. The wealth this generates has given rise to an unprecedented boom in the city’s growth. Piltover has - and still is - reinventing itself as a city where fortunes can be made and dreams can be lived. Burgeoning merchant clans fund development in the most incredible endeavors: grand artistic follies, esoteric hextech research, and architectural monuments to their power. With ever more inventors delving into the emergent lore of hextech, Piltover has become a lodestone for the most skilled craftsmen the world over.",
    "overviewAr": "بيلتوفر «مدينة التقدم» فوق الجروف، بقت قوة صناعية وعلمية بفضل الـ Hextech اللي بيمزج السحر بالعلم. وتحت الوديان بتبدأ مدينة زون، وكل واحدة بتعتمد على التانية بطريقة معقدة.",
    "gallery": [
      {
        "src": "/lore/regions/piltover-g1.webp",
        "title": "Zindelo’s Incognium Runeterra",
        "description": "",
        "gallery": "Visions of Piltover"
      },
      {
        "src": "/lore/regions/piltover-g2.webp",
        "title": "Ekalavya's Hexbow",
        "description": "The power of the hex-coils in this bow make its bolts so powerful that they can punch through cold forged iron.",
        "gallery": "Hextech"
      },
      {
        "src": "/lore/regions/piltover-g3.webp",
        "title": "Residents of the City",
        "description": "The cosmopolitan nature of Piltover makes its inhabitants as varied as their city, but there remains a particular character to its people. A citizen of Piltover is typically self-reliant, does not expect handouts, and always aspires to do better. They are averse to meddling from outsiders, and see an open and free market as essential to the city’s continued prosperity. Fashions quickly rise and fall in the salons of Piltover, and while most tastes tend toward formal and functional, there are those who push the boundaries of good taste and common sense with their overly elaborate displays of wealth.",
        "gallery": "People of Piltover"
      },
      {
        "src": "/lore/regions/piltover-g4.webp",
        "title": "The Ecliptic Vaults, Piltover’s most secure bank",
        "description": "",
        "gallery": "Visions of Piltover"
      },
      {
        "src": "/lore/regions/piltover-g5.webp",
        "title": "Atlas Gauntlets",
        "description": "Exceedingly rare and powerful hextech augments that considerably boost the wearer's strength and dexterity. Continued usage has resulted in skeletal damage to the wearer, but this has not halted demand for such items.",
        "gallery": "Hextech"
      },
      {
        "src": "/lore/regions/piltover-g6.webp",
        "title": "Jago Medarda",
        "description": "The current master of Clan Medarda, Jago commands immense respect and power throughout Piltover. With the revenue generated by his father's piston patents, Jago is funding research into using hextech to speed the opening and closing of the Sun Gates.",
        "gallery": "People of Piltover"
      },
      {
        "src": "/lore/regions/piltover-g7.webp",
        "title": "The Piltover Treasury",
        "description": "",
        "gallery": "Visions of Piltover"
      },
      {
        "src": "/lore/regions/piltover-g8.webp",
        "title": "Piltover Artifice",
        "description": "",
        "gallery": "Hextech"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Piltover and Zaun",
        "description": "When Heimerdinger’s latest hextech creation is stolen by Jinx, the professor sends an unfortunate apprentice on a wild goose chase through the City of Progress… and beneath it.",
        "url": "https://www.youtube.com/watch?v=qCVLRh1y96M",
        "image": "/lore/media/piltover-m1.webp"
      }
    ],
    "stories": [
      {
        "title": "Ziggs & Jinx: Paint the Town",
        "description": "Yordles live among us. \n\n Oh, they say I’m crazy -- they say that Yordles would be easy to spot in a city such as ours, what with their fuzzy countenances and diminutive stature. But I’ve heard rumors that they have invented some sort of magical charms that make these abominations appear no different from you or I. \n\n But don’t be fooled! No matter how adorable they may seem, these mischievous creatures will bring our city of Piltover to ruin! If I were so moved, I’d say they’re an even bigger threat than those lunatic terrorists from Zaun! \n\n But I’m getting ahead of myself. \n\n Our story starts in a small pyrotechnics shop in Piltover, run by two unnervingly fuzzy gentlemen...",
        "url": "https://universe.leagueoflegends.com/en_US/comic/jinx-ziggs/paint-the-town",
        "image": "/lore/media/piltover-m2.webp",
        "isComic": true
      },
      {
        "title": "The Medarda Heirloom",
        "description": "To the wealthy clans of Piltover, sea-borne trade is key to their continued wealth. Detailed knowledge of the ocean’s many trade routes and city ports (as well the people who control them) is jealously guarded and passed down only to worthy heirs. Over the many years of his life, Jago Medarda has sailed far and wide to secure Clan Medarda’s fortune, and his well-traveled - and oft-amended - map offers many clues to those seeking their fortune upon the high seas.",
        "url": "http://na.leagueoflegends.com/en/featured/piltover/medarda-heirloom",
        "image": "/lore/media/piltover-m3.webp",
        "isComic": false
      }
    ]
  },
  "zaun": {
    "id": "zaun",
    "slug": "zaun",
    "nameEn": "Zaun",
    "hero": "/lore/regions/zaun-hero.webp",
    "overviewEn": "Zaun is a large, undercity district, lying in the deep canyons and valleys threading Piltover. What light reaches below is filtered through fumes leaking from the tangles of corroded pipework and reflected from the stained glass of its industrial architecture. Zaun and Piltover were once united, but are now separate, yet symbiotic societies. Though it exists in perpetual smogged twilight, Zaun thrives, its people vibrant and its culture rich. Piltover’s wealth has allowed Zaun to develop in tandem; a dark mirror of the city above. Many of the goods coming to Piltover find their way into Zaun’s black markets, and hextech inventors who find the restrictions placed upon them in the city above too restrictive often find their dangerous researches welcomed in Zaun. Unfettered development of volatile technologies and reckless industry has rendered whole swathes of Zaun polluted and dangerous. Streams of toxic runoff stagnate in the city’s lower reaches, but even here people find a way to exist and prosper.",
    "overviewAr": "زون مدينة صناعية مزدحمة في وديان تحت بيلتوفر، مليانة تلوث وتجارب خطيرة و Chemtech. فيها فرصة لكل حد مالوش مكان فوق، وده اللي جاب أبطال زي جينكس وسينجيد وإيكو.",
    "gallery": [
      {
        "src": "/lore/regions/zaun-g1.webp",
        "title": "Tower of the College of Techmaturgy rising into Piltover",
        "description": "",
        "gallery": "Visions of Zaun"
      },
      {
        "src": "/lore/regions/zaun-g2.webp",
        "title": "Sump Level",
        "description": "",
        "gallery": "Zaun's Depths"
      },
      {
        "src": "/lore/regions/zaun-g3.webp",
        "title": "Sumpsnipe",
        "description": "",
        "gallery": "People of Zaun"
      },
      {
        "src": "/lore/regions/zaun-g4.webp",
        "title": "Baron Velveteen Lenare",
        "description": "A chem-baron with many business interests in Piltover, Lenare deals mainly in research into golem technology. Her ravaged body was dying, so she had her head transplanted to a hextech-powered replacement. She visits Piltover regularly for fluid baths, and blood/oil transfusions.",
        "gallery": "Chem-Barons"
      },
      {
        "src": "/lore/regions/zaun-g5.webp",
        "title": "Sump-gas Nebulizer",
        "description": "",
        "gallery": "Tools of Zaun"
      },
      {
        "src": "/lore/regions/zaun-g6.webp",
        "title": "Backstreet hextech deals",
        "description": "",
        "gallery": "Visions of Zaun"
      },
      {
        "src": "/lore/regions/zaun-g7.webp",
        "title": "Entresol Level",
        "description": "",
        "gallery": "Zaun's Depths"
      },
      {
        "src": "/lore/regions/zaun-g8.webp",
        "title": "Mechanician",
        "description": "",
        "gallery": "People of Zaun"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Piltover and Zaun",
        "description": "When Heimerdinger’s latest hextech creation is stolen by Jinx, the professor sends an unfortunate apprentice on a wild goose chase through the City of Progress… and beneath it.",
        "url": "https://www.youtube.com/watch?v=qCVLRh1y96M",
        "image": "/lore/media/zaun-m1.webp"
      }
    ],
    "stories": []
  },
  "shurima": {
    "id": "shurima",
    "slug": "shurima",
    "nameEn": "Shurima",
    "hero": "/lore/regions/shurima-hero.webp",
    "overviewEn": "The empire of Shurima was once a thriving civilization that spanned an entire continent. Forged in a bygone age by the mighty great spirit-warriors of the Ascended Host, it united all the disparate peoples of the south, and enforced a lasting peace between them.\n\nFew dared to rebel. Those that did, like the accursed nation of Icathia, were crushed without mercy.\n\nHowever, after several thousand years of growth and prosperity, the failed Ascension of Shurima’s last emperor left the capital in ruins, and tales of the empire’s former glory became little more than myth. Now, most of the nomadic inhabitants of Shurima’s deserts eke out a meager existence from the unforgiving land. Some have built small outposts to defend the few oases, while others delve into long lost catacombs in search of the untold riches that must surely lay buried there. There are also those who live as mercenaries, taking coin for their service before disappearing back into the lawless wastelands.\n\nStill, a handful dare to dream of a return to the old ways. Indeed, more recently the tribes have been stirred by whispers from the heart of the desert—that their emperor Azir has returned, to lead them into a new, wondrous age.",
    "overviewAr": "شوريما كانت إمبراطورية عظيمة في قلب الصحراء، رفعت محاربينها للسماء كـ Ascended بفضل قرص الشمس. خيانة زيراث لأزير دمّرت الإمبراطورية ودفنتها في الرمال آلاف السنين، ودلوقتي بترجع للحياة من جديد.",
    "gallery": [
      {
        "src": "/lore/regions/shurima-g1.webp",
        "title": "The rebuilt sun disc over the streets of Nashramae",
        "description": "",
        "gallery": "Visions of Shurima"
      },
      {
        "src": "/lore/regions/shurima-g2.webp",
        "title": "Raiders",
        "description": "The raiders of Shurima survive not through trade, but through violence. These bands of marauders often attempt to blend into the environment in order to lure unsuspecting travelers into traps before killing them, taking their belongings, and (in very rare cases) eating them.",
        "gallery": "Life in Shurima"
      },
      {
        "src": "/lore/regions/shurima-g3.webp",
        "title": "Zoantha Cascade",
        "description": "The shifting tides of the desert has been known to carve paths through bare rock, tumbling over the cliff faces in massive sandfalls. Traditionally, Shurimans toss beloved objects into the sands as gifts to the Ascended. As a result, such falls are often lucrative spots for treasure hunters.",
        "gallery": "Ryze: The Burning Lands"
      },
      {
        "src": "/lore/regions/shurima-g4.webp",
        "title": "The sands recede, and Shurima is reborn.",
        "description": "",
        "gallery": "Visions of Shurima"
      },
      {
        "src": "/lore/regions/shurima-g5.webp",
        "title": "The Shakkal",
        "description": "These nomadic raiders are known for their agility, using hardened bone-braces and polearms to vault towards their victims at terrifying speeds.",
        "gallery": "Life in Shurima"
      },
      {
        "src": "/lore/regions/shurima-g6.webp",
        "title": "Skallashi",
        "description": "Hardy beasts of burden common across Shurima, skallashi are ideally suited to the harsh desert environment. Notoriously bad-tempered, they are nevertheless treated with great reverence, their hides often painted with sacred symbols of protection, and their horns hung with totems and charms. To own one is often considered a sign of considerable prosperity.",
        "gallery": "Ryze: The Burning Lands"
      },
      {
        "src": "/lore/regions/shurima-g7.webp",
        "title": "Shurima, risen from the sands to bathe in the sun’s light once more",
        "description": "",
        "gallery": "Visions of Shurima"
      },
      {
        "src": "/lore/regions/shurima-g8.webp",
        "title": "Dormun Riders",
        "description": "Dormun-riders use claw grips to traverse the complex series of ropes that connect the mobile village's dwellings. Once a rider becomes too old or infirm to “run the ropes”, they are lowered to the ground to live out the rest of their days as a land-dweller.",
        "gallery": "Life in Shurima"
      }
    ],
    "videos": [
      {
        "title": "Shurima: Descent into the Tomb",
        "description": "Scroll after scroll in Noxian libraries chronicle the power buried within Shurima. Now Cassiopeia thinks she’s found the key.",
        "url": "https://www.youtube.com/watch?v=JKnM6Hh5gOg",
        "image": "/lore/media/shurima-m1.webp"
      },
      {
        "title": "Shurima: Rise of the Ascended",
        "description": "As Sivir bleeds onto scorching sands, she inches closer to a discovery that will change everything she knows about herself - and transform the course of history.",
        "url": "https://www.youtube.com/watch?v=CYyuH1Bp2ZI",
        "image": "/lore/media/shurima-m2.webp"
      },
      {
        "title": "Rise Of The Ascended",
        "description": "",
        "url": "https://www.youtube.com/watch?v=B5eHLEQ4rNs",
        "image": "/lore/media/shurima-m3.webp"
      },
      {
        "title": "Shurima: Login Theme",
        "description": "",
        "url": "https://www.youtube.com/watch?v=XHMFp84xo64",
        "image": "/lore/media/shurima-m4.webp"
      }
    ],
    "stories": []
  },
  "targon": {
    "id": "targon",
    "slug": "mount-targon",
    "nameEn": "Targon",
    "hero": "/lore/regions/targon-hero.webp",
    "overviewEn": "Mount Targon is the mightiest peak in Runeterra, a towering peak of sun-baked rock amid a range of summits unmatched in scale anywhere else in the world. Located far from civilization, Mount Targon is utterly remote and all but impossible to reach save by the most determined seeker. Many legends cling to Mount Targon, and, like any place of myth, it is a beacon to dreamers, madmen and questors of adventure. Some of these brave souls attempt to scale the impossible mountain, perhaps seeking wisdom or enlightenment, perhaps chasing glory or some soul-deep yearning to witness its summit. The ascent is all but impossible, and those hardy few who somehow survive to reach the top almost never speak of what they have seen. Some return with a haunted, empty look in their eyes, others changed beyond all recognition, imbued by an Aspect of unearthly, inhuman power with a destiny few mortals can comprehend.",
    "overviewAr": "جبل تارجون أعلى قمة في رونتيرا وبيوصل للنجوم. الكائنات السماوية (Aspects) بترتبط ببشر زي ليونا وديانا وبانثيون، وده بيديهم قوى هائلة بثمن غالي.",
    "gallery": [
      {
        "src": "/lore/regions/targon-g1.webp",
        "title": "HOME OF THE RAKKOR",
        "description": "Targon is a sprawling, mountainous region, whose people are both resourceful and devout. For thousands of years, the migratory Rakkor tribes have chiseled markets, seasonal homes, and ceremonial chambers into the very mountains themselves.",
        "gallery": "targon-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g2.webp",
        "title": "ONCE IN A LIFETIME",
        "description": "The skies around Mount Targon shimmer with celestial majesty—the radiance of sun and moon alike, fiery comets streaking the darkness, and constellations of stars that can be seen from nowhere else on Runeterra. The Rakkor have long held all of these to be Aspects of great and unknowable stellar beings, powerful and ancient on a scale beyond mortal imagining.Indeed, once every few generations, one of these Aspects may descend from the mountain within the body of a climber they have deemed worthy. Such an occurrence is the stuff of legend, and it is likely that these divine creatures shaped the destiny of the world in ages past.",
        "gallery": "mount-targon-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g3.webp",
        "title": "CARVED INTO THE MOUNTAIN",
        "description": "Generations of the Rakkor have chiseled markets, homes, bridges, and ceremonial chambers using the existing shapes of the rock to guide them. Protected from snowfall and storms, such dwellings can be surprisingly comfortable... though never extravagant.",
        "gallery": "people-of-targon-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g4.webp",
        "title": "THE PILGRIM’S LIFE",
        "description": "During their migrations, the tribes of Targon try to carry as few material objects as possible. Tethered pulley systems are used to transport essential belongings up and down the steep slopes, while heavier tools and equipment are stored in shelters around the mountain, and repaired or remade as needed.",
        "gallery": "tools-of-the-rakkor-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g5.webp",
        "title": "BEASTS OF THE MOUNTAINS",
        "description": "The various species native to Targon are uniquely primed to survive under the coldest weather conditions, with thick layers of fat and wooly furs to insulate from bitter winds and snow. Cloven hooves provide support on steep slopes and narrow footholds, while hooked claws easily latch onto ice.",
        "gallery": "targonian-wildlife-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g6.webp",
        "title": "AROUND THE MOUNTAIN",
        "description": "For the Rakkor who choose to dwell closest to Mount Targon, life is an unending pilgrimage—following the sun as the seasons change, they migrate between the solstices to remain in its heavenly light all year round.",
        "gallery": "targon-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g7.webp",
        "title": "LIFE ON THE EDGE",
        "description": "While many Rakkor are content merely to live out their days on the lower reaches of Mount Targon, pilgrims from lands near and far may find themselves drawn here, joining the seasonal migration... and the bravest or most foolhardy may even dare the perilous climb to the mountain’s peak.",
        "gallery": "mount-targon-image-gallery"
      },
      {
        "src": "/lore/regions/targon-g8.webp",
        "title": "THE RAKKOR",
        "description": "A name thought to mean “the Tribe of the Last Sun”, the Rakkor tribes boast many skilled artisans, craftspeople, and merchants—however, they tend to value a simple life of humility and prayer to the heavens.",
        "gallery": "people-of-targon-image-gallery"
      }
    ],
    "videos": [],
    "stories": []
  },
  "ixtal": {
    "id": "ixtal",
    "slug": "ixtal",
    "nameEn": "Ixtal",
    "hero": "/lore/regions/ixtal-hero.webp",
    "overviewEn": "Renowned for its mastery of elemental magic, Ixtal was one of the first independent nations to join the Shuriman empire. In truth, Ixtali culture is much older—part of the great westward diaspora that gave rise to civilizations including the Buhru, magnificent Helia, and the ascetics of Targon—and it is likely they played a significant role in the creation of the first Ascended.\n\nBut the mages of Ixtal survived the Void, and later the Darkin, by distancing themselves from their neighbors, drawing the wilderness around them like a shield. While much had already been lost, they were committed to the preservation of what little remained…\n\nNow, secluded deep in the jungle for thousands of years, the sophisticated arcology-city of Ixaocan remains mostly free of outside influence. Having witnessed from afar the ruination of the Blessed Isles and the Rune Wars that followed, the Ixtali view all the other factions of Runeterra as upstarts and pretenders, and use their powerful magic to keep any intruders at bay.",
    "overviewAr": "إيكستال حضارة قديمة مخفية في أدغال رونتيرا بعيدة عن باقي العالم. أهلها بيتحكموا في عناصر الطبيعة وبيحموا أسرارهم بصرامة.",
    "gallery": [
      {
        "src": "/lore/regions/ixtal-g1.webp",
        "title": "An Unexplored Frontier",
        "description": "Very little is known of Ixtal’s history by those outside its borders. Indeed, over the years, countless expeditions—from Noxus, Bilgewater, and more recently the Piltover Explorers Guild—have delved into the jungle in search of arcane treasures or new territorial claims... only to vanish without a trace.",
        "gallery": "Ancient Secrets"
      },
      {
        "src": "/lore/regions/ixtal-g2.webp",
        "title": "THE AXIOMATA",
        "description": "To the people of Ixtal, the world is merely a vast confluence of material forces, which they alone are capable of mastering. Each and every permutation of elemental magic—from the most simple to the most complex—is governed by a numbered Axiom, held almost sacred by the arcology that teaches it.",
        "gallery": "A Proud Inheritance"
      },
      {
        "src": "/lore/regions/ixtal-g3.webp",
        "title": " ",
        "description": "The Ixtali have long aspired to make the Axiomata part of their everyday lives. Using the Sixteenth Axiom, this quarryman is able to haul stone from the ground, and carry it as easily as a bag of feathers.",
        "gallery": "The People of Ixaocan"
      },
      {
        "src": "/lore/regions/ixtal-g4.webp",
        "title": "RULING CASTE",
        "description": "For countless generations, Ixtal’s secrets have been preserved by their most gifted and wise elementalists. There are no formal criteria for admission to the Yun Tal, though aspirants can expect to be tested to the very limit of their abilities, and any approval must be unanimous among those present.",
        "gallery": "The Yun Tal"
      },
      {
        "src": "/lore/regions/ixtal-g5.webp",
        "title": "Ixaocan",
        "description": "In truth, Ixtal is not the uninhabited wilderness many imagine. Far from prying eyes and greedy hands, the sprawling arcologies of Ixaocan remain safely hidden by the deepest rainforests. The cardinal arcology, seat of the ruling Yun Tal caste, has stood since before the ancient Shurimans raised their first Sun Disc.",
        "gallery": "Ancient Secrets"
      },
      {
        "src": "/lore/regions/ixtal-g6.webp",
        "title": "THE VIDALION",
        "description": "Within the cardinal arcology of Ixaocan is a grand chamber, deliberately positioned at the very center of Ixtal... and indeed the whole of Runeterra, as far as the Ixtali are concerned. Above this chamber hangs the Vidalion, an ancient artifact that can weave magic into material form.",
        "gallery": "A Proud Inheritance"
      },
      {
        "src": "/lore/regions/ixtal-g7.webp",
        "title": " ",
        "description": "Once the innate properties of a material are known and understood, it can be manipulated more easily. Shaping stone with a hammer and chisel might take many hours, but a skilled elementalist can achieve the same results in minutes.",
        "gallery": "The People of Ixaocan"
      },
      {
        "src": "/lore/regions/ixtal-g8.webp",
        "title": "THE PREFECTURES",
        "description": "The most trusted Yun Tal may be designated as the prefects of outlying villages and settlements beyond Ixaocan, such as Ohmka, Xolen, or Paretha. Their duties include the resolution of local disputes, testing potential aspirants, and generally ensuring that the Ixtali people have as little interaction with outsiders as possible...",
        "gallery": "The Yun Tal"
      }
    ],
    "videos": [],
    "stories": []
  },
  "bilgewater": {
    "id": "bilgewater",
    "slug": "bilgewater",
    "nameEn": "Bilgewater",
    "hero": "/lore/regions/bilgewater-hero.webp",
    "overviewEn": "Nestled away in the Blue Flame Isles archipelago, Bilgewater is a port city like no other—home to serpent hunters, dock gangs, and smugglers from across the known world. Here, fortunes are made and ambitions shattered in the blink of an eye. For those fleeing justice, debt, or persecution, Bilgewater can be a place of new beginnings, for no one on these twisted streets cares about your past. Even so, with each new dawn, careless travelers can always be found floating in the harbor, their purses empty and their throats slit…\n\nWhile incredibly dangerous, Bilgewater is ripe with opportunity, free from the shackles of formal government and trade regulation. If you have the coin, almost anything can be purchased here, from outlawed hextech to the favor of local crime lords.\n\nWith the recent removal of the last “reaver king” of Bilgewater, the city has entered a period of transition, while the most prominent captains try to agree on its future. But as long as there are seaworthy ships and crews to sail them, Bilgewater is likely to remain one of the most colorful and well-connected places in Runeterra.",
    "overviewAr": "بيلج ووتر ميناء القراصنة وصيادي الوحوش في الجزر، مدينة مفيش فيها قانون غير القوة والذهب. كل حد فيها بيدوّر على فرصة أو ثأر أو كنز.",
    "gallery": [
      {
        "src": "/lore/regions/bilgewater-g1.webp",
        "title": "Bilgewater Bay",
        "description": "Surrounded by treacherous straits and towering cliffs, Bilgewater Bay is as dangerous as those who call it home. Visitors are often seduced by seemingly limitless opportunity, and become permanent residents—realizing that the longer they stay, the more they can exploit others for power and wealth.",
        "gallery": "Visions of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g2.webp",
        "title": "Captains and Crew",
        "description": "Bilgewater is home to serpent-hunters, dock gangs, and smugglers from across the known world. For those fleeing justice, debt, or persecution, Bilgewater can be a place of new beginnings, for no one on these twisted streets cares about your past.",
        "gallery": "People of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g3.webp",
        "title": "Serpent Callers",
        "description": "Bilgewater’s shores are protected by the horns that when blown disorient the waves through the waters to disguise Bilgewater’s location from the sea monsters.",
        "gallery": "Culture of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g4.webp",
        "title": "Butcher's Bridge",
        "description": "Looming over the main harbor is Butcher’s Bridge, an ancient stone overpass built into the cliffs, connecting the bustling piers with the notorious slums beyond. Some still use it to access the Temple of Nagakabouros, but most now gather here to fight duels or exchange their illicit wares.",
        "gallery": "Visions of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g5.webp",
        "title": "Harpooners",
        "description": "One of the most important roles on a hunting crew is the harpooner, who hooks and slays the beasts, and entire crews will be built around a veteran who can teach others a thing or two along the way. Many harpooners are marksmen, or particularly fearless freedivers... but few survive long enough for their reputation to become widely known",
        "gallery": "People of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g6.webp",
        "title": "Slaughter Sheds",
        "description": "",
        "gallery": "Culture of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g7.webp",
        "title": "A New Beginning",
        "description": "Lacking natural resources for construction, much of Bilgewater has been built up with whatever people can bring, find, or steal—be it repurposed masonry, or even the broken hulls of the ships they traveled in.",
        "gallery": "Visions of Bilgewater"
      },
      {
        "src": "/lore/regions/bilgewater-g8.webp",
        "title": "The Boatman",
        "description": "A fixture of every floating graveyard, these grim sailors ferry the dead out to their final resting place.",
        "gallery": "People of Bilgewater"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Bilgewater",
        "description": "Down on the slaughter docks, Miss Fortune springs a trap for wanted criminals Twisted Fate and Graves… but soon finds the tables turned against her.",
        "url": "https://www.youtube.com/watch?v=lbJhZW-iN0s?t=15",
        "image": "/lore/media/bilgewater-m1.webp"
      },
      {
        "title": "Legends of Bilgewater: Tall Tales of the Deep Sea",
        "description": "Listen as Lars spins a tale of four Bilgewater legends - Nautilus, Fizz, Tahm Kench, and Pyke - and discovers the terrifying fact woven into his fiction.",
        "url": "https://youtu.be/1wj21zLtgAA",
        "image": "/lore/media/bilgewater-m2.webp"
      }
    ],
    "stories": [
      {
        "title": "Miss Fortune: Fortune Smiles",
        "description": "Bilgewater. A haven for Runeterra’s most notorious monster hunters, mercenaries, and scoundrels.\n\n For decades, a ruthless pirate named Gangplank kept the city in check. Under his merciless rule, Bilgewater was an orderly place to make a dishonest living. \n\n But now Gangplank is dead. Murdered, by a crimson-haired bounty hunter seeking vengeance for her parents’ deaths. \n\n Bilgewater has descended into chaos. Only the woman who killed Gangplank can save it. \n\n Her name is Sarah. \n\n They call her Miss Fortune.",
        "url": "https://universe.leagueoflegends.com/en_US/comic/missfortune/fortune-smiles",
        "image": "/lore/media/bilgewater-m3.webp",
        "isComic": true
      }
    ]
  },
  "shadowisles": {
    "id": "shadowisles",
    "slug": "shadow-isles",
    "nameEn": "Shadow Isles",
    "hero": "/lore/regions/shadowisles-hero.webp",
    "overviewEn": "This cursed land was once home to a noble, enlightened civilization, known to its allies and emissaries as the Blessed Isles. However, more than a thousand years ago, an unprecedented magical cataclysm left the barrier between the material and spirit realms in tatters, effectively merging the two… and dooming all living things in an instant.\n\nNow, a malevolent Black Mist permanently shrouds the Isles, and the earth itself is tainted by dark sorcery. Mortals who dare to venture to these dismal shores will slowly have their life force stolen away from them, which in turn attracts the insatiable, restless spirits of the dead.\n\nThose who perish within the Mist are condemned to haunt this nightmarish place for eternity—worse still, the power of the Shadow Isles appears to wax stronger with every passing year, allowing the most powerful specters to roam farther and farther across Runeterra.",
    "overviewAr": "جزر الظلال كانت زمان «الجزر المباركة» مركز للشفاء والمعرفة، لحد ما محاولة الملك فيجو يرجع زوجته إيزولدي أطلقت الضباب الأسود (الروينيشن) وحوّلتها لجزر مسكونة بالأرواح.",
    "gallery": [
      {
        "src": "/lore/regions/shadowisles-g1.webp",
        "title": "The Radiance of Alignments begins the journey to enlightenment",
        "description": "",
        "gallery": "Visions of the Shadow Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g2.webp",
        "title": "Eternal Scrivener",
        "description": "Many of the humble scribes and archivists of the Blessed Isles perished at their lecterns, unaware of the disaster that had just befallen them. This lost soul now feverishly scratches descriptions of its torment on an endlessly unraveling parchment.",
        "gallery": "Entities of the Shadow Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g3.webp",
        "title": "Fertile Lands",
        "description": "",
        "gallery": "The Blessed Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g4.webp",
        "title": "The Athenaeum of Light, wherein the litanies of the Sentinels are graven on wall and floor",
        "description": "",
        "gallery": "Visions of the Shadow Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g5.webp",
        "title": "Strong Willed",
        "description": "The most powerful specters retained much of their personality and desires even after the Ruination, becoming predatory spirits who may stalk the weak and vulnerable for all eternity.",
        "gallery": "Entities of the Shadow Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g6.webp",
        "title": "The Blessed Isles",
        "description": "",
        "gallery": "The Blessed Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g7.webp",
        "title": "The Celestial Vault, unlocked by the revelations of the Lunatropic Demisphere",
        "description": "",
        "gallery": "Visions of the Shadow Isles"
      },
      {
        "src": "/lore/regions/shadowisles-g8.webp",
        "title": "Widow of Forgotten Songs",
        "description": "The Widow of Forgotten Songs was a collector of birds who tried to free them when disaster struck. She now wanders aimlessly, listening for the songs she can no longer recall.",
        "gallery": "Entities of the Shadow Isles"
      }
    ],
    "videos": [
      {
        "title": "Tales of Runeterra: Shadow Isles",
        "description": "The grasp of the Shadow Isles takes hold long before you realize.",
        "url": "https://www.youtube.com/watch?v=3yxNUbYZEWU",
        "image": "/lore/media/shadowisles-m1.webp"
      },
      {
        "title": "Tales of the Black Mist: The Harrowing",
        "description": "A ghastly puppet show recounts a tale familiar in Bilgewater, but tonight the fog’s come down especially thick…",
        "url": "https://www.youtube.com/watch?v=s2FFGBPXNeU",
        "image": "/lore/media/shadowisles-m2.webp"
      }
    ],
    "stories": []
  },
  "void": {
    "id": "void",
    "slug": "void",
    "nameEn": "The Void",
    "hero": "/lore/regions/void-hero.webp",
    "overviewEn": "Screaming into existence with the birth of the universe, the Void is a manifestation of the unknowable nothingness that lies beyond. It is a force of insatiable hunger, waiting through the eons until its masters, the mysterious Watchers, mark the final time of undoing.\n\nTo be a mortal touched by this power is to suffer an agonizing glimpse of eternal unreality, enough to shatter even the strongest mind. Denizens of the Void realm itself are construct-creatures, often of only limited sentience, but tasked with a singular purpose—to usher in total oblivion across Runeterra.",
    "overviewAr": "الفراغ مش مكان عادي؛ ده فراغ مظلم ورا العالم فيه كائنات بتخدم كيانات أقدم اسمها Watchers هدفها التهام رونتيرا. بوابات الفراغ اتفتحت زمان في إيكاثيا ولسه بتهدد العالم.",
    "gallery": [
      {
        "src": "/lore/regions/void-g1.webp",
        "title": "An Unknowable power",
        "description": "In the abyssal darkness, deep underground, it is believed that the first great Void creatures to walk the surface of Runeterra now lie, dormant and unseen. If that is true, then they have waited patiently through the millennia, and it must surely now be time for them to rise once more.",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g2.webp",
        "title": "The Fall of Icathia",
        "description": "A great and terrible battle was fought against the Void before the walls of ancient Icathia. In the aftermath, the lands all around the damned city became deserted wastes, and its very existence was struck from the maps of Shurima. It was hoped, perhaps foolishly, that the horrors unleashed there would eventually be forgotten...",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g3.webp",
        "title": "The Rupture",
        "description": "On the outskirts of Icathia lies the Rupture—evidence of the Void itself bursting forth from deep beneath the ground, in an age now lost to history. Though the bold and the curious alike have often sought to learn more, only the most foolhardy explorer would ever dare venture into the dark spaces beneath.",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g4.webp",
        "title": "Salt the earth",
        "description": "One of the few known ways to combat the Void is to starve it. With no organic or magical sustenance nearby, the Void’s material growth will slow, until it eventually falls into a dormant state.",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g5.webp",
        "title": "The Voidborn",
        "description": "Though it has bred many of them, no two horrors of the Void are exactly the same. Their otherworldly forms are as varied as they are terrifying—yet all are driven by an insatiable hunger, with the eerie pulsing of their hearts driving them relentlessly onward.",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g6.webp",
        "title": "Armored in darkness",
        "description": "Some legends suggest that, when they first emerge into the Runeterran air, the Voidborn are generally pale, fibrous and flexible. As they age, sections of their form harden into a darker, shell-like chitin, which can become strong enough to turn aside almost any weapon.",
        "gallery": "Facing the Void"
      },
      {
        "src": "/lore/regions/void-g7.webp",
        "title": "The touch of the Void",
        "description": "Over the centuries, many mortals from the world above have answered the Void’s call, or been dragged down against their will. There are those among them—few and far between—who have survived the encounter... though not a single one of them returned unchanged.",
        "gallery": "Facing the Void"
      }
    ],
    "videos": [],
    "stories": []
  },
  "bandle": {
    "id": "bandle",
    "slug": "bandle-city",
    "nameEn": "Bandle City",
    "hero": "/lore/regions/bandle-hero.webp",
    "overviewEn": "Opinions differ as to where exactly the home of the yordles is to be found, though a handful of mortals claim to have traveled unseen pathways to a land of curious enchantment beyond the material realm. They tell of a place of unfettered magic, where the foolhardy can be led astray by myriad wonders, and end up lost in a dream...\n\nIn Bandle City, it is said that every sensation is heightened for non-yordles. Colors are brighter. Food and drink intoxicates the senses for years and, once tasted, will never be forgotten. The sunlight is eternally golden, the waters crystal clear, and every harvest brings a fruitful bounty. Perhaps some of these claims are true, or maybe none—for no two taletellers ever seem to agree on what they actually saw.\n\nOnly one thing is known for certain, and that is the timeless quality of Bandle City and its inhabitants. This might explain why those mortals who find their way back often appear to have aged tremendously, while many more never return at all.",
    "overviewAr": "باندل سيتي عالم سحري مخفي بعيد عن رونتيرا، وموطن الـ Yordles. بيوصلوا لأي مكان في العالم من خلال بوابات سحرية، وطبيحتهم المرحة بتخفي قوة حقيقية.",
    "gallery": [
      {
        "src": "/lore/regions/bandle-g1.webp",
        "title": "The Bandle Tree",
        "description": "Long before the yordles called Bandle City home, there was only a tree. No one knows why, or when, but it grew to fill the space behind reality, unfurling its branches into the Spirit Realm until it had no clear beginning or end—it simply was, and had always been.",
        "gallery": "Living in Bandle City"
      },
      {
        "src": "/lore/regions/bandle-g2.webp",
        "title": "Otherworldly Gateways",
        "description": "Runeterra is linked to an enchanted place in the spirit realm known as Bandle City. The pathways are rarely seen by mortals, for they only open under particular circumstances, or for those with the ability to read and interpret the language of the yordles.",
        "gallery": "The Low Roads"
      },
      {
        "src": "/lore/regions/bandle-g3.webp",
        "title": "Not Always As They Seem...",
        "description": "In less enlightened parts of the world, a yordle’s appearance could seem frightening or unnatural to mortals. Fortunately, they are adept at blending in, and often protected by a kind of supernatural glamour—subconsciously fading from the viewer’s notice, or being masked as a less remarkable individual.",
        "gallery": "Living in the Material Realm"
      },
      {
        "src": "/lore/regions/bandle-g4.webp",
        "title": "Stronger Than Life or Death",
        "description": "Fascinated by the relationships they observe among the mortals of Runeterra, the gregarious yordles tend to form deep and lasting connections with one another—and for the folk of Bandle City, there is no greater bond than the family you choose for yourself.",
        "gallery": "Living in Bandle City"
      },
      {
        "src": "/lore/regions/bandle-g5.webp",
        "title": "Geometry of Transit",
        "description": "Certain pathways can only be opened with a series of specific gestures, often defined by peculiar symbols inscribed nearby. This particular portal opens to a deep cavern, when the low tide reveals a pattern of runic circles, filling the indentations with sea water.",
        "gallery": "The Low Roads"
      },
      {
        "src": "/lore/regions/bandle-g6.webp",
        "title": "Heimerdinger’s Visual Transmogrification",
        "description": "Yordles do not necessarily control their glamour, and may understand it in a variety of ways. The revered inventor Heimerdinger, for example, crafted unique technological devices for himself and Ziggs, to help them blend into Piltovan society.",
        "gallery": "Living in the Material Realm"
      },
      {
        "src": "/lore/regions/bandle-g7.webp",
        "title": "Deep in the Bandlewood",
        "description": "While there are portals whose positions can shift over time, there are many that stay rooted in a single location. The magic of the spirit realm occasionally ebbs back and forth around such places—known as bandlewoods—and affects the local flora and fauna in strange, unpredictable ways.",
        "gallery": "The Low Roads"
      }
    ],
    "videos": [],
    "stories": []
  }
};
