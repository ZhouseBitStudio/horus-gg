// Auto-generated from current Wild Rift item catalog (177 items with crafting trees & full stats)
export interface WildRiftCatalogItem {
  id: string;
  name: string;
  category: 'completed' | 'boots' | 'basic' | string;
  tier: 'upgraded' | 'basic' | string;
  gold: number;
  iconUrl: string;
  stats: string[];
  passive: string;
  shortDescription: string;
  bestFor: string;
  from: string[];
  into: string[];
}

export const WILD_RIFT_ALL_ITEMS: WildRiftCatalogItem[] = [
  {
    "id": "brawlers-gloves",
    "name": "Brawler's Gloves",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/brawlers-gloves.png",
    "stats": [
      "+10% Critical Strike Chance"
    ],
    "passive": "Basic critical strike chance",
    "shortDescription": "Basic critical strike chance",
    "bestFor": "Critical-strike marksmen and melee carries whose basic attacks scale with crit.",
    "from": [],
    "into": [
      "noonquiver",
      "zeal",
      "infinity-edge",
      "essence-reaver",
      "mortal-reminder",
      "stormrazor",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "amplifying-tome",
    "name": "Amplifying Tome",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/amplifying-tome.png",
    "stats": [
      "+20 Ability Power"
    ],
    "passive": "Basic ability power",
    "shortDescription": "Basic ability power",
    "bestFor": "Mages, enchanters, AP assassins, and AP bruisers building toward an established core item.",
    "from": [],
    "into": [
      "aether-wisp",
      "blasting-wand",
      "fiendish-codex",
      "haunting-guise",
      "hextech-alternator",
      "lost-chapter",
      "needlessly-large-rod",
      "oblivion-orb",
      "seekers-armguard",
      "void-amethyst",
      "fated-ashes",
      "verdant-barrier",
      "boots-of-mana",
      "horizon-focus",
      "lich-bane",
      "morellonomicon",
      "rylais-crystal-scepter",
      "mejais-soulstealer",
      "guinsoos-rageblade",
      "hextech-rocketbelt",
      "cryptbloom",
      "bandleglass-mirror"
    ]
  },
  {
    "id": "long-sword",
    "name": "Long Sword",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/long-sword.png",
    "stats": [
      "+12 Attack Damage"
    ],
    "passive": "Basic attack damage",
    "shortDescription": "Basic attack damage",
    "bestFor": "AD assassins, fighters, marksmen, and physical-damage junglers.",
    "from": [],
    "into": [
      "last-whisper",
      "bf-sword",
      "caulfields-warhammer",
      "executioners-calling",
      "hexdrinker",
      "jaurims-fist",
      "noonquiver",
      "phage",
      "serrated-dirk",
      "vampiric-scepter",
      "hearthbound-axe",
      "black-cleaver",
      "edge-of-night",
      "manamune",
      "kraken-slayer",
      "mercurial-scimitar",
      "galeforce",
      "pickaxe",
      "hexoptics-c44",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "cloth-armor",
    "name": "Cloth Armor",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/cloth-armor.png",
    "stats": [
      "+20 Armor"
    ],
    "passive": "Basic armor",
    "shortDescription": "Basic armor",
    "bestFor": "Any champion needing a cheap defensive stopgap, particularly tanks, bruisers, and vulnerable carries.",
    "from": [],
    "into": [
      "bramble-vest",
      "chain-vest",
      "glacial-shroud",
      "seekers-armguard",
      "wardens-mail",
      "yordle-trap",
      "zekes-convergence",
      "radiant-virtue",
      "locket-of-the-iron-solari"
    ]
  },
  {
    "id": "ruby-crystal",
    "name": "Ruby Crystal",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/ruby-crystal.png",
    "stats": [
      "+150 Health"
    ],
    "passive": "Basic health",
    "shortDescription": "Basic health",
    "bestFor": "Tanks, bruisers, engage supports, and health-scaling champions.",
    "from": [],
    "into": [
      "bamis-cinder",
      "catalyst-of-aeons",
      "giants-belt",
      "haunting-guise",
      "jaurims-fist",
      "kindlegem",
      "winged-moonplate",
      "mercurys-treads",
      "plated-steelcaps",
      "dead-mans-plate",
      "heartsteel",
      "oceanids-trident",
      "titanic-hydra",
      "unending-despair",
      "gargoyle-stoneplate",
      "whispering-circlet"
    ]
  },
  {
    "id": "dagger",
    "name": "Dagger",
    "category": "basic",
    "tier": "basic",
    "gold": 400,
    "iconUrl": "/wr-items/dagger.png",
    "stats": [
      "+12% Attack Speed"
    ],
    "passive": "Basic attack speed",
    "shortDescription": "Basic attack speed",
    "bestFor": "Auto-attack marksmen, on-hit carries, and fighters with attack-speed interactions.",
    "from": [],
    "into": [
      "kircheis-shard",
      "recurve-bow",
      "zeal",
      "hearthbound-axe",
      "berserkers-greaves",
      "navori-quickblades",
      "phantom-dancer",
      "wits-end",
      "experimental-hexplate",
      "stridebreaker"
    ]
  },
  {
    "id": "last-whisper",
    "name": "Last Whisper",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/last-whisper.png",
    "stats": [
      "+15% Armor Penetration",
      "+15 Attack Damage"
    ],
    "passive": "Armor penetration",
    "shortDescription": "Armor penetration",
    "bestFor": "Physical marksmen, AD casters, and other carries whose damage must reach armored frontliners.",
    "from": [
      "long-sword"
    ],
    "into": [
      "mortal-reminder",
      "seryldas-grudge",
      "lord-dominiks-regard"
    ]
  },
  {
    "id": "null-magic-mantle",
    "name": "Null-Magic Mantle",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/null-magic-mantle.png",
    "stats": [
      "+20 Magic Resistance"
    ],
    "passive": "Basic magic resist",
    "shortDescription": "Basic magic resist",
    "bestFor": "Any role needing cheap Magic Resistance, especially frontliners and carries facing an AP lane or fed mage.",
    "from": [],
    "into": [
      "hexdrinker",
      "negatron-cloak",
      "spectres-cowl",
      "quicksilver-sash",
      "verdant-barrier",
      "yordle-trap",
      "zekes-convergence",
      "radiant-virtue",
      "locket-of-the-iron-solari"
    ]
  },
  {
    "id": "relic-shield",
    "name": "Relic Shield",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/relic-shield.png",
    "stats": [
      "+125 Health"
    ],
    "passive": "Support tank item",
    "shortDescription": "Support tank item",
    "bestFor": "Tank, engage, and guardian supports that can walk up to the minion wave safely.",
    "from": [],
    "into": [
      "bulwark-of-the-mountain"
    ]
  },
  {
    "id": "ring-of-revelation",
    "name": "Ring of Revelation",
    "category": "basic",
    "tier": "basic",
    "gold": 300,
    "iconUrl": "/wr-items/ring-of-revelation.png",
    "stats": [
      "+5 Ability Haste"
    ],
    "passive": "Support AP item",
    "shortDescription": "Support AP item",
    "bestFor": "AP mage supports and aggressive enchanters that can trigger the support-income pattern consistently.",
    "from": [],
    "into": [
      "bamis-cinder",
      "lost-chapter",
      "sheen",
      "ionian-boots-of-lucidity",
      "goredrinker",
      "bandleglass-mirror"
    ]
  },
  {
    "id": "spectral-sickle",
    "name": "Spectral Sickle",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/spectral-sickle.png",
    "stats": [
      "+10 Attack Damage"
    ],
    "passive": "Support damage item",
    "shortDescription": "Support damage item",
    "bestFor": "Poke supports, aggressive enchanters, and damage-oriented supports.",
    "from": [],
    "into": [
      "black-mist-scythe"
    ]
  },
  {
    "id": "aether-wisp",
    "name": "Aether Wisp",
    "category": "basic",
    "tier": "basic",
    "gold": 950,
    "iconUrl": "/wr-items/aether-wisp.png",
    "stats": [
      "+35 Ability Power",
      "+4% Movement Speed"
    ],
    "passive": "AP and movement speed",
    "shortDescription": "AP and movement speed",
    "bestFor": "Mobile mages, roaming AP assassins, and enchanters that value map movement.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "ardent-censer",
      "cosmic-drive",
      "lich-bane",
      "stormsurge",
      "shurelyas-battlesong",
      "statikk-shiv"
    ]
  },
  {
    "id": "bf-sword",
    "name": "B.F. Sword",
    "category": "basic",
    "tier": "basic",
    "gold": 1500,
    "iconUrl": "/wr-items/bf-sword.png",
    "stats": [
      "+40 Attack Damage"
    ],
    "passive": "High attack damage",
    "shortDescription": "High attack damage",
    "bestFor": "Marksmen and other high-AD carries building critical-strike or heavy-damage items.",
    "from": [
      "long-sword",
      "long-sword"
    ],
    "into": [
      "bloodthirster",
      "infinity-edge",
      "guardian-angel",
      "steraks-gage",
      "yun-tal-wildarrows",
      "stormrazor"
    ]
  },
  {
    "id": "bamis-cinder",
    "name": "Bami's Cinder",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/bamis-cinder.png",
    "stats": [
      "+250 Health",
      "+5 Ability Haste"
    ],
    "passive": "Health and burn damage",
    "shortDescription": "Health and burn damage",
    "bestFor": "Tank junglers and melee frontliners that remain close to enemies and minions.",
    "from": [
      "ruby-crystal",
      "ring-of-revelation"
    ],
    "into": [
      "sunfire-aegis",
      "hollow-radiance"
    ]
  },
  {
    "id": "blasting-wand",
    "name": "Blasting Wand",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/blasting-wand.png",
    "stats": [
      "+40 Ability Power"
    ],
    "passive": "High ability power",
    "shortDescription": "High ability power",
    "bestFor": "Burst mages, AP assassins, and AP champions with strong ratios.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "imperial-mandate",
      "malignance",
      "nashors-tooth",
      "oceanids-trident",
      "rod-of-ages",
      "rylais-crystal-scepter",
      "banshees-veil",
      "dusk-and-dawn"
    ]
  },
  {
    "id": "bramble-vest",
    "name": "Bramble Vest",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/bramble-vest.png",
    "stats": [
      "+30 Armor"
    ],
    "passive": "Armor and thorn damage",
    "shortDescription": "Armor and thorn damage",
    "bestFor": "Tanks and durable fighters that can survive sustained basic attacks and later use Thornmail.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "thornmail"
    ]
  },
  {
    "id": "catalyst-of-aeons",
    "name": "Catalyst of Aeons",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/catalyst-of-aeons.png",
    "stats": [
      "+200 Health",
      "+300 Mana"
    ],
    "passive": "Health, mana, and sustain",
    "shortDescription": "Health, mana, and sustain",
    "bestFor": "Mana-hungry scaling mages and AP bruisers that can use both durability and a deep mana pool.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "rod-of-ages"
    ]
  },
  {
    "id": "caulfields-warhammer",
    "name": "Caulfield's Warhammer",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/caulfields-warhammer.png",
    "stats": [
      "+25 Attack Damage",
      "+10 Ability Haste"
    ],
    "passive": "AD and ability haste",
    "shortDescription": "AD and ability haste",
    "bestFor": "AD casters, assassins, and fighters that value both Attack Damage and Ability Haste.",
    "from": [
      "long-sword",
      "long-sword"
    ],
    "into": [
      "chempunk-chainsword",
      "eclipse",
      "essence-reaver",
      "manamune",
      "serpents-fang",
      "sundered-sky",
      "deaths-dance",
      "youmuus-ghostblade",
      "duskblade-of-draktharr",
      "seryldas-grudge"
    ]
  },
  {
    "id": "chain-vest",
    "name": "Chain Vest",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/chain-vest.png",
    "stats": [
      "+40 Armor"
    ],
    "passive": "High armor",
    "shortDescription": "High armor",
    "bestFor": "Tanks, bruisers, and carries transitioning into an Armor-based defensive item.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "amaranths-twinguard",
      "guardian-angel",
      "dawnshroud",
      "dead-mans-plate",
      "thornmail",
      "deaths-dance",
      "sunfire-aegis",
      "unending-despair",
      "knights-vow",
      "gargoyle-stoneplate"
    ]
  },
  {
    "id": "executioners-calling",
    "name": "Executioner's Calling",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/executioners-calling.png",
    "stats": [
      "+15 Attack Damage"
    ],
    "passive": "AD and grievous wounds",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "AD marksmen, assassins, and fighters that can apply physical damage consistently.",
    "from": [
      "long-sword"
    ],
    "into": [
      "chempunk-chainsword",
      "mortal-reminder"
    ]
  },
  {
    "id": "fiendish-codex",
    "name": "Fiendish Codex",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/fiendish-codex.png",
    "stats": [
      "+25 Ability Power",
      "+10 Ability Haste"
    ],
    "passive": "AP and ability haste",
    "shortDescription": "AP and ability haste",
    "bestFor": "Mages, AP bruisers, and enchanters with important basic-ability cooldowns.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "archangels-staff",
      "cosmic-drive",
      "horizon-focus",
      "nashors-tooth",
      "oceanids-trident",
      "riftmaker",
      "staff-of-flowing-waters",
      "redemption",
      "cryptbloom",
      "bloodletters-curse"
    ]
  },
  {
    "id": "forbidden-idol",
    "name": "Forbidden Idol",
    "category": "basic",
    "tier": "basic",
    "gold": 700,
    "iconUrl": "/wr-items/forbidden-idol.png",
    "stats": [
      "+6% Heal and Shield Power",
      "+25% Base Mana Regeneration"
    ],
    "passive": "Healing and shielding power",
    "shortDescription": "Healing and shielding power",
    "bestFor": "Enchanters and utility supports with frequent heals or shields.",
    "from": [],
    "into": [
      "ardent-censer",
      "staff-of-flowing-waters",
      "redemption",
      "mikaels-blessing",
      "whispering-circlet"
    ]
  },
  {
    "id": "giants-belt",
    "name": "Giant's Belt",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/giants-belt.png",
    "stats": [
      "+300 Health"
    ],
    "passive": "High health",
    "shortDescription": "High health",
    "bestFor": "Health-scaling tanks, juggernauts, and engage supports.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "amaranths-twinguard",
      "warmogs-armor",
      "heartsteel",
      "mantle-of-the-twelfth-hour",
      "randuins-omen",
      "rylais-crystal-scepter",
      "winters-approach",
      "radiant-virtue"
    ]
  },
  {
    "id": "glacial-shroud",
    "name": "Glacial Shroud",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/glacial-shroud.png",
    "stats": [
      "+20 Armor",
      "+150 Mana",
      "+10 Ability Haste"
    ],
    "passive": "Armor, mana, and ability haste",
    "shortDescription": "Armor, mana, and ability haste",
    "bestFor": "Mana-using tanks and control frontliners that cast repeatedly.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "frozen-heart",
      "iceborn-gauntlet"
    ]
  },
  {
    "id": "haunting-guise",
    "name": "Haunting Guise",
    "category": "basic",
    "tier": "basic",
    "gold": 1300,
    "iconUrl": "/wr-items/haunting-guise.png",
    "stats": [
      "+200 Health",
      "+30 Ability Power",
      "+15 Magic Penetration"
    ],
    "passive": "+200 Health • +15 Magic Penetration • UNIQUE Passive - Madness: While in combat with enemy champions, gain 2% increased damage every second, up to 6%.",
    "shortDescription": "AP and health",
    "bestFor": "Battlemages, AP bruisers, and damage-over-time mages.",
    "from": [
      "ruby-crystal",
      "amplifying-tome"
    ],
    "into": [
      "riftmaker",
      "liandrys-torment",
      "bloodletters-curse"
    ]
  },
  {
    "id": "hexdrinker",
    "name": "Hexdrinker",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/hexdrinker.png",
    "stats": [
      "+20 Attack Damage",
      "+20 Magic Resistance"
    ],
    "passive": "AD and magic shield",
    "shortDescription": "AD and magic shield",
    "bestFor": "AD fighters, assassins, and marksmen that can later use Maw of Malmortius.",
    "from": [
      "long-sword",
      "null-magic-mantle"
    ],
    "into": [
      "maw-of-malmortius"
    ]
  },
  {
    "id": "hextech-alternator",
    "name": "Hextech Alternator",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/hextech-alternator.png",
    "stats": [
      "+45 Ability Power"
    ],
    "passive": "AP and magic damage",
    "shortDescription": "AP and magic damage",
    "bestFor": "Burst mages and AP assassins that can trigger the proc before disengaging.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "ludens-echo",
      "infinity-orb",
      "hextech-rocketbelt",
      "stormsurge"
    ]
  },
  {
    "id": "jaurims-fist",
    "name": "Jaurim's Fist",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/jaurims-fist.png",
    "stats": [
      "+175 Health",
      "+15 Attack Damage"
    ],
    "passive": "Health and AD scaling",
    "shortDescription": "Health and AD scaling",
    "bestFor": "Juggernauts, bruisers, and health-stacking AD frontliners.",
    "from": [
      "long-sword",
      "ruby-crystal"
    ],
    "into": [
      "divine-sunderer",
      "edge-of-night",
      "hullbreaker",
      "spear-of-shojin",
      "steraks-gage",
      "sundered-sky",
      "titanic-hydra",
      "overlords-bloodmail",
      "experimental-hexplate",
      "stridebreaker",
      "goredrinker"
    ]
  },
  {
    "id": "kindlegem",
    "name": "Kindlegem",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/kindlegem.png",
    "stats": [
      "+175 Health",
      "+10 Ability Haste"
    ],
    "passive": "Health and ability haste",
    "shortDescription": "Health and ability haste",
    "bestFor": "Tanks, bruisers, engage supports, and durable casters.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "black-cleaver",
      "warmogs-armor",
      "cosmic-drive",
      "divine-sunderer",
      "heartsteel",
      "iceborn-gauntlet",
      "mantle-of-the-twelfth-hour",
      "morellonomicon",
      "winters-approach",
      "yordle-trap",
      "zekes-convergence",
      "harmonic-echo",
      "knights-vow",
      "abyssal-mask",
      "hextech-rocketbelt",
      "dusk-and-dawn",
      "locket-of-the-iron-solari",
      "mikaels-blessing",
      "echoes-of-helia"
    ]
  },
  {
    "id": "kircheis-shard",
    "name": "Kircheis Shard",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/kircheis-shard.png",
    "stats": [
      "+20% Attack Speed"
    ],
    "passive": "Shock: Damaging a champion adds 40 magic damage (25 second cooldown). Each basic attack reduces the remaining cooldown by 1 second.",
    "shortDescription": "Attack speed and a champion-damage proc",
    "bestFor": "Basic-attack carries building Stormrazor, Rapid Firecannon, Fiendhunter Bolts, Statikk Shiv, or Yun Tal Wildarrows.",
    "from": [
      "dagger"
    ],
    "into": [
      "runaans-hurricane",
      "yun-tal-wildarrows",
      "stormrazor",
      "rapid-firecannon",
      "fiendhunter-bolts",
      "statikk-shiv"
    ]
  },
  {
    "id": "lost-chapter",
    "name": "Lost Chapter",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/lost-chapter.png",
    "stats": [
      "+35 Ability Power",
      "+200 Mana",
      "+10 Ability Haste"
    ],
    "passive": "+35 Ability Power • +10 Ability Haste • UNIQUE Passive - Enlightenment: Upon leveling up, restore 20% of maximum mana over 3 seconds.",
    "shortDescription": "AP, mana, and mana restore",
    "bestFor": "Mana-hungry mid mages and AP junglers with frequent spell rotations.",
    "from": [
      "amplifying-tome",
      "ring-of-revelation"
    ],
    "into": [
      "archangels-staff",
      "ludens-echo",
      "malignance",
      "blackfire-torch"
    ]
  },
  {
    "id": "needlessly-large-rod",
    "name": "Needlessly Large Rod",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/needlessly-large-rod.png",
    "stats": [
      "+65 Ability Power"
    ],
    "passive": "Massive ability power",
    "shortDescription": "Massive ability power",
    "bestFor": "High-ratio burst mages, AP assassins, and late-game AP carries.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "rabadons-deathcap",
      "infinity-orb",
      "zhonyas-hourglass",
      "void-staff"
    ]
  },
  {
    "id": "negatron-cloak",
    "name": "Negatron Cloak",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/negatron-cloak.png",
    "stats": [
      "+40 Magic Resistance"
    ],
    "passive": "High magic resist",
    "shortDescription": "High magic resist",
    "bestFor": "Tanks, bruisers, and carries building a dedicated anti-magic item.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "amaranths-twinguard",
      "kaenic-rookern",
      "wits-end",
      "hollow-radiance",
      "unending-despair",
      "abyssal-mask",
      "gargoyle-stoneplate"
    ]
  },
  {
    "id": "noonquiver",
    "name": "Noonquiver",
    "category": "basic",
    "tier": "basic",
    "gold": 1300,
    "iconUrl": "/wr-items/noonquiver.png",
    "stats": [
      "+20 Attack Damage",
      "+15% Critical Strike Chance"
    ],
    "passive": "Attack damage and critical strike chance component",
    "shortDescription": "Attack damage and critical strike chance component",
    "bestFor": "Critical-strike marksmen and melee carries building AD-and-crit items.",
    "from": [
      "long-sword",
      "brawlers-gloves"
    ],
    "into": [
      "the-collector",
      "lord-dominiks-regard",
      "galeforce",
      "hexoptics-c44",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "oblivion-orb",
    "name": "Oblivion Orb",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/oblivion-orb.png",
    "stats": [
      "+35 Ability Power"
    ],
    "passive": "AP and magic penetration",
    "shortDescription": "AP and magic penetration",
    "bestFor": "AP champions that can repeatedly apply spell damage to several enemies.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "morellonomicon"
    ]
  },
  {
    "id": "phage",
    "name": "Phage",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/phage.png",
    "stats": [
      "+150 Health",
      "+15 Attack Damage"
    ],
    "passive": "Rage: A basic attack grants 20 Movement Speed for 2 seconds, reduced to 10 for ranged champions. Repeated hits refresh rather than stack the speed bonus.",
    "shortDescription": "AD, health, and movement",
    "bestFor": "Melee bruisers and juggernauts that chase through extended trades.",
    "from": [
      "long-sword"
    ],
    "into": [
      "black-cleaver",
      "trinity-force",
      "experimental-hexplate",
      "stridebreaker",
      "goredrinker"
    ]
  },
  {
    "id": "recurve-bow",
    "name": "Recurve Bow",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/recurve-bow.png",
    "stats": [
      "+20% Attack Speed"
    ],
    "passive": "Attack speed and on-hit damage",
    "shortDescription": "Attack speed and on-hit damage",
    "bestFor": "On-hit marksmen, attack-speed duelists, and hybrid basic-attack carries.",
    "from": [
      "dagger"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "nashors-tooth",
      "terminus",
      "wits-end",
      "guinsoos-rageblade",
      "kraken-slayer"
    ]
  },
  {
    "id": "seekers-armguard",
    "name": "Seeker's Armguard",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/seekers-armguard.png",
    "stats": [
      "+20 Armor",
      "+35 Ability Power"
    ],
    "passive": "+35 Ability Power • +20 Armor • UNIQUE Active - Stasis: Become untargetable and immune to all damage for 2.5 seconds, but cannot move, attack, cast abilities, or use items. (150 second cooldown)",
    "shortDescription": "AP and armor",
    "bestFor": "Mages and AP assassins building Zhonya's Hourglass into an AD threat.",
    "from": [
      "amplifying-tome",
      "cloth-armor"
    ],
    "into": [
      "zhonyas-hourglass"
    ]
  },
  {
    "id": "serrated-dirk",
    "name": "Serrated Dirk",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/serrated-dirk.png",
    "stats": [
      "+20 Attack Damage",
      "+8 Armor Penetration"
    ],
    "passive": "AD and lethality",
    "shortDescription": "AD and lethality",
    "bestFor": "AD assassins, roaming physical casters, and early-game lethality marksmen.",
    "from": [
      "long-sword"
    ],
    "into": [
      "edge-of-night",
      "serpents-fang",
      "the-collector",
      "youmuus-ghostblade",
      "duskblade-of-draktharr"
    ]
  },
  {
    "id": "sheen",
    "name": "Sheen",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/sheen.png",
    "stats": [
      "+10 Ability Haste"
    ],
    "passive": "Mana and spellblade",
    "shortDescription": "Mana and spellblade",
    "bestFor": "Spellblade fighters, tanks, and carries with low-cooldown abilities and empowered attacks.",
    "from": [
      "ring-of-revelation"
    ],
    "into": [
      "trinity-force",
      "divine-sunderer",
      "essence-reaver",
      "iceborn-gauntlet",
      "lich-bane",
      "dusk-and-dawn"
    ]
  },
  {
    "id": "spectres-cowl",
    "name": "Spectre's Cowl",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/spectres-cowl.png",
    "stats": [
      "+175 Health",
      "+20 Magic Resistance"
    ],
    "passive": "Health, magic resist, and regen",
    "shortDescription": "Health, magic resist, and regen",
    "bestFor": "Tanks and bruisers that value Health, Magic Resistance, and between-trade recovery.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "dawnshroud",
      "force-of-nature",
      "kaenic-rookern"
    ]
  },
  {
    "id": "tear-of-the-goddess",
    "name": "Tear of the Goddess",
    "category": "basic",
    "tier": "basic",
    "gold": 400,
    "iconUrl": "/wr-items/tear-of-the-goddess.png",
    "stats": [
      "+200 Mana"
    ],
    "passive": "UNIQUE - MANA CHARGE: Grants a charge every 3.3 seconds, up to 3 charges. Each basic attack on-hit or mana expenditure consumes a charge and grants +5 maximum mana, up to a maximum of 700 mana.",
    "shortDescription": "Mana and mana scaling",
    "bestFor": "Mana-intensive casters and tanks with frequent low-cost abilities, such as Ezreal-style poke carries or mana-scaling frontliners.",
    "from": [],
    "into": [
      "archangels-staff",
      "manamune",
      "winters-approach",
      "whispering-circlet"
    ]
  },
  {
    "id": "vampiric-scepter",
    "name": "Vampiric Scepter",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/vampiric-scepter.png",
    "stats": [
      "+20 Attack Damage",
      "+8% Lifesteal"
    ],
    "passive": "AD and life steal",
    "shortDescription": "AD and life steal",
    "bestFor": "AD marksmen, duelists, and fighters that deal consistent physical damage through attacks.",
    "from": [
      "long-sword"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "bloodthirster",
      "mercurial-scimitar"
    ]
  },
  {
    "id": "wardens-mail",
    "name": "Warden's Mail",
    "category": "basic",
    "tier": "basic",
    "gold": 1050,
    "iconUrl": "/wr-items/wardens-mail.png",
    "stats": [
      "+35 Armor"
    ],
    "passive": "Armor and attack speed slow",
    "shortDescription": "Armor and attack speed slow",
    "bestFor": "Tanks and durable frontliners that will be repeatedly attacked.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "frozen-heart",
      "randuins-omen"
    ]
  },
  {
    "id": "winged-moonplate",
    "name": "Winged Moonplate",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/winged-moonplate.png",
    "stats": [
      "+150 Health",
      "+4% Movement Speed"
    ],
    "passive": "Health and movement speed",
    "shortDescription": "Health and movement speed",
    "bestFor": "Roaming tanks, juggernauts, and engage supports.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "dead-mans-plate",
      "force-of-nature"
    ]
  },
  {
    "id": "zeal",
    "name": "Zeal",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/zeal.png",
    "stats": [
      "+15% Critical Strike Chance",
      "+15% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Attack speed and critical strike",
    "shortDescription": "Attack speed and critical strike",
    "bestFor": "Traditional critical-strike marksmen and mobile melee crit carries.",
    "from": [
      "brawlers-gloves",
      "dagger"
    ],
    "into": [
      "navori-quickblades",
      "phantom-dancer",
      "runaans-hurricane",
      "rapid-firecannon",
      "fiendhunter-bolts"
    ]
  },
  {
    "id": "hearthbound-axe",
    "name": "Hearthbound Axe",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/hearthbound-axe.png",
    "stats": [
      "+20 Attack Damage",
      "+15% Attack Speed"
    ],
    "passive": "An Attack Damage and Attack Speed component for items including Trinity Force, Kraken Slayer, Terminus, and Stridebreaker.",
    "shortDescription": "Attack damage and attack speed component",
    "bestFor": "Fighters building Trinity Force or Stridebreaker, and attack-based carries building Kraken Slayer or Terminus.",
    "from": [
      "long-sword",
      "dagger"
    ],
    "into": [
      "trinity-force",
      "terminus",
      "kraken-slayer"
    ]
  },
  {
    "id": "void-amethyst",
    "name": "Void Amethyst",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/void-amethyst.png",
    "stats": [
      "+20 Ability Power",
      "+10% Magic Penetration"
    ],
    "passive": "The source of percentage magic penetration. Builds into Void Staff and Cryptbloom for anti-tank mages.",
    "shortDescription": "Percent magic penetration component",
    "bestFor": "Mages and AP carries whose damage must pass through one or more MR-stacking frontliners.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "void-staff",
      "cryptbloom"
    ]
  },
  {
    "id": "fated-ashes",
    "name": "Fated Ashes",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/fated-ashes.png",
    "stats": [
      "+40 Ability Power"
    ],
    "passive": "UNIQUE Passive - Kindle: Damaging abilities deal an additional 15 magic damage over 3 seconds (45 bonus magic damage against monsters).",
    "shortDescription": "Burn-damage AP component",
    "bestFor": "Damage-over-time mages, frequent spellcasters, and AP junglers that value faster clears.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "liandrys-torment",
      "blackfire-torch"
    ]
  },
  {
    "id": "quicksilver-sash",
    "name": "Quicksilver Sash",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/quicksilver-sash.png",
    "stats": [
      "+30 Magic Resistance"
    ],
    "passive": "UNIQUE Active - Quicksilver: Remove all crowd-control effects and gain control immunity for 0.25 seconds, then gain 30% Tenacity and 30% Slow Resistance for 1.5 seconds. (60 second cooldown)",
    "shortDescription": "Crowd-control cleanse component",
    "bestFor": "Marksmen and damage fighters that need to keep attacking after being caught.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "mercurial-scimitar"
    ]
  },
  {
    "id": "verdant-barrier",
    "name": "Verdant Barrier",
    "category": "basic",
    "tier": "basic",
    "gold": 1600,
    "iconUrl": "/wr-items/verdant-barrier.png",
    "stats": [
      "+40 Ability Power",
      "+25 Magic Resistance"
    ],
    "passive": "UNIQUE Passive - Nullify: Grants a spell shield that blocks the next enemy ability. (65 second cooldown)",
    "shortDescription": "Spell-shield AP component",
    "bestFor": "Mages and AP assassins that cannot afford to lose all offensive scaling for defense.",
    "from": [
      "amplifying-tome",
      "null-magic-mantle"
    ],
    "into": [
      "banshees-veil"
    ]
  },
  {
    "id": "berserkers-greaves",
    "name": "Berserker's Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/berserkers-greaves.png",
    "stats": [
      "+30% Attack Speed",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Blessed Blade: Attacks restore 5 Health on hit.",
    "shortDescription": "Attack speed boots",
    "bestFor": "Auto-attack marksmen, on-hit carries, and attack-speed duelists.",
    "from": [
      "boots-of-speed",
      "dagger"
    ],
    "into": [
      "gunmetal-greaves"
    ]
  },
  {
    "id": "boots-of-dynamism",
    "name": "Boots of Dynamism",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/boots-of-dynamism.png",
    "stats": [
      "+15 Attack Damage",
      "+10 Armor Penetration",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Strike: +10 Armor penetration. • Limited to 1 Boots item.",
    "shortDescription": "Armor penetration boots",
    "bestFor": "AD assassins, lethality casters, and aggressive physical roamers.",
    "from": [
      "boots-of-speed"
    ],
    "into": [
      "armorcrusher-boots"
    ]
  },
  {
    "id": "boots-of-mana",
    "name": "Boots of Mana",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/boots-of-mana.png",
    "stats": [
      "+25 Ability Power",
      "+75% Base Mana Regeneration",
      "+8 Magic Penetration",
      "+45 Move Speed",
      "+75% Mana Regeneration"
    ],
    "passive": "+75% Mana Regeneration • UNIQUE - Magic Break: +8 Magic penetration. • UNIQUE - Big Bully: Attacks and active abilities deal 18 bonus physical damage to minions. • UNIQUE - Equilibrium: Champions without Mana gain 50% Base Health Regen. • Limited to 1 Boots item.",
    "shortDescription": "Mana boots",
    "bestFor": "Mana-using mid mages and some poke supports; manaless casters can use the alternate regeneration but lose the main mana benefit.",
    "from": [
      "boots-of-speed",
      "amplifying-tome"
    ],
    "into": [
      "spellslingers-shoes"
    ]
  },
  {
    "id": "gluttonous-greaves",
    "name": "Gluttonous Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1000,
    "iconUrl": "/wr-items/gluttonous-greaves.png",
    "stats": [
      "+12 Attack Damage",
      "+5% Omnivamp",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Balance of Power: Gain 12 Attack Damage or 20 Ability Power. • UNIQUE - Conversion: Gain 5% Omnivamp, plus 0.5% Omnivamp per takedown participation, up to an additional 5% (maximum 10% Omnivamp). • Limited to 1 Boots item.",
    "shortDescription": "Physical vamp boots",
    "bestFor": "AD or AP carries that deal steady damage and can convert omnivamp into meaningful recovery.",
    "from": [
      "boots-of-speed"
    ],
    "into": [
      "immortal-treads"
    ]
  },
  {
    "id": "ionian-boots-of-lucidity",
    "name": "Ionian Boots of Lucidity",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1000,
    "iconUrl": "/wr-items/ionian-boots-of-lucidity.png",
    "stats": [
      "+15 Ability Haste",
      "+50% Base Mana Regeneration",
      "+45 Move Speed",
      "+50% Mana Regeneration"
    ],
    "passive": "+50% Mana Regeneration • UNIQUE - Summoned: Reduce Summoner Spell cooldowns by 15%. • Limited to 1 Boots item.",
    "shortDescription": "Ability haste boots",
    "bestFor": "Enchanters, utility mages, ability-focused fighters, and supports with high-impact cooldowns.",
    "from": [
      "boots-of-speed",
      "ring-of-revelation"
    ],
    "into": [
      "crimson-lucidity"
    ]
  },
  {
    "id": "mercurys-treads",
    "name": "Mercury's Treads",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/mercurys-treads.png",
    "stats": [
      "+150 Health",
      "+25 Magic Resistance",
      "+30% Tenacity",
      "+45 Move Speed"
    ],
    "passive": "+30% Tenacity • Limited to 1 Boots item.",
    "shortDescription": "Magic resist and tenacity boots",
    "bestFor": "Frontliners, divers, and carries that must keep moving through removable crowd control.",
    "from": [
      "boots-of-speed",
      "ruby-crystal"
    ],
    "into": [
      "chainlaced-crushers"
    ]
  },
  {
    "id": "plated-steelcaps",
    "name": "Plated Steelcaps",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/plated-steelcaps.png",
    "stats": [
      "+150 Health",
      "+25 Armor",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Block: Basic attacks from champions deal 10% reduced damage to you. • Limited to 1 Boots item.",
    "shortDescription": "Armor boots",
    "bestFor": "Any role facing an auto-attack lane, especially tanks, bruisers, and carries vulnerable to physical DPS.",
    "from": [
      "boots-of-speed",
      "ruby-crystal"
    ],
    "into": [
      "armored-advance"
    ]
  },
  {
    "id": "boots-of-speed",
    "name": "Boots of Speed",
    "category": "boots",
    "tier": "upgraded",
    "gold": 400,
    "iconUrl": "/wr-items/boots-of-speed.png",
    "stats": [
      "+25 Move Speed"
    ],
    "passive": "Basic movement speed",
    "shortDescription": "Basic movement speed",
    "bestFor": "Every champion eventually upgrades boots, with especially high early value for supports and junglers.",
    "from": [],
    "into": [
      "berserkers-greaves",
      "boots-of-dynamism",
      "boots-of-mana",
      "gluttonous-greaves",
      "ionian-boots-of-lucidity",
      "mercurys-treads",
      "plated-steelcaps"
    ]
  },
  {
    "id": "crimson-lucidity",
    "name": "Crimson Lucidity",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2000,
    "iconUrl": "/wr-items/crimson-lucidity.png",
    "stats": [
      "+25 Ability Haste",
      "+75% Mana Regeneration"
    ],
    "passive": "UNIQUE - Summon: Gain 20% Summoner Spell Haste. • UNIQUE - Noxian Haste: Dealing ability damage to an enemy champion, shielding or healing an allied champion, or casting a summoner spell grants 10% (melee) / 8% (ranged) Movement Speed for 4 seconds. The same ability can only trigger this once every 4 seconds. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 ability haste boots",
    "bestFor": "Enchanters, utility casters, and ability-focused champions that already chose Ionian Boots.",
    "from": [
      "ionian-boots-of-lucidity"
    ],
    "into": []
  },
  {
    "id": "spellslingers-shoes",
    "name": "Spellslinger's Shoes",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/spellslingers-shoes.png",
    "stats": [
      "+35 Ability Power",
      "+18 Magic Penetration",
      "+8% Magic Penetration",
      "+100% Mana Regeneration"
    ],
    "passive": "UNIQUE - Bully: Auto attacks and active abilities deal an additional 18 true damage to minions. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 magic penetration boots",
    "bestFor": "Burst mages, AP assassins, and damage-focused mana mages.",
    "from": [
      "boots-of-mana"
    ],
    "into": []
  },
  {
    "id": "chainlaced-crushers",
    "name": "Chainlaced Crushers",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/chainlaced-crushers.png",
    "stats": [
      "+150 Health",
      "+30 Magic Resistance",
      "+30% Tenacity"
    ],
    "passive": "UNIQUE - Noxian Persistence: Taking magic damage from champions grants a magic shield equal to 20-140 (based on level) + 5% of your maximum Health. (12 second cooldown) • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 magic resist boots",
    "bestFor": "Frontliners, bruisers, and divers that already needed Mercury's Treads.",
    "from": [
      "mercurys-treads"
    ],
    "into": []
  },
  {
    "id": "gunmetal-greaves",
    "name": "Gunmetal Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/gunmetal-greaves.png",
    "stats": [
      "+45% Attack Speed",
      "+45 Movement Speed",
      "+5% Lifesteal"
    ],
    "passive": "UNIQUE - Blessed Blade: Basic attacks restore 5 Health on hit. • UNIQUE - Noxian Gait: When your basic attacks hit champions, gain burst Movement Speed for 2 seconds (10% melee / 7% ranged). • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 attack speed boots",
    "bestFor": "Marksmen and on-hit carries that already selected Berserker's Greaves.",
    "from": [
      "berserkers-greaves"
    ],
    "into": []
  },
  {
    "id": "armored-advance",
    "name": "Armored Advance",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/armored-advance.png",
    "stats": [
      "+150 Health",
      "+30 Armor"
    ],
    "passive": "UNIQUE - Block: Basic attacks from champions deal 10% reduced damage to you. • UNIQUE - Noxian Endurance: Taking physical damage from champions grants a physical shield equal to 20-140 (based on level) + 5% of your maximum Health. (12 second cooldown) • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 armor boots",
    "bestFor": "Tanks, bruisers, and carries that already rely on Plated Steelcaps.",
    "from": [
      "plated-steelcaps"
    ],
    "into": []
  },
  {
    "id": "immortal-treads",
    "name": "Immortal Treads",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2000,
    "iconUrl": "/wr-items/immortal-treads.png",
    "stats": [
      "+12 Attack Damage",
      "+5% Omnivamp",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Balance of Power: Gain 12 Attack Damage or 20 Ability Power. • UNIQUE - Conversion: Gain 5% Omnivamp, plus 0.5% Omnivamp per takedown participation, up to an additional 5% (maximum 10% Omnivamp). • UNIQUE - Now and Forever: While above 50% Health, deal 5% bonus damage. While below 50% Health, gain 12% increased Healing and Shielding. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 omnivamp boots",
    "bestFor": "Adaptive-damage carries and fighters that can keep dealing damage through extended combat.",
    "from": [
      "gluttonous-greaves"
    ],
    "into": []
  },
  {
    "id": "armorcrusher-boots",
    "name": "Armorcrusher Boots",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/armorcrusher-boots.png",
    "stats": [
      "+20 Attack Damage",
      "+10 Armor Penetration",
      "+6% Armor Penetration"
    ],
    "passive": "UNIQUE - Cloudwalker: Gain 20 out-of-combat Movement Speed. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 lethality boots",
    "bestFor": "AD assassins and physical roamers that already chose Boots of Dynamism.",
    "from": [
      "boots-of-dynamism"
    ],
    "into": []
  },
  {
    "id": "amaranths-twinguard",
    "name": "Amaranth's Twinguard",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/amaranths-twinguard.png",
    "stats": [
      "+50 Armor",
      "+50 Magic Resistance",
      "+300 Health"
    ],
    "passive": "Endurance: Combat with enemy champions grants 1 stack per second, up to 5. At full stacks, gain 20% size, 20% Tenacity, 30% bonus Armor, and 30% bonus Magic Resistance until leaving champion combat.",
    "shortDescription": "Tank item",
    "bestFor": "Tanks with substantial bonus Armor and Magic Resistance who can remain in champion combat for five seconds.",
    "from": [
      "giants-belt",
      "negatron-cloak",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "black-cleaver",
    "name": "Black Cleaver",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/black-cleaver.png",
    "stats": [
      "+400 Health",
      "+40 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - SUNDER: Dealing physical damage to a champion reduces their Armor by 6% for 6 seconds, stacking up to 5 times for 30% reduction. • UNIQUE - CHASE: Gain 20 Movement Speed when you deal physical damage, and gain 40 Movement Speed when moving toward enemy champions with 5 Sunder stacks. Ranged champions gain halved values.",
    "shortDescription": "Armor shredding item",
    "bestFor": "AD bruisers, ability-based fighters, and physical casters with rapid multi-hit damage.",
    "from": [
      "kindlegem",
      "long-sword",
      "phage"
    ],
    "into": []
  },
  {
    "id": "blade-of-the-ruined-king",
    "name": "Blade of the Ruined King",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/blade-of-the-ruined-king.png",
    "stats": [
      "+40 Attack Damage",
      "+30% Attack Speed",
      "+12% Lifesteal"
    ],
    "passive": "Ruined Strike: Basic attacks add physical damage equal to 8.5% of current target Health for melee champions or 7% for ranged champions. Minimum damage is 15; damage against monsters is capped at 100. • Drain: Three hits from attacks or abilities against the same enemy champion slow them by 30% for 1.5 seconds. (30 second cooldown)",
    "shortDescription": "Life steal and on-hit damage",
    "bestFor": "On-hit marksmen, attack-speed fighters, and duelists that can remain in melee or attack range.",
    "from": [
      "pickaxe",
      "vampiric-scepter",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "bloodthirster",
    "name": "Bloodthirster",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/bloodthirster.png",
    "stats": [
      "+75 Attack Damage",
      "+15% Lifesteal"
    ],
    "passive": "Ichorshield: Excess healing from Lifesteal becomes a shield, capped at 165-345 Health depending on level.",
    "shortDescription": "High attack damage, Lifesteal, and an overheal shield",
    "bestFor": "AD carries and basic-attack fighters, including crit users whose other items supply their Critical Strike Chance.",
    "from": [
      "vampiric-scepter",
      "bf-sword"
    ],
    "into": []
  },
  {
    "id": "infinity-edge",
    "name": "Infinity Edge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3500,
    "iconUrl": "/wr-items/infinity-edge.png",
    "stats": [
      "+75 Attack Damage",
      "+25% Critical Strike Chance"
    ],
    "passive": "Infinity: Critical strikes deal 230% damage instead of the 200% base critical damage.",
    "shortDescription": "Critical strike damage",
    "bestFor": "Traditional crit marksmen and melee crit carries that already have a high critical-strike chance.",
    "from": [
      "pickaxe",
      "bf-sword",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "trinity-force",
    "name": "Trinity Force",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3333,
    "iconUrl": "/wr-items/trinity-force.png",
    "stats": [
      "+333 Health",
      "+36 Attack Damage",
      "+30% Attack Speed",
      "+15 Ability Haste"
    ],
    "passive": "UNIQUE - SPELLBLADE: After using an ability, your next basic attack within 10 seconds deals 200% base AD bonus physical damage on-hit. (1.5 second cooldown which begins after using the empowered attack) • UNIQUE - Valor: Basic attacks (on-hit) grant +(20 Melee / 10 Ranged) flat movement speed for 2 seconds. Bonuses do not stack.",
    "shortDescription": "All-around fighter item",
    "bestFor": "Spellblade fighters and skirmishers with low-cooldown abilities and meaningful base Attack Damage.",
    "from": [
      "hearthbound-axe",
      "sheen",
      "phage"
    ],
    "into": []
  },
  {
    "id": "rabadons-deathcap",
    "name": "Rabadon's Deathcap",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3400,
    "iconUrl": "/wr-items/rabadons-deathcap.png",
    "stats": [
      "+130 Ability Power"
    ],
    "passive": "+130 Ability Power • UNIQUE - Overkill: Increases Ability Power by 30%.",
    "shortDescription": "Massive ability power",
    "bestFor": "AP carries, burst mages, and scaling enchanters with strong AP ratios.",
    "from": [
      "needlessly-large-rod",
      "needlessly-large-rod"
    ],
    "into": []
  },
  {
    "id": "warmogs-armor",
    "name": "Warmog's Armor",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2850,
    "iconUrl": "/wr-items/warmogs-armor.png",
    "stats": [
      "+700 Health",
      "+100% Base Health Regeneration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - WARMOG'S HEART: If you have at least 1250 bonus health, regenerate 3.5% maximum health per second if you haven't taken damage within the last 5 seconds. • UNIQUE - BLESSED: Increases all healing and shielding effects on you by 30%.",
    "shortDescription": "Massive health and regeneration",
    "bestFor": "High-Health tanks and tank supports that rely heavily on Health-scaling shields and heals.",
    "from": [
      "giants-belt",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "guardian-angel",
    "name": "Guardian Angel",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/guardian-angel.png",
    "stats": [
      "+45 Attack Damage",
      "+40 Armor"
    ],
    "passive": "+45 Attack Damage • +40 Armor • UNIQUE - Resurrect: Upon taking lethal damage, resurrect and restore 50% of base Health and 100% of maximum mana after 4 seconds of stasis. (180 second cooldown)",
    "shortDescription": "Revival item",
    "bestFor": "Fed AD carries, assassins, and divers whose first life forces major enemy cooldowns.",
    "from": [
      "bf-sword",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "archangels-staff",
    "name": "Archangel's Staff",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/archangels-staff.png",
    "stats": [
      "+60 Ability Power",
      "+500 Mana",
      "+25 Ability Haste"
    ],
    "passive": "+60 Ability Power • +25 Ability Haste • UNIQUE - AWE: Grants bonus Ability Power equal to 1% maximum mana. Refunds 25% of mana spent. • UNIQUE - MANA CHARGE: Grants a charge every 3.3 seconds, up to 3 charges. Each mana expenditure consumes a charge and grants +14 mana, up to a maximum of 700 mana. • Transforms into Seraph's Embrace at +700 Mana. • Limited to 1 AWE item.",
    "shortDescription": "AP and mana scaling",
    "bestFor": "Mana-intensive scaling mages with frequent casts and a need for Seraph's defensive shield.",
    "from": [
      "tear-of-the-goddess",
      "lost-chapter",
      "fiendish-codex"
    ],
    "into": [
      "seraphs-embrace"
    ]
  },
  {
    "id": "seraphs-embrace",
    "name": "Seraph's Embrace",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/seraphs-embrace.png",
    "stats": [
      "+60 Ability Power",
      "+25 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "+60 Ability Power • +25 Ability Haste • +1200 Mana • UNIQUE - AWE: Grants bonus Ability Power equal to 2% maximum mana. Refunds 25% of mana spent. • UNIQUE - LIFELINE: Upon taking damage that would reduce Health below 30%, gain a shield equal to 16% of maximum mana for 3 seconds. (70 second cooldown)",
    "shortDescription": "Upgraded Archangel's Staff with the Lifeline shield",
    "bestFor": "Fully stacked Archangel's users such as mana-hungry control mages and AP battle mages.",
    "from": [
      "archangels-staff"
    ],
    "into": []
  },
  {
    "id": "ardent-censer",
    "name": "Ardent Censer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/ardent-censer.png",
    "stats": [
      "+50 Ability Power",
      "+4% Movement Speed",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Censer: Healing or shielding another allied champion grants both of you 25% Attack Speed and 25 on-hit magic damage for 6 seconds.",
    "shortDescription": "Support AP item",
    "bestFor": "Enchanters paired with auto-attacking marksmen or attack-speed melee carries.",
    "from": [
      "aether-wisp",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "black-mist-scythe",
    "name": "Black Mist Scythe",
    "category": "completed",
    "tier": "upgraded",
    "gold": 500,
    "iconUrl": "/wr-items/black-mist-scythe.png",
    "stats": [
      "+10 Ability Haste",
      "+14 Attack Damage"
    ],
    "passive": "UNIQUE - Soulcast: Gain 60 gold per minute.",
    "shortDescription": "Upgraded support damage item",
    "bestFor": "Poke supports, damage supports, and enchanters that consistently earned quest gold by hitting champions.",
    "from": [
      "spectral-sickle"
    ],
    "into": []
  },
  {
    "id": "bulwark-of-the-mountain",
    "name": "Bulwark of the Mountain",
    "category": "completed",
    "tier": "upgraded",
    "gold": 500,
    "iconUrl": "/wr-items/bulwark-of-the-mountain.png",
    "stats": [
      "+175 Health",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE - Soulcast: Gain 60 gold per minute.",
    "shortDescription": "Upgraded support tank item",
    "bestFor": "Tank supports, engage supports, and protective melee supports.",
    "from": [
      "relic-shield"
    ],
    "into": []
  },
  {
    "id": "chempunk-chainsword",
    "name": "Chempunk Chainsword",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/chempunk-chainsword.png",
    "stats": [
      "+400 Health",
      "+45 Attack Damage",
      "+15 Ability Haste"
    ],
    "passive": "Punishment: Dealing physical damage to enemy champions applies 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "AD bruisers and ability-based fighters that damage several enemies across a fight.",
    "from": [
      "caulfields-warhammer",
      "executioners-calling"
    ],
    "into": []
  },
  {
    "id": "cosmic-drive",
    "name": "Cosmic Drive",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/cosmic-drive.png",
    "stats": [
      "+70 Ability Power",
      "+300 Health",
      "+25 Ability Haste",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Passive - Spell Dance: Dealing magic or true damage to enemy champions grants 30 bonus Movement Speed for 4 seconds.",
    "shortDescription": "AP and movement speed",
    "bestFor": "Battlemages, AP bruisers, and frequent-casting mages that value haste over one-combo burst.",
    "from": [
      "aether-wisp",
      "fiendish-codex",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "dawnshroud",
    "name": "Dawnshroud",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/dawnshroud.png",
    "stats": [
      "+250 Health",
      "+50 Armor",
      "+30 Magic Resistance"
    ],
    "passive": "UNIQUE - Dawnbringer: When you immobilize a champion or are immobilized within 400 units of an enemy champion, reveal all nearby enemy champions for 3 seconds, deal magic damage equal to 40 plus 2.5% bonus health, and gain 20% Armor and Magic Resist. (3 second cooldown)",
    "shortDescription": "Tank engage and reveal",
    "bestFor": "Engage tanks and crowd-control supports that start fights from close range.",
    "from": [
      "spectres-cowl",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "dead-mans-plate",
    "name": "Dead Man's Plate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/dead-mans-plate.png",
    "stats": [
      "+350 Health",
      "+70 Armor",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE - RELENTLESS: +5% movement speed • UNIQUE - MOMENTUM: Moving builds Momentum, granting up to 40 Move Speed at 100 stacks. Attacking removes all Momentum. Stacks decay when movement is impaired. • UNIQUE - CRUSHING BLOW: Attacks deal up to 100 bonus magic damage based on Momentum removed. Melee attacks with max Momentum slow by 75% for 1 second.",
    "shortDescription": "Tank and movement speed",
    "bestFor": "Roaming tanks, juggernauts, and engage supports that initiate with a basic attack.",
    "from": [
      "chain-vest",
      "winged-moonplate",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "divine-sunderer",
    "name": "Divine Sunderer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/divine-sunderer.png",
    "stats": [
      "+425 Health",
      "+25 Attack Damage",
      "+25 Ability Haste"
    ],
    "passive": "UNIQUE PASSIVE - SPELLBLADE: After using an ability, your next attack within 10 seconds will deal 10% of target's maximum health as bonus physical damage (7% if the attack is ranged). If the target is a champion, heal for 6% of the target's maximum health (2.5% if the attack is ranged). (1.5 second Cooldown) Damage is reduced vs structures.",
    "shortDescription": "Fighter and spellblade",
    "bestFor": "Bruisers with low-cooldown abilities that reliably weave a basic attack after each cast.",
    "from": [
      "sheen",
      "jaurims-fist",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "eclipse",
    "name": "Eclipse",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/eclipse.png",
    "stats": [
      "+60 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "Ever Rising Moon - Hitting an enemy champion with 2 separate attacks or abilities within 1.8 seconds deals bonus physical damage equal to 7% of the target's Max Health (3% for ranged champions), and grants you a shield that absorbs damage equal to 150 + 40% bonus Attack Damage (70 + 18% bonus Attack Damage for ranged champions) for 2 seconds. (6s cooldown)",
    "shortDescription": "Max-health damage and shield",
    "bestFor": "AD assassins, divers, and bruisers with reliable two-hit ability patterns.",
    "from": [
      "caulfields-warhammer",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "edge-of-night",
    "name": "Edge of Night",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/edge-of-night.png",
    "stats": [
      "+250 Health",
      "+50 Attack Damage",
      "+12 Armor Penetration"
    ],
    "passive": "UNIQUE PASSIVE - Annul: Grants a spell shield that blocks the next enemy ability. • PASSIVE - Gouge: +12 Armor Penetration.",
    "shortDescription": "Lethality and spell shield",
    "bestFor": "Lethality assassins and physical divers that commit into the enemy formation.",
    "from": [
      "jaurims-fist",
      "long-sword",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "essence-reaver",
    "name": "Essence Reaver",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/essence-reaver.png",
    "stats": [
      "+55 Attack Damage",
      "+25% Critical Strike Chance",
      "+20 Ability Haste"
    ],
    "passive": "Spellblade: After an ability, your next basic attack within 10 seconds adds physical damage equal to 135% base Attack Damage plus 0-80 based on Critical Strike Chance. It restores Mana equal to half that damage. (1.5 second cooldown)",
    "shortDescription": "AD and mana restore",
    "bestFor": "Ability-weaving marksmen and crit carries with meaningful basic-ability usage.",
    "from": [
      "sheen",
      "caulfields-warhammer",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "force-of-nature",
    "name": "Force of Nature",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/force-of-nature.png",
    "stats": [
      "+400 Health",
      "+60 Magic Resistance",
      "+5% Movement Speed"
    ],
    "passive": "Absorb: Taking magic damage from enemy champions grants a Steadfast stack for 7 seconds, up to 4 stacks. Damaging champions refreshes the duration. At full stacks, gain 6% Movement Speed and 70 Magic Resistance.",
    "shortDescription": "Stacking magic resistance and movement speed",
    "bestFor": "Tanks and bruisers that remain in combat long enough to reach full stacks.",
    "from": [
      "spectres-cowl",
      "winged-moonplate"
    ],
    "into": []
  },
  {
    "id": "frozen-heart",
    "name": "Frozen Heart",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/frozen-heart.png",
    "stats": [
      "+80 Armor",
      "+400 Mana",
      "+20 Ability Haste"
    ],
    "passive": "Winter's Caress: Enemy champions within 650 units have their Attack Speed reduced by 25%.",
    "shortDescription": "Armor and attack speed slow",
    "bestFor": "Mana-using tanks and control frontliners that can remain within 650 units of enemy attackers.",
    "from": [
      "wardens-mail",
      "glacial-shroud"
    ],
    "into": []
  },
  {
    "id": "heartsteel",
    "name": "Heartsteel",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/heartsteel.png",
    "stats": [
      "+700 Health",
      "+150% Base Health Regeneration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - Colossal Consumption: While within 700 units of an enemy champion, charges for 2.5 seconds before dealing a huge strike against the enemy champion. This charged attack deals bonus physical damage equal to 140 + 3.5% of maximum Health, and grants maximum Health equal to 15% of the damage dealt. The charge for each target has a 20-second cooldown.",
    "shortDescription": "Health and scaling",
    "bestFor": "Health-scaling tanks and juggernauts that can repeatedly enter basic-attack range without dying.",
    "from": [
      "giants-belt",
      "kindlegem",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "horizon-focus",
    "name": "Horizon Focus",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/horizon-focus.png",
    "stats": [
      "+80 Ability Power",
      "+25 Ability Haste"
    ],
    "passive": "+25 Ability Haste • UNIQUE - Hypershot: Damaging an enemy champion with an ability from 600 units away reveals them for 8 seconds and increases damage dealt to them by 10%. • UNIQUE - Focus: When Hypershot is triggered, reveal all enemy champions within 1200 units of the target for 3 seconds. (12 second cooldown)",
    "shortDescription": "AP and damage amplification",
    "bestFor": "Artillery mages, long-range control mages, and AP supports with reliable skillshots.",
    "from": [
      "fiendish-codex",
      "fiendish-codex",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "hullbreaker",
    "name": "Hullbreaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/hullbreaker.png",
    "stats": [
      "+400 Health",
      "+50 Attack Damage",
      "+5% Movement Speed"
    ],
    "passive": "UNIQUE - SET SAIL: +5% Movement Speed. • UNIQUE - BOARDING PARTY: Nearby allied siege and super minions gain 20~130 Armor and 10~120 Magic Resist (25% if you are a ranged champion) • UNIQUE - SKIPPER: Every 4th attack against champions and epic monsters deals bonus physical damage equal to 160% base Attack Damage + 5% max Health (ranged champions deal 40% of the damage), increased to 240% Attack Damage + 9% Max Health Bonus as Physical Damage against structures (ranged champions deal 40% of the damage).",
    "shortDescription": "Split push item",
    "bestFor": "Split-pushing fighters, juggernauts, and durable duelists that threaten towers alone.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "iceborn-gauntlet",
    "name": "Iceborn Gauntlet",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/iceborn-gauntlet.png",
    "stats": [
      "+300 Health",
      "+50 Armor",
      "+250 Mana",
      "+30 Ability Haste"
    ],
    "passive": "UNIQUE - SPELLBLADE: After using an ability, your next basic attack within 10 seconds deals 100% base AD bonus physical damage + 25% bonus armor on-hit. It also deals 100% base AD physical damage to enemies surrounding the target and creates an icy zone for 2 seconds, which slows enemies within by 30%. The zone has a radius of 180 (+55% bonus armor) units. The damage is reduced against structures. (1.5 second cooldown which begins after using the empowered attack).",
    "shortDescription": "Tank and spellblade",
    "bestFor": "Tanks and bruisers that frequently cast then attack and naturally stack bonus Armor.",
    "from": [
      "glacial-shroud",
      "kindlegem",
      "sheen"
    ],
    "into": []
  },
  {
    "id": "imperial-mandate",
    "name": "Imperial Mandate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/imperial-mandate.png",
    "stats": [
      "+60 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Control: Crowd-control abilities gain 20 Ability Haste. • Command: Applying crowd control to an enemy champion marks them for 4 seconds, increasing the damage they take by 7%.",
    "shortDescription": "Crowd-control haste and marked-target damage amplification",
    "bestFor": "Control mages and supports with reliable crowd-control abilities, which also benefit from its conditional Ability Haste.",
    "from": [
      "bandleglass-mirror",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "kaenic-rookern",
    "name": "Kaenic Rookern",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/kaenic-rookern.png",
    "stats": [
      "+350 Health",
      "+80 Magic Resistance",
      "+100% Base Health Regeneration"
    ],
    "passive": "Magebane - After not taking magic damage for 12 seconds, gain a magic shield that absorbs damage (equal to 50-150+14% of max Health).",
    "shortDescription": "Magic resist and shield",
    "bestFor": "Health-stacking tanks and bruisers that can refresh the shield between enemy spell rotations.",
    "from": [
      "negatron-cloak",
      "spectres-cowl"
    ],
    "into": []
  },
  {
    "id": "lich-bane",
    "name": "Lich Bane",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/lich-bane.png",
    "stats": [
      "+100 Ability Power",
      "+10 Ability Haste",
      "+6% Movement Speed"
    ],
    "passive": "+100 Ability Power • UNIQUE - Spellblade: After using an ability, your next basic attack within 10 seconds deals 75% base AD (+50% AP) bonus magic damage on-hit. (1.5 second cooldown which begins after the empowered attack) • UNIQUE - Bane: +6% Movement Speed.",
    "shortDescription": "AP and spellblade",
    "bestFor": "AP assassins, burst mages, and hybrid casters with empowered attacks or low-cooldown spells.",
    "from": [
      "aether-wisp",
      "amplifying-tome",
      "sheen"
    ],
    "into": []
  },
  {
    "id": "ludens-echo",
    "name": "Luden's Echo",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/ludens-echo.png",
    "stats": [
      "+100 Ability Power",
      "+500 Mana",
      "+10 Ability Haste"
    ],
    "passive": "Echo: Your next damaging ability or empowered attack deals 80 (+9% AP) magic damage to its main target and up to 5 nearby enemies. Each unused secondary target adds 22.5 (+1.4% AP) damage to the main target. (9 second cooldown)",
    "shortDescription": "AP and magic damage",
    "bestFor": "Burst mages, roaming mid laners, and poke casters that trigger the Echo proc reliably.",
    "from": [
      "lost-chapter",
      "hextech-alternator"
    ],
    "into": []
  },
  {
    "id": "malignance",
    "name": "Malignance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/malignance.png",
    "stats": [
      "+90 Ability Power",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "+90 Ability Power • +500 Mana • +15 Ability Haste • UNIQUE - Scorn: Your ultimate abilities gain 20 Ability Haste. • UNIQUE - Hatefog: Damaging a champion with your ultimate burns the ground beneath them for 3s, dealing magic damage equal to 60 plus 5% Ability Power per second and reducing their Magic Resist by 10.",
    "shortDescription": "AP and magic damage",
    "bestFor": "Ultimate-reliant AP mages with persistent, multi-hit, or area-of-effect ultimates.",
    "from": [
      "lost-chapter",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "manamune",
    "name": "Manamune",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/manamune.png",
    "stats": [
      "+40 Attack Damage",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "Awe: Gain Attack Damage equal to 2% maximum Mana and refund 15% of Mana spent. • Mana Charge: Basic attacks and Mana expenditure grant 14 maximum Mana, up to 700. This can trigger 3 times per 10 seconds. At full stacks, transform into Muramana. • Limited to one Tear of the Goddess item.",
    "shortDescription": "AD and mana scaling",
    "bestFor": "Mana-hungry poke marksmen and physical ability casters with frequent attacks or spells.",
    "from": [
      "caulfields-warhammer",
      "tear-of-the-goddess",
      "long-sword"
    ],
    "into": [
      "muramana"
    ]
  },
  {
    "id": "muramana",
    "name": "Muramana",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/muramana.png",
    "stats": [
      "+40 Attack Damage",
      "+15 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "Awe: Gain Attack Damage equal to 2% maximum Mana and refund 15% of Mana spent. • Shock: Basic attacks add physical damage equal to 1.5% maximum Mana. Abilities add physical damage equal to 3.5% maximum Mana for melee champions or 3% for ranged champions. Shock does not spend Mana. • Transforms from Manamune at 700 Mana Charge.",
    "shortDescription": "Upgraded Manamune with the Shock passive",
    "bestFor": "Fully stacked Tear users such as mana-intensive poke carries and AD casters.",
    "from": [
      "manamune"
    ],
    "into": []
  },
  {
    "id": "mantle-of-the-twelfth-hour",
    "name": "Mantle of the Twelfth Hour",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/mantle-of-the-twelfth-hour.png",
    "stats": [
      "+600 Health",
      "+20 Ability Haste"
    ],
    "passive": "Lifeline: Falling below 30% Health grants 200-300 bonus Health for 5 seconds, based on level. Over those 5 seconds, heal for 200-400 + 120% bonus Armor + 120% bonus Magic Resistance + 15% bonus Health. Also gain 10% size, 10% Movement Speed, and 20% Tenacity during the effect.",
    "shortDescription": "Health, haste, and a low-health recovery effect",
    "bestFor": "Health-stacking tanks and bruisers that remain active after dropping below the trigger threshold.",
    "from": [
      "kindlegem",
      "giants-belt"
    ],
    "into": []
  },
  {
    "id": "maw-of-malmortius",
    "name": "Maw of Malmortius",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/maw-of-malmortius.png",
    "stats": [
      "+55 Attack Damage",
      "+45 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE - Lifeline: Upon taking magic damage that would reduce your Health below 35%, gain 10% Omnivamp until the end of combat and a magic shield that absorbs 220-530 magic damage for 3 seconds. (75 second cooldown)",
    "shortDescription": "AD and magic shield",
    "bestFor": "AD fighters, assassins, and marksmen that can use the shield window to continue dealing damage.",
    "from": [
      "hexdrinker",
      "hexdrinker"
    ],
    "into": []
  },
  {
    "id": "morellonomicon",
    "name": "Morellonomicon",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/morellonomicon.png",
    "stats": [
      "+300 Health",
      "+75 Ability Power",
      "+15 Ability Haste"
    ],
    "passive": "+90 Ability Power • +300 Health • +15 Ability Haste • UNIQUE - Affliction: Dealing magic damage to enemy champions inflicts 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AP and grievous wounds",
    "bestFor": "Mages, AP supports, and battlemages with reliable area damage or damage-over-time.",
    "from": [
      "oblivion-orb",
      "kindlegem",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "mortal-reminder",
    "name": "Mortal Reminder",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/mortal-reminder.png",
    "stats": [
      "+35 Attack Damage",
      "+25% Critical Strike Chance",
      "+30% Armor Penetration"
    ],
    "passive": "Sepsis: Physical damage to enemy champions applies 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "Marksmen and physical damage dealers that can repeatedly hit or damage several targets.",
    "from": [
      "last-whisper",
      "executioners-calling",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "nashors-tooth",
    "name": "Nashor's Tooth",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/nashors-tooth.png",
    "stats": [
      "+50% Attack Speed",
      "+15 Ability Haste",
      "+80 Ability Power"
    ],
    "passive": "Gnaw: Basic attacks add magic damage equal to 15 + 20% bonus Ability Power.",
    "shortDescription": "Ability power and attack speed with magic on-hit damage",
    "bestFor": "AP duelists, on-hit mages, and hybrid carries that weave abilities with sustained basic attacks.",
    "from": [
      "fiendish-codex",
      "blasting-wand",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "navori-quickblades",
    "name": "Navori Quickblades",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/navori-quickblades.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE - Deft Strikes: Attacks reduce the remaining cooldowns of your basic abilities by 15%.",
    "shortDescription": "Crit and cooldown reduction",
    "bestFor": "Crit marksmen and melee crit carries with high-value, repeatedly castable basic abilities.",
    "from": [
      "dagger",
      "dagger",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "oceanids-trident",
    "name": "Oceanid's Trident",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/oceanids-trident.png",
    "stats": [
      "+200 Health",
      "+80 Ability Power",
      "+10 Ability Haste"
    ],
    "passive": "+80 Ability Power • +10 Ability Haste • UNIQUE - Lethal Weapon: Dealing ability damage to an enemy champion reduces shields they gain for 3s (area abilities apply 5% bonus AP + 25% shield reduction, capped at 45%; single-target abilities apply 5% bonus AP + 40% shield reduction, capped at 60%).",
    "shortDescription": "AP and anti-shield",
    "bestFor": "AP champions with reliable multi-target or repeated ability damage that can keep shield reduction applied.",
    "from": [
      "fiendish-codex",
      "blasting-wand",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "phantom-dancer",
    "name": "Phantom Dancer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/phantom-dancer.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+7% Movement Speed"
    ],
    "passive": "Spectral Waltz: Attacking a champion grants 6% Attack Speed and 1% Movement Speed for 6 seconds per stack, stacking up to 5 times.",
    "shortDescription": "Attack speed and movement",
    "bestFor": "Mobile marksmen and melee crit carries that continuously attack and reposition.",
    "from": [
      "dagger",
      "dagger",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "randuins-omen",
    "name": "Randuin's Omen",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/randuins-omen.png",
    "stats": [
      "+400 Health",
      "+75 Armor"
    ],
    "passive": "UNIQUE - Countercurrent: Gain 1 stack of Countercurrent when Critically Struck by physical damage. Each stack grants 5% Movement Speed and 5% Slow Resist. Max 4 stacks. • UNIQUE - Resilience: Critical Strikes deal 30% less physical damage to you.",
    "shortDescription": "Armor and anti-crit",
    "bestFor": "Tanks and bruisers expected to absorb repeated attacks from critical-strike carries.",
    "from": [
      "wardens-mail",
      "giants-belt"
    ],
    "into": []
  },
  {
    "id": "riftmaker",
    "name": "Riftmaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/riftmaker.png",
    "stats": [
      "+350 Health",
      "+70 Ability Power",
      "+15 Ability Haste"
    ],
    "passive": "+70 Ability Power • +350 Health • +15 Ability Haste • UNIQUE - Void Corruption: While in combat with enemy champions, deal 2% bonus damage per second, up to 8%. At maximum strength, gain 10% (melee) / 6% (ranged) Omnivamp. • UNIQUE - Void Infusion: Gain Ability Power equal to 2% of your bonus Health.",
    "shortDescription": "AP, ramping damage and omnivamp",
    "bestFor": "AP bruisers, battlemages, and sustained-damage casters that remain in champion combat.",
    "from": [
      "haunting-guise",
      "fiendish-codex"
    ],
    "into": []
  },
  {
    "id": "rod-of-ages",
    "name": "Rod of Ages",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/rod-of-ages.png",
    "stats": [
      "+350 Health",
      "+50 Ability Power",
      "+400 Mana"
    ],
    "passive": "+50 Ability Power • +350 Health • +400 Mana • UNIQUE - Eternity: Restore mana equal to 20% of damage taken from champions. Restore health equal to 20% of mana spent, up to 25 per cast. • UNIQUE - Veteran: Every 45 seconds gain 20 Health, 40 Mana, and 4 Ability Power, stacking up to 10 times (maximum 200 Health, 400 Mana, 40 Ability Power).",
    "shortDescription": "AP and scaling",
    "bestFor": "Mana-hungry scaling mages and AP bruisers that value durability as much as immediate damage.",
    "from": [
      "blasting-wand",
      "catalyst-of-aeons"
    ],
    "into": []
  },
  {
    "id": "rylais-crystal-scepter",
    "name": "Rylai's Crystal Scepter",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/rylais-crystal-scepter.png",
    "stats": [
      "+350 Health",
      "+65 Ability Power"
    ],
    "passive": "+80 Ability Power • +350 Health • UNIQUE - Icy: Damaging active abilities slow enemies by 30% for 0.75 seconds.",
    "shortDescription": "AP and slow",
    "bestFor": "Damage-over-time mages, battlemages, and AP champions with persistent area effects.",
    "from": [
      "blasting-wand",
      "giants-belt",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "serpents-fang",
    "name": "Serpent's Fang",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/serpents-fang.png",
    "stats": [
      "+50 Attack Damage",
      "+10 Ability Haste",
      "+15 Armor Penetration"
    ],
    "passive": "Armor penetration: 15 • Shield Reaver: Dealing damage to an enemy champion reduces any shields they gain for 3s. Melee champions apply (10% of bonus Attack Damage + 40)% shield reduction, capped at 60%; while ranged champions apply (10% of bonus Attack Damage + 25)% shield reduction, capped at 45%. When you damage an enemy who is unaffected by Shield Reaver, all shields on them are reduced by the same values.",
    "shortDescription": "Lethality and shield break",
    "bestFor": "AD assassins, lethality fighters, and physical casters that apply damage before or during shield windows.",
    "from": [
      "caulfields-warhammer",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "spear-of-shojin",
    "name": "Spear of Shojin",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/spear-of-shojin.png",
    "stats": [
      "+450 Health",
      "+40 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "Unique - Dragonforce: Gain 20 Basic Ability Haste. • Unique - Focused Will: Dealing damage to monsters or enemies with abilities increases your champion’s ability and passive damage by 3% for 6s. (Stacks 4 times)",
    "shortDescription": "AD and ability haste",
    "bestFor": "AD casters, bruisers, and junglers with several damaging basic abilities and long combat patterns.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "staff-of-flowing-waters",
    "name": "Staff of Flowing Waters",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/staff-of-flowing-waters.png",
    "stats": [
      "+50 Ability Power",
      "+10 Ability Haste",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Rapids: Healing or shielding another allied champion grants both of you 40 Ability Power and 15 Ability Haste for 6 seconds.",
    "shortDescription": "Support AP item",
    "bestFor": "Enchanters supporting AP carries, ability-heavy teams, or multiple spellcasters.",
    "from": [
      "fiendish-codex",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "steraks-gage",
    "name": "Sterak's Gage",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/steraks-gage.png",
    "stats": [
      "+400 Health",
      "+20% Tenacity"
    ],
    "passive": "UNIQUE - STERAK'S FURY: Triggering LIFELINE increases size for 3 seconds. • UNIQUE - LIFELINE: If you would take damage that would reduce maximum Health below 35%, you first gain a shield that absorbs 75% of your bonus Health that decays over 3 seconds. (75 second cooldown) • Can only be purchased on melee champions.",
    "shortDescription": "AD and lifeline",
    "bestFor": "Melee juggernauts, divers, and bruisers with high base Attack Damage and several Health items.",
    "from": [
      "bf-sword",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "sundered-sky",
    "name": "Sundered Sky",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/sundered-sky.png",
    "stats": [
      "+40 Attack Damage",
      "+15 Ability Haste",
      "+350 Health"
    ],
    "passive": "Lightshield Strike - The first attack against an enemy champion Critically Strikes (6s cooldown per target), dealing 160% damage and restoring Health (equal to 125% of base Attack Damage + 5% of missing Health) to you.",
    "shortDescription": "AD and healing",
    "bestFor": "Bruisers, divers, and skirmishers that survive long enough to trigger Lightshield Strike on multiple targets.",
    "from": [
      "caulfields-warhammer",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "terminus",
    "name": "Terminus",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/terminus.png",
    "stats": [
      "+35 Attack Damage",
      "+35% Attack Speed"
    ],
    "passive": "Shadow: Basic attacks add 30 magic damage on hit. • Juxtaposition: Attacks alternate Light and Dark effects. Light grants 5-8 Armor and Magic Resistance per stack, based on level; Dark grants 10% Armor Penetration and Magic Penetration per stack. Each effect stacks up to 3 times.",
    "shortDescription": "AD and armor shred",
    "bestFor": "Hybrid and on-hit marksmen or duelists that deal meaningful physical and magic damage.",
    "from": [
      "hearthbound-axe",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "the-collector",
    "name": "The Collector",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/the-collector.png",
    "stats": [
      "+50 Attack Damage",
      "+25% Critical Strike Chance",
      "+10 Armor Penetration"
    ],
    "passive": "Death and Taxes: Your damage executes enemy champions left below 5% maximum Health. Each execution permanently raises the threshold by 0.1 percentage points and awards 25 additional gold.",
    "shortDescription": "AD and execute",
    "bestFor": "Snowballing marksmen, crit assassins, and physical carries with burst or damage-over-time that secures low-Health kills.",
    "from": [
      "noonquiver",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "thornmail",
    "name": "Thornmail",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2850,
    "iconUrl": "/wr-items/thornmail.png",
    "stats": [
      "+200 Health",
      "+75 Armor"
    ],
    "passive": "UNIQUE - THORNS: When struck by an attack, deal 20 + 6% Bonus Armor + 1% Bonus Health magic damage to the attacker. • UNIQUE - ENTWINE: Apply Grievous Wounds to enemy champions for 3s when struck by their attacks or when dealing damage to them.",
    "shortDescription": "Armor and anti-heal",
    "bestFor": "Tanks and durable frontliners that enemy basic attackers cannot simply ignore.",
    "from": [
      "bramble-vest",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "titanic-hydra",
    "name": "Titanic Hydra",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/titanic-hydra.png",
    "stats": [
      "+450 Health",
      "+40 Attack Damage"
    ],
    "passive": "UNIQUE - Cleave: Every 1.75 seconds, your next attack deals bonus physical damage equal to 25 + 3% bonus Health (also applies to turrets), creating a shockwave (550 range) that deals physical damage equal to 80 + 10% bonus Health to enemies behind the target. (Ranged champions deal 75% of the damage.)",
    "shortDescription": "Health and cleave",
    "bestFor": "Tanky fighters, juggernauts, and split pushers that already buy substantial Health.",
    "from": [
      "pickaxe",
      "jaurims-fist",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "winters-approach",
    "name": "Winter's Approach",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/winters-approach.png",
    "stats": [
      "+500 Health",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "Awe: Gain bonus Health equal to 15% maximum Mana and refund 15% of Mana spent. • Mana Charge: Basic attacks, spending Mana, or taking damage from champions, structures, or epic monsters grants 14 maximum Mana, up to 700. Triggers at most 3 times per 10 seconds. At full stacks, transform into Fimbulwinter. • Limited to one Tear of the Goddess item.",
    "shortDescription": "Tank and mana scaling",
    "bestFor": "Mana-hungry tanks and control frontliners that frequently cast, attack, or absorb champion damage.",
    "from": [
      "tear-of-the-goddess",
      "kindlegem",
      "giants-belt"
    ],
    "into": [
      "fimbulwinter"
    ]
  },
  {
    "id": "fimbulwinter",
    "name": "Fimbulwinter",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/fimbulwinter.png",
    "stats": [
      "+500 Health",
      "+15 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "Awe: Gain bonus Health equal to 15% maximum Mana and refund 15% of Mana spent. • Frozen Colossus: Impairing an enemy champion's movement grants a 3-second shield for 120 + 4.5% maximum Mana. The shield is 80% stronger with more than one enemy champion nearby. Ranged champions receive half the shielding. (8 second cooldown) • Transforms from Winter's Approach at 700 Mana Charge.",
    "shortDescription": "Upgraded Winter's Approach with the Frozen Colossus shield",
    "bestFor": "Fully stacked Winter's Approach users with reliable crowd control; ranged champions receive shields at half strength.",
    "from": [
      "winters-approach"
    ],
    "into": []
  },
  {
    "id": "wits-end",
    "name": "Wit's End",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/wits-end.png",
    "stats": [
      "+50% Attack Speed",
      "+45 Magic Resistance",
      "+20% Tenacity"
    ],
    "passive": "At Wit's End: Basic attacks add 40 magic damage on hit.",
    "shortDescription": "Attack speed and magic resist",
    "bestFor": "On-hit marksmen, attack-speed fighters, and hybrid duelists with constant basic-attack uptime.",
    "from": [
      "recurve-bow",
      "negatron-cloak",
      "dagger"
    ],
    "into": []
  },
  {
    "id": "deaths-dance",
    "name": "Death's Dance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/deaths-dance.png",
    "stats": [
      "+50 Attack Damage",
      "+45 Armor",
      "+15 Ability Haste"
    ],
    "passive": "Cauterize: Store 30% of incoming physical and magic damage, or 12% for ranged champions, then take the stored amount as true damage over 3 seconds. • Defy: When a champion dies within 3 seconds of taking your damage, clear the remaining stored damage and heal for 90% bonus Attack Damage over 2 seconds.",
    "shortDescription": "AD and damage delay",
    "bestFor": "Divers, skirmishers, and bruisers that commit deeply and chain kills or assists.",
    "from": [
      "pickaxe",
      "caulfields-warhammer",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "runaans-hurricane",
    "name": "Runaan's Hurricane",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/runaans-hurricane.png",
    "stats": [
      "+40% Attack Speed",
      "+25% Critical Strike Chance",
      "+4% Movement Speed"
    ],
    "passive": "Wind's Fury: Basic attacks fire bolts at 2 nearby enemies. Each bolt deals 55% Attack Damage as physical damage, can critically strike, and applies on-hit effects.",
    "shortDescription": "Attack speed and cleave",
    "bestFor": "Ranged on-hit and crit marksmen with useful attack modifiers and safe front-to-back positioning.",
    "from": [
      "zeal",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "yordle-trap",
    "name": "Yordle Trap",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/yordle-trap.png",
    "stats": [
      "+200 Health",
      "+20 Armor",
      "+15 Ability Haste",
      "+20 Magic Resistance"
    ],
    "passive": "Catcher: Slowing or immobilizing a champion empowers you for 8 seconds (melee) or 4 seconds (ranged), granting 20 Movement Speed. During the effect, you and nearby allies gain 30% Attack Speed (melee) or 20% (ranged). You receive 20 gold when an empowered ally, including yourself, gets a kill.",
    "shortDescription": "Crowd-control-triggered team Attack Speed",
    "bestFor": "Control tanks and supports with reliable slows or immobilization, paired with allies who attack during the buff.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "youmuus-ghostblade",
    "name": "Youmuu's Ghostblade",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/youmuus-ghostblade.png",
    "stats": [
      "+55 Attack Damage",
      "+15 Ability Haste",
      "+15 Armor Penetration",
      "+4% Movement Speed"
    ],
    "passive": "Momentum: After 3 seconds out of combat with enemy champions, gain 30 Movement Speed for melee champions or 20 for ranged champions.",
    "shortDescription": "Lethality and movement",
    "bestFor": "AD assassins, roaming physical mids, and aggressive junglers that benefit from out-of-combat movement rather than an Attack Speed proc.",
    "from": [
      "serrated-dirk",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "zekes-convergence",
    "name": "Zeke's Convergence",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/zekes-convergence.png",
    "stats": [
      "+300 Health",
      "+25 Armor",
      "+10 Ability Haste",
      "+25 Magic Resistance"
    ],
    "passive": "Converge: Gain 10 Ultimate Ability Haste. • Frostfire Tempest: Casting your ultimate deals 150 magic damage and slows nearby enemies by 30% over 5 seconds. If no enemy champion is nearby at cast time, activation waits until an enemy enters range or up to 5 seconds have passed.",
    "shortDescription": "Support tank item",
    "bestFor": "Engage tanks and ultimate-focused supports that benefit from mixed resistances and Ultimate Ability Haste.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "duskblade-of-draktharr",
    "name": "Duskblade of Draktharr",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/duskblade-of-draktharr.png",
    "stats": [
      "+55 Attack Damage",
      "+10 Ability Haste",
      "+18 Armor Penetration"
    ],
    "passive": "UNIQUE - RAZOR: +18 armor penetration • UNIQUE - NIGHTSTALKER: First basic attack against an enemy champion causes 60 - 160 bonus physical damage and slows enemies by 99% for 0.35 seconds. Cooldown will be refreshed when an enemy has been taken down.",
    "shortDescription": "Armor penetration and burst",
    "bestFor": "AD assassins and physical skirmishers that weave attacks into burst combos.",
    "from": [
      "serrated-dirk",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "harmonic-echo",
    "name": "Harmonic Echo",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/harmonic-echo.png",
    "stats": [
      "+200 Health",
      "+25 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Harmonic Echo: Healing or shielding an allied champion links 30% of the heal or 35% of the shield to the nearest eligible allied champion with the lowest percentage Health, excluding yourself. If no other ally is in range, the original recipient receives the additional healing or shielding.",
    "shortDescription": "Chain ally healing and shielding",
    "bestFor": "Enchanters with substantial heals or shields and allies who can remain within linking range.",
    "from": [
      "bandleglass-mirror",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "infinity-orb",
    "name": "Infinity Orb",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/infinity-orb.png",
    "stats": [
      "+110 Ability Power",
      "+15 Magic Penetration"
    ],
    "passive": "UNIQUE - Balance: +15 Magic Penetration. • UNIQUE - Inevitable Demise: Abilities and empowered attacks Critically Strike for 20% bonus damage against enemies below 40% Health.",
    "shortDescription": "AP and low-health damage",
    "bestFor": "AP assassins, burst mages, and aggressive magic-damage carries.",
    "from": [
      "hextech-alternator",
      "needlessly-large-rod"
    ],
    "into": []
  },
  {
    "id": "liandrys-torment",
    "name": "Liandry's Torment",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/liandrys-torment.png",
    "stats": [
      "+300 Health",
      "+60 Ability Power"
    ],
    "passive": "+60 Ability Power • +300 Health • UNIQUE Passive - Torment: Damaging abilities or empowered attacks deal 2% of the target's max Health as bonus magic damage each second, over 3 seconds. • UNIQUE Passive - Suffering: While in combat with enemy champions, gain 2% increased damage every second, up to 6%.",
    "shortDescription": "AP and burn damage",
    "bestFor": "Damage-over-time mages, battlemages, and AP casters with persistent area effects.",
    "from": [
      "fated-ashes",
      "haunting-guise"
    ],
    "into": []
  },
  {
    "id": "redemption",
    "name": "Redemption",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/redemption.png",
    "stats": [
      "+40 Ability Power",
      "+10 Ability Haste",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "UNIQUE Active - Salvation: Select a large area. After 2.5 seconds, call down a beam of light that heals allied champions for 150-350 Health (based on ally level) and burns enemy champions for true damage equal to 10% of their maximum Health. (60 second cooldown) • Can be activated while dead.",
    "shortDescription": "Active AoE heal and enemy true-damage burn",
    "bestFor": "Enchanters and utility supports that already provide teamwide protection and can aim the delayed effect well.",
    "from": [
      "fiendish-codex",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "seryldas-grudge",
    "name": "Serylda's Grudge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/seryldas-grudge.png",
    "stats": [
      "+50 Attack Damage",
      "+15 Ability Haste",
      "+35% Armor Penetration"
    ],
    "passive": "Icy: Damaging active abilities and empowered attacks slow enemies below 60% Health by 30% for 1 second.",
    "shortDescription": "AD and slow",
    "bestFor": "Physical poke champions, assassins, and ability-based carries rather than pure basic-attack marksmen.",
    "from": [
      "caulfields-warhammer",
      "last-whisper"
    ],
    "into": []
  },
  {
    "id": "sunfire-aegis",
    "name": "Sunfire Aegis",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/sunfire-aegis.png",
    "stats": [
      "+350 Health",
      "+40 Armor",
      "+15 Ability Haste"
    ],
    "passive": "Immolate: In combat, deal 20 + 1.5% bonus Health magic damage each second to nearby enemies. Damage is increased to 175%-250% against minions and 130% against monsters.",
    "shortDescription": "Tank and burn damage",
    "bestFor": "Melee frontliners and tank junglers with reliable proximity to targets and bonus Health to scale Immolate.",
    "from": [
      "bamis-cinder",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "mejais-soulstealer",
    "name": "Mejai's Soulstealer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 1800,
    "iconUrl": "/wr-items/mejais-soulstealer.png",
    "stats": [
      "+70 Health",
      "+25 Ability Power"
    ],
    "passive": "Glory: Gain Glory stacks when engaging in taking down enemy champions, up to a maximum of 30 stacks. Lose 10 stacks on Death. Melee champions gain 3 stacks for each champion kill and 2 stacks for each assist. Ranged champions gain 4 stacks for each champion kill and 2 stacks for each assist. • Fear: Gain 5 Ability Power for each stack of Glory, and 10% bonus movement speed once you reach at least 10 stacks of Glory.",
    "shortDescription": "AP and scaling",
    "bestFor": "Safe AP assassins, long-range mages, and roaming AP champions with strong escape tools.",
    "from": [
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "hollow-radiance",
    "name": "Hollow Radiance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/hollow-radiance.png",
    "stats": [
      "+400 Health",
      "+40 Magic Resistance",
      "+15 Ability Haste"
    ],
    "passive": "IMMOLATE: While in combat, deal Magic Damage equal to (20 ~ 30 + 1% Bonus Health) per second for 5s. Deals 125% Damage against monsters and 200% Damage against minions. • DESOLATE: Killing a neutral monster or an enemy deals Magic Damage equal to (30 + 2% Bonus Health) in an area around them.",
    "shortDescription": "Defense and burn damage",
    "bestFor": "Tanks and juggernauts facing magic damage while also needing faster side-wave or camp clearing.",
    "from": [
      "bamis-cinder",
      "negatron-cloak"
    ],
    "into": []
  },
  {
    "id": "unending-despair",
    "name": "Unending Despair",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/unending-despair.png",
    "stats": [
      "+300 Health",
      "+40 Armor",
      "+40 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "ANGUISH: While in combat with champions, every 4 seconds deal magic damage equal to 3% of your maximum Health to nearby enemy champions, and heal yourself for 250% of the damage dealt, Anguish is not affected by item Ability Haste.",
    "shortDescription": "Defense and sustain",
    "bestFor": "Tanks and juggernauts designed to stand in the middle of long teamfights.",
    "from": [
      "chain-vest",
      "negatron-cloak",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "lord-dominiks-regard",
    "name": "Lord Dominik's Regard",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/lord-dominiks-regard.png",
    "stats": [
      "+35 Attack Damage",
      "+25% Critical Strike Chance",
      "+35% Armor Penetration"
    ],
    "passive": "PASSIVE - GIANT SLAYER: Deal bonus damage based on the enemy champion's bonus Health, up to 12% bonus damage when the enemy champion has 1200 bonus Health.",
    "shortDescription": "AD and armor penetration",
    "bestFor": "Critical-strike marksmen and ranged physical carries focused on front-to-back damage.",
    "from": [
      "last-whisper",
      "noonquiver"
    ],
    "into": []
  },
  {
    "id": "guinsoos-rageblade",
    "name": "Guinsoo's Rageblade",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/guinsoos-rageblade.png",
    "stats": [
      "+25% Attack Speed",
      "+30 Ability Power",
      "+35 Attack Damage"
    ],
    "passive": "Wrath: Basic attacks add 30 magic damage on hit. • Seething Strike: Basic attacks grant 8% Attack Speed per stack, up to 4 stacks. At full stacks, every third attack applies on-hit effects one additional time.",
    "shortDescription": "Hybrid on-hit damage and repeated on-hit triggers",
    "bestFor": "Hybrid on-hit marksmen and duelists with powerful attack-triggered effects.",
    "from": [
      "pickaxe",
      "recurve-bow",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "radiant-virtue",
    "name": "Radiant Virtue",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/radiant-virtue.png",
    "stats": [
      "+300 Health",
      "+30 Armor",
      "+10 Ability Haste",
      "+30 Magic Resistance"
    ],
    "passive": "Guiding Light: Upon Casting your ultimate ability, you Transcend, increasing your Max Health by 10% for 6s. While Transcended, you and allied champions within 1200 units of you heal for 2.5% of your max Health per second over the duration (60s Cooldown). ( Heals reduced by 50% for ranged champions)",
    "shortDescription": "Support durability",
    "bestFor": "Engage tanks and utility frontliners with reliable fight-starting ultimates.",
    "from": [
      "giants-belt",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "knights-vow",
    "name": "Knight's Vow",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/knights-vow.png",
    "stats": [
      "+40 Armor",
      "+200 Health",
      "+10 Ability Haste"
    ],
    "passive": "SACRIFICE: When your Worthy ally is nearby, 12% of the damage they take is redirected to you, and you are healed for 10% of the damage they deal to champions. • PLEDGE: When you buy the item, you can designate an ally champion who is Worthy. (You can re-designate another champion by selling and repurchasing the item)",
    "shortDescription": "Support protection",
    "bestFor": "Tank supports and protective frontliners with enough durability to absorb redirected damage.",
    "from": [
      "chain-vest",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "kraken-slayer",
    "name": "Kraken Slayer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/kraken-slayer.png",
    "stats": [
      "+45 Attack Damage",
      "+35% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Bring It Down: Every third basic attack adds 150-210 physical damage for melee champions or 120-168 for ranged champions, scaling with level. Each 1% of the target's missing Health increases this damage by 0.75%, up to 75% bonus damage.",
    "shortDescription": "Attack speed and true damage",
    "bestFor": "Attack-speed marksmen and basic-attack duelists with uninterrupted target access.",
    "from": [
      "hearthbound-axe",
      "recurve-bow",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "abyssal-mask",
    "name": "Abyssal Mask",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/abyssal-mask.png",
    "stats": [
      "+350 Health",
      "+45 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "Unmake: Enemy champions within 6.5 meters take 12% increased magic damage.",
    "shortDescription": "Magic resistance and nearby magic-damage amplification",
    "bestFor": "Tank supports and frontliners that remain near the targets their magic-damage teammates are attacking.",
    "from": [
      "kindlegem",
      "negatron-cloak"
    ],
    "into": []
  },
  {
    "id": "overlords-bloodmail",
    "name": "Overlord's Bloodmail",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/overlords-bloodmail.png",
    "stats": [
      "+30 Attack Damage",
      "+450 Health"
    ],
    "passive": "TYRANNY: Gain Attack Damage equal to 2.5% of your bonus Health. • RETRIBUTION: Gain up to 9% increased Attack Damage based on your missing Health. Reaches the maximum value when below 30% Health.",
    "shortDescription": "Health and attack damage",
    "bestFor": "Health-heavy juggernauts and bruisers that continue fighting below 30% Health.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "experimental-hexplate",
    "name": "Experimental Hexplate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/experimental-hexplate.png",
    "stats": [
      "+400 Health",
      "+35 Attack Damage",
      "+20% Attack Speed"
    ],
    "passive": "HEXCHARGED: Gain 20 Ultimate Ability Haste. • OVERDRIVE: After casting the ultimate ability, gain 40% (20% for ranged) Attack Speed and 20% (10% for ranged) Move Speed for 8 seconds. (30 second cooldown)",
    "shortDescription": "Attack speed and ultimate-focused DPS",
    "bestFor": "Ultimate-reliant fighters and carries that basic-attack repeatedly after using their ultimate.",
    "from": [
      "dagger",
      "jaurims-fist",
      "phage"
    ],
    "into": []
  },
  {
    "id": "stridebreaker",
    "name": "Stridebreaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/stridebreaker.png",
    "stats": [
      "+40 Attack Damage",
      "+400 Health",
      "+25% Attack Speed"
    ],
    "passive": "UNIQUE Active - Breaking Wave: Dash a short distance, dealing physical damage equal to 100% AD and slowing enemies by 40% for 3 seconds. (25 second cooldown) • UNIQUE Passive - Stride: Dealing physical damage grants 20 Move Speed for 2 seconds.",
    "shortDescription": "Juggernaut bruiser item with a dash",
    "bestFor": "Melee bruisers and juggernauts whose main weakness is reaching or sticking to mobile carries.",
    "from": [
      "phage",
      "jaurims-fist",
      "dagger"
    ],
    "into": []
  },
  {
    "id": "goredrinker",
    "name": "Goredrinker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/goredrinker.png",
    "stats": [
      "+45 Attack Damage",
      "+400 Health",
      "+15 Ability Haste",
      "+8% Omnivamp"
    ],
    "passive": "UNIQUE Active - Thirsting Slash: Deal physical damage equal to 175% AD to nearby enemies, healing for 20% AD plus 10% missing Health for each enemy hit. (12 second cooldown)",
    "shortDescription": "Fighter sustain item with AoE healing",
    "bestFor": "Divers, bruisers, and juggernauts with the durability to remain surrounded while the active becomes valuable.",
    "from": [
      "phage",
      "jaurims-fist",
      "ring-of-revelation"
    ],
    "into": []
  },
  {
    "id": "mercurial-scimitar",
    "name": "Mercurial Scimitar",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/mercurial-scimitar.png",
    "stats": [
      "+45 Attack Damage",
      "+40 Magic Resistance",
      "+12% Lifesteal"
    ],
    "passive": "UNIQUE Active - Quicksilver: Remove all crowd-control effects and gain control immunity for 0.25 seconds, then gain 30% Tenacity and 30% Slow Resistance for 1.5 seconds. (60 second cooldown)",
    "shortDescription": "AD cleanse item",
    "bestFor": "Marksmen and AD fighters that can immediately resume attacking after cleansing.",
    "from": [
      "quicksilver-sash",
      "vampiric-scepter",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "galeforce",
    "name": "Galeforce",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/galeforce.png",
    "stats": [
      "+60 Attack Damage",
      "+25% Critical Strike Chance",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Active - Gale Volley: Dash in a chosen direction and fire 3 projectiles at the lowest-Health nearby enemy, each dealing 40-125 (based on level) plus 35% bonus AD physical damage. (60 second cooldown)",
    "shortDescription": "Crit marksman mobility item",
    "bestFor": "Immobile or short-range crit carries that can convert better positioning into a kill or survival.",
    "from": [
      "pickaxe",
      "noonquiver",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "hextech-rocketbelt",
    "name": "Hextech Rocketbelt",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/hextech-rocketbelt.png",
    "stats": [
      "+70 Ability Power",
      "+300 Health",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Active - Rocket Dash: Dash in a target direction and fire 7 magic missiles, each dealing 110 (+15% AP) magic damage. Missiles after the first to hit the same target or monster deal 10% damage. (30 second cooldown)",
    "shortDescription": "AP engage item with a dash",
    "bestFor": "AP assassins, engage mages, and short-range AP divers.",
    "from": [
      "hextech-alternator",
      "kindlegem",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "zhonyas-hourglass",
    "name": "Zhonya's Hourglass",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/zhonyas-hourglass.png",
    "stats": [
      "+110 Ability Power",
      "+40 Armor"
    ],
    "passive": "UNIQUE Active - Stasis: Become untargetable and immune to all damage for 2.5 seconds, but cannot move, attack, cast abilities, or use items. (90 second cooldown)",
    "shortDescription": "AP anti-burst item with Stasis",
    "bestFor": "Mages, AP assassins, and divers that can create value before becoming untargetable.",
    "from": [
      "needlessly-large-rod",
      "seekers-armguard"
    ],
    "into": []
  },
  {
    "id": "gargoyle-stoneplate",
    "name": "Gargoyle Stoneplate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/gargoyle-stoneplate.png",
    "stats": [
      "+45 Armor",
      "+45 Magic Resistance",
      "+200 Health",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE Active - Gargoyle: Gain a shield equal to 100 + 90% bonus Health that decays over 2.5 seconds.",
    "shortDescription": "Tank shielding item",
    "bestFor": "Engage tanks and Health-stacking supports that initiate in the center of the enemy team.",
    "from": [
      "chain-vest",
      "negatron-cloak",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "blackfire-torch",
    "name": "Blackfire Torch",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/blackfire-torch.png",
    "stats": [
      "+80 Ability Power",
      "+500 Mana",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Black Flame: Damaging abilities deal 20 (+2% AP) magic damage per second for 3 seconds (40 (+2% AP) per second against monsters). • UNIQUE Passive - Dark Flame: Gain 4% AP for every enemy champion, epic monster, or large monster affected by Black Flame.",
    "shortDescription": "Burn-damage mage item",
    "bestFor": "High-frequency mages, damage-over-time casters, and AP junglers with repeated area damage.",
    "from": [
      "lost-chapter",
      "fated-ashes"
    ],
    "into": []
  },
  {
    "id": "void-staff",
    "name": "Void Staff",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/void-staff.png",
    "stats": [
      "+95 Ability Power",
      "+40% Magic Penetration"
    ],
    "passive": "UNIQUE - Dissolve: +40% Magic Penetration.",
    "shortDescription": "Percent magic penetration item",
    "bestFor": "AP carries and mages responsible for damaging MR-stacking frontliners.",
    "from": [
      "needlessly-large-rod",
      "void-amethyst"
    ],
    "into": []
  },
  {
    "id": "cryptbloom",
    "name": "Cryptbloom",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/cryptbloom.png",
    "stats": [
      "+75 Ability Power",
      "+30% Magic Penetration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Life from Death: When an enemy champion dies within 3 seconds of taking damage from you, create a nova at their location that heals nearby allied champions for 100 (+20% AP) Health. (60 second cooldown)",
    "shortDescription": "Magic penetration and haste item",
    "bestFor": "Utility mages, frequent casters, and AP champions fighting alongside grouped teammates.",
    "from": [
      "fiendish-codex",
      "void-amethyst",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "bloodletters-curse",
    "name": "Bloodletter's Curse",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/bloodletters-curse.png",
    "stats": [
      "+65 Ability Power",
      "+350 Health",
      "+15 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Wicked Decay: Dealing magic damage with abilities or passives reduces the target's Magic Resistance by 7.5% for 6 seconds, stacking up to a maximum of 30% reduction.",
    "shortDescription": "Magic resist shred item",
    "bestFor": "Burn mages, battlemages, and AP champions with persistent multi-hit or area effects.",
    "from": [
      "haunting-guise",
      "fiendish-codex"
    ],
    "into": []
  },
  {
    "id": "banshees-veil",
    "name": "Banshee's Veil",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/banshees-veil.png",
    "stats": [
      "+105 Ability Power",
      "+40 Magic Resistance"
    ],
    "passive": "UNIQUE Passive - Nullify: Grants a spell shield that blocks the next enemy ability. (30 second cooldown)",
    "shortDescription": "AP anti-burst spell shield",
    "bestFor": "Mages and AP assassins that need protection while positioning or entering a fight.",
    "from": [
      "verdant-barrier",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "dusk-and-dawn",
    "name": "Dusk and Dawn",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/dusk-and-dawn.png",
    "stats": [
      "+60 Ability Power",
      "+300 Health",
      "+20 Ability Haste",
      "+20% Attack Speed"
    ],
    "passive": "Spellblade: After casting an ability, your next attack adds magic damage equal to 75% base Attack Damage + 10% Ability Power and heals you for 10% Ability Power + 3% bonus Health. A short time later, apply an extra on-hit effect. (1.5 second cooldown) Damage to structures is reduced.",
    "shortDescription": "Hybrid spellblade item",
    "bestFor": "Close-range AP duelists and hybrid casters with low-cooldown abilities and meaningful on-hit effects.",
    "from": [
      "blasting-wand",
      "sheen",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "stormsurge",
    "name": "Stormsurge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/stormsurge.png",
    "stats": [
      "+90 Ability Power",
      "+15 Magic Penetration",
      "+6% Movement Speed"
    ],
    "passive": "UNIQUE Passive - Stormraider: Dealing 25% of a champion's max Health in damage within 2.5 seconds applies Squall to them and grants you 25% Movement Speed for 2.5 seconds. (25 second cooldown) • UNIQUE Passive - Squall: After 2 seconds, strike the target with lightning for 125 (+10% AP) magic damage. If the target dies before Squall triggers, it deals the same damage to nearby enemies and grants you 25 gold.",
    "shortDescription": "Burst mage tempo item",
    "bestFor": "AP assassins and burst mages with fast, reliable combos.",
    "from": [
      "aether-wisp",
      "hextech-alternator"
    ],
    "into": []
  },
  {
    "id": "shurelyas-battlesong",
    "name": "Shurelya's Battlesong",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/shurelyas-battlesong.png",
    "stats": [
      "+35 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Active - Inspiring Speech: Grant nearby allied champions 30% Movement Speed for 4 seconds. (60 second cooldown)",
    "shortDescription": "Support speed-up item",
    "bestFor": "Enchanters and utility supports that group with teammates and can time the active around a clear call.",
    "from": [
      "bandleglass-mirror",
      "aether-wisp"
    ],
    "into": []
  },
  {
    "id": "locket-of-the-iron-solari",
    "name": "Locket of the Iron Solari",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/locket-of-the-iron-solari.png",
    "stats": [
      "+300 Health",
      "+30 Armor",
      "+30 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE Active - Locket: Grant yourself and nearby allied champions a shield that absorbs 250-370 damage for 2.5 seconds. If a target has received this shield within the last 20 seconds, its value is halved. (60 second cooldown)",
    "shortDescription": "Team burst-shield item",
    "bestFor": "Tank supports and frontliners that can stand near their team when the burst lands.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "mikaels-blessing",
    "name": "Mikael's Blessing",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/mikaels-blessing.png",
    "stats": [
      "+300 Health",
      "+15 Ability Haste",
      "+9% Heal and Shield Power"
    ],
    "passive": "+50% Base Mana Regeneration • UNIQUE Active - Cleanse: Remove all crowd control effects from an allied champion and make them immune to all crowd control except suppression and airborne effects for 0.2 seconds. Also heals the target for 150-250 Health. (75 second cooldown)",
    "shortDescription": "Support anti-crowd-control item",
    "bestFor": "Enchanters and backline supports that can watch a priority ally and react without being controlled themselves.",
    "from": [
      "forbidden-idol",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "pickaxe",
    "name": "Pickaxe",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/pickaxe.png",
    "stats": [
      "+20 Attack Damage"
    ],
    "passive": "Attack damage component",
    "shortDescription": "Attack damage component",
    "bestFor": "Marksmen and fighters building recipes such as Hexoptics C44, Infinity Edge, or Death's Dance.",
    "from": [
      "long-sword"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "infinity-edge",
      "titanic-hydra",
      "deaths-dance",
      "guinsoos-rageblade",
      "galeforce",
      "hexoptics-c44",
      "statikk-shiv"
    ]
  },
  {
    "id": "hexoptics-c44",
    "name": "Hexoptics C44",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/hexoptics-c44.png",
    "stats": [
      "+55 Attack Damage",
      "+25% Critical Strike Chance"
    ],
    "passive": "Magnification: Basic attacks gain up to 10% damage with distance from the target, reaching the full bonus at 550 units. • Arcane Aim: An enemy champion dying within 3 seconds of your damage grants 100 Attack Range for 8 seconds.",
    "shortDescription": "Distance-based crit damage and takedown range",
    "bestFor": "Long-range crit marksmen such as Caitlyn and Jinx who can use both distance-based damage and temporary range after a kill or assist.",
    "from": [
      "pickaxe",
      "noonquiver",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "yun-tal-wildarrows",
    "name": "Yun Tal Wildarrows",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/yun-tal-wildarrows.png",
    "stats": [
      "+50 Attack Damage",
      "+35% Attack Speed"
    ],
    "passive": "Practice Makes Perfect: Each basic attack permanently adds 0.4% Critical Strike Chance for melee champions or 0.2% for ranged champions, capped at 25%. The item starts with no Critical Strike Chance. • Flurry: Attacking a champion grants 35% Attack Speed for 6 seconds (25 second cooldown). Basic attacks reduce the cooldown by 1 second, or 2 seconds when they crit.",
    "shortDescription": "Stacking critical chance and attack speed",
    "bestFor": "Basic-attack crit carries that can farm safely and repeatedly trigger Flurry in champion fights.",
    "from": [
      "kircheis-shard",
      "bf-sword"
    ],
    "into": []
  },
  {
    "id": "stormrazor",
    "name": "Stormrazor",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/stormrazor.png",
    "stats": [
      "+50 Attack Damage",
      "+25% Critical Strike Chance",
      "+20% Attack Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Bolt: The Energized attack adds 100 magic damage and grants 35% Movement Speed for 1.5 seconds.",
    "shortDescription": "Energized damage and movement burst",
    "bestFor": "Marksmen who move between heavy attacks and want AD, crit, and Attack Speed together.",
    "from": [
      "kircheis-shard",
      "bf-sword",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "rapid-firecannon",
    "name": "Rapid Firecannon",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/rapid-firecannon.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Sharpshooter: The Energized attack adds 80 magic damage and gains 35% Attack Range, capped at 150 additional range.",
    "shortDescription": "Extra range on Energized attacks",
    "bestFor": "Crit carries and empowered-attack champions such as Jhin, Caitlyn, or Twisted Fate.",
    "from": [
      "kircheis-shard",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "fiendhunter-bolts",
    "name": "Fiendhunter Bolts",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/fiendhunter-bolts.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+45% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Night Vigil: Gain 20 Ultimate Ability Haste. • Opening Barrage: For 8 seconds after casting your ultimate, your next 3 attacks gain 50% Attack Speed and guaranteed critical strikes at 85% of normal critical damage. An attack that would already crit instead gains 17.5% bonus true damage. (45 second cooldown)",
    "shortDescription": "Ultimate haste and a three-attack burst",
    "bestFor": "Ultimate-focused carries such as Twitch, Zeri, and Yunara that can immediately attack after casting.",
    "from": [
      "zeal",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "statikk-shiv",
    "name": "Statikk Shiv",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/statikk-shiv.png",
    "stats": [
      "+40 Attack Damage",
      "+40 Ability Power",
      "+30% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Electrospark: The Energized attack chains lightning to 3/4/5/6 additional targets at levels 1/5/9/13. Lightning deals 60 magic damage, or 90 against minions and monsters, and applies on-hit effects to secondary targets. • ElectroShock: Basic attacks generate 7 additional Energized stacks.",
    "shortDescription": "Chain lightning that spreads on-hit effects",
    "bestFor": "Hybrid and on-hit attackers such as Kai'Sa and Varus, whose kits can use its Attack Damage, Ability Power, and Attack Speed.",
    "from": [
      "pickaxe",
      "aether-wisp",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "bandleglass-mirror",
    "name": "Bandleglass Mirror",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/bandleglass-mirror.png",
    "stats": [
      "+20 Ability Power",
      "+50% Base Mana Regeneration",
      "+10 Ability Haste"
    ],
    "passive": "Ability power, haste, and mana regeneration component",
    "shortDescription": "Ability power, haste, and mana regeneration component",
    "bestFor": "Enchanters and utility mages building Echoes of Helia, Harmonic Echo, Imperial Mandate, or Shurelya's Battlesong.",
    "from": [
      "amplifying-tome",
      "ring-of-revelation"
    ],
    "into": [
      "imperial-mandate",
      "harmonic-echo",
      "shurelyas-battlesong",
      "echoes-of-helia"
    ]
  },
  {
    "id": "whispering-circlet",
    "name": "Whispering Circlet",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/whispering-circlet.png",
    "stats": [
      "+200 Health",
      "+500 Mana",
      "+50% Base Mana Regeneration",
      "+6% Heal and Shield Power"
    ],
    "passive": "Harmony: Gain Heal and Shield Power equal to 0.25% maximum Mana and refund 25% of Mana spent. • Mana Charge: Spending Mana grants 14 maximum Mana, up to 700, with up to 2 triggers per 10 seconds. At full stacks, transform into Diadem of Songs. • Limited to one Tear of the Goddess item.",
    "shortDescription": "Mana-stacking heal and shield power",
    "bestFor": "Mana-intensive enchanters who heal or shield allies and can stack Tear early.",
    "from": [
      "tear-of-the-goddess",
      "forbidden-idol",
      "ruby-crystal"
    ],
    "into": [
      "diadem-of-songs"
    ]
  },
  {
    "id": "diadem-of-songs",
    "name": "Diadem of Songs",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/diadem-of-songs.png",
    "stats": [
      "+200 Health",
      "+1200 Mana",
      "+50% Base Mana Regeneration",
      "+6% Heal and Shield Power"
    ],
    "passive": "Harmony: Gain Heal and Shield Power equal to 0.25% maximum Mana and refund 25% of Mana spent. • Diadem: While you, or an ally you healed or shielded in the last 3 seconds, are in combat, heal the nearby allied champion with the lowest Health within 800 units each second for 0.8% of your maximum Mana. • Transforms from Whispering Circlet at 700 Mana Charge.",
export interface WildRiftCatalogItem {
  id: string;
  name: string;
  category: 'completed' | 'boots' | 'basic' | string;
  tier: 'upgraded' | 'basic' | string;
  gold: number;
  iconUrl: string;
  stats: string[];
  passive: string;
  shortDescription: string;
  bestFor: string;
  from: string[];
  into: string[];
}

export const WILD_RIFT_ALL_ITEMS: WildRiftCatalogItem[] = [
  {
    "id": "brawlers-gloves",
    "name": "Brawler's Gloves",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/brawlers-gloves.png",
    "stats": [
      "+10% Critical Strike Chance"
    ],
    "passive": "Basic critical strike chance",
    "shortDescription": "Basic critical strike chance",
    "bestFor": "Critical-strike marksmen and melee carries whose basic attacks scale with crit.",
    "from": [],
    "into": [
      "noonquiver",
      "zeal",
      "infinity-edge",
      "essence-reaver",
      "mortal-reminder",
      "stormrazor",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "amplifying-tome",
    "name": "Amplifying Tome",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/amplifying-tome.png",
    "stats": [
      "+20 Ability Power"
    ],
    "passive": "Basic ability power",
    "shortDescription": "Basic ability power",
    "bestFor": "Mages, enchanters, AP assassins, and AP bruisers building toward an established core item.",
    "from": [],
    "into": [
      "aether-wisp",
      "blasting-wand",
      "fiendish-codex",
      "haunting-guise",
      "hextech-alternator",
      "lost-chapter",
      "needlessly-large-rod",
      "oblivion-orb",
      "seekers-armguard",
      "void-amethyst",
      "fated-ashes",
      "verdant-barrier",
      "boots-of-mana",
      "horizon-focus",
      "lich-bane",
      "morellonomicon",
      "rylais-crystal-scepter",
      "mejais-soulstealer",
      "guinsoos-rageblade",
      "hextech-rocketbelt",
      "cryptbloom",
      "bandleglass-mirror"
    ]
  },
  {
    "id": "long-sword",
    "name": "Long Sword",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/long-sword.png",
    "stats": [
      "+12 Attack Damage"
    ],
    "passive": "Basic attack damage",
    "shortDescription": "Basic attack damage",
    "bestFor": "AD assassins, fighters, marksmen, and physical-damage junglers.",
    "from": [],
    "into": [
      "last-whisper",
      "bf-sword",
      "caulfields-warhammer",
      "executioners-calling",
      "hexdrinker",
      "jaurims-fist",
      "noonquiver",
      "phage",
      "serrated-dirk",
      "vampiric-scepter",
      "hearthbound-axe",
      "black-cleaver",
      "edge-of-night",
      "manamune",
      "kraken-slayer",
      "mercurial-scimitar",
      "galeforce",
      "pickaxe",
      "hexoptics-c44",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "cloth-armor",
    "name": "Cloth Armor",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/cloth-armor.png",
    "stats": [
      "+20 Armor"
    ],
    "passive": "Basic armor",
    "shortDescription": "Basic armor",
    "bestFor": "Any champion needing a cheap defensive stopgap, particularly tanks, bruisers, and vulnerable carries.",
    "from": [],
    "into": [
      "bramble-vest",
      "chain-vest",
      "glacial-shroud",
      "seekers-armguard",
      "wardens-mail",
      "yordle-trap",
      "zekes-convergence",
      "radiant-virtue",
      "locket-of-the-iron-solari"
    ]
  },
  {
    "id": "ruby-crystal",
    "name": "Ruby Crystal",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/ruby-crystal.png",
    "stats": [
      "+150 Health"
    ],
    "passive": "Basic health",
    "shortDescription": "Basic health",
    "bestFor": "Tanks, bruisers, engage supports, and health-scaling champions.",
    "from": [],
    "into": [
      "bamis-cinder",
      "catalyst-of-aeons",
      "giants-belt",
      "haunting-guise",
      "jaurims-fist",
      "kindlegem",
      "winged-moonplate",
      "mercurys-treads",
      "plated-steelcaps",
      "dead-mans-plate",
      "heartsteel",
      "oceanids-trident",
      "titanic-hydra",
      "unending-despair",
      "gargoyle-stoneplate",
      "whispering-circlet"
    ]
  },
  {
    "id": "dagger",
    "name": "Dagger",
    "category": "basic",
    "tier": "basic",
    "gold": 400,
    "iconUrl": "/wr-items/dagger.png",
    "stats": [
      "+12% Attack Speed"
    ],
    "passive": "Basic attack speed",
    "shortDescription": "Basic attack speed",
    "bestFor": "Auto-attack marksmen, on-hit carries, and fighters with attack-speed interactions.",
    "from": [],
    "into": [
      "kircheis-shard",
      "recurve-bow",
      "zeal",
      "hearthbound-axe",
      "berserkers-greaves",
      "navori-quickblades",
      "phantom-dancer",
      "wits-end",
      "experimental-hexplate",
      "stridebreaker"
    ]
  },
  {
    "id": "last-whisper",
    "name": "Last Whisper",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/last-whisper.png",
    "stats": [
      "+15% Armor Penetration",
      "+15 Attack Damage"
    ],
    "passive": "Armor penetration",
    "shortDescription": "Armor penetration",
    "bestFor": "Physical marksmen, AD casters, and other carries whose damage must reach armored frontliners.",
    "from": [
      "long-sword"
    ],
    "into": [
      "mortal-reminder",
      "seryldas-grudge",
      "lord-dominiks-regard"
    ]
  },
  {
    "id": "null-magic-mantle",
    "name": "Null-Magic Mantle",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/null-magic-mantle.png",
    "stats": [
      "+20 Magic Resistance"
    ],
    "passive": "Basic magic resist",
    "shortDescription": "Basic magic resist",
    "bestFor": "Any role needing cheap Magic Resistance, especially frontliners and carries facing an AP lane or fed mage.",
    "from": [],
    "into": [
      "hexdrinker",
      "negatron-cloak",
      "spectres-cowl",
      "quicksilver-sash",
      "verdant-barrier",
      "yordle-trap",
      "zekes-convergence",
      "radiant-virtue",
      "locket-of-the-iron-solari"
    ]
  },
  {
    "id": "relic-shield",
    "name": "Relic Shield",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/relic-shield.png",
    "stats": [
      "+125 Health"
    ],
    "passive": "Support tank item",
    "shortDescription": "Support tank item",
    "bestFor": "Tank, engage, and guardian supports that can walk up to the minion wave safely.",
    "from": [],
    "into": [
      "bulwark-of-the-mountain"
    ]
  },
  {
    "id": "ring-of-revelation",
    "name": "Ring of Revelation",
    "category": "basic",
    "tier": "basic",
    "gold": 300,
    "iconUrl": "/wr-items/ring-of-revelation.png",
    "stats": [
      "+5 Ability Haste"
    ],
    "passive": "Support AP item",
    "shortDescription": "Support AP item",
    "bestFor": "AP mage supports and aggressive enchanters that can trigger the support-income pattern consistently.",
    "from": [],
    "into": [
      "bamis-cinder",
      "lost-chapter",
      "sheen",
      "ionian-boots-of-lucidity",
      "goredrinker",
      "bandleglass-mirror"
    ]
  },
  {
    "id": "spectral-sickle",
    "name": "Spectral Sickle",
    "category": "basic",
    "tier": "basic",
    "gold": 500,
    "iconUrl": "/wr-items/spectral-sickle.png",
    "stats": [
      "+10 Attack Damage"
    ],
    "passive": "Support damage item",
    "shortDescription": "Support damage item",
    "bestFor": "Poke supports, aggressive enchanters, and damage-oriented supports.",
    "from": [],
    "into": [
      "black-mist-scythe"
    ]
  },
  {
    "id": "aether-wisp",
    "name": "Aether Wisp",
    "category": "basic",
    "tier": "basic",
    "gold": 950,
    "iconUrl": "/wr-items/aether-wisp.png",
    "stats": [
      "+35 Ability Power",
      "+4% Movement Speed"
    ],
    "passive": "AP and movement speed",
    "shortDescription": "AP and movement speed",
    "bestFor": "Mobile mages, roaming AP assassins, and enchanters that value map movement.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "ardent-censer",
      "cosmic-drive",
      "lich-bane",
      "stormsurge",
      "shurelyas-battlesong",
      "statikk-shiv"
    ]
  },
  {
    "id": "bf-sword",
    "name": "B.F. Sword",
    "category": "basic",
    "tier": "basic",
    "gold": 1500,
    "iconUrl": "/wr-items/bf-sword.png",
    "stats": [
      "+40 Attack Damage"
    ],
    "passive": "High attack damage",
    "shortDescription": "High attack damage",
    "bestFor": "Marksmen and other high-AD carries building critical-strike or heavy-damage items.",
    "from": [
      "long-sword",
      "long-sword"
    ],
    "into": [
      "bloodthirster",
      "infinity-edge",
      "guardian-angel",
      "steraks-gage",
      "yun-tal-wildarrows",
      "stormrazor"
    ]
  },
  {
    "id": "bamis-cinder",
    "name": "Bami's Cinder",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/bamis-cinder.png",
    "stats": [
      "+250 Health",
      "+5 Ability Haste"
    ],
    "passive": "Health and burn damage",
    "shortDescription": "Health and burn damage",
    "bestFor": "Tank junglers and melee frontliners that remain close to enemies and minions.",
    "from": [
      "ruby-crystal",
      "ring-of-revelation"
    ],
    "into": [
      "sunfire-aegis",
      "hollow-radiance"
    ]
  },
  {
    "id": "blasting-wand",
    "name": "Blasting Wand",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/blasting-wand.png",
    "stats": [
      "+40 Ability Power"
    ],
    "passive": "High ability power",
    "shortDescription": "High ability power",
    "bestFor": "Burst mages, AP assassins, and AP champions with strong ratios.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "imperial-mandate",
      "malignance",
      "nashors-tooth",
      "oceanids-trident",
      "rod-of-ages",
      "rylais-crystal-scepter",
      "banshees-veil",
      "dusk-and-dawn"
    ]
  },
  {
    "id": "bramble-vest",
    "name": "Bramble Vest",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/bramble-vest.png",
    "stats": [
      "+30 Armor"
    ],
    "passive": "Armor and thorn damage",
    "shortDescription": "Armor and thorn damage",
    "bestFor": "Tanks and durable fighters that can survive sustained basic attacks and later use Thornmail.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "thornmail"
    ]
  },
  {
    "id": "catalyst-of-aeons",
    "name": "Catalyst of Aeons",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/catalyst-of-aeons.png",
    "stats": [
      "+200 Health",
      "+300 Mana"
    ],
    "passive": "Health, mana, and sustain",
    "shortDescription": "Health, mana, and sustain",
    "bestFor": "Mana-hungry scaling mages and AP bruisers that can use both durability and a deep mana pool.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "rod-of-ages"
    ]
  },
  {
    "id": "caulfields-warhammer",
    "name": "Caulfield's Warhammer",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/caulfields-warhammer.png",
    "stats": [
      "+25 Attack Damage",
      "+10 Ability Haste"
    ],
    "passive": "AD and ability haste",
    "shortDescription": "AD and ability haste",
    "bestFor": "AD casters, assassins, and fighters that value both Attack Damage and Ability Haste.",
    "from": [
      "long-sword",
      "long-sword"
    ],
    "into": [
      "chempunk-chainsword",
      "eclipse",
      "essence-reaver",
      "manamune",
      "serpents-fang",
      "sundered-sky",
      "deaths-dance",
      "youmuus-ghostblade",
      "duskblade-of-draktharr",
      "seryldas-grudge"
    ]
  },
  {
    "id": "chain-vest",
    "name": "Chain Vest",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/chain-vest.png",
    "stats": [
      "+40 Armor"
    ],
    "passive": "High armor",
    "shortDescription": "High armor",
    "bestFor": "Tanks, bruisers, and carries transitioning into an Armor-based defensive item.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "amaranths-twinguard",
      "guardian-angel",
      "dawnshroud",
      "dead-mans-plate",
      "thornmail",
      "deaths-dance",
      "sunfire-aegis",
      "unending-despair",
      "knights-vow",
      "gargoyle-stoneplate"
    ]
  },
  {
    "id": "executioners-calling",
    "name": "Executioner's Calling",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/executioners-calling.png",
    "stats": [
      "+15 Attack Damage"
    ],
    "passive": "AD and grievous wounds",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "AD marksmen, assassins, and fighters that can apply physical damage consistently.",
    "from": [
      "long-sword"
    ],
    "into": [
      "chempunk-chainsword",
      "mortal-reminder"
    ]
  },
  {
    "id": "fiendish-codex",
    "name": "Fiendish Codex",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/fiendish-codex.png",
    "stats": [
      "+25 Ability Power",
      "+10 Ability Haste"
    ],
    "passive": "AP and ability haste",
    "shortDescription": "AP and ability haste",
    "bestFor": "Mages, AP bruisers, and enchanters with important basic-ability cooldowns.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "archangels-staff",
      "cosmic-drive",
      "horizon-focus",
      "nashors-tooth",
      "oceanids-trident",
      "riftmaker",
      "staff-of-flowing-waters",
      "redemption",
      "cryptbloom",
      "bloodletters-curse"
    ]
  },
  {
    "id": "forbidden-idol",
    "name": "Forbidden Idol",
    "category": "basic",
    "tier": "basic",
    "gold": 700,
    "iconUrl": "/wr-items/forbidden-idol.png",
    "stats": [
      "+6% Heal and Shield Power",
      "+25% Base Mana Regeneration"
    ],
    "passive": "Healing and shielding power",
    "shortDescription": "Healing and shielding power",
    "bestFor": "Enchanters and utility supports with frequent heals or shields.",
    "from": [],
    "into": [
      "ardent-censer",
      "staff-of-flowing-waters",
      "redemption",
      "mikaels-blessing",
      "whispering-circlet"
    ]
  },
  {
    "id": "giants-belt",
    "name": "Giant's Belt",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/giants-belt.png",
    "stats": [
      "+300 Health"
    ],
    "passive": "High health",
    "shortDescription": "High health",
    "bestFor": "Health-scaling tanks, juggernauts, and engage supports.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "amaranths-twinguard",
      "warmogs-armor",
      "heartsteel",
      "mantle-of-the-twelfth-hour",
      "randuins-omen",
      "rylais-crystal-scepter",
      "winters-approach",
      "radiant-virtue"
    ]
  },
  {
    "id": "glacial-shroud",
    "name": "Glacial Shroud",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/glacial-shroud.png",
    "stats": [
      "+20 Armor",
      "+150 Mana",
      "+10 Ability Haste"
    ],
    "passive": "Armor, mana, and ability haste",
    "shortDescription": "Armor, mana, and ability haste",
    "bestFor": "Mana-using tanks and control frontliners that cast repeatedly.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "frozen-heart",
      "iceborn-gauntlet"
    ]
  },
  {
    "id": "haunting-guise",
    "name": "Haunting Guise",
    "category": "basic",
    "tier": "basic",
    "gold": 1300,
    "iconUrl": "/wr-items/haunting-guise.png",
    "stats": [
      "+200 Health",
      "+30 Ability Power",
      "+15 Magic Penetration"
    ],
    "passive": "+200 Health • +15 Magic Penetration • UNIQUE Passive - Madness: While in combat with enemy champions, gain 2% increased damage every second, up to 6%.",
    "shortDescription": "AP and health",
    "bestFor": "Battlemages, AP bruisers, and damage-over-time mages.",
    "from": [
      "ruby-crystal",
      "amplifying-tome"
    ],
    "into": [
      "riftmaker",
      "liandrys-torment",
      "bloodletters-curse"
    ]
  },
  {
    "id": "hexdrinker",
    "name": "Hexdrinker",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/hexdrinker.png",
    "stats": [
      "+20 Attack Damage",
      "+20 Magic Resistance"
    ],
    "passive": "AD and magic shield",
    "shortDescription": "AD and magic shield",
    "bestFor": "AD fighters, assassins, and marksmen that can later use Maw of Malmortius.",
    "from": [
      "long-sword",
      "null-magic-mantle"
    ],
    "into": [
      "maw-of-malmortius"
    ]
  },
  {
    "id": "hextech-alternator",
    "name": "Hextech Alternator",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/hextech-alternator.png",
    "stats": [
      "+45 Ability Power"
    ],
    "passive": "AP and magic damage",
    "shortDescription": "AP and magic damage",
    "bestFor": "Burst mages and AP assassins that can trigger the proc before disengaging.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "ludens-echo",
      "infinity-orb",
      "hextech-rocketbelt",
      "stormsurge"
    ]
  },
  {
    "id": "jaurims-fist",
    "name": "Jaurim's Fist",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/jaurims-fist.png",
    "stats": [
      "+175 Health",
      "+15 Attack Damage"
    ],
    "passive": "Health and AD scaling",
    "shortDescription": "Health and AD scaling",
    "bestFor": "Juggernauts, bruisers, and health-stacking AD frontliners.",
    "from": [
      "long-sword",
      "ruby-crystal"
    ],
    "into": [
      "divine-sunderer",
      "edge-of-night",
      "hullbreaker",
      "spear-of-shojin",
      "steraks-gage",
      "sundered-sky",
      "titanic-hydra",
      "overlords-bloodmail",
      "experimental-hexplate",
      "stridebreaker",
      "goredrinker"
    ]
  },
  {
    "id": "kindlegem",
    "name": "Kindlegem",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/kindlegem.png",
    "stats": [
      "+175 Health",
      "+10 Ability Haste"
    ],
    "passive": "Health and ability haste",
    "shortDescription": "Health and ability haste",
    "bestFor": "Tanks, bruisers, engage supports, and durable casters.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "black-cleaver",
      "warmogs-armor",
      "cosmic-drive",
      "divine-sunderer",
      "heartsteel",
      "iceborn-gauntlet",
      "mantle-of-the-twelfth-hour",
      "morellonomicon",
      "winters-approach",
      "yordle-trap",
      "zekes-convergence",
      "harmonic-echo",
      "knights-vow",
      "abyssal-mask",
      "hextech-rocketbelt",
      "dusk-and-dawn",
      "locket-of-the-iron-solari",
      "mikaels-blessing",
      "echoes-of-helia"
    ]
  },
  {
    "id": "kircheis-shard",
    "name": "Kircheis Shard",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/kircheis-shard.png",
    "stats": [
      "+20% Attack Speed"
    ],
    "passive": "Shock: Damaging a champion adds 40 magic damage (25 second cooldown). Each basic attack reduces the remaining cooldown by 1 second.",
    "shortDescription": "Attack speed and a champion-damage proc",
    "bestFor": "Basic-attack carries building Stormrazor, Rapid Firecannon, Fiendhunter Bolts, Statikk Shiv, or Yun Tal Wildarrows.",
    "from": [
      "dagger"
    ],
    "into": [
      "runaans-hurricane",
      "yun-tal-wildarrows",
      "stormrazor",
      "rapid-firecannon",
      "fiendhunter-bolts",
      "statikk-shiv"
    ]
  },
  {
    "id": "lost-chapter",
    "name": "Lost Chapter",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/lost-chapter.png",
    "stats": [
      "+35 Ability Power",
      "+200 Mana",
      "+10 Ability Haste"
    ],
    "passive": "+35 Ability Power • +10 Ability Haste • UNIQUE Passive - Enlightenment: Upon leveling up, restore 20% of maximum mana over 3 seconds.",
    "shortDescription": "AP, mana, and mana restore",
    "bestFor": "Mana-hungry mid mages and AP junglers with frequent spell rotations.",
    "from": [
      "amplifying-tome",
      "ring-of-revelation"
    ],
    "into": [
      "archangels-staff",
      "ludens-echo",
      "malignance",
      "blackfire-torch"
    ]
  },
  {
    "id": "needlessly-large-rod",
    "name": "Needlessly Large Rod",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/needlessly-large-rod.png",
    "stats": [
      "+65 Ability Power"
    ],
    "passive": "Massive ability power",
    "shortDescription": "Massive ability power",
    "bestFor": "High-ratio burst mages, AP assassins, and late-game AP carries.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "rabadons-deathcap",
      "infinity-orb",
      "zhonyas-hourglass",
      "void-staff"
    ]
  },
  {
    "id": "negatron-cloak",
    "name": "Negatron Cloak",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/negatron-cloak.png",
    "stats": [
      "+40 Magic Resistance"
    ],
    "passive": "High magic resist",
    "shortDescription": "High magic resist",
    "bestFor": "Tanks, bruisers, and carries building a dedicated anti-magic item.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "amaranths-twinguard",
      "kaenic-rookern",
      "wits-end",
      "hollow-radiance",
      "unending-despair",
      "abyssal-mask",
      "gargoyle-stoneplate"
    ]
  },
  {
    "id": "noonquiver",
    "name": "Noonquiver",
    "category": "basic",
    "tier": "basic",
    "gold": 1300,
    "iconUrl": "/wr-items/noonquiver.png",
    "stats": [
      "+20 Attack Damage",
      "+15% Critical Strike Chance"
    ],
    "passive": "Attack damage and critical strike chance component",
    "shortDescription": "Attack damage and critical strike chance component",
    "bestFor": "Critical-strike marksmen and melee carries building AD-and-crit items.",
    "from": [
      "long-sword",
      "brawlers-gloves"
    ],
    "into": [
      "the-collector",
      "lord-dominiks-regard",
      "galeforce",
      "hexoptics-c44",
      "immortal-shieldbow"
    ]
  },
  {
    "id": "oblivion-orb",
    "name": "Oblivion Orb",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/oblivion-orb.png",
    "stats": [
      "+35 Ability Power"
    ],
    "passive": "AP and magic penetration",
    "shortDescription": "AP and magic penetration",
    "bestFor": "AP champions that can repeatedly apply spell damage to several enemies.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "morellonomicon"
    ]
  },
  {
    "id": "phage",
    "name": "Phage",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/phage.png",
    "stats": [
      "+150 Health",
      "+15 Attack Damage"
    ],
    "passive": "Rage: A basic attack grants 20 Movement Speed for 2 seconds, reduced to 10 for ranged champions. Repeated hits refresh rather than stack the speed bonus.",
    "shortDescription": "AD, health, and movement",
    "bestFor": "Melee bruisers and juggernauts that chase through extended trades.",
    "from": [
      "long-sword"
    ],
    "into": [
      "black-cleaver",
      "trinity-force",
      "experimental-hexplate",
      "stridebreaker",
      "goredrinker"
    ]
  },
  {
    "id": "recurve-bow",
    "name": "Recurve Bow",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/recurve-bow.png",
    "stats": [
      "+20% Attack Speed"
    ],
    "passive": "Attack speed and on-hit damage",
    "shortDescription": "Attack speed and on-hit damage",
    "bestFor": "On-hit marksmen, attack-speed duelists, and hybrid basic-attack carries.",
    "from": [
      "dagger"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "nashors-tooth",
      "terminus",
      "wits-end",
      "guinsoos-rageblade",
      "kraken-slayer"
    ]
  },
  {
    "id": "seekers-armguard",
    "name": "Seeker's Armguard",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/seekers-armguard.png",
    "stats": [
      "+20 Armor",
      "+35 Ability Power"
    ],
    "passive": "+35 Ability Power • +20 Armor • UNIQUE Active - Stasis: Become untargetable and immune to all damage for 2.5 seconds, but cannot move, attack, cast abilities, or use items. (150 second cooldown)",
    "shortDescription": "AP and armor",
    "bestFor": "Mages and AP assassins building Zhonya's Hourglass into an AD threat.",
    "from": [
      "amplifying-tome",
      "cloth-armor"
    ],
    "into": [
      "zhonyas-hourglass"
    ]
  },
  {
    "id": "serrated-dirk",
    "name": "Serrated Dirk",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/serrated-dirk.png",
    "stats": [
      "+20 Attack Damage",
      "+8 Armor Penetration"
    ],
    "passive": "AD and lethality",
    "shortDescription": "AD and lethality",
    "bestFor": "AD assassins, roaming physical casters, and early-game lethality marksmen.",
    "from": [
      "long-sword"
    ],
    "into": [
      "edge-of-night",
      "serpents-fang",
      "the-collector",
      "youmuus-ghostblade",
      "duskblade-of-draktharr"
    ]
  },
  {
    "id": "sheen",
    "name": "Sheen",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/sheen.png",
    "stats": [
      "+10 Ability Haste"
    ],
    "passive": "Mana and spellblade",
    "shortDescription": "Mana and spellblade",
    "bestFor": "Spellblade fighters, tanks, and carries with low-cooldown abilities and empowered attacks.",
    "from": [
      "ring-of-revelation"
    ],
    "into": [
      "trinity-force",
      "divine-sunderer",
      "essence-reaver",
      "iceborn-gauntlet",
      "lich-bane",
      "dusk-and-dawn"
    ]
  },
  {
    "id": "spectres-cowl",
    "name": "Spectre's Cowl",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/spectres-cowl.png",
    "stats": [
      "+175 Health",
      "+20 Magic Resistance"
    ],
    "passive": "Health, magic resist, and regen",
    "shortDescription": "Health, magic resist, and regen",
    "bestFor": "Tanks and bruisers that value Health, Magic Resistance, and between-trade recovery.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "dawnshroud",
      "force-of-nature",
      "kaenic-rookern"
    ]
  },
  {
    "id": "tear-of-the-goddess",
    "name": "Tear of the Goddess",
    "category": "basic",
    "tier": "basic",
    "gold": 400,
    "iconUrl": "/wr-items/tear-of-the-goddess.png",
    "stats": [
      "+200 Mana"
    ],
    "passive": "UNIQUE - MANA CHARGE: Grants a charge every 3.3 seconds, up to 3 charges. Each basic attack on-hit or mana expenditure consumes a charge and grants +5 maximum mana, up to a maximum of 700 mana.",
    "shortDescription": "Mana and mana scaling",
    "bestFor": "Mana-intensive casters and tanks with frequent low-cost abilities, such as Ezreal-style poke carries or mana-scaling frontliners.",
    "from": [],
    "into": [
      "archangels-staff",
      "manamune",
      "winters-approach",
      "whispering-circlet"
    ]
  },
  {
    "id": "vampiric-scepter",
    "name": "Vampiric Scepter",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/vampiric-scepter.png",
    "stats": [
      "+20 Attack Damage",
      "+8% Lifesteal"
    ],
    "passive": "AD and life steal",
    "shortDescription": "AD and life steal",
    "bestFor": "AD marksmen, duelists, and fighters that deal consistent physical damage through attacks.",
    "from": [
      "long-sword"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "bloodthirster",
      "mercurial-scimitar"
    ]
  },
  {
    "id": "wardens-mail",
    "name": "Warden's Mail",
    "category": "basic",
    "tier": "basic",
    "gold": 1050,
    "iconUrl": "/wr-items/wardens-mail.png",
    "stats": [
      "+35 Armor"
    ],
    "passive": "Armor and attack speed slow",
    "shortDescription": "Armor and attack speed slow",
    "bestFor": "Tanks and durable frontliners that will be repeatedly attacked.",
    "from": [
      "cloth-armor"
    ],
    "into": [
      "frozen-heart",
      "randuins-omen"
    ]
  },
  {
    "id": "winged-moonplate",
    "name": "Winged Moonplate",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/winged-moonplate.png",
    "stats": [
      "+150 Health",
      "+4% Movement Speed"
    ],
    "passive": "Health and movement speed",
    "shortDescription": "Health and movement speed",
    "bestFor": "Roaming tanks, juggernauts, and engage supports.",
    "from": [
      "ruby-crystal"
    ],
    "into": [
      "dead-mans-plate",
      "force-of-nature"
    ]
  },
  {
    "id": "zeal",
    "name": "Zeal",
    "category": "basic",
    "tier": "basic",
    "gold": 1400,
    "iconUrl": "/wr-items/zeal.png",
    "stats": [
      "+15% Critical Strike Chance",
      "+15% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Attack speed and critical strike",
    "shortDescription": "Attack speed and critical strike",
    "bestFor": "Traditional critical-strike marksmen and mobile melee crit carries.",
    "from": [
      "brawlers-gloves",
      "dagger"
    ],
    "into": [
      "navori-quickblades",
      "phantom-dancer",
      "runaans-hurricane",
      "rapid-firecannon",
      "fiendhunter-bolts"
    ]
  },
  {
    "id": "hearthbound-axe",
    "name": "Hearthbound Axe",
    "category": "basic",
    "tier": "basic",
    "gold": 1200,
    "iconUrl": "/wr-items/hearthbound-axe.png",
    "stats": [
      "+20 Attack Damage",
      "+15% Attack Speed"
    ],
    "passive": "An Attack Damage and Attack Speed component for items including Trinity Force, Kraken Slayer, Terminus, and Stridebreaker.",
    "shortDescription": "Attack damage and attack speed component",
    "bestFor": "Fighters building Trinity Force or Stridebreaker, and attack-based carries building Kraken Slayer or Terminus.",
    "from": [
      "long-sword",
      "dagger"
    ],
    "into": [
      "trinity-force",
      "terminus",
      "kraken-slayer"
    ]
  },
  {
    "id": "void-amethyst",
    "name": "Void Amethyst",
    "category": "basic",
    "tier": "basic",
    "gold": 1000,
    "iconUrl": "/wr-items/void-amethyst.png",
    "stats": [
      "+20 Ability Power",
      "+10% Magic Penetration"
    ],
    "passive": "The source of percentage magic penetration. Builds into Void Staff and Cryptbloom for anti-tank mages.",
    "shortDescription": "Percent magic penetration component",
    "bestFor": "Mages and AP carries whose damage must pass through one or more MR-stacking frontliners.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "void-staff",
      "cryptbloom"
    ]
  },
  {
    "id": "fated-ashes",
    "name": "Fated Ashes",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/fated-ashes.png",
    "stats": [
      "+40 Ability Power"
    ],
    "passive": "UNIQUE Passive - Kindle: Damaging abilities deal an additional 15 magic damage over 3 seconds (45 bonus magic damage against monsters).",
    "shortDescription": "Burn-damage AP component",
    "bestFor": "Damage-over-time mages, frequent spellcasters, and AP junglers that value faster clears.",
    "from": [
      "amplifying-tome"
    ],
    "into": [
      "liandrys-torment",
      "blackfire-torch"
    ]
  },
  {
    "id": "quicksilver-sash",
    "name": "Quicksilver Sash",
    "category": "basic",
    "tier": "basic",
    "gold": 1100,
    "iconUrl": "/wr-items/quicksilver-sash.png",
    "stats": [
      "+30 Magic Resistance"
    ],
    "passive": "UNIQUE Active - Quicksilver: Remove all crowd-control effects and gain control immunity for 0.25 seconds, then gain 30% Tenacity and 30% Slow Resistance for 1.5 seconds. (60 second cooldown)",
    "shortDescription": "Crowd-control cleanse component",
    "bestFor": "Marksmen and damage fighters that need to keep attacking after being caught.",
    "from": [
      "null-magic-mantle"
    ],
    "into": [
      "mercurial-scimitar"
    ]
  },
  {
    "id": "verdant-barrier",
    "name": "Verdant Barrier",
    "category": "basic",
    "tier": "basic",
    "gold": 1600,
    "iconUrl": "/wr-items/verdant-barrier.png",
    "stats": [
      "+40 Ability Power",
      "+25 Magic Resistance"
    ],
    "passive": "UNIQUE Passive - Nullify: Grants a spell shield that blocks the next enemy ability. (65 second cooldown)",
    "shortDescription": "Spell-shield AP component",
    "bestFor": "Mages and AP assassins that cannot afford to lose all offensive scaling for defense.",
    "from": [
      "amplifying-tome",
      "null-magic-mantle"
    ],
    "into": [
      "banshees-veil"
    ]
  },
  {
    "id": "berserkers-greaves",
    "name": "Berserker's Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/berserkers-greaves.png",
    "stats": [
      "+30% Attack Speed",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Blessed Blade: Attacks restore 5 Health on hit.",
    "shortDescription": "Attack speed boots",
    "bestFor": "Auto-attack marksmen, on-hit carries, and attack-speed duelists.",
    "from": [
      "boots-of-speed",
      "dagger"
    ],
    "into": [
      "gunmetal-greaves"
    ]
  },
  {
    "id": "boots-of-dynamism",
    "name": "Boots of Dynamism",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/boots-of-dynamism.png",
    "stats": [
      "+15 Attack Damage",
      "+10 Armor Penetration",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Strike: +10 Armor penetration. • Limited to 1 Boots item.",
    "shortDescription": "Armor penetration boots",
    "bestFor": "AD assassins, lethality casters, and aggressive physical roamers.",
    "from": [
      "boots-of-speed"
    ],
    "into": [
      "armorcrusher-boots"
    ]
  },
  {
    "id": "boots-of-mana",
    "name": "Boots of Mana",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/boots-of-mana.png",
    "stats": [
      "+25 Ability Power",
      "+75% Base Mana Regeneration",
      "+8 Magic Penetration",
      "+45 Move Speed",
      "+75% Mana Regeneration"
    ],
    "passive": "+75% Mana Regeneration • UNIQUE - Magic Break: +8 Magic penetration. • UNIQUE - Big Bully: Attacks and active abilities deal 18 bonus physical damage to minions. • UNIQUE - Equilibrium: Champions without Mana gain 50% Base Health Regen. • Limited to 1 Boots item.",
    "shortDescription": "Mana boots",
    "bestFor": "Mana-using mid mages and some poke supports; manaless casters can use the alternate regeneration but lose the main mana benefit.",
    "from": [
      "boots-of-speed",
      "amplifying-tome"
    ],
    "into": [
      "spellslingers-shoes"
    ]
  },
  {
    "id": "gluttonous-greaves",
    "name": "Gluttonous Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1000,
    "iconUrl": "/wr-items/gluttonous-greaves.png",
    "stats": [
      "+12 Attack Damage",
      "+5% Omnivamp",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Balance of Power: Gain 12 Attack Damage or 20 Ability Power. • UNIQUE - Conversion: Gain 5% Omnivamp, plus 0.5% Omnivamp per takedown participation, up to an additional 5% (maximum 10% Omnivamp). • Limited to 1 Boots item.",
    "shortDescription": "Physical vamp boots",
    "bestFor": "AD or AP carries that deal steady damage and can convert omnivamp into meaningful recovery.",
    "from": [
      "boots-of-speed"
    ],
    "into": [
      "immortal-treads"
    ]
  },
  {
    "id": "ionian-boots-of-lucidity",
    "name": "Ionian Boots of Lucidity",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1000,
    "iconUrl": "/wr-items/ionian-boots-of-lucidity.png",
    "stats": [
      "+15 Ability Haste",
      "+50% Base Mana Regeneration",
      "+45 Move Speed",
      "+50% Mana Regeneration"
    ],
    "passive": "+50% Mana Regeneration • UNIQUE - Summoned: Reduce Summoner Spell cooldowns by 15%. • Limited to 1 Boots item.",
    "shortDescription": "Ability haste boots",
    "bestFor": "Enchanters, utility mages, ability-focused fighters, and supports with high-impact cooldowns.",
    "from": [
      "boots-of-speed",
      "ring-of-revelation"
    ],
    "into": [
      "crimson-lucidity"
    ]
  },
  {
    "id": "mercurys-treads",
    "name": "Mercury's Treads",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/mercurys-treads.png",
    "stats": [
      "+150 Health",
      "+25 Magic Resistance",
      "+30% Tenacity",
      "+45 Move Speed"
    ],
    "passive": "+30% Tenacity • Limited to 1 Boots item.",
    "shortDescription": "Magic resist and tenacity boots",
    "bestFor": "Frontliners, divers, and carries that must keep moving through removable crowd control.",
    "from": [
      "boots-of-speed",
      "ruby-crystal"
    ],
    "into": [
      "chainlaced-crushers"
    ]
  },
  {
    "id": "plated-steelcaps",
    "name": "Plated Steelcaps",
    "category": "boots",
    "tier": "upgraded",
    "gold": 1200,
    "iconUrl": "/wr-items/plated-steelcaps.png",
    "stats": [
      "+150 Health",
      "+25 Armor",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Block: Basic attacks from champions deal 10% reduced damage to you. • Limited to 1 Boots item.",
    "shortDescription": "Armor boots",
    "bestFor": "Any role facing an auto-attack lane, especially tanks, bruisers, and carries vulnerable to physical DPS.",
    "from": [
      "boots-of-speed",
      "ruby-crystal"
    ],
    "into": [
      "armored-advance"
    ]
  },
  {
    "id": "boots-of-speed",
    "name": "Boots of Speed",
    "category": "boots",
    "tier": "upgraded",
    "gold": 400,
    "iconUrl": "/wr-items/boots-of-speed.png",
    "stats": [
      "+25 Move Speed"
    ],
    "passive": "Basic movement speed",
    "shortDescription": "Basic movement speed",
    "bestFor": "Every champion eventually upgrades boots, with especially high early value for supports and junglers.",
    "from": [],
    "into": [
      "berserkers-greaves",
      "boots-of-dynamism",
      "boots-of-mana",
      "gluttonous-greaves",
      "ionian-boots-of-lucidity",
      "mercurys-treads",
      "plated-steelcaps"
    ]
  },
  {
    "id": "crimson-lucidity",
    "name": "Crimson Lucidity",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2000,
    "iconUrl": "/wr-items/crimson-lucidity.png",
    "stats": [
      "+25 Ability Haste",
      "+75% Mana Regeneration"
    ],
    "passive": "UNIQUE - Summon: Gain 20% Summoner Spell Haste. • UNIQUE - Noxian Haste: Dealing ability damage to an enemy champion, shielding or healing an allied champion, or casting a summoner spell grants 10% (melee) / 8% (ranged) Movement Speed for 4 seconds. The same ability can only trigger this once every 4 seconds. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 ability haste boots",
    "bestFor": "Enchanters, utility casters, and ability-focused champions that already chose Ionian Boots.",
    "from": [
      "ionian-boots-of-lucidity"
    ],
    "into": []
  },
  {
    "id": "spellslingers-shoes",
    "name": "Spellslinger's Shoes",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/spellslingers-shoes.png",
    "stats": [
      "+35 Ability Power",
      "+18 Magic Penetration",
      "+8% Magic Penetration",
      "+100% Mana Regeneration"
    ],
    "passive": "UNIQUE - Bully: Auto attacks and active abilities deal an additional 18 true damage to minions. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 magic penetration boots",
    "bestFor": "Burst mages, AP assassins, and damage-focused mana mages.",
    "from": [
      "boots-of-mana"
    ],
    "into": []
  },
  {
    "id": "chainlaced-crushers",
    "name": "Chainlaced Crushers",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/chainlaced-crushers.png",
    "stats": [
      "+150 Health",
      "+30 Magic Resistance",
      "+30% Tenacity"
    ],
    "passive": "UNIQUE - Noxian Persistence: Taking magic damage from champions grants a magic shield equal to 20-140 (based on level) + 5% of your maximum Health. (12 second cooldown) • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 magic resist boots",
    "bestFor": "Frontliners, bruisers, and divers that already needed Mercury's Treads.",
    "from": [
      "mercurys-treads"
    ],
    "into": []
  },
  {
    "id": "gunmetal-greaves",
    "name": "Gunmetal Greaves",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/gunmetal-greaves.png",
    "stats": [
      "+45% Attack Speed",
      "+45 Movement Speed",
      "+5% Lifesteal"
    ],
    "passive": "UNIQUE - Blessed Blade: Basic attacks restore 5 Health on hit. • UNIQUE - Noxian Gait: When your basic attacks hit champions, gain burst Movement Speed for 2 seconds (10% melee / 7% ranged). • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 attack speed boots",
    "bestFor": "Marksmen and on-hit carries that already selected Berserker's Greaves.",
    "from": [
      "berserkers-greaves"
    ],
    "into": []
  },
  {
    "id": "armored-advance",
    "name": "Armored Advance",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/armored-advance.png",
    "stats": [
      "+150 Health",
      "+30 Armor"
    ],
    "passive": "UNIQUE - Block: Basic attacks from champions deal 10% reduced damage to you. • UNIQUE - Noxian Endurance: Taking physical damage from champions grants a physical shield equal to 20-140 (based on level) + 5% of your maximum Health. (12 second cooldown) • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 armor boots",
    "bestFor": "Tanks, bruisers, and carries that already rely on Plated Steelcaps.",
    "from": [
      "plated-steelcaps"
    ],
    "into": []
  },
  {
    "id": "immortal-treads",
    "name": "Immortal Treads",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2000,
    "iconUrl": "/wr-items/immortal-treads.png",
    "stats": [
      "+12 Attack Damage",
      "+5% Omnivamp",
      "+45 Move Speed"
    ],
    "passive": "UNIQUE - Balance of Power: Gain 12 Attack Damage or 20 Ability Power. • UNIQUE - Conversion: Gain 5% Omnivamp, plus 0.5% Omnivamp per takedown participation, up to an additional 5% (maximum 10% Omnivamp). • UNIQUE - Now and Forever: While above 50% Health, deal 5% bonus damage. While below 50% Health, gain 12% increased Healing and Shielding. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 omnivamp boots",
    "bestFor": "Adaptive-damage carries and fighters that can keep dealing damage through extended combat.",
    "from": [
      "gluttonous-greaves"
    ],
    "into": []
  },
  {
    "id": "armorcrusher-boots",
    "name": "Armorcrusher Boots",
    "category": "boots",
    "tier": "upgraded",
    "gold": 2200,
    "iconUrl": "/wr-items/armorcrusher-boots.png",
    "stats": [
      "+20 Attack Damage",
      "+10 Armor Penetration",
      "+6% Armor Penetration"
    ],
    "passive": "UNIQUE - Cloudwalker: Gain 20 out-of-combat Movement Speed. • Limited to 1 Boots item.",
    "shortDescription": "Tier-3 lethality boots",
    "bestFor": "AD assassins and physical roamers that already chose Boots of Dynamism.",
    "from": [
      "boots-of-dynamism"
    ],
    "into": []
  },
  {
    "id": "amaranths-twinguard",
    "name": "Amaranth's Twinguard",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/amaranths-twinguard.png",
    "stats": [
      "+50 Armor",
      "+50 Magic Resistance",
      "+300 Health"
    ],
    "passive": "Endurance: Combat with enemy champions grants 1 stack per second, up to 5. At full stacks, gain 20% size, 20% Tenacity, 30% bonus Armor, and 30% bonus Magic Resistance until leaving champion combat.",
    "shortDescription": "Tank item",
    "bestFor": "Tanks with substantial bonus Armor and Magic Resistance who can remain in champion combat for five seconds.",
    "from": [
      "giants-belt",
      "negatron-cloak",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "black-cleaver",
    "name": "Black Cleaver",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/black-cleaver.png",
    "stats": [
      "+400 Health",
      "+40 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - SUNDER: Dealing physical damage to a champion reduces their Armor by 6% for 6 seconds, stacking up to 5 times for 30% reduction. • UNIQUE - CHASE: Gain 20 Movement Speed when you deal physical damage, and gain 40 Movement Speed when moving toward enemy champions with 5 Sunder stacks. Ranged champions gain halved values.",
    "shortDescription": "Armor shredding item",
    "bestFor": "AD bruisers, ability-based fighters, and physical casters with rapid multi-hit damage.",
    "from": [
      "kindlegem",
      "long-sword",
      "phage"
    ],
    "into": []
  },
  {
    "id": "blade-of-the-ruined-king",
    "name": "Blade of the Ruined King",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/blade-of-the-ruined-king.png",
    "stats": [
      "+40 Attack Damage",
      "+30% Attack Speed",
      "+12% Lifesteal"
    ],
    "passive": "Ruined Strike: Basic attacks add physical damage equal to 8.5% of current target Health for melee champions or 7% for ranged champions. Minimum damage is 15; damage against monsters is capped at 100. • Drain: Three hits from attacks or abilities against the same enemy champion slow them by 30% for 1.5 seconds. (30 second cooldown)",
    "shortDescription": "Life steal and on-hit damage",
    "bestFor": "On-hit marksmen, attack-speed fighters, and duelists that can remain in melee or attack range.",
    "from": [
      "pickaxe",
      "vampiric-scepter",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "bloodthirster",
    "name": "Bloodthirster",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/bloodthirster.png",
    "stats": [
      "+75 Attack Damage",
      "+15% Lifesteal"
    ],
    "passive": "Ichorshield: Excess healing from Lifesteal becomes a shield, capped at 165-345 Health depending on level.",
    "shortDescription": "High attack damage, Lifesteal, and an overheal shield",
    "bestFor": "AD carries and basic-attack fighters, including crit users whose other items supply their Critical Strike Chance.",
    "from": [
      "vampiric-scepter",
      "bf-sword"
    ],
    "into": []
  },
  {
    "id": "infinity-edge",
    "name": "Infinity Edge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3500,
    "iconUrl": "/wr-items/infinity-edge.png",
    "stats": [
      "+75 Attack Damage",
      "+25% Critical Strike Chance"
    ],
    "passive": "Infinity: Critical strikes deal 230% damage instead of the 200% base critical damage.",
    "shortDescription": "Critical strike damage",
    "bestFor": "Traditional crit marksmen and melee crit carries that already have a high critical-strike chance.",
    "from": [
      "pickaxe",
      "bf-sword",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "trinity-force",
    "name": "Trinity Force",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3333,
    "iconUrl": "/wr-items/trinity-force.png",
    "stats": [
      "+333 Health",
      "+36 Attack Damage",
      "+30% Attack Speed",
      "+15 Ability Haste"
    ],
    "passive": "UNIQUE - SPELLBLADE: After using an ability, your next basic attack within 10 seconds deals 200% base AD bonus physical damage on-hit. (1.5 second cooldown which begins after using the empowered attack) • UNIQUE - Valor: Basic attacks (on-hit) grant +(20 Melee / 10 Ranged) flat movement speed for 2 seconds. Bonuses do not stack.",
    "shortDescription": "All-around fighter item",
    "bestFor": "Spellblade fighters and skirmishers with low-cooldown abilities and meaningful base Attack Damage.",
    "from": [
      "hearthbound-axe",
      "sheen",
      "phage"
    ],
    "into": []
  },
  {
    "id": "rabadons-deathcap",
    "name": "Rabadon's Deathcap",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3400,
    "iconUrl": "/wr-items/rabadons-deathcap.png",
    "stats": [
      "+130 Ability Power"
    ],
    "passive": "+130 Ability Power • UNIQUE - Overkill: Increases Ability Power by 30%.",
    "shortDescription": "Massive ability power",
    "bestFor": "AP carries, burst mages, and scaling enchanters with strong AP ratios.",
    "from": [
      "needlessly-large-rod",
      "needlessly-large-rod"
    ],
    "into": []
  },
  {
    "id": "warmogs-armor",
    "name": "Warmog's Armor",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2850,
    "iconUrl": "/wr-items/warmogs-armor.png",
    "stats": [
      "+700 Health",
      "+100% Base Health Regeneration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - WARMOG'S HEART: If you have at least 1250 bonus health, regenerate 3.5% maximum health per second if you haven't taken damage within the last 5 seconds. • UNIQUE - BLESSED: Increases all healing and shielding effects on you by 30%.",
    "shortDescription": "Massive health and regeneration",
    "bestFor": "High-Health tanks and tank supports that rely heavily on Health-scaling shields and heals.",
    "from": [
      "giants-belt",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "guardian-angel",
    "name": "Guardian Angel",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/guardian-angel.png",
    "stats": [
      "+45 Attack Damage",
      "+40 Armor"
    ],
    "passive": "+45 Attack Damage • +40 Armor • UNIQUE - Resurrect: Upon taking lethal damage, resurrect and restore 50% of base Health and 100% of maximum mana after 4 seconds of stasis. (180 second cooldown)",
    "shortDescription": "Revival item",
    "bestFor": "Fed AD carries, assassins, and divers whose first life forces major enemy cooldowns.",
    "from": [
      "bf-sword",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "archangels-staff",
    "name": "Archangel's Staff",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/archangels-staff.png",
    "stats": [
      "+60 Ability Power",
      "+500 Mana",
      "+25 Ability Haste"
    ],
    "passive": "+60 Ability Power • +25 Ability Haste • UNIQUE - AWE: Grants bonus Ability Power equal to 1% maximum mana. Refunds 25% of mana spent. • UNIQUE - MANA CHARGE: Grants a charge every 3.3 seconds, up to 3 charges. Each mana expenditure consumes a charge and grants +14 mana, up to a maximum of 700 mana. • Transforms into Seraph's Embrace at +700 Mana. • Limited to 1 AWE item.",
    "shortDescription": "AP and mana scaling",
    "bestFor": "Mana-intensive scaling mages with frequent casts and a need for Seraph's defensive shield.",
    "from": [
      "tear-of-the-goddess",
      "lost-chapter",
      "fiendish-codex"
    ],
    "into": [
      "seraphs-embrace"
    ]
  },
  {
    "id": "seraphs-embrace",
    "name": "Seraph's Embrace",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/seraphs-embrace.png",
    "stats": [
      "+60 Ability Power",
      "+25 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "+60 Ability Power • +25 Ability Haste • +1200 Mana • UNIQUE - AWE: Grants bonus Ability Power equal to 2% maximum mana. Refunds 25% of mana spent. • UNIQUE - LIFELINE: Upon taking damage that would reduce Health below 30%, gain a shield equal to 16% of maximum mana for 3 seconds. (70 second cooldown)",
    "shortDescription": "Upgraded Archangel's Staff with the Lifeline shield",
    "bestFor": "Fully stacked Archangel's users such as mana-hungry control mages and AP battle mages.",
    "from": [
      "archangels-staff"
    ],
    "into": []
  },
  {
    "id": "ardent-censer",
    "name": "Ardent Censer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/ardent-censer.png",
    "stats": [
      "+50 Ability Power",
      "+4% Movement Speed",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Censer: Healing or shielding another allied champion grants both of you 25% Attack Speed and 25 on-hit magic damage for 6 seconds.",
    "shortDescription": "Support AP item",
    "bestFor": "Enchanters paired with auto-attacking marksmen or attack-speed melee carries.",
    "from": [
      "aether-wisp",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "black-mist-scythe",
    "name": "Black Mist Scythe",
    "category": "completed",
    "tier": "upgraded",
    "gold": 500,
    "iconUrl": "/wr-items/black-mist-scythe.png",
    "stats": [
      "+10 Ability Haste",
      "+14 Attack Damage"
    ],
    "passive": "UNIQUE - Soulcast: Gain 60 gold per minute.",
    "shortDescription": "Upgraded support damage item",
    "bestFor": "Poke supports, damage supports, and enchanters that consistently earned quest gold by hitting champions.",
    "from": [
      "spectral-sickle"
    ],
    "into": []
  },
  {
    "id": "bulwark-of-the-mountain",
    "name": "Bulwark of the Mountain",
    "category": "completed",
    "tier": "upgraded",
    "gold": 500,
    "iconUrl": "/wr-items/bulwark-of-the-mountain.png",
    "stats": [
      "+175 Health",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE - Soulcast: Gain 60 gold per minute.",
    "shortDescription": "Upgraded support tank item",
    "bestFor": "Tank supports, engage supports, and protective melee supports.",
    "from": [
      "relic-shield"
    ],
    "into": []
  },
  {
    "id": "chempunk-chainsword",
    "name": "Chempunk Chainsword",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/chempunk-chainsword.png",
    "stats": [
      "+400 Health",
      "+45 Attack Damage",
      "+15 Ability Haste"
    ],
    "passive": "Punishment: Dealing physical damage to enemy champions applies 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "AD bruisers and ability-based fighters that damage several enemies across a fight.",
    "from": [
      "caulfields-warhammer",
      "executioners-calling"
    ],
    "into": []
  },
  {
    "id": "cosmic-drive",
    "name": "Cosmic Drive",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/cosmic-drive.png",
    "stats": [
      "+70 Ability Power",
      "+300 Health",
      "+25 Ability Haste",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Passive - Spell Dance: Dealing magic or true damage to enemy champions grants 30 bonus Movement Speed for 4 seconds.",
    "shortDescription": "AP and movement speed",
    "bestFor": "Battlemages, AP bruisers, and frequent-casting mages that value haste over one-combo burst.",
    "from": [
      "aether-wisp",
      "fiendish-codex",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "dawnshroud",
    "name": "Dawnshroud",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/dawnshroud.png",
    "stats": [
      "+250 Health",
      "+50 Armor",
      "+30 Magic Resistance"
    ],
    "passive": "UNIQUE - Dawnbringer: When you immobilize a champion or are immobilized within 400 units of an enemy champion, reveal all nearby enemy champions for 3 seconds, deal magic damage equal to 40 plus 2.5% bonus health, and gain 20% Armor and Magic Resist. (3 second cooldown)",
    "shortDescription": "Tank engage and reveal",
    "bestFor": "Engage tanks and crowd-control supports that start fights from close range.",
    "from": [
      "spectres-cowl",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "dead-mans-plate",
    "name": "Dead Man's Plate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/dead-mans-plate.png",
    "stats": [
      "+350 Health",
      "+70 Armor",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE - RELENTLESS: +5% movement speed • UNIQUE - MOMENTUM: Moving builds Momentum, granting up to 40 Move Speed at 100 stacks. Attacking removes all Momentum. Stacks decay when movement is impaired. • UNIQUE - CRUSHING BLOW: Attacks deal up to 100 bonus magic damage based on Momentum removed. Melee attacks with max Momentum slow by 75% for 1 second.",
    "shortDescription": "Tank and movement speed",
    "bestFor": "Roaming tanks, juggernauts, and engage supports that initiate with a basic attack.",
    "from": [
      "chain-vest",
      "winged-moonplate",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "divine-sunderer",
    "name": "Divine Sunderer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/divine-sunderer.png",
    "stats": [
      "+425 Health",
      "+25 Attack Damage",
      "+25 Ability Haste"
    ],
    "passive": "UNIQUE PASSIVE - SPELLBLADE: After using an ability, your next attack within 10 seconds will deal 10% of target's maximum health as bonus physical damage (7% if the attack is ranged). If the target is a champion, heal for 6% of the target's maximum health (2.5% if the attack is ranged). (1.5 second Cooldown) Damage is reduced vs structures.",
    "shortDescription": "Fighter and spellblade",
    "bestFor": "Bruisers with low-cooldown abilities that reliably weave a basic attack after each cast.",
    "from": [
      "sheen",
      "jaurims-fist",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "eclipse",
    "name": "Eclipse",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/eclipse.png",
    "stats": [
      "+60 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "Ever Rising Moon - Hitting an enemy champion with 2 separate attacks or abilities within 1.8 seconds deals bonus physical damage equal to 7% of the target's Max Health (3% for ranged champions), and grants you a shield that absorbs damage equal to 150 + 40% bonus Attack Damage (70 + 18% bonus Attack Damage for ranged champions) for 2 seconds. (6s cooldown)",
    "shortDescription": "Max-health damage and shield",
    "bestFor": "AD assassins, divers, and bruisers with reliable two-hit ability patterns.",
    "from": [
      "caulfields-warhammer",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "edge-of-night",
    "name": "Edge of Night",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/edge-of-night.png",
    "stats": [
      "+250 Health",
      "+50 Attack Damage",
      "+12 Armor Penetration"
    ],
    "passive": "UNIQUE PASSIVE - Annul: Grants a spell shield that blocks the next enemy ability. • PASSIVE - Gouge: +12 Armor Penetration.",
    "shortDescription": "Lethality and spell shield",
    "bestFor": "Lethality assassins and physical divers that commit into the enemy formation.",
    "from": [
      "jaurims-fist",
      "long-sword",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "essence-reaver",
    "name": "Essence Reaver",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/essence-reaver.png",
    "stats": [
      "+55 Attack Damage",
      "+25% Critical Strike Chance",
      "+20 Ability Haste"
    ],
    "passive": "Spellblade: After an ability, your next basic attack within 10 seconds adds physical damage equal to 135% base Attack Damage plus 0-80 based on Critical Strike Chance. It restores Mana equal to half that damage. (1.5 second cooldown)",
    "shortDescription": "AD and mana restore",
    "bestFor": "Ability-weaving marksmen and crit carries with meaningful basic-ability usage.",
    "from": [
      "sheen",
      "caulfields-warhammer",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "force-of-nature",
    "name": "Force of Nature",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/force-of-nature.png",
    "stats": [
      "+400 Health",
      "+60 Magic Resistance",
      "+5% Movement Speed"
    ],
    "passive": "Absorb: Taking magic damage from enemy champions grants a Steadfast stack for 7 seconds, up to 4 stacks. Damaging champions refreshes the duration. At full stacks, gain 6% Movement Speed and 70 Magic Resistance.",
    "shortDescription": "Stacking magic resistance and movement speed",
    "bestFor": "Tanks and bruisers that remain in combat long enough to reach full stacks.",
    "from": [
      "spectres-cowl",
      "winged-moonplate"
    ],
    "into": []
  },
  {
    "id": "frozen-heart",
    "name": "Frozen Heart",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/frozen-heart.png",
    "stats": [
      "+80 Armor",
      "+400 Mana",
      "+20 Ability Haste"
    ],
    "passive": "Winter's Caress: Enemy champions within 650 units have their Attack Speed reduced by 25%.",
    "shortDescription": "Armor and attack speed slow",
    "bestFor": "Mana-using tanks and control frontliners that can remain within 650 units of enemy attackers.",
    "from": [
      "wardens-mail",
      "glacial-shroud"
    ],
    "into": []
  },
  {
    "id": "heartsteel",
    "name": "Heartsteel",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/heartsteel.png",
    "stats": [
      "+700 Health",
      "+150% Base Health Regeneration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE - Colossal Consumption: While within 700 units of an enemy champion, charges for 2.5 seconds before dealing a huge strike against the enemy champion. This charged attack deals bonus physical damage equal to 140 + 3.5% of maximum Health, and grants maximum Health equal to 15% of the damage dealt. The charge for each target has a 20-second cooldown.",
    "shortDescription": "Health and scaling",
    "bestFor": "Health-scaling tanks and juggernauts that can repeatedly enter basic-attack range without dying.",
    "from": [
      "giants-belt",
      "kindlegem",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "horizon-focus",
    "name": "Horizon Focus",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/horizon-focus.png",
    "stats": [
      "+80 Ability Power",
      "+25 Ability Haste"
    ],
    "passive": "+25 Ability Haste • UNIQUE - Hypershot: Damaging an enemy champion with an ability from 600 units away reveals them for 8 seconds and increases damage dealt to them by 10%. • UNIQUE - Focus: When Hypershot is triggered, reveal all enemy champions within 1200 units of the target for 3 seconds. (12 second cooldown)",
    "shortDescription": "AP and damage amplification",
    "bestFor": "Artillery mages, long-range control mages, and AP supports with reliable skillshots.",
    "from": [
      "fiendish-codex",
      "fiendish-codex",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "hullbreaker",
    "name": "Hullbreaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/hullbreaker.png",
    "stats": [
      "+400 Health",
      "+50 Attack Damage",
      "+5% Movement Speed"
    ],
    "passive": "UNIQUE - SET SAIL: +5% Movement Speed. • UNIQUE - BOARDING PARTY: Nearby allied siege and super minions gain 20~130 Armor and 10~120 Magic Resist (25% if you are a ranged champion) • UNIQUE - SKIPPER: Every 4th attack against champions and epic monsters deals bonus physical damage equal to 160% base Attack Damage + 5% max Health (ranged champions deal 40% of the damage), increased to 240% Attack Damage + 9% Max Health Bonus as Physical Damage against structures (ranged champions deal 40% of the damage).",
    "shortDescription": "Split push item",
    "bestFor": "Split-pushing fighters, juggernauts, and durable duelists that threaten towers alone.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "iceborn-gauntlet",
    "name": "Iceborn Gauntlet",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/iceborn-gauntlet.png",
    "stats": [
      "+300 Health",
      "+50 Armor",
      "+250 Mana",
      "+30 Ability Haste"
    ],
    "passive": "UNIQUE - SPELLBLADE: After using an ability, your next basic attack within 10 seconds deals 100% base AD bonus physical damage + 25% bonus armor on-hit. It also deals 100% base AD physical damage to enemies surrounding the target and creates an icy zone for 2 seconds, which slows enemies within by 30%. The zone has a radius of 180 (+55% bonus armor) units. The damage is reduced against structures. (1.5 second cooldown which begins after using the empowered attack).",
    "shortDescription": "Tank and spellblade",
    "bestFor": "Tanks and bruisers that frequently cast then attack and naturally stack bonus Armor.",
    "from": [
      "glacial-shroud",
      "kindlegem",
      "sheen"
    ],
    "into": []
  },
  {
    "id": "imperial-mandate",
    "name": "Imperial Mandate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/imperial-mandate.png",
    "stats": [
      "+60 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Control: Crowd-control abilities gain 20 Ability Haste. • Command: Applying crowd control to an enemy champion marks them for 4 seconds, increasing the damage they take by 7%.",
    "shortDescription": "Crowd-control haste and marked-target damage amplification",
    "bestFor": "Control mages and supports with reliable crowd-control abilities, which also benefit from its conditional Ability Haste.",
    "from": [
      "bandleglass-mirror",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "kaenic-rookern",
    "name": "Kaenic Rookern",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/kaenic-rookern.png",
    "stats": [
      "+350 Health",
      "+80 Magic Resistance",
      "+100% Base Health Regeneration"
    ],
    "passive": "Magebane - After not taking magic damage for 12 seconds, gain a magic shield that absorbs damage (equal to 50-150+14% of max Health).",
    "shortDescription": "Magic resist and shield",
    "bestFor": "Health-stacking tanks and bruisers that can refresh the shield between enemy spell rotations.",
    "from": [
      "negatron-cloak",
      "spectres-cowl"
    ],
    "into": []
  },
  {
    "id": "lich-bane",
    "name": "Lich Bane",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/lich-bane.png",
    "stats": [
      "+100 Ability Power",
      "+10 Ability Haste",
      "+6% Movement Speed"
    ],
    "passive": "+100 Ability Power • UNIQUE - Spellblade: After using an ability, your next basic attack within 10 seconds deals 75% base AD (+50% AP) bonus magic damage on-hit. (1.5 second cooldown which begins after the empowered attack) • UNIQUE - Bane: +6% Movement Speed.",
    "shortDescription": "AP and spellblade",
    "bestFor": "AP assassins, burst mages, and hybrid casters with empowered attacks or low-cooldown spells.",
    "from": [
      "aether-wisp",
      "amplifying-tome",
      "sheen"
    ],
    "into": []
  },
  {
    "id": "ludens-echo",
    "name": "Luden's Echo",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/ludens-echo.png",
    "stats": [
      "+100 Ability Power",
      "+500 Mana",
      "+10 Ability Haste"
    ],
    "passive": "Echo: Your next damaging ability or empowered attack deals 80 (+9% AP) magic damage to its main target and up to 5 nearby enemies. Each unused secondary target adds 22.5 (+1.4% AP) damage to the main target. (9 second cooldown)",
    "shortDescription": "AP and magic damage",
    "bestFor": "Burst mages, roaming mid laners, and poke casters that trigger the Echo proc reliably.",
    "from": [
      "lost-chapter",
      "hextech-alternator"
    ],
    "into": []
  },
  {
    "id": "malignance",
    "name": "Malignance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/malignance.png",
    "stats": [
      "+90 Ability Power",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "+90 Ability Power • +500 Mana • +15 Ability Haste • UNIQUE - Scorn: Your ultimate abilities gain 20 Ability Haste. • UNIQUE - Hatefog: Damaging a champion with your ultimate burns the ground beneath them for 3s, dealing magic damage equal to 60 plus 5% Ability Power per second and reducing their Magic Resist by 10.",
    "shortDescription": "AP and magic damage",
    "bestFor": "Ultimate-reliant AP mages with persistent, multi-hit, or area-of-effect ultimates.",
    "from": [
      "lost-chapter",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "manamune",
    "name": "Manamune",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/manamune.png",
    "stats": [
      "+40 Attack Damage",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "Awe: Gain Attack Damage equal to 2% maximum Mana and refund 15% of Mana spent. • Mana Charge: Basic attacks and Mana expenditure grant 14 maximum Mana, up to 700. This can trigger 3 times per 10 seconds. At full stacks, transform into Muramana. • Limited to one Tear of the Goddess item.",
    "shortDescription": "AD and mana scaling",
    "bestFor": "Mana-hungry poke marksmen and physical ability casters with frequent attacks or spells.",
    "from": [
      "caulfields-warhammer",
      "tear-of-the-goddess",
      "long-sword"
    ],
    "into": [
      "muramana"
    ]
  },
  {
    "id": "muramana",
    "name": "Muramana",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/muramana.png",
    "stats": [
      "+40 Attack Damage",
      "+15 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "Awe: Gain Attack Damage equal to 2% maximum Mana and refund 15% of Mana spent. • Shock: Basic attacks add physical damage equal to 1.5% maximum Mana. Abilities add physical damage equal to 3.5% maximum Mana for melee champions or 3% for ranged champions. Shock does not spend Mana. • Transforms from Manamune at 700 Mana Charge.",
    "shortDescription": "Upgraded Manamune with the Shock passive",
    "bestFor": "Fully stacked Tear users such as mana-intensive poke carries and AD casters.",
    "from": [
      "manamune"
    ],
    "into": []
  },
  {
    "id": "mantle-of-the-twelfth-hour",
    "name": "Mantle of the Twelfth Hour",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/mantle-of-the-twelfth-hour.png",
    "stats": [
      "+600 Health",
      "+20 Ability Haste"
    ],
    "passive": "Lifeline: Falling below 30% Health grants 200-300 bonus Health for 5 seconds, based on level. Over those 5 seconds, heal for 200-400 + 120% bonus Armor + 120% bonus Magic Resistance + 15% bonus Health. Also gain 10% size, 10% Movement Speed, and 20% Tenacity during the effect.",
    "shortDescription": "Health, haste, and a low-health recovery effect",
    "bestFor": "Health-stacking tanks and bruisers that remain active after dropping below the trigger threshold.",
    "from": [
      "kindlegem",
      "giants-belt"
    ],
    "into": []
  },
  {
    "id": "maw-of-malmortius",
    "name": "Maw of Malmortius",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/maw-of-malmortius.png",
    "stats": [
      "+55 Attack Damage",
      "+45 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE - Lifeline: Upon taking magic damage that would reduce your Health below 35%, gain 10% Omnivamp until the end of combat and a magic shield that absorbs 220-530 magic damage for 3 seconds. (75 second cooldown)",
    "shortDescription": "AD and magic shield",
    "bestFor": "AD fighters, assassins, and marksmen that can use the shield window to continue dealing damage.",
    "from": [
      "hexdrinker",
      "hexdrinker"
    ],
    "into": []
  },
  {
    "id": "morellonomicon",
    "name": "Morellonomicon",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2550,
    "iconUrl": "/wr-items/morellonomicon.png",
    "stats": [
      "+300 Health",
      "+75 Ability Power",
      "+15 Ability Haste"
    ],
    "passive": "+90 Ability Power • +300 Health • +15 Ability Haste • UNIQUE - Affliction: Dealing magic damage to enemy champions inflicts 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AP and grievous wounds",
    "bestFor": "Mages, AP supports, and battlemages with reliable area damage or damage-over-time.",
    "from": [
      "oblivion-orb",
      "kindlegem",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "mortal-reminder",
    "name": "Mortal Reminder",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/mortal-reminder.png",
    "stats": [
      "+35 Attack Damage",
      "+25% Critical Strike Chance",
      "+30% Armor Penetration"
    ],
    "passive": "Sepsis: Physical damage to enemy champions applies 50% Grievous Wounds for 3 seconds.",
    "shortDescription": "AD and grievous wounds",
    "bestFor": "Marksmen and physical damage dealers that can repeatedly hit or damage several targets.",
    "from": [
      "last-whisper",
      "executioners-calling",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "nashors-tooth",
    "name": "Nashor's Tooth",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/nashors-tooth.png",
    "stats": [
      "+50% Attack Speed",
      "+15 Ability Haste",
      "+80 Ability Power"
    ],
    "passive": "Gnaw: Basic attacks add magic damage equal to 15 + 20% bonus Ability Power.",
    "shortDescription": "Ability power and attack speed with magic on-hit damage",
    "bestFor": "AP duelists, on-hit mages, and hybrid carries that weave abilities with sustained basic attacks.",
    "from": [
      "fiendish-codex",
      "blasting-wand",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "navori-quickblades",
    "name": "Navori Quickblades",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/navori-quickblades.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE - Deft Strikes: Attacks reduce the remaining cooldowns of your basic abilities by 15%.",
    "shortDescription": "Crit and cooldown reduction",
    "bestFor": "Crit marksmen and melee crit carries with high-value, repeatedly castable basic abilities.",
    "from": [
      "dagger",
      "dagger",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "oceanids-trident",
    "name": "Oceanid's Trident",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/oceanids-trident.png",
    "stats": [
      "+200 Health",
      "+80 Ability Power",
      "+10 Ability Haste"
    ],
    "passive": "+80 Ability Power • +10 Ability Haste • UNIQUE - Lethal Weapon: Dealing ability damage to an enemy champion reduces shields they gain for 3s (area abilities apply 5% bonus AP + 25% shield reduction, capped at 45%; single-target abilities apply 5% bonus AP + 40% shield reduction, capped at 60%).",
    "shortDescription": "AP and anti-shield",
    "bestFor": "AP champions with reliable multi-target or repeated ability damage that can keep shield reduction applied.",
    "from": [
      "fiendish-codex",
      "blasting-wand",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "phantom-dancer",
    "name": "Phantom Dancer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/phantom-dancer.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+7% Movement Speed"
    ],
    "passive": "Spectral Waltz: Attacking a champion grants 6% Attack Speed and 1% Movement Speed for 6 seconds per stack, stacking up to 5 times.",
    "shortDescription": "Attack speed and movement",
    "bestFor": "Mobile marksmen and melee crit carries that continuously attack and reposition.",
    "from": [
      "dagger",
      "dagger",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "randuins-omen",
    "name": "Randuin's Omen",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/randuins-omen.png",
    "stats": [
      "+400 Health",
      "+75 Armor"
    ],
    "passive": "UNIQUE - Countercurrent: Gain 1 stack of Countercurrent when Critically Struck by physical damage. Each stack grants 5% Movement Speed and 5% Slow Resist. Max 4 stacks. • UNIQUE - Resilience: Critical Strikes deal 30% less physical damage to you.",
    "shortDescription": "Armor and anti-crit",
    "bestFor": "Tanks and bruisers expected to absorb repeated attacks from critical-strike carries.",
    "from": [
      "wardens-mail",
      "giants-belt"
    ],
    "into": []
  },
  {
    "id": "riftmaker",
    "name": "Riftmaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/riftmaker.png",
    "stats": [
      "+350 Health",
      "+70 Ability Power",
      "+15 Ability Haste"
    ],
    "passive": "+70 Ability Power • +350 Health • +15 Ability Haste • UNIQUE - Void Corruption: While in combat with enemy champions, deal 2% bonus damage per second, up to 8%. At maximum strength, gain 10% (melee) / 6% (ranged) Omnivamp. • UNIQUE - Void Infusion: Gain Ability Power equal to 2% of your bonus Health.",
    "shortDescription": "AP, ramping damage and omnivamp",
    "bestFor": "AP bruisers, battlemages, and sustained-damage casters that remain in champion combat.",
    "from": [
      "haunting-guise",
      "fiendish-codex"
    ],
    "into": []
  },
  {
    "id": "rod-of-ages",
    "name": "Rod of Ages",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/rod-of-ages.png",
    "stats": [
      "+350 Health",
      "+50 Ability Power",
      "+400 Mana"
    ],
    "passive": "+50 Ability Power • +350 Health • +400 Mana • UNIQUE - Eternity: Restore mana equal to 20% of damage taken from champions. Restore health equal to 20% of mana spent, up to 25 per cast. • UNIQUE - Veteran: Every 45 seconds gain 20 Health, 40 Mana, and 4 Ability Power, stacking up to 10 times (maximum 200 Health, 400 Mana, 40 Ability Power).",
    "shortDescription": "AP and scaling",
    "bestFor": "Mana-hungry scaling mages and AP bruisers that value durability as much as immediate damage.",
    "from": [
      "blasting-wand",
      "catalyst-of-aeons"
    ],
    "into": []
  },
  {
    "id": "rylais-crystal-scepter",
    "name": "Rylai's Crystal Scepter",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2700,
    "iconUrl": "/wr-items/rylais-crystal-scepter.png",
    "stats": [
      "+350 Health",
      "+65 Ability Power"
    ],
    "passive": "+80 Ability Power • +350 Health • UNIQUE - Icy: Damaging active abilities slow enemies by 30% for 0.75 seconds.",
    "shortDescription": "AP and slow",
    "bestFor": "Damage-over-time mages, battlemages, and AP champions with persistent area effects.",
    "from": [
      "blasting-wand",
      "giants-belt",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "serpents-fang",
    "name": "Serpent's Fang",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/serpents-fang.png",
    "stats": [
      "+50 Attack Damage",
      "+10 Ability Haste",
      "+15 Armor Penetration"
    ],
    "passive": "Armor penetration: 15 • Shield Reaver: Dealing damage to an enemy champion reduces any shields they gain for 3s. Melee champions apply (10% of bonus Attack Damage + 40)% shield reduction, capped at 60%; while ranged champions apply (10% of bonus Attack Damage + 25)% shield reduction, capped at 45%. When you damage an enemy who is unaffected by Shield Reaver, all shields on them are reduced by the same values.",
    "shortDescription": "Lethality and shield break",
    "bestFor": "AD assassins, lethality fighters, and physical casters that apply damage before or during shield windows.",
    "from": [
      "caulfields-warhammer",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "spear-of-shojin",
    "name": "Spear of Shojin",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/spear-of-shojin.png",
    "stats": [
      "+450 Health",
      "+40 Attack Damage",
      "+20 Ability Haste"
    ],
    "passive": "Unique - Dragonforce: Gain 20 Basic Ability Haste. • Unique - Focused Will: Dealing damage to monsters or enemies with abilities increases your champion’s ability and passive damage by 3% for 6s. (Stacks 4 times)",
    "shortDescription": "AD and ability haste",
    "bestFor": "AD casters, bruisers, and junglers with several damaging basic abilities and long combat patterns.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "staff-of-flowing-waters",
    "name": "Staff of Flowing Waters",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/staff-of-flowing-waters.png",
    "stats": [
      "+50 Ability Power",
      "+10 Ability Haste",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Rapids: Healing or shielding another allied champion grants both of you 40 Ability Power and 15 Ability Haste for 6 seconds.",
    "shortDescription": "Support AP item",
    "bestFor": "Enchanters supporting AP carries, ability-heavy teams, or multiple spellcasters.",
    "from": [
      "fiendish-codex",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "steraks-gage",
    "name": "Sterak's Gage",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/steraks-gage.png",
    "stats": [
      "+400 Health",
      "+20% Tenacity"
    ],
    "passive": "UNIQUE - STERAK'S FURY: Triggering LIFELINE increases size for 3 seconds. • UNIQUE - LIFELINE: If you would take damage that would reduce maximum Health below 35%, you first gain a shield that absorbs 75% of your bonus Health that decays over 3 seconds. (75 second cooldown) • Can only be purchased on melee champions.",
    "shortDescription": "AD and lifeline",
    "bestFor": "Melee juggernauts, divers, and bruisers with high base Attack Damage and several Health items.",
    "from": [
      "bf-sword",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "sundered-sky",
    "name": "Sundered Sky",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/sundered-sky.png",
    "stats": [
      "+40 Attack Damage",
      "+15 Ability Haste",
      "+350 Health"
    ],
    "passive": "Lightshield Strike - The first attack against an enemy champion Critically Strikes (6s cooldown per target), dealing 160% damage and restoring Health (equal to 125% of base Attack Damage + 5% of missing Health) to you.",
    "shortDescription": "AD and healing",
    "bestFor": "Bruisers, divers, and skirmishers that survive long enough to trigger Lightshield Strike on multiple targets.",
    "from": [
      "caulfields-warhammer",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "terminus",
    "name": "Terminus",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/terminus.png",
    "stats": [
      "+35 Attack Damage",
      "+35% Attack Speed"
    ],
    "passive": "Shadow: Basic attacks add 30 magic damage on hit. • Juxtaposition: Attacks alternate Light and Dark effects. Light grants 5-8 Armor and Magic Resistance per stack, based on level; Dark grants 10% Armor Penetration and Magic Penetration per stack. Each effect stacks up to 3 times.",
    "shortDescription": "AD and armor shred",
    "bestFor": "Hybrid and on-hit marksmen or duelists that deal meaningful physical and magic damage.",
    "from": [
      "hearthbound-axe",
      "recurve-bow"
    ],
    "into": []
  },
  {
    "id": "the-collector",
    "name": "The Collector",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/the-collector.png",
    "stats": [
      "+50 Attack Damage",
      "+25% Critical Strike Chance",
      "+10 Armor Penetration"
    ],
    "passive": "Death and Taxes: Your damage executes enemy champions left below 5% maximum Health. Each execution permanently raises the threshold by 0.1 percentage points and awards 25 additional gold.",
    "shortDescription": "AD and execute",
    "bestFor": "Snowballing marksmen, crit assassins, and physical carries with burst or damage-over-time that secures low-Health kills.",
    "from": [
      "noonquiver",
      "serrated-dirk"
    ],
    "into": []
  },
  {
    "id": "thornmail",
    "name": "Thornmail",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2850,
    "iconUrl": "/wr-items/thornmail.png",
    "stats": [
      "+200 Health",
      "+75 Armor"
    ],
    "passive": "UNIQUE - THORNS: When struck by an attack, deal 20 + 6% Bonus Armor + 1% Bonus Health magic damage to the attacker. • UNIQUE - ENTWINE: Apply Grievous Wounds to enemy champions for 3s when struck by their attacks or when dealing damage to them.",
    "shortDescription": "Armor and anti-heal",
    "bestFor": "Tanks and durable frontliners that enemy basic attackers cannot simply ignore.",
    "from": [
      "bramble-vest",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "titanic-hydra",
    "name": "Titanic Hydra",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/titanic-hydra.png",
    "stats": [
      "+450 Health",
      "+40 Attack Damage"
    ],
    "passive": "UNIQUE - Cleave: Every 1.75 seconds, your next attack deals bonus physical damage equal to 25 + 3% bonus Health (also applies to turrets), creating a shockwave (550 range) that deals physical damage equal to 80 + 10% bonus Health to enemies behind the target. (Ranged champions deal 75% of the damage.)",
    "shortDescription": "Health and cleave",
    "bestFor": "Tanky fighters, juggernauts, and split pushers that already buy substantial Health.",
    "from": [
      "pickaxe",
      "jaurims-fist",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "winters-approach",
    "name": "Winter's Approach",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/winters-approach.png",
    "stats": [
      "+500 Health",
      "+500 Mana",
      "+15 Ability Haste"
    ],
    "passive": "Awe: Gain bonus Health equal to 15% maximum Mana and refund 15% of Mana spent. • Mana Charge: Basic attacks, spending Mana, or taking damage from champions, structures, or epic monsters grants 14 maximum Mana, up to 700. Triggers at most 3 times per 10 seconds. At full stacks, transform into Fimbulwinter. • Limited to one Tear of the Goddess item.",
    "shortDescription": "Tank and mana scaling",
    "bestFor": "Mana-hungry tanks and control frontliners that frequently cast, attack, or absorb champion damage.",
    "from": [
      "tear-of-the-goddess",
      "kindlegem",
      "giants-belt"
    ],
    "into": [
      "fimbulwinter"
    ]
  },
  {
    "id": "fimbulwinter",
    "name": "Fimbulwinter",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2600,
    "iconUrl": "/wr-items/fimbulwinter.png",
    "stats": [
      "+500 Health",
      "+15 Ability Haste",
      "+1200 Mana"
    ],
    "passive": "Awe: Gain bonus Health equal to 15% maximum Mana and refund 15% of Mana spent. • Frozen Colossus: Impairing an enemy champion's movement grants a 3-second shield for 120 + 4.5% maximum Mana. The shield is 80% stronger with more than one enemy champion nearby. Ranged champions receive half the shielding. (8 second cooldown) • Transforms from Winter's Approach at 700 Mana Charge.",
    "shortDescription": "Upgraded Winter's Approach with the Frozen Colossus shield",
    "bestFor": "Fully stacked Winter's Approach users with reliable crowd control; ranged champions receive shields at half strength.",
    "from": [
      "winters-approach"
    ],
    "into": []
  },
  {
    "id": "wits-end",
    "name": "Wit's End",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/wits-end.png",
    "stats": [
      "+50% Attack Speed",
      "+45 Magic Resistance",
      "+20% Tenacity"
    ],
    "passive": "At Wit's End: Basic attacks add 40 magic damage on hit.",
    "shortDescription": "Attack speed and magic resist",
    "bestFor": "On-hit marksmen, attack-speed fighters, and hybrid duelists with constant basic-attack uptime.",
    "from": [
      "recurve-bow",
      "negatron-cloak",
      "dagger"
    ],
    "into": []
  },
  {
    "id": "deaths-dance",
    "name": "Death's Dance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/deaths-dance.png",
    "stats": [
      "+50 Attack Damage",
      "+45 Armor",
      "+15 Ability Haste"
    ],
    "passive": "Cauterize: Store 30% of incoming physical and magic damage, or 12% for ranged champions, then take the stored amount as true damage over 3 seconds. • Defy: When a champion dies within 3 seconds of taking your damage, clear the remaining stored damage and heal for 90% bonus Attack Damage over 2 seconds.",
    "shortDescription": "AD and damage delay",
    "bestFor": "Divers, skirmishers, and bruisers that commit deeply and chain kills or assists.",
    "from": [
      "pickaxe",
      "caulfields-warhammer",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "runaans-hurricane",
    "name": "Runaan's Hurricane",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/runaans-hurricane.png",
    "stats": [
      "+40% Attack Speed",
      "+25% Critical Strike Chance",
      "+4% Movement Speed"
    ],
    "passive": "Wind's Fury: Basic attacks fire bolts at 2 nearby enemies. Each bolt deals 55% Attack Damage as physical damage, can critically strike, and applies on-hit effects.",
    "shortDescription": "Attack speed and cleave",
    "bestFor": "Ranged on-hit and crit marksmen with useful attack modifiers and safe front-to-back positioning.",
    "from": [
      "zeal",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "yordle-trap",
    "name": "Yordle Trap",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/yordle-trap.png",
    "stats": [
      "+200 Health",
      "+20 Armor",
      "+15 Ability Haste",
      "+20 Magic Resistance"
    ],
    "passive": "Catcher: Slowing or immobilizing a champion empowers you for 8 seconds (melee) or 4 seconds (ranged), granting 20 Movement Speed. During the effect, you and nearby allies gain 30% Attack Speed (melee) or 20% (ranged). You receive 20 gold when an empowered ally, including yourself, gets a kill.",
    "shortDescription": "Crowd-control-triggered team Attack Speed",
    "bestFor": "Control tanks and supports with reliable slows or immobilization, paired with allies who attack during the buff.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "youmuus-ghostblade",
    "name": "Youmuu's Ghostblade",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/youmuus-ghostblade.png",
    "stats": [
      "+55 Attack Damage",
      "+15 Ability Haste",
      "+15 Armor Penetration",
      "+4% Movement Speed"
    ],
    "passive": "Momentum: After 3 seconds out of combat with enemy champions, gain 30 Movement Speed for melee champions or 20 for ranged champions.",
    "shortDescription": "Lethality and movement",
    "bestFor": "AD assassins, roaming physical mids, and aggressive junglers that benefit from out-of-combat movement rather than an Attack Speed proc.",
    "from": [
      "serrated-dirk",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "zekes-convergence",
    "name": "Zeke's Convergence",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/zekes-convergence.png",
    "stats": [
      "+300 Health",
      "+25 Armor",
      "+10 Ability Haste",
      "+25 Magic Resistance"
    ],
    "passive": "Converge: Gain 10 Ultimate Ability Haste. • Frostfire Tempest: Casting your ultimate deals 150 magic damage and slows nearby enemies by 30% over 5 seconds. If no enemy champion is nearby at cast time, activation waits until an enemy enters range or up to 5 seconds have passed.",
    "shortDescription": "Support tank item",
    "bestFor": "Engage tanks and ultimate-focused supports that benefit from mixed resistances and Ultimate Ability Haste.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "duskblade-of-draktharr",
    "name": "Duskblade of Draktharr",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/duskblade-of-draktharr.png",
    "stats": [
      "+55 Attack Damage",
      "+10 Ability Haste",
      "+18 Armor Penetration"
    ],
    "passive": "UNIQUE - RAZOR: +18 armor penetration • UNIQUE - NIGHTSTALKER: First basic attack against an enemy champion causes 60 - 160 bonus physical damage and slows enemies by 99% for 0.35 seconds. Cooldown will be refreshed when an enemy has been taken down.",
    "shortDescription": "Armor penetration and burst",
    "bestFor": "AD assassins and physical skirmishers that weave attacks into burst combos.",
    "from": [
      "serrated-dirk",
      "caulfields-warhammer"
    ],
    "into": []
  },
  {
    "id": "harmonic-echo",
    "name": "Harmonic Echo",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/harmonic-echo.png",
    "stats": [
      "+200 Health",
      "+25 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Harmonic Echo: Healing or shielding an allied champion links 30% of the heal or 35% of the shield to the nearest eligible allied champion with the lowest percentage Health, excluding yourself. If no other ally is in range, the original recipient receives the additional healing or shielding.",
    "shortDescription": "Chain ally healing and shielding",
    "bestFor": "Enchanters with substantial heals or shields and allies who can remain within linking range.",
    "from": [
      "bandleglass-mirror",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "infinity-orb",
    "name": "Infinity Orb",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/infinity-orb.png",
    "stats": [
      "+110 Ability Power",
      "+15 Magic Penetration"
    ],
    "passive": "UNIQUE - Balance: +15 Magic Penetration. • UNIQUE - Inevitable Demise: Abilities and empowered attacks Critically Strike for 20% bonus damage against enemies below 40% Health.",
    "shortDescription": "AP and low-health damage",
    "bestFor": "AP assassins, burst mages, and aggressive magic-damage carries.",
    "from": [
      "hextech-alternator",
      "needlessly-large-rod"
    ],
    "into": []
  },
  {
    "id": "liandrys-torment",
    "name": "Liandry's Torment",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/liandrys-torment.png",
    "stats": [
      "+300 Health",
      "+60 Ability Power"
    ],
    "passive": "+60 Ability Power • +300 Health • UNIQUE Passive - Torment: Damaging abilities or empowered attacks deal 2% of the target's max Health as bonus magic damage each second, over 3 seconds. • UNIQUE Passive - Suffering: While in combat with enemy champions, gain 2% increased damage every second, up to 6%.",
    "shortDescription": "AP and burn damage",
    "bestFor": "Damage-over-time mages, battlemages, and AP casters with persistent area effects.",
    "from": [
      "fated-ashes",
      "haunting-guise"
    ],
    "into": []
  },
  {
    "id": "redemption",
    "name": "Redemption",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/redemption.png",
    "stats": [
      "+40 Ability Power",
      "+10 Ability Haste",
      "+8% Heal and Shield Power",
      "+50% Base Mana Regeneration"
    ],
    "passive": "UNIQUE Active - Salvation: Select a large area. After 2.5 seconds, call down a beam of light that heals allied champions for 150-350 Health (based on ally level) and burns enemy champions for true damage equal to 10% of their maximum Health. (60 second cooldown) • Can be activated while dead.",
    "shortDescription": "Active AoE heal and enemy true-damage burn",
    "bestFor": "Enchanters and utility supports that already provide teamwide protection and can aim the delayed effect well.",
    "from": [
      "fiendish-codex",
      "forbidden-idol"
    ],
    "into": []
  },
  {
    "id": "seryldas-grudge",
    "name": "Serylda's Grudge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/seryldas-grudge.png",
    "stats": [
      "+50 Attack Damage",
      "+15 Ability Haste",
      "+35% Armor Penetration"
    ],
    "passive": "Icy: Damaging active abilities and empowered attacks slow enemies below 60% Health by 30% for 1 second.",
    "shortDescription": "AD and slow",
    "bestFor": "Physical poke champions, assassins, and ability-based carries rather than pure basic-attack marksmen.",
    "from": [
      "caulfields-warhammer",
      "last-whisper"
    ],
    "into": []
  },
  {
    "id": "sunfire-aegis",
    "name": "Sunfire Aegis",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/sunfire-aegis.png",
    "stats": [
      "+350 Health",
      "+40 Armor",
      "+15 Ability Haste"
    ],
    "passive": "Immolate: In combat, deal 20 + 1.5% bonus Health magic damage each second to nearby enemies. Damage is increased to 175%-250% against minions and 130% against monsters.",
    "shortDescription": "Tank and burn damage",
    "bestFor": "Melee frontliners and tank junglers with reliable proximity to targets and bonus Health to scale Immolate.",
    "from": [
      "bamis-cinder",
      "chain-vest"
    ],
    "into": []
  },
  {
    "id": "mejais-soulstealer",
    "name": "Mejai's Soulstealer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 1800,
    "iconUrl": "/wr-items/mejais-soulstealer.png",
    "stats": [
      "+70 Health",
      "+25 Ability Power"
    ],
    "passive": "Glory: Gain Glory stacks when engaging in taking down enemy champions, up to a maximum of 30 stacks. Lose 10 stacks on Death. Melee champions gain 3 stacks for each champion kill and 2 stacks for each assist. Ranged champions gain 4 stacks for each champion kill and 2 stacks for each assist. • Fear: Gain 5 Ability Power for each stack of Glory, and 10% bonus movement speed once you reach at least 10 stacks of Glory.",
    "shortDescription": "AP and scaling",
    "bestFor": "Safe AP assassins, long-range mages, and roaming AP champions with strong escape tools.",
    "from": [
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "hollow-radiance",
    "name": "Hollow Radiance",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/hollow-radiance.png",
    "stats": [
      "+400 Health",
      "+40 Magic Resistance",
      "+15 Ability Haste"
    ],
    "passive": "IMMOLATE: While in combat, deal Magic Damage equal to (20 ~ 30 + 1% Bonus Health) per second for 5s. Deals 125% Damage against monsters and 200% Damage against minions. • DESOLATE: Killing a neutral monster or an enemy deals Magic Damage equal to (30 + 2% Bonus Health) in an area around them.",
    "shortDescription": "Defense and burn damage",
    "bestFor": "Tanks and juggernauts facing magic damage while also needing faster side-wave or camp clearing.",
    "from": [
      "bamis-cinder",
      "negatron-cloak"
    ],
    "into": []
  },
  {
    "id": "unending-despair",
    "name": "Unending Despair",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/unending-despair.png",
    "stats": [
      "+300 Health",
      "+40 Armor",
      "+40 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "ANGUISH: While in combat with champions, every 4 seconds deal magic damage equal to 3% of your maximum Health to nearby enemy champions, and heal yourself for 250% of the damage dealt, Anguish is not affected by item Ability Haste.",
    "shortDescription": "Defense and sustain",
    "bestFor": "Tanks and juggernauts designed to stand in the middle of long teamfights.",
    "from": [
      "chain-vest",
      "negatron-cloak",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "lord-dominiks-regard",
    "name": "Lord Dominik's Regard",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/lord-dominiks-regard.png",
    "stats": [
      "+35 Attack Damage",
      "+25% Critical Strike Chance",
      "+35% Armor Penetration"
    ],
    "passive": "PASSIVE - GIANT SLAYER: Deal bonus damage based on the enemy champion's bonus Health, up to 12% bonus damage when the enemy champion has 1200 bonus Health.",
    "shortDescription": "AD and armor penetration",
    "bestFor": "Critical-strike marksmen and ranged physical carries focused on front-to-back damage.",
    "from": [
      "last-whisper",
      "noonquiver"
    ],
    "into": []
  },
  {
    "id": "guinsoos-rageblade",
    "name": "Guinsoo's Rageblade",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/guinsoos-rageblade.png",
    "stats": [
      "+25% Attack Speed",
      "+30 Ability Power",
      "+35 Attack Damage"
    ],
    "passive": "Wrath: Basic attacks add 30 magic damage on hit. • Seething Strike: Basic attacks grant 8% Attack Speed per stack, up to 4 stacks. At full stacks, every third attack applies on-hit effects one additional time.",
    "shortDescription": "Hybrid on-hit damage and repeated on-hit triggers",
    "bestFor": "Hybrid on-hit marksmen and duelists with powerful attack-triggered effects.",
    "from": [
      "pickaxe",
      "recurve-bow",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "radiant-virtue",
    "name": "Radiant Virtue",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/radiant-virtue.png",
    "stats": [
      "+300 Health",
      "+30 Armor",
      "+10 Ability Haste",
      "+30 Magic Resistance"
    ],
    "passive": "Guiding Light: Upon Casting your ultimate ability, you Transcend, increasing your Max Health by 10% for 6s. While Transcended, you and allied champions within 1200 units of you heal for 2.5% of your max Health per second over the duration (60s Cooldown). ( Heals reduced by 50% for ranged champions)",
    "shortDescription": "Support durability",
    "bestFor": "Engage tanks and utility frontliners with reliable fight-starting ultimates.",
    "from": [
      "giants-belt",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "knights-vow",
    "name": "Knight's Vow",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/knights-vow.png",
    "stats": [
      "+40 Armor",
      "+200 Health",
      "+10 Ability Haste"
    ],
    "passive": "SACRIFICE: When your Worthy ally is nearby, 12% of the damage they take is redirected to you, and you are healed for 10% of the damage they deal to champions. • PLEDGE: When you buy the item, you can designate an ally champion who is Worthy. (You can re-designate another champion by selling and repurchasing the item)",
    "shortDescription": "Support protection",
    "bestFor": "Tank supports and protective frontliners with enough durability to absorb redirected damage.",
    "from": [
      "chain-vest",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "kraken-slayer",
    "name": "Kraken Slayer",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/kraken-slayer.png",
    "stats": [
      "+45 Attack Damage",
      "+35% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Bring It Down: Every third basic attack adds 150-210 physical damage for melee champions or 120-168 for ranged champions, scaling with level. Each 1% of the target's missing Health increases this damage by 0.75%, up to 75% bonus damage.",
    "shortDescription": "Attack speed and true damage",
    "bestFor": "Attack-speed marksmen and basic-attack duelists with uninterrupted target access.",
    "from": [
      "hearthbound-axe",
      "recurve-bow",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "abyssal-mask",
    "name": "Abyssal Mask",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/abyssal-mask.png",
    "stats": [
      "+350 Health",
      "+45 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "Unmake: Enemy champions within 6.5 meters take 12% increased magic damage.",
    "shortDescription": "Magic resistance and nearby magic-damage amplification",
    "bestFor": "Tank supports and frontliners that remain near the targets their magic-damage teammates are attacking.",
    "from": [
      "kindlegem",
      "negatron-cloak"
    ],
    "into": []
  },
  {
    "id": "overlords-bloodmail",
    "name": "Overlord's Bloodmail",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3200,
    "iconUrl": "/wr-items/overlords-bloodmail.png",
    "stats": [
      "+30 Attack Damage",
      "+450 Health"
    ],
    "passive": "TYRANNY: Gain Attack Damage equal to 2.5% of your bonus Health. • RETRIBUTION: Gain up to 9% increased Attack Damage based on your missing Health. Reaches the maximum value when below 30% Health.",
    "shortDescription": "Health and attack damage",
    "bestFor": "Health-heavy juggernauts and bruisers that continue fighting below 30% Health.",
    "from": [
      "jaurims-fist",
      "jaurims-fist"
    ],
    "into": []
  },
  {
    "id": "experimental-hexplate",
    "name": "Experimental Hexplate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/experimental-hexplate.png",
    "stats": [
      "+400 Health",
      "+35 Attack Damage",
      "+20% Attack Speed"
    ],
    "passive": "HEXCHARGED: Gain 20 Ultimate Ability Haste. • OVERDRIVE: After casting the ultimate ability, gain 40% (20% for ranged) Attack Speed and 20% (10% for ranged) Move Speed for 8 seconds. (30 second cooldown)",
    "shortDescription": "Attack speed and ultimate-focused DPS",
    "bestFor": "Ultimate-reliant fighters and carries that basic-attack repeatedly after using their ultimate.",
    "from": [
      "dagger",
      "jaurims-fist",
      "phage"
    ],
    "into": []
  },
  {
    "id": "stridebreaker",
    "name": "Stridebreaker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/stridebreaker.png",
    "stats": [
      "+40 Attack Damage",
      "+400 Health",
      "+25% Attack Speed"
    ],
    "passive": "UNIQUE Active - Breaking Wave: Dash a short distance, dealing physical damage equal to 100% AD and slowing enemies by 40% for 3 seconds. (25 second cooldown) • UNIQUE Passive - Stride: Dealing physical damage grants 20 Move Speed for 2 seconds.",
    "shortDescription": "Juggernaut bruiser item with a dash",
    "bestFor": "Melee bruisers and juggernauts whose main weakness is reaching or sticking to mobile carries.",
    "from": [
      "phage",
      "jaurims-fist",
      "dagger"
    ],
    "into": []
  },
  {
    "id": "goredrinker",
    "name": "Goredrinker",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/goredrinker.png",
    "stats": [
      "+45 Attack Damage",
      "+400 Health",
      "+15 Ability Haste",
      "+8% Omnivamp"
    ],
    "passive": "UNIQUE Active - Thirsting Slash: Deal physical damage equal to 175% AD to nearby enemies, healing for 20% AD plus 10% missing Health for each enemy hit. (12 second cooldown)",
    "shortDescription": "Fighter sustain item with AoE healing",
    "bestFor": "Divers, bruisers, and juggernauts with the durability to remain surrounded while the active becomes valuable.",
    "from": [
      "phage",
      "jaurims-fist",
      "ring-of-revelation"
    ],
    "into": []
  },
  {
    "id": "mercurial-scimitar",
    "name": "Mercurial Scimitar",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/mercurial-scimitar.png",
    "stats": [
      "+45 Attack Damage",
      "+40 Magic Resistance",
      "+12% Lifesteal"
    ],
    "passive": "UNIQUE Active - Quicksilver: Remove all crowd-control effects and gain control immunity for 0.25 seconds, then gain 30% Tenacity and 30% Slow Resistance for 1.5 seconds. (60 second cooldown)",
    "shortDescription": "AD cleanse item",
    "bestFor": "Marksmen and AD fighters that can immediately resume attacking after cleansing.",
    "from": [
      "quicksilver-sash",
      "vampiric-scepter",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "galeforce",
    "name": "Galeforce",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/galeforce.png",
    "stats": [
      "+60 Attack Damage",
      "+25% Critical Strike Chance",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Active - Gale Volley: Dash in a chosen direction and fire 3 projectiles at the lowest-Health nearby enemy, each dealing 40-125 (based on level) plus 35% bonus AD physical damage. (60 second cooldown)",
    "shortDescription": "Crit marksman mobility item",
    "bestFor": "Immobile or short-range crit carries that can convert better positioning into a kill or survival.",
    "from": [
      "pickaxe",
      "noonquiver",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "hextech-rocketbelt",
    "name": "Hextech Rocketbelt",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/hextech-rocketbelt.png",
    "stats": [
      "+70 Ability Power",
      "+300 Health",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Active - Rocket Dash: Dash in a target direction and fire 7 magic missiles, each dealing 110 (+15% AP) magic damage. Missiles after the first to hit the same target or monster deal 10% damage. (30 second cooldown)",
    "shortDescription": "AP engage item with a dash",
    "bestFor": "AP assassins, engage mages, and short-range AP divers.",
    "from": [
      "hextech-alternator",
      "kindlegem",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "zhonyas-hourglass",
    "name": "Zhonya's Hourglass",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3300,
    "iconUrl": "/wr-items/zhonyas-hourglass.png",
    "stats": [
      "+110 Ability Power",
      "+40 Armor"
    ],
    "passive": "UNIQUE Active - Stasis: Become untargetable and immune to all damage for 2.5 seconds, but cannot move, attack, cast abilities, or use items. (90 second cooldown)",
    "shortDescription": "AP anti-burst item with Stasis",
    "bestFor": "Mages, AP assassins, and divers that can create value before becoming untargetable.",
    "from": [
      "needlessly-large-rod",
      "seekers-armguard"
    ],
    "into": []
  },
  {
    "id": "gargoyle-stoneplate",
    "name": "Gargoyle Stoneplate",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/gargoyle-stoneplate.png",
    "stats": [
      "+45 Armor",
      "+45 Magic Resistance",
      "+200 Health",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE Active - Gargoyle: Gain a shield equal to 100 + 90% bonus Health that decays over 2.5 seconds.",
    "shortDescription": "Tank shielding item",
    "bestFor": "Engage tanks and Health-stacking supports that initiate in the center of the enemy team.",
    "from": [
      "chain-vest",
      "negatron-cloak",
      "ruby-crystal"
    ],
    "into": []
  },
  {
    "id": "blackfire-torch",
    "name": "Blackfire Torch",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/blackfire-torch.png",
    "stats": [
      "+80 Ability Power",
      "+500 Mana",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Black Flame: Damaging abilities deal 20 (+2% AP) magic damage per second for 3 seconds (40 (+2% AP) per second against monsters). • UNIQUE Passive - Dark Flame: Gain 4% AP for every enemy champion, epic monster, or large monster affected by Black Flame.",
    "shortDescription": "Burn-damage mage item",
    "bestFor": "High-frequency mages, damage-over-time casters, and AP junglers with repeated area damage.",
    "from": [
      "lost-chapter",
      "fated-ashes"
    ],
    "into": []
  },
  {
    "id": "void-staff",
    "name": "Void Staff",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/void-staff.png",
    "stats": [
      "+95 Ability Power",
      "+40% Magic Penetration"
    ],
    "passive": "UNIQUE - Dissolve: +40% Magic Penetration.",
    "shortDescription": "Percent magic penetration item",
    "bestFor": "AP carries and mages responsible for damaging MR-stacking frontliners.",
    "from": [
      "needlessly-large-rod",
      "void-amethyst"
    ],
    "into": []
  },
  {
    "id": "cryptbloom",
    "name": "Cryptbloom",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/cryptbloom.png",
    "stats": [
      "+75 Ability Power",
      "+30% Magic Penetration",
      "+20 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Life from Death: When an enemy champion dies within 3 seconds of taking damage from you, create a nova at their location that heals nearby allied champions for 100 (+20% AP) Health. (60 second cooldown)",
    "shortDescription": "Magic penetration and haste item",
    "bestFor": "Utility mages, frequent casters, and AP champions fighting alongside grouped teammates.",
    "from": [
      "fiendish-codex",
      "void-amethyst",
      "amplifying-tome"
    ],
    "into": []
  },
  {
    "id": "bloodletters-curse",
    "name": "Bloodletter's Curse",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/bloodletters-curse.png",
    "stats": [
      "+65 Ability Power",
      "+350 Health",
      "+15 Ability Haste"
    ],
    "passive": "UNIQUE Passive - Wicked Decay: Dealing magic damage with abilities or passives reduces the target's Magic Resistance by 7.5% for 6 seconds, stacking up to a maximum of 30% reduction.",
    "shortDescription": "Magic resist shred item",
    "bestFor": "Burn mages, battlemages, and AP champions with persistent multi-hit or area effects.",
    "from": [
      "haunting-guise",
      "fiendish-codex"
    ],
    "into": []
  },
  {
    "id": "banshees-veil",
    "name": "Banshee's Veil",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/banshees-veil.png",
    "stats": [
      "+105 Ability Power",
      "+40 Magic Resistance"
    ],
    "passive": "UNIQUE Passive - Nullify: Grants a spell shield that blocks the next enemy ability. (30 second cooldown)",
    "shortDescription": "AP anti-burst spell shield",
    "bestFor": "Mages and AP assassins that need protection while positioning or entering a fight.",
    "from": [
      "verdant-barrier",
      "blasting-wand"
    ],
    "into": []
  },
  {
    "id": "dusk-and-dawn",
    "name": "Dusk and Dawn",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3100,
    "iconUrl": "/wr-items/dusk-and-dawn.png",
    "stats": [
      "+60 Ability Power",
      "+300 Health",
      "+20 Ability Haste",
      "+20% Attack Speed"
    ],
    "passive": "Spellblade: After casting an ability, your next attack adds magic damage equal to 75% base Attack Damage + 10% Ability Power and heals you for 10% Ability Power + 3% bonus Health. A short time later, apply an extra on-hit effect. (1.5 second cooldown) Damage to structures is reduced.",
    "shortDescription": "Hybrid spellblade item",
    "bestFor": "Close-range AP duelists and hybrid casters with low-cooldown abilities and meaningful on-hit effects.",
    "from": [
      "blasting-wand",
      "sheen",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "stormsurge",
    "name": "Stormsurge",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2800,
    "iconUrl": "/wr-items/stormsurge.png",
    "stats": [
      "+90 Ability Power",
      "+15 Magic Penetration",
      "+6% Movement Speed"
    ],
    "passive": "UNIQUE Passive - Stormraider: Dealing 25% of a champion's max Health in damage within 2.5 seconds applies Squall to them and grants you 25% Movement Speed for 2.5 seconds. (25 second cooldown) • UNIQUE Passive - Squall: After 2 seconds, strike the target with lightning for 125 (+10% AP) magic damage. If the target dies before Squall triggers, it deals the same damage to nearby enemies and grants you 25 gold.",
    "shortDescription": "Burst mage tempo item",
    "bestFor": "AP assassins and burst mages with fast, reliable combos.",
    "from": [
      "aether-wisp",
      "hextech-alternator"
    ],
    "into": []
  },
  {
    "id": "shurelyas-battlesong",
    "name": "Shurelya's Battlesong",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2450,
    "iconUrl": "/wr-items/shurelyas-battlesong.png",
    "stats": [
      "+35 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration",
      "+4% Movement Speed"
    ],
    "passive": "UNIQUE Active - Inspiring Speech: Grant nearby allied champions 30% Movement Speed for 4 seconds. (60 second cooldown)",
    "shortDescription": "Support speed-up item",
    "bestFor": "Enchanters and utility supports that group with teammates and can time the active around a clear call.",
    "from": [
      "bandleglass-mirror",
      "aether-wisp"
    ],
    "into": []
  },
  {
    "id": "locket-of-the-iron-solari",
    "name": "Locket of the Iron Solari",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/locket-of-the-iron-solari.png",
    "stats": [
      "+300 Health",
      "+30 Armor",
      "+30 Magic Resistance",
      "+10 Ability Haste"
    ],
    "passive": "UNIQUE Active - Locket: Grant yourself and nearby allied champions a shield that absorbs 250-370 damage for 2.5 seconds. If a target has received this shield within the last 20 seconds, its value is halved. (60 second cooldown)",
    "shortDescription": "Team burst-shield item",
    "bestFor": "Tank supports and frontliners that can stand near their team when the burst lands.",
    "from": [
      "kindlegem",
      "cloth-armor",
      "null-magic-mantle"
    ],
    "into": []
  },
  {
    "id": "mikaels-blessing",
    "name": "Mikael's Blessing",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2500,
    "iconUrl": "/wr-items/mikaels-blessing.png",
    "stats": [
      "+300 Health",
      "+15 Ability Haste",
      "+9% Heal and Shield Power"
    ],
    "passive": "+50% Base Mana Regeneration • UNIQUE Active - Cleanse: Remove all crowd control effects from an allied champion and make them immune to all crowd control except suppression and airborne effects for 0.2 seconds. Also heals the target for 150-250 Health. (75 second cooldown)",
    "shortDescription": "Support anti-crowd-control item",
    "bestFor": "Enchanters and backline supports that can watch a priority ally and react without being controlled themselves.",
    "from": [
      "forbidden-idol",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "pickaxe",
    "name": "Pickaxe",
    "category": "basic",
    "tier": "basic",
    "gold": 800,
    "iconUrl": "/wr-items/pickaxe.png",
    "stats": [
      "+20 Attack Damage"
    ],
    "passive": "Attack damage component",
    "shortDescription": "Attack damage component",
    "bestFor": "Marksmen and fighters building recipes such as Hexoptics C44, Infinity Edge, or Death's Dance.",
    "from": [
      "long-sword"
    ],
    "into": [
      "blade-of-the-ruined-king",
      "infinity-edge",
      "titanic-hydra",
      "deaths-dance",
      "guinsoos-rageblade",
      "galeforce",
      "hexoptics-c44",
      "statikk-shiv"
    ]
  },
  {
    "id": "hexoptics-c44",
    "name": "Hexoptics C44",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/hexoptics-c44.png",
    "stats": [
      "+55 Attack Damage",
      "+25% Critical Strike Chance"
    ],
    "passive": "Magnification: Basic attacks gain up to 10% damage with distance from the target, reaching the full bonus at 550 units. • Arcane Aim: An enemy champion dying within 3 seconds of your damage grants 100 Attack Range for 8 seconds.",
    "shortDescription": "Distance-based crit damage and takedown range",
    "bestFor": "Long-range crit marksmen such as Caitlyn and Jinx who can use both distance-based damage and temporary range after a kill or assist.",
    "from": [
      "pickaxe",
      "noonquiver",
      "long-sword"
    ],
    "into": []
  },
  {
    "id": "yun-tal-wildarrows",
    "name": "Yun Tal Wildarrows",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/yun-tal-wildarrows.png",
    "stats": [
      "+50 Attack Damage",
      "+35% Attack Speed"
    ],
    "passive": "Practice Makes Perfect: Each basic attack permanently adds 0.4% Critical Strike Chance for melee champions or 0.2% for ranged champions, capped at 25%. The item starts with no Critical Strike Chance. • Flurry: Attacking a champion grants 35% Attack Speed for 6 seconds (25 second cooldown). Basic attacks reduce the cooldown by 1 second, or 2 seconds when they crit.",
    "shortDescription": "Stacking critical chance and attack speed",
    "bestFor": "Basic-attack crit carries that can farm safely and repeatedly trigger Flurry in champion fights.",
    "from": [
      "kircheis-shard",
      "bf-sword"
    ],
    "into": []
  },
  {
    "id": "stormrazor",
    "name": "Stormrazor",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/stormrazor.png",
    "stats": [
      "+50 Attack Damage",
      "+25% Critical Strike Chance",
      "+20% Attack Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Bolt: The Energized attack adds 100 magic damage and grants 35% Movement Speed for 1.5 seconds.",
    "shortDescription": "Energized damage and movement burst",
    "bestFor": "Marksmen who move between heavy attacks and want AD, crit, and Attack Speed together.",
    "from": [
      "kircheis-shard",
      "bf-sword",
      "brawlers-gloves"
    ],
    "into": []
  },
  {
    "id": "rapid-firecannon",
    "name": "Rapid Firecannon",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/rapid-firecannon.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+40% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Sharpshooter: The Energized attack adds 80 magic damage and gains 35% Attack Range, capped at 150 additional range.",
    "shortDescription": "Extra range on Energized attacks",
    "bestFor": "Crit carries and empowered-attack champions such as Jhin, Caitlyn, or Twisted Fate.",
    "from": [
      "kircheis-shard",
      "zeal"
    ],
    "into": []
  },
  {
    "id": "fiendhunter-bolts",
    "name": "Fiendhunter Bolts",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2650,
    "iconUrl": "/wr-items/fiendhunter-bolts.png",
    "stats": [
      "+25% Critical Strike Chance",
      "+45% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Night Vigil: Gain 20 Ultimate Ability Haste. • Opening Barrage: For 8 seconds after casting your ultimate, your next 3 attacks gain 50% Attack Speed and guaranteed critical strikes at 85% of normal critical damage. An attack that would already crit instead gains 17.5% bonus true damage. (45 second cooldown)",
    "shortDescription": "Ultimate haste and a three-attack burst",
    "bestFor": "Ultimate-focused carries such as Twitch, Zeri, and Yunara that can immediately attack after casting.",
    "from": [
      "zeal",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "statikk-shiv",
    "name": "Statikk Shiv",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2900,
    "iconUrl": "/wr-items/statikk-shiv.png",
    "stats": [
      "+40 Attack Damage",
      "+40 Ability Power",
      "+30% Attack Speed",
      "+4% Movement Speed"
    ],
    "passive": "Energized: Movement and basic attacks charge an empowered attack. • Electrospark: The Energized attack chains lightning to 3/4/5/6 additional targets at levels 1/5/9/13. Lightning deals 60 magic damage, or 90 against minions and monsters, and applies on-hit effects to secondary targets. • ElectroShock: Basic attacks generate 7 additional Energized stacks.",
    "shortDescription": "Chain lightning that spreads on-hit effects",
    "bestFor": "Hybrid and on-hit attackers such as Kai'Sa and Varus, whose kits can use its Attack Damage, Ability Power, and Attack Speed.",
    "from": [
      "pickaxe",
      "aether-wisp",
      "kircheis-shard"
    ],
    "into": []
  },
  {
    "id": "bandleglass-mirror",
    "name": "Bandleglass Mirror",
    "category": "basic",
    "tier": "basic",
    "gold": 900,
    "iconUrl": "/wr-items/bandleglass-mirror.png",
    "stats": [
      "+20 Ability Power",
      "+50% Base Mana Regeneration",
      "+10 Ability Haste"
    ],
    "passive": "Ability power, haste, and mana regeneration component",
    "shortDescription": "Ability power, haste, and mana regeneration component",
    "bestFor": "Enchanters and utility mages building Echoes of Helia, Harmonic Echo, Imperial Mandate, or Shurelya's Battlesong.",
    "from": [
      "amplifying-tome",
      "ring-of-revelation"
    ],
    "into": [
      "imperial-mandate",
      "harmonic-echo",
      "shurelyas-battlesong",
      "echoes-of-helia"
    ]
  },
  {
    "id": "whispering-circlet",
    "name": "Whispering Circlet",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/whispering-circlet.png",
    "stats": [
      "+200 Health",
      "+500 Mana",
      "+50% Base Mana Regeneration",
      "+6% Heal and Shield Power"
    ],
    "passive": "Harmony: Gain Heal and Shield Power equal to 0.25% maximum Mana and refund 25% of Mana spent. • Mana Charge: Spending Mana grants 14 maximum Mana, up to 700, with up to 2 triggers per 10 seconds. At full stacks, transform into Diadem of Songs. • Limited to one Tear of the Goddess item.",
    "shortDescription": "Mana-stacking heal and shield power",
    "bestFor": "Mana-intensive enchanters who heal or shield allies and can stack Tear early.",
    "from": [
      "tear-of-the-goddess",
      "forbidden-idol",
      "ruby-crystal"
    ],
    "into": [
      "diadem-of-songs"
    ]
  },
  {
    "id": "diadem-of-songs",
    "name": "Diadem of Songs",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/diadem-of-songs.png",
    "stats": [
      "+200 Health",
      "+1200 Mana",
      "+50% Base Mana Regeneration",
      "+6% Heal and Shield Power"
    ],
    "passive": "Harmony: Gain Heal and Shield Power equal to 0.25% maximum Mana and refund 25% of Mana spent. • Diadem: While you, or an ally you healed or shielded in the last 3 seconds, are in combat, heal the nearby allied champion with the lowest Health within 800 units each second for 0.8% of your maximum Mana. • Transforms from Whispering Circlet at 700 Mana Charge.",
    "shortDescription": "Mana-scaled recurring ally healing",
    "bestFor": "Whispering Circlet users with large Mana pools and regular access to allies within 800 units.",
    "from": [
      "whispering-circlet"
    ],
    "into": []
  },
  {
    "id": "echoes-of-helia",
    "name": "Echoes of Helia",
    "category": "completed",
    "tier": "upgraded",
    "gold": 2400,
    "iconUrl": "/wr-items/echoes-of-helia.png",
    "stats": [
      "+200 Health",
      "+40 Ability Power",
      "+20 Ability Haste",
      "+50% Base Mana Regeneration"
    ],
    "passive": "Soul Siphon: Store 30% of pre-mitigation damage dealt to champions as Soul Fragments, capped at 80-250 based on level. Healing or shielding another allied champion spends all fragments to heal that ally for the stored amount.",
    "shortDescription": "Convert champion damage into ally healing",
    "bestFor": "Offensive enchanters and utility supports with both champion damage and ally protection in their kits.",
    "from": [
      "bandleglass-mirror",
      "kindlegem"
    ],
    "into": []
  },
  {
    "id": "immortal-shieldbow",
    "name": "Immortal Shieldbow",
    "category": "completed",
    "tier": "upgraded",
    "gold": 3000,
    "iconUrl": "/wr-items/immortal-shieldbow.png",
    "stats": [
      "+55 Attack Damage",
      "+25% Critical Strike Chance"
    ],
    "passive": "Lifeline: Damage that would take you below 35% Health grants a 3-second shield. Shield strength scales with level: 380-700 for melee champions or 320-550 for ranged champions. (70 second cooldown)",
    "shortDescription": "Critical strike damage item with a Lifeline shield",
    "bestFor": "Crit marksmen and melee crit carries who can resume dealing damage after the shield absorbs an engage.",
    "from": [
      "brawlers-gloves",
      "long-sword",
      "noonquiver"
    ],
    "into": []
  }
];
