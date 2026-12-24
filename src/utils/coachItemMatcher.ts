import { getChampIcon, getItemIcon } from '../data/cdn';
import { INITIAL_CREATORS } from '../data/creatorsData';
import { CURATED_CHAMPION_TRICKS } from '../data/championTricksData';
import { EXTRA_CHAMPION_TRICKS } from '../data/championTricksExtra';
import { EXTRA_CHAMPION_TRICKS_2 } from '../data/championTricksExtra2';
import { getAllRunesCatalog, isCurrentLolRune } from '../data/runeIcons';
import { VALORANT_SETUPS } from '../data/valorantData';
import { WILD_RIFT_ITEMS_DB } from '../data/wildRiftItems';

export interface CoachItemInfo {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  gold: number;
  statsAr: string[];
  statsEn: string[];
  passiveAr: string;
  passiveEn: string;
}

export interface CoachChampInfo {
  id: string;
  name: string;
  icon: string;
  route?: string;
}

export interface CoachCreatorInfo {
  id: string;
  name: string;
  avatar: string;
  route: string;
  role: string;
}

export interface CoachRuneInfo {
  key: string;
  name: string;
  nameAr: string;
  icon: string;
  descAr: string;
  descEn: string;
}

const EXTRA_LOL_ITEMS: CoachItemInfo[] = [
  {
    id: '3157',
    name: "Zhonya's Hourglass",
    nameAr: 'ساعة زونيا (Zhonya’s Hourglass)',
    icon: getItemIcon('3157') || '',
    gold: 3250,
    statsAr: ['+105 AP', '+50 درع (Armor)'],
    statsEn: ['+105 Ability Power', '+50 Armor'],
    passiveAr: 'التجمد (Stasis): تتحول لذهب غير قابل للاستهداف لمدة 2.5 ثانية لتفادي الضرر القاتل.',
    passiveEn: 'Stasis: Become invulnerable and untargetable for 2.5s to dodge lethal burst.',
  },
  {
    id: '3123',
    name: "Executioner's Calling",
    nameAr: 'نداء الجلاد (Executioner’s Calling)',
    icon: getItemIcon('3123') || '',
    gold: 800,
    statsAr: ['+15 هجوم (AD)'],
    statsEn: ['+15 Attack Damage'],
    passiveAr: 'جراح غائرة (Grievous Wounds): يقلل شفاء الخصم بنسبة 40% لمدة 3 ثوانٍ عند إصابته بضرر فيزيائي.',
    passiveEn: 'Grievous Wounds: Dealing physical damage applies 40% healing reduction for 3s.',
  },
  {
    id: '3076',
    name: 'Bramble Vest',
    nameAr: 'درع الأشواك (Bramble Vest)',
    icon: getItemIcon('3076') || '',
    gold: 800,
    statsAr: ['+30 درع (Armor)'],
    statsEn: ['+30 Armor'],
    passiveAr: 'أشواك: يعكس ضرراً سحرياً على المهاجمين ويطبق 40% تقليل شفاء (Grievous Wounds).',
    passiveEn: 'Thorns: Reflects magic damage on hit and applies 40% Grievous Wounds.',
  },
  {
    id: '3916',
    name: 'Oblivion Orb',
    nameAr: 'كرة النسيان (Oblivion Orb)',
    icon: getItemIcon('3916') || '',
    gold: 800,
    statsAr: ['+25 قدرة سحرية (AP)'],
    statsEn: ['+25 Ability Power'],
    passiveAr: 'جراح غائرة: الضرر السحري يطبق 40% تقليل شفاء (Grievous Wounds) لمدة 3 ثوانٍ.',
    passiveEn: 'Grievous Wounds: Dealing magic damage applies 40% healing reduction for 3s.',
  },
  {
    id: '6653',
    name: "Liandry's Torment",
    nameAr: 'عذاب لياندري (Liandry’s Torment)',
    icon: getItemIcon('6653') || '',
    gold: 3000,
    statsAr: ['+70 AP', '+300 صحة (HP)'],
    statsEn: ['+70 Ability Power', '+300 Health'],
    passiveAr: 'عذاب: المهارات تحرق الخصم بنسبة من صحته القصوى كل ثانية — مثالي ضد التانكات.',
    passiveEn: 'Torment: Abilities burn enemies for % max Health magic damage per second.',
  },
  {
    id: '6672',
    name: 'Kraken Slayer',
    nameAr: 'قاتل الكراكن (Kraken Slayer)',
    icon: getItemIcon('6672') || '',
    gold: 3100,
    statsAr: ['+45 AD', '+40% سرعة هجوم', '+4% سرعة حركة'],
    statsEn: ['+45 AD', '+40% Attack Speed', '+4% Move Speed'],
    passiveAr: 'إسقاط: كل ثالث ضربة عادية تسبب ضرراً إضافياً يزداد مع نقص صحة الهدف.',
    passiveEn: 'Bring It Down: Every 3rd attack deals bonus physical damage scaling with missing HP.',
  },
  {
    id: '3083',
    name: "Warmog's Armor",
    nameAr: 'درع وارموج (Warmog’s Armor)',
    icon: getItemIcon('3083') || '',
    gold: 3100,
    statsAr: ['+1000 صحة (HP)', '+4% سرعة حركة'],
    statsEn: ['+1000 Health', '+4% Move Speed'],
    passiveAr: 'قلب وارموج: استرجاع سريع جداً للصحة خارج القتال.',
    passiveEn: 'Warmog’s Heart: Rapidly regenerates massive Health while out of combat.',
  },
  {
    id: '1055',
    name: "Doran's Blade",
    nameAr: 'نصل دوران (Doran’s Blade)',
    icon: getItemIcon('1055') || '',
    gold: 450,
    statsAr: ['+10 AD', '+80 صحة', '+3% Life Steal'],
    statsEn: ['+10 AD', '+80 Health', '+3% Life Steal'],
    passiveAr: 'أداة بداية قوية للسيطرة على اللين بالضرر والـ Sustain.',
    passiveEn: 'Strong starter item for early lane trades and lifesteal.',
  },
  {
    id: '1054',
    name: "Doran's Shield",
    nameAr: 'درع دوران (Doran’s Shield)',
    icon: getItemIcon('1054') || '',
    gold: 450,
    statsAr: ['+110 صحة', '+4 تجديد صحة'],
    statsEn: ['+110 Health', '+4 Health Regen'],
    passiveAr: 'تمنحك استرجاع صحة إضافي بعد تلقي ضرر من الأبطال — مثالي ضد الـ Poke.',
    passiveEn: 'Restores extra Health over 8s after taking champion damage.',
  },
  {
    id: '6609',
    name: 'Chempunk Chainsword',
    nameAr: 'سيف كيمبانك (Chempunk Chainsword)',
    icon: getItemIcon('6609') || '',
    gold: 3100,
    statsAr: ['+45 AD', '+450 صحة', '+15 تسريع مهارات'],
    statsEn: ['+45 AD', '+450 Health', '+15 Ability Haste'],
    passiveAr: 'يقلل شفاء الخصوم بنسبة 40% مع كل ضرر فيزيائي.',
    passiveEn: 'Applies 40% Grievous Wounds on physical damage.',
  },
  {
    id: '3047',
    name: 'Plated Steelcaps',
    nameAr: 'حذاء الفولاذ (Plated Steelcaps)',
    icon: getItemIcon('3047') || '',
    gold: 1200,
    statsAr: ['+25 درع (Armor)', '+45 سرعة حركة'],
    statsEn: ['+25 Armor', '+45 Move Speed'],
    passiveAr: 'يقلل ضرر الضربات العادية الواردة بنسبة 10% — أساسي ضد الـ AD.',
    passiveEn: 'Reduces incoming damage from basic attacks by 10%.',
  },
  {
    id: '3111',
    name: "Mercury's Treads",
    nameAr: 'حذاء ميركوري (Mercury’s Treads)',
    icon: getItemIcon('3111') || '',
    gold: 1250,
    statsAr: ['+20 مقاومة سحر', '+30% Tenacity', '+45 سرعة حركة'],
    statsEn: ['+20 Magic Resist', '+30% Tenacity', '+45 Move Speed'],
    passiveAr: 'يقلل مدة الـ CC والتعطيلات بنسبة 30%.',
    passiveEn: 'Reduces crowd control duration by 30%.',
  },
  {
    id: '3748',
    name: 'Titanic Hydra',
    nameAr: 'هيدرا التايتانيك (Titanic Hydra)',
    icon: getItemIcon('3748') || '',
    gold: 3300,
    statsAr: ['+40 AD', '+600 صحة (HP)'],
    statsEn: ['+40 AD', '+600 Health'],
    passiveAr: 'تمنحك ضرر Cleave على الضربات يتضاعف مع صحتك القصوى.',
    passiveEn: 'Deals cone AoE physical damage scaling with your max Health.',
  },
  {
    id: '6665',
    name: "Jak'Sho, The Protean",
    nameAr: 'جاكشو (Jak’Sho, The Protean)',
    icon: getItemIcon('6665') || '',
    gold: 3200,
    statsAr: ['+350 صحة', '+45 درع', '+45 مقاومة سحر'],
    statsEn: ['+350 Health', '+45 Armor', '+45 Magic Resist'],
    passiveAr: 'يزيد الدرع ومقاومة السحر بنسبة 30% في القتال الطويل.',
    passiveEn: 'Increases bonus Armor and Magic Resist by 30% in extended combat.',
  },
  {
    id: '6610',
    name: 'Sundered Sky',
    nameAr: 'السماء المشقوقة (Sundered Sky)',
    icon: getItemIcon('6610') || '',
    gold: 3100,
    statsAr: ['+40 AD', '+400 صحة', '+10 تسريع مهارات'],
    statsEn: ['+40 AD', '+400 Health', '+10 Ability Haste'],
    passiveAr: 'أول ضربة على كل بطل تضرب Crit مضمون وتستعيد جزءاً من صحتك.',
    passiveEn: 'First attack against each champion crits and heals you.',
  },
  {
    id: '3036',
    name: "Lord Dominik's Regards",
    nameAr: 'تحية اللورد دومينيك (Lord Dominik’s Regards)',
    icon: getItemIcon('3036') || '',
    gold: 3100,
    statsAr: ['+35 AD', '+40% اختراق دروع', '+25% Crit'],
    statsEn: ['+35 AD', '+40% Armor Penetration', '+25% Crit'],
    passiveAr: 'اختراق دروع ضخم لتمزيق التانكات.',
    passiveEn: 'Massive Armor Penetration for shredding tanks.',
  },
];

const ALL_ITEMS: CoachItemInfo[] = (() => {
  const map = new Map<string, CoachItemInfo>();
  for (const item of Object.values(WILD_RIFT_ITEMS_DB)) {
    const icon = getItemIcon(item.id) || '';
    if (!icon) continue;
    const key = item.name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: item.id,
        name: item.name,
        nameAr: item.nameAr,
        icon,
        gold: item.gold,
        statsAr: item.statsAr,
        statsEn: item.statsEn,
        passiveAr: item.passiveAr,
        passiveEn: item.passiveEn,
      });
    }
  }
  for (const extra of EXTRA_LOL_ITEMS) {
    const key = extra.name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, extra);
    }
  }
  return [...map.values()].sort((a, b) => b.name.length - a.name.length);
})();

const ITEM_BY_LOWER = new Map<string, CoachItemInfo>(
  ALL_ITEMS.map((item) => [item.name.toLowerCase(), item])
);

const ITEM_ALIASES: Array<[string, string]> = [
  ["warmog's", "warmog's armor"],
  ['وارموج', "warmog's armor"],
  ['ورموج', "warmog's armor"],
  ['ثورنميل', 'thornmail'],
  ['الدرع الشوكي', 'thornmail'],
  ['درع الشوك', 'thornmail'],
  ['هارتستيل', 'heartsteel'],
  ['سونفاير', 'sunfire aegis'],
  ['ديد مانز بليت', "dead man's plate"],
  ['سبيريت فيزاج', 'spirit visage'],
  ['حذاء ميركوري', "mercury's treads"],
  ['حذاء الفولاذ', 'plated steelcaps'],
  ['ساعة زونيا', "zhonya's hourglass"],
  ['زونيا', "zhonya's hourglass"],
  ['لياندري', "liandry's torment"],
  ["jak'sho", "jak'sho, the protean"],
  ['bork', 'blade of the ruined king'],
  ['botrk', 'blade of the ruined king'],
  ['morello', 'morellonomicon'],
  ['rabadon', "rabadon's deathcap"],
];
for (const [alias, target] of ITEM_ALIASES) {
  const found = ITEM_BY_LOWER.get(target);
  if (found && !ITEM_BY_LOWER.has(alias)) {
    ITEM_BY_LOWER.set(alias, found);
  }
}

const CHAMP_DISPLAY_ALIASES: Array<[string, string]> = [
  ['Dr. Mundo', 'DrMundo'],
  ['Dr Mundo', 'DrMundo'],
  ['Lee Sin', 'LeeSin'],
  ['Master Yi', 'MasterYi'],
  ['Miss Fortune', 'MissFortune'],
  ['Twisted Fate', 'TwistedFate'],
  ['Xin Zhao', 'XinZhao'],
  ['Aurelion Sol', 'AurelionSol'],
  ['Tahm Kench', 'TahmKench'],
  ['Jarvan IV', 'JarvanIV'],
  ["Kai'Sa", 'KaiSa'],
  ["Kha'Zix", 'KhaZix'],
  ["K'Sante", 'KSante'],
  ["Rek'Sai", 'RekSai'],
  ["Kog'Maw", 'KogMaw'],
];

const ARABIC_CHAMP_ALIASES: Array<[string, string, string]> = [
  ['دكتور موندو', 'DrMundo', 'Dr. Mundo'],
  ['موندو', 'DrMundo', 'Dr. Mundo'],
  ['جينكس', 'Jinx', 'Jinx'],
  ['ياسو', 'Yasuo', 'Yasuo'],
  ['يوني', 'Yone', 'Yone'],
  ['زيد', 'Zed', 'Zed'],
  ['لي سين', 'LeeSin', 'Lee Sin'],
  ['ليسين', 'LeeSin', 'Lee Sin'],
  ['سايون', 'Sion', 'Sion'],
  ['داريوس', 'Darius', 'Darius'],
  ['جارين', 'Garen', 'Garen'],
  ['مورجانا', 'Morgana', 'Morgana'],
  ['أهري', 'Ahri', 'Ahri'],
  ['اهري', 'Ahri', 'Ahri'],
  ['لوكس', 'Lux', 'Lux'],
  ['تريش', 'Thresh', 'Thresh'],
  ['ثريش', 'Thresh', 'Thresh'],
  ['كايسا', 'KaiSa', "Kai'Sa"],
  ['عزريل', 'Ezreal', 'Ezreal'],
  ['إيزريل', 'Ezreal', 'Ezreal'],
  ['فيين', 'Vayne', 'Vayne'],
  ['فاين', 'Vayne', 'Vayne'],
  ['ماستر يي', 'MasterYi', 'Master Yi'],
  ['فيغو', 'Viego', 'Viego'],
  ['كاين', 'Kayn', 'Kayn'],
  ['شين', 'Shen', 'Shen'],
  ['جاكس', 'Jax', 'Jax'],
  ['كاميل', 'Camille', 'Camille'],
  ['فيورا', 'Fiora', 'Fiora'],
  ['ريفن', 'Riven', 'Riven'],
  ['إيريليا', 'Irelia', 'Irelia'],
  ['ايريليا', 'Irelia', 'Irelia'],
  ['أكالي', 'Akali', 'Akali'],
  ['اكالي', 'Akali', 'Akali'],
  ['كاتارينا', 'Katarina', 'Katarina'],
  ['سيت', 'Sett', 'Sett'],
  ['أتروكس', 'Aatrox', 'Aatrox'],
  ['اتروكس', 'Aatrox', 'Aatrox'],
  ['مورديكايزر', 'Mordekaiser', 'Mordekaiser'],
  ['فوليبير', 'Volibear', 'Volibear'],
  ['كازيكس', 'KhaZix', "Kha'Zix"],
  ['رينجار', 'Rengar', 'Rengar'],
  ['جرافز', 'Graves', 'Graves'],
  ['كيتلين', 'Caitlyn', 'Caitlyn'],
  ['تيمو', 'Teemo', 'Teemo'],
  ['سيرافين', 'Seraphine', 'Seraphine'],
  ['بليتزكرانك', 'Blitzcrank', 'Blitzcrank'],
  ['لولو', 'Lulu', 'Lulu'],
  ['نامي', 'Nami', 'Nami'],
  ['ليونا', 'Leona', 'Leona'],
  ['بانثيون', 'Pantheon', 'Pantheon'],
  ['رينيكتون', 'Renekton', 'Renekton'],
  ['ناسوس', 'Nasus', 'Nasus'],
  ['مالفايت', 'Malphite', 'Malphite'],
  ['فيكتور', 'Viktor', 'Viktor'],
  ['أوريانا', 'Orianna', 'Orianna'],
  ['سندرا', 'Syndra', 'Syndra'],
  ['إيكو', 'Ekko', 'Ekko'],
  ['ايكو', 'Ekko', 'Ekko'],
  ['هيوي', 'Hwei', 'Hwei'],
  ['سمولدر', 'Smolder', 'Smolder'],
  ['أورورا', 'Aurora', 'Aurora'],
  ['أمبيسا', 'Ambessa', 'Ambessa'],
  ['زاهين', 'Zaahen', 'Zaahen'],
  ['أزير', 'Azir', 'Azir'],
  ['جراجاس', 'Gragas', 'Gragas'],
  ['إيلاوي', 'Illaoi', 'Illaoi'],
  ['سواين', 'Swain', 'Swain'],
  ['زايا', 'Xayah', 'Xayah'],
  ['زيري', 'Zeri', 'Zeri'],
  ['زوي', 'Zoe', 'Zoe'],
  ['درافين', 'Draven', 'Draven'],
  ['درايفن', 'Draven', 'Draven'],
  ['فاروس', 'Varus', 'Varus'],
  ['آش', 'Ashe', 'Ashe'],
  ['سيفير', 'Sivir', 'Sivir'],
  ['سميرة', 'Samira', 'Samira'],
  ['أفيليوس', 'Aphelios', 'Aphelios'],
  ['لوسيان', 'Lucian', 'Lucian'],
  ['تريستانا', 'Tristana', 'Tristana'],
  ['كاليستا', 'Kalista', 'Kalista'],
  ['تويتش', 'Twitch', 'Twitch'],
  ['أورن', 'Ornn', 'Ornn'],
  ['كليد', 'Kled', 'Kled'],
  ['جانجبلانك', 'Gangplank', 'Gangplank'],
  ['يوريك', 'Yorick', 'Yorick'],
  ['مالزاهار', 'Malzahar', 'Malzahar'],
  ['كاسيوبايا', 'Cassiopeia', 'Cassiopeia'],
  ['رايز', 'Ryze', 'Ryze'],
  ['براند', 'Brand', 'Brand'],
  ['ليزاندرا', 'Lissandra', 'Lissandra'],
  ['أنيفيا', 'Anivia', 'Anivia'],
  ['ديانا', 'Diana', 'Diana'],
  ['تالون', 'Talon', 'Talon'],
  ['كيانا', 'Qiyana', 'Qiyana'],
  ['فيكس', 'Vex', 'Vex'],
  ['ليليا', 'Lillia', 'Lillia'],
  ['نونو', 'Nunu', 'Nunu'],
  ['راموس', 'Rammus', 'Rammus'],
  ['شاكو', 'Shaco', 'Shaco'],
  ['نوكتورن', 'Nocturne', 'Nocturne'],
  ['زاك', 'Zac', 'Zac'],
  ['سيجواني', 'Sejuani', 'Sejuani'],
  ['أمومو', 'Amumu', 'Amumu'],
  ['هيكاريم', 'Hecarim', 'Hecarim'],
  ['أولاف', 'Olaf', 'Olaf'],
  ['تروندل', 'Trundle', 'Trundle'],
  ['وارويك', 'Warwick', 'Warwick'],
  ['كيندريد', 'Kindred', 'Kindred'],
  ['نوتيلوس', 'Nautilus', 'Nautilus'],
  ['أليستار', 'Alistar', 'Alistar'],
  ['راكان', 'Rakan', 'Rakan'],
  ['بروم', 'Braum', 'Braum'],
  ['سونا', 'Sona', 'Sona'],
  ['جانا', 'Janna', 'Janna'],
  ['سوراكة', 'Soraka', 'Soraka'],
  ['يومي', 'Yuumi', 'Yuumi'],
  ['كارما', 'Karma', 'Karma'],
  ['جايس', 'Jayce', 'Jayce'],
  ['جارفان', 'JarvanIV', 'Jarvan IV'],
  ['بايك', 'Pyke', 'Pyke'],
  ['سينا', 'Senna', 'Senna'],
];

const CHAMP_BY_LOWER = new Map<string, CoachChampInfo>();
const CHAMP_ENTITY_NAMES: string[] = [];
for (const source of [CURATED_CHAMPION_TRICKS, EXTRA_CHAMPION_TRICKS, EXTRA_CHAMPION_TRICKS_2]) {
  for (const champId of Object.keys(source)) {
    if (!CHAMP_BY_LOWER.has(champId.toLowerCase())) {
      CHAMP_BY_LOWER.set(champId.toLowerCase(), { id: champId, name: champId, icon: getChampIcon(champId) });
      CHAMP_ENTITY_NAMES.push(champId);
    }
  }
}
for (const [display, id] of CHAMP_DISPLAY_ALIASES) {
  CHAMP_BY_LOWER.set(display.toLowerCase(), { id, name: display, icon: getChampIcon(id) });
  CHAMP_ENTITY_NAMES.push(display);
}
for (const [arName, id, display] of ARABIC_CHAMP_ALIASES) {
  CHAMP_BY_LOWER.set(arName.toLowerCase(), { id, name: display, icon: getChampIcon(id) });
  CHAMP_ENTITY_NAMES.push(arName);
}
// Every VALORANT agent links to its own agent page (30 agents), not the
// generic hub. Setup data only supplies icons for the agents it covers.
const VALORANT_AGENT_SLUGS = [
  'astra', 'breach', 'brimstone', 'chamber', 'clove', 'cypher', 'deadlock', 'fade',
  'gekko', 'harbor', 'hush', 'iso', 'jett', 'kay-o', 'killjoy', 'miks', 'neon', 'omen',
  'phoenix', 'raze', 'reyna', 'sage', 'skye', 'sova', 'tejo', 'veto', 'viper', 'vyse',
  'waylay', 'yoru',
];
const setupIconByAgent = new Map(
  VALORANT_SETUPS.filter((setup) => setup.agentUuid).map((setup) => [
    setup.agent.toLowerCase(),
    `/agents/${setup.agentUuid}.webp`,
  ])
);
for (const slug of VALORANT_AGENT_SLUGS) {
  const display = slug === 'kay-o' ? 'KAY/O' : slug.charAt(0).toUpperCase() + slug.slice(1);
  const info: CoachChampInfo = {
    id: display,
    name: display,
    icon: setupIconByAgent.get(display.toLowerCase()) || '/logo.png',
    route: `/valorant/agents/${slug}`,
  };
  CHAMP_BY_LOWER.set(display.toLowerCase(), info);
  CHAMP_ENTITY_NAMES.push(display);
}
// Norra has no Wild Rift champion page on the site, so she is never
// linkified as if she had one.
CHAMP_BY_LOWER.delete('norra');

const RUNE_BY_LOWER = new Map<string, CoachRuneInfo>();
const RUNE_ENTITY_NAMES: string[] = [];
for (const r of getAllRunesCatalog()) {
  if (!isCurrentLolRune(r.nameEn)) continue;
  if (!r.icon || r.nameEn.length < 3) continue;
  const info: CoachRuneInfo = {
    key: r.key,
    name: r.nameEn,
    nameAr: r.nameAr,
    icon: r.icon,
    descAr: r.descAr,
    descEn: r.descEn,
  };
  RUNE_BY_LOWER.set(r.nameEn.toLowerCase(), info);
  RUNE_ENTITY_NAMES.push(r.nameEn);
  const arClean = r.nameAr.replace(/\s*\([^)]*\)\s*/g, '').trim();
  if (arClean && arClean.length >= 4 && !RUNE_BY_LOWER.has(arClean.toLowerCase())) {
    RUNE_BY_LOWER.set(arClean.toLowerCase(), info);
    RUNE_ENTITY_NAMES.push(arClean);
  }
}

const CREATOR_BY_LOWER = new Map<string, CoachCreatorInfo>();
for (const c of INITIAL_CREATORS) {
  if (!c.name || c.name.length < 2) continue;
  const g = c.games[0] || 'lol-pc';
  const route =
    c.kind === 'team'
      ? `/esports/teams/${g}/profile/${encodeURIComponent(c.id)}`
      : `/streamers/${g}/${encodeURIComponent(c.id)}`;
  const info: CoachCreatorInfo = {
    id: c.id,
    name: c.name,
    avatar: c.avatarUrl && !c.avatarUrl.startsWith('data:') ? c.avatarUrl : '',
    route,
    role: c.roleBadgeAr || c.roleBadgeEn || (c.kind === 'team' ? 'Esports Team' : 'Creator'),
  };
  CREATOR_BY_LOWER.set(c.name.toLowerCase(), info);
}

const ALL_ENTITY_NAMES = [
  ...ALL_ITEMS.map((i) => i.name),
  ...ITEM_ALIASES.map(([alias]) => alias),
  ...CHAMP_ENTITY_NAMES,
  ...RUNE_ENTITY_NAMES,
  ...[...CREATOR_BY_LOWER.values()].map((cr) => cr.name),
]
  .filter((v, i, arr) => arr.indexOf(v) === i)
  .sort((a, b) => b.length - a.length)
  .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

const ENTITY_REGEX =
  ALL_ENTITY_NAMES.length > 0
    ? new RegExp(`(?<![\\p{L}\\p{N}_])(${ALL_ENTITY_NAMES.join('|')})(?![\\p{L}\\p{N}_])`, 'giu')
    : null;

export type EntitySegment =
  | { type: 'text'; value: string }
  | { type: 'item'; item: CoachItemInfo; label: string }
  | { type: 'champ'; champ: CoachChampInfo; label: string }
  | { type: 'rune'; rune: CoachRuneInfo; label: string }
  | { type: 'creator'; creator: CoachCreatorInfo; label: string };

export function splitTextWithEntities(text: string): EntitySegment[] {
  if (!ENTITY_REGEX) return [{ type: 'text', value: text }];
  const normalized = text.replace(/[\u2018\u2019\u02BC]/g, "'");
  ENTITY_REGEX.lastIndex = 0;
  const result: EntitySegment[] = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ENTITY_REGEX.exec(normalized)) !== null) {
    if (m.index > lastIndex) {
      result.push({ type: 'text', value: normalized.slice(lastIndex, m.index) });
    }
    const lower = m[1].toLowerCase();
    const matchedItem = ITEM_BY_LOWER.get(lower);
    const matchedChamp = CHAMP_BY_LOWER.get(lower);
    const matchedRune = RUNE_BY_LOWER.get(lower);
    const matchedCreator = CREATOR_BY_LOWER.get(lower);
    if (matchedItem) {
      result.push({ type: 'item', item: matchedItem, label: m[1] });
    } else if (matchedChamp) {
      result.push({ type: 'champ', champ: matchedChamp, label: m[1] });
    } else if (matchedRune) {
      result.push({ type: 'rune', rune: matchedRune, label: m[1] });
    } else if (matchedCreator) {
      result.push({ type: 'creator', creator: matchedCreator, label: m[1] });
    } else {
      result.push({ type: 'text', value: m[1] });
    }
    lastIndex = m.index + m[0].length;
  }
  if (lastIndex < normalized.length) {
    result.push({ type: 'text', value: normalized.slice(lastIndex) });
  }
  return result;
}
