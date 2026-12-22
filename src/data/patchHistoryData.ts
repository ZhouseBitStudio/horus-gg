import { WILD_RIFT_IMAGES } from './wildRiftImages';
import { LOL_CHAMPION_DATA, type LiveChampionData } from './championLiveData';

// Exact official Wild Rift champion slugs pulled from wildrift.leagueoflegends.com/en-us/champions/
export const WILD_RIFT_OFFICIAL_SLUGS = new Set<string>([
  'aatrox', 'ahri', 'akali', 'akshan', 'alistar', 'ambessa', 'amumu', 'annie', 'ashe',
  'aurelion-sol', 'aurora', 'bard', 'blitzcrank', 'brand', 'braum', 'caitlyn', 'camille',
  'chogath', 'corki', 'darius', 'diana', 'draven', 'dr-mundo', 'ekko', 'evelynn', 'ezreal',
  'fiddlesticks', 'fiora', 'fizz', 'galio', 'garen', 'gnar', 'gragas', 'graves', 'gwen',
  'hecarim', 'heimerdinger', 'hwei', 'irelia', 'janna', 'jarvan-iv', 'jax', 'jayce', 'jhin',
  'jinx', 'kaisa', 'kalista', 'karma', 'kassadin', 'katarina', 'kayle', 'kayn', 'kennen',
  'khazix', 'kindred', 'kogmaw', 'ksante', 'lee-sin', 'leona', 'lillia', 'lissandra',
  'lucian', 'lulu', 'lux', 'malphite', 'maokai', 'master-yi', 'mel', 'milio',
  'miss-fortune', 'mordekaiser', 'morgana', 'nami', 'nasus', 'nautilus', 'nidalee', 'nilah',
  'nocturne', 'norra', 'nunu-and-willump', 'olaf', 'orianna', 'ornn', 'pantheon', 'poppy',
  'pyke', 'rakan', 'rammus', 'reksai', 'rell', 'renekton', 'rengar', 'riven', 'rumble',
  'ryze', 'samira', 'senna', 'seraphine', 'sett', 'shen', 'shyvana', 'singed', 'sion',
  'sivir', 'skarner', 'smolder', 'sona', 'soraka', 'swain', 'sylas', 'syndra', 'taliyah',
  'talon', 'teemo', 'thresh', 'tristana', 'tryndamere', 'twisted-fate', 'twitch', 'urgot',
  'varus', 'vayne', 'veigar', 'velkoz', 'vex', 'vi', 'viego', 'viktor', 'vladimir',
  'volibear', 'warwick', 'wukong', 'xayah', 'xin-zhao', 'yasuo', 'yone', 'yunara',
  'yuumi', 'zed', 'zeri', 'ziggs', 'zilean', 'zoe', 'zyra',
]);

const DDRAGON_TO_WR_SLUG: Record<string, string> = {
  AurelionSol: 'aurelion-sol',
  DrMundo: 'dr-mundo',
  JarvanIV: 'jarvan-iv',
  LeeSin: 'lee-sin',
  MasterYi: 'master-yi',
  MissFortune: 'miss-fortune',
  MonkeyKing: 'wukong',
  Nunu: 'nunu-and-willump',
  TwistedFate: 'twisted-fate',
  XinZhao: 'xin-zhao',
  Kaisa: 'kaisa',
  Khazix: 'khazix',
  KogMaw: 'kogmaw',
  KSante: 'ksante',
  RekSai: 'reksai',
  Velkoz: 'velkoz',
  Chogath: 'chogath',
};

export function isChampionInWildRift(champId: string): boolean {
  const slug = DDRAGON_TO_WR_SLUG[champId] || champId.toLowerCase();
  return WILD_RIFT_OFFICIAL_SLUGS.has(slug);
}

export function getWildRiftOfficialImage(champId: string): string | null {
  const slug = DDRAGON_TO_WR_SLUG[champId] || champId.toLowerCase();
  return WILD_RIFT_IMAGES[slug] || null;
}

export interface PatchEvent {
  id: string;
  game: 'lol-pc' | 'wild-rift' | 'valorant';
  patch: string;
  sourceUrl?: string;
  date: string;
  seasonAr: string;
  seasonEn: string;
  headlineAr: string;
  headlineEn: string;
  addedAr: string[];
  addedEn: string[];
  removedOrChangedAr: string[];
  removedOrChangedEn: string[];
}

export interface ChampionReleaseMeta {
  lolReleaseDate: string;
  lolReleasePatch: string;
  wrReleaseDate?: string;
  wrReleasePatch?: string;
  inWildRift: boolean;
  recentPatchStatus?: 'BUFF' | 'NERF' | 'ADJUST' | 'NEW' | 'REWORK';
  recentPatchNoteAr?: string;
  recentPatchNoteEn?: string;
}

export interface ValorantReleaseMeta {
  releaseEpisode: string;
  releaseDate: string;
  sourceUrl?: string;
  recentPatchStatus?: 'BUFF' | 'NERF' | 'ADJUST' | 'NEW';
  recentPatchNoteAr?: string;
  recentPatchNoteEn?: string;
}

export const PATCH_TIMELINE: PatchEvent[] = [
  {
    id: 'wr-8-0',
    game: 'wild-rift',
    patch: '8.0',
    sourceUrl: 'https://wildrift.leagueoflegends.com/en-us/news/game-updates/wild-rift-patch-8-0-treasure-mall-launch/',
    date: 'ديسمبر 2026',
    seasonAr: 'موسم وايلد 8.0',
    seasonEn: 'Wild Rift 8.0',
    headlineAr: 'تحديث 8.0: إطلاق «سوق الكنوز» ونظام جوائز جديد مع مظهر نادر مجاني كل شهر',
    headlineEn: 'Patch 8.0: Treasure Mall launch, a new reward track, and a free Rare skin every month',
    addedAr: [
      '«سوق الكنوز» بيجمع الأنشطة اليومية والمهام الأسبوعية والجوائز الشهرية في مكان واحد بدل ما تكون متفرقة على أنظمة مختلفة.',
      'مسار جوائز شهري جديد بيمنح مظهر نادر (Rare) مجاني في نهايته، مع جوائز محطات بارزة طول الطريق.',
      'عملة جديدة اسمها «عملة الحظ» (Fortune Coin) تتكسب من الأنشطة وصناديق البراميل وتُصرف في متجر الاستلام.',
      'صناديق براميل فيها العملة الجديدة، وممكن تحتوي كمان عناصر تجميلية قديمة أو ألوان للمظهر الشهري.',
      'متجر استلام محدّث باختيارات أكتر مرونة ومحتوى بيتجدد مع الوقت.',
      'المظاهر الشهرية السابقة هتتاح للاستبدال من المتجر في وقت لاحق لو حد فاته شهر.',
    ],
    addedEn: [
      'Treasure Mall brings daily activities, weekly missions and monthly rewards into one place instead of separate systems.',
      'A new monthly reward track with a free Rare skin at the end and milestone rewards along the way.',
      'Fortune Coin, a new currency earned from activities and barrel chests and spent in the redemption shop.',
      'Barrel chests contain the new currency and may also include past cosmetics or chromas for the monthly skin.',
      'A refreshed redemption shop with more flexible choices and rotating content.',
      'Previously featured monthly skins will be redeemable from the shop later on.',
    ],
    removedOrChangedAr: [
      '«الأساطير المجموعة» بياخد تصميم جديد ونظام جوائز أبسط وأوضح.',
      'الجوائز غير المستلمة من النظام القديم هتتحول تلقائياً حسب قواعده الأصلية، والجواهر المبهرة هتفضل متاحة مؤقتاً وتتحول تلقائياً لعملات الحظ في يوليو 2027.',
      'العملة الجديدة ليها صلاحية، والنظام بيصرف الأقرب للانتهاء الأول، وفيه تنبيهات قبل ما يتمسح أي رصيد متبقي.',
      'التفاصيل النهائية للتحويل وعروض المتجر هتتنشر في معلومات التحديث.',
    ],
    removedOrChangedEn: [
      'Collected Legends gets a new look and a simpler rewards system.',
      'Unclaimed rewards from the old system are auto-claimed and converted under its original rules; Wondrous Gems stay usable for a limited time and convert to Fortune Coins in July 2027.',
      'The new currency expires, the system spends the closest-to-expiry balance first, and reminders are sent before any remaining balance is cleared.',
      'Final conversion details and shop offerings will be shared in the patch notes.',
    ],
  },
  {
    id: 'lol-26-24',
    game: 'lol-pc',
    patch: '26.24',
    sourceUrl: 'https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-24-notes/',
    date: 'ديسمبر 2026',
    seasonAr: 'الموسم 16',
    seasonEn: 'Season 16',
    headlineAr: 'آخر تحديث لعام 2026: تغييرات الأبطال والأدوات ونمط Mayhem',
    headlineEn: 'Final 2026 patch: champion, item, and Mayhem updates',
    addedAr: [
      'تغييرات توازن شملت Akshan وBriar وDarius وEkko وKai\'Sa وKennen وLeona وNeeko وNocturne وRumble وRyze وShaco وVayne وWukong وXayah وZiggs.',
      'تحديثات لنمط ARAM: Mayhem، وتغييرات خاصة بنمط League Classic.',
    ],
    addedEn: [
      'Balance updates for Akshan, Briar, Darius, Ekko, Kai\'Sa, Kennen, Leona, Neeko, Nocturne, Rumble, Ryze, Shaco, Vayne, Wukong, Xayah, and Ziggs.',
      'ARAM: Mayhem updates and a final set of changes for League Classic.',
    ],
    removedOrChangedAr: ['زاد Ability Haste في Iceborn Gauntlet من 15 إلى 20.'],
    removedOrChangedEn: ['Iceborn Gauntlet Ability Haste increased from 15 to 20.'],
  },
  {
    id: 'wr-7-3h',
    game: 'wild-rift',
    patch: '7.3h',
    sourceUrl: 'https://wildrift.leagueoflegends.com/en-us/news/game-updates/wild-rift-patch-notes-7-3h/',
    date: 'ديسمبر 2026',
    seasonAr: 'وايلد ريفت 7.3',
    seasonEn: 'Wild Rift 7.3',
    headlineAr: 'توازن الأبطال والأدوات وتعديل تعويذة الانتقال الآني',
    headlineEn: 'Champion and item balance; Teleport adjustment',
    addedAr: [
      'تعديلات توازن على Tryndamere وFizz وViego وLulu وTristana وYunara وNasus وHwei وVladimir وNocturne وRek\'Sai.',
      'تحسين Blade of the Ruined King للأبطال القريبين وخفض سعر Fated Ashes وقوة المهارات فيه.',
    ],
    addedEn: [
      'Balance changes for Tryndamere, Fizz, Viego, Lulu, Tristana, Yunara, Nasus, Hwei, Vladimir, Nocturne, and Rek\'Sai.',
      'Blade of the Ruined King was improved for melee champions; Fated Ashes now costs less and grants less Ability Power.',
    ],
    removedOrChangedAr: ['زمن انتظار Teleport ارتفع من 150 إلى 180 ثانية.'],
    removedOrChangedEn: ['Teleport cooldown increased from 150 to 180 seconds.'],
  },
  {
    id: 'val-13-11',
    game: 'valorant',
    patch: '13.11',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-11/',
    date: 'ديسمبر 2026',
    seasonAr: 'الحلقة 13 · الفصل 6',
    seasonEn: 'Episode 13 · Act 6',
    headlineAr: 'تعزيز Warden وتحديثات العملاء ومتطلبات أمان اللعب التنافسي',
    headlineEn: 'Warden buff, Agent fixes, and competitive security requirements',
    addedAr: [
      'زاد معدل إطلاق Warden من 6.5 إلى 7 طلقات في الثانية، وارتفع اختراق الجدران من متوسط إلى عالٍ.',
      'أُضيفت متطلبات TPM وSecure Boot للاعبي Ascendant وما فوق على Windows 10 ابتداءً من 11 ديسمبر.',
    ],
    addedEn: [
      'Warden fire rate increased from 6.5 to 7 rounds per second, and wall penetration increased from Medium to High.',
      'TPM and Secure Boot became required for Ascendant-and-above players on Windows 10 starting December 11.',
    ],
    removedOrChangedAr: ['إصلاحات للأخطاء في Hush وYoru وRaze وواجهة اللعب.'],
    removedOrChangedEn: ['Bug fixes for Hush, Yoru, Raze, and the HUD.'],
  },
  {
    id: 'wr-7-3g',
    game: 'wild-rift',
    patch: '7.3g',
    sourceUrl: 'https://wildrift.leagueoflegends.com/en-us/news/game-updates/wild-rift-patch-notes-7-3g/',
    date: 'نوفمبر 2026',
    seasonAr: 'وايلد ريفت 7.3',
    seasonEn: 'Wild Rift 7.3',
    headlineAr: 'تعديلات Vayne وIrelia وGaren وتخفيف قوة Smolder والرماة',
    headlineEn: 'Vayne, Irelia, and Garen buffs; Smolder and marksman adjustments',
    addedAr: [
      'تغييرات توازن على Vayne وIrelia وGaren وAurora وSmolder وSylas، مع تحديثات لأدوات الرماة والرونز.',
      'إضافات موسمية لأبطال Bard وIrelia في نمط ARAM.',
    ],
    addedEn: [
      'Balance changes for Vayne, Irelia, Garen, Aurora, Smolder, and Sylas, with marksman item and rune updates.',
      'Seasonal Bard and Irelia changes in AAA ARAM.',
    ],
    removedOrChangedAr: ['خفضت التعديلات سرعة هجوم Berserker\'s Greaves وGunmetal Greaves وArdent Censer وبعض الأدوات الأخرى.'],
    removedOrChangedEn: ['Attack speed was reduced on Berserker\'s Greaves, Gunmetal Greaves, Ardent Censer, and other marksman items.'],
  },
  {
    id: 'lol-26-23',
    game: 'lol-pc',
    patch: '26.23',
    sourceUrl: 'https://www.leagueoflegends.com/en-us/news/game-updates/league-of-legends-patch-26-23-notes/',
    date: 'نوفمبر 2026',
    seasonAr: 'الموسم 16',
    seasonEn: 'Season 16',
    headlineAr: 'عودة خريطة الشتاء وإضافات Mayhem وتحديثات توازن الأبطال',
    headlineEn: 'Winter Rift returns with Mayhem and champion updates',
    addedAr: [
      'تغييرات توازن على Annie وAzir وEzreal وGalio وGnar وغيرهم، وتحديثات إضافات Mayhem وArena.',
      'بدأ اختبار Team Voice في أمريكا الشمالية وأوقيانوسيا، وعادت خريطة الشتاء.',
    ],
    addedEn: [
      'Balance changes for Annie, Azir, Ezreal, Galio, Gnar, and others, plus Mayhem and Arena updates.',
      'Team Voice testing began in North America and Oceania, and the Winter Rift returned.',
    ],
    removedOrChangedAr: ['تغييرات متعددة على الأبطال والأدوات في Arena وARAM: Mayhem.'],
    removedOrChangedEn: ['Multiple champion and item changes in Arena and ARAM: Mayhem.'],
  },
  {
    id: 'lol-14-23',
    game: 'lol-pc',
    patch: 'Patch 14.23',
    date: 'نوفمبر 2024',
    seasonAr: 'الموسم 14 (المرحلة 3)',
    seasonEn: 'Season 14 (Split 3)',
    headlineAr: 'تعديلات شاملة على Ambessa وتوازن الأدوات القتالية',
    headlineEn: 'Ambessa balance follow-up & Yun Tal Wildarrows tuning',
    addedAr: ['تحسينات توازن لـ Ambessa (البطلة الأحدث)', 'تعديل أداة Yun Tal Wildarrows للرماة (Crit ADCs)'],
    addedEn: ['Ambessa post-launch tuning', 'Yun Tal Wildarrows Crit adjustments'],
    removedOrChangedAr: ['إضعاف بسيط لـ Smolder في المراحل المتأخرة', 'تقليل دمج الـ Bounty Gold المبكر'],
    removedOrChangedEn: ['Smolder late-game scaling nerf', 'Early bounty gold adjustment'],
  },
  {
    id: 'lol-14-22',
    game: 'lol-pc',
    patch: 'Patch 14.22',
    date: 'Nov 2024',
    seasonAr: 'الموسم 14 (Arcane S2)',
    seasonEn: 'Season 14 (Arcane S2)',
    headlineAr: 'إضافة البطلة الجديدة Ambessa Medarda + تغييرات ARAM',
    headlineEn: 'New Champion Ambessa Medarda & Bridge of Progress ARAM',
    addedAr: ['إضافة Ambessa (Fighter / Top) مستوحاة من Arcane', 'تحديث ماب ARAM الجديد (Bridge of Progress)'],
    addedEn: ['Added Ambessa (Top/Fighter)', 'Bridge of Progress ARAM map'],
    removedOrChangedAr: ['إصلاح بعض تعارضات الاندفاع (Dash) مع الجدران في الأنظمة القديمة', 'تعديل Warwick & Singed'],
    removedOrChangedEn: ['Warwick QoL adjustments', 'Barrier & Smite clarity updates'],
  },
  {
    id: 'lol-14-14',
    game: 'lol-pc',
    patch: 'Patch 14.14',
    date: 'Jul 2024',
    seasonAr: 'الموسم 14 (Anima Squad)',
    seasonEn: 'Season 14 (Summer Event)',
    headlineAr: 'إضافة البطلة الجديدة Aurora + نمط Swarm التعاوني',
    headlineEn: 'New Champion Aurora & Swarm PvE Mode',
    addedAr: ['إضافة Aurora (Mage / Top-Mid)', 'إطلاق نمط Swarm PvE المؤقت'],
    addedEn: ['Added Aurora (Vastaya Mage)', 'Launched Swarm PvE mode'],
    removedOrChangedAr: ['إزالة نمط Arena مؤقتًا بعد نهاية الحدث', 'إعادة ضبط قوة Warmog\'s Armor'],
    removedOrChangedEn: ['Arena seasonal rotation', 'Warmog\'s Armor HP threshold nerf'],
  },
  {
    id: 'lol-14-01',
    game: 'lol-pc',
    patch: 'Patch 14.1',
    date: 'Jan 2024',
    seasonAr: 'الموسم 14 (بداية السيزون)',
    seasonEn: 'Season 14 Launch',
    headlineAr: 'أكبر تغيير في الماب وإزالة الـ Mythic Items نهائياً',
    headlineEn: 'Map Overhaul, Voidgrubs & Removal of Mythic Items',
    addedAr: ['إضافة وحوش Voidgrubs في البارون بيت', 'تغيير شكل خريطة Summoner\'s Rift بالكامل', 'إضافة بطل Smolder (في 14.3)'],
    addedEn: ['Added Voidgrubs & Voidmites', 'Summoner\'s Rift terrain overhaul', 'Smolder released in 14.3'],
    removedOrChangedAr: ['إزالة نظام الـ Mythic Items بالكامل', 'إزالة أدوات زي Galeforce و Goredrinker و Duskblade', 'إزالة Stopwatch'],
    removedOrChangedEn: ['Removed Mythic Item tier completely', 'Removed Galeforce, Goredrinker, Duskblade, Stopwatch'],
  },
  {
    id: 'wr-7-3',
    game: 'wild-rift',
    patch: 'Patch 7.3 (2026)',
    date: 'Sep–Dec 2026',
    seasonAr: 'موسم 2026 (وايلد ريفت)',
    seasonEn: 'Wild Rift 2026 Season',
    headlineAr: 'إضافة Hwei و Sylas و Rek\'Sai لـ وايلد ريفت',
    headlineEn: 'Hwei, Sylas & Rek\'Sai join Wild Rift',
    addedAr: ['إضافة Hwei (التحديث 7.3 — سبتمبر 2026)', 'إضافة Sylas (التحديث 7.3f — نوفمبر 2026)', 'إضافة Rek\'Sai (التحديث 7.3g — نوفمبر 2026)'],
    addedEn: ['Added Hwei (7.3)', 'Added Sylas (7.3f)', 'Added Rek\'Sai (7.3g)'],
    removedOrChangedAr: ['تعديلات توازن في الغابة (Jungle) والمسار الأوسط (Mid Lane)'],
    removedOrChangedEn: ['Jungle & Mid lane balance adjustments'],
  },
  {
    id: 'wr-7-0',
    game: 'wild-rift',
    patch: 'Patch 7.0 – 7.2 (2026)',
    date: 'Jan–Aug 2026',
    seasonAr: 'موسم 2026 (وايلد ريفت)',
    seasonEn: 'Wild Rift 2026 Season',
    headlineAr: 'إضافة Mel و K\'Sante و Smolder و Cho\'Gath و Norra الحصرية',
    headlineEn: 'Mel, K\'Sante, Smolder, Cho\'Gath & Exclusive Norra',
    addedAr: ['إضافة Norra (بطلة حصرية لوايلد ريفت)', 'إضافة Smolder و Mel (7.0D) و K\'Sante (7.1)', 'إضافة Taliyah و Skarner و Yunara و Cho\'Gath (7.2b)'],
    addedEn: ['Added Norra (WR Exclusive)', 'Added Smolder, Mel (7.0D) & K\'Sante (7.1)', 'Added Taliyah, Skarner, Yunara & Cho\'Gath'],
    removedOrChangedAr: ['تغييرات في نظام أدوات التانك (Tank Items) والضربات الحرجة (Crit)'],
    removedOrChangedEn: ['Tank & Crit itemization updates'],
  },
  {
    id: 'wr-6-2',
    game: 'wild-rift',
    patch: 'Patch 6.2 – 6.3 (2025)',
    date: 'Jul–Dec 2025',
    seasonAr: 'موسم 2025 (وايلد ريفت)',
    seasonEn: 'Wild Rift 2025 Season',
    headlineAr: 'وصول Aurora و Nidalee و Rell و Kog\'Maw و Vel\'Koz',
    headlineEn: 'Aurora, Nidalee, Rell, Kog\'Maw & Vel\'Koz arrive',
    addedAr: ['إضافة Aurora في التحديث 6.2 (17 يوليو 2025)', 'إضافة Bard و Vel\'Koz و Nidalee (6.3) و Rell و Kog\'Maw (6.3e)'],
    addedEn: ['Added Aurora (Patch 6.2, Jul 2025)', 'Added Bard, Vel\'Koz, Nidalee (6.3), Rell & Kog\'Maw'],
    removedOrChangedAr: ['تعديلات شاملة على أبطال السحرة (Mages) والداعمين المسحورين (Enchanters)'],
    removedOrChangedEn: ['Mage & Enchanter balance pass'],
  },
  {
    id: 'wr-5-3',
    game: 'wild-rift',
    patch: 'Patch 5.3 (Arcane)',
    date: 'Oct–Dec 2024',
    seasonAr: 'الموسم 15 (وايلد ريفت)',
    seasonEn: 'Wild Rift Patch 5.3',
    headlineAr: 'وصول Ambessa و Heimerdinger لـ وايلد ريفت + إعادة تصميم Viktor',
    headlineEn: 'Ambessa & Heimerdinger arrive + Viktor Rework',
    addedAr: ['إضافة Heimerdinger (5.3a)', 'إضافة Ambessa في وايلد ريفت (5.3b)', 'إعادة تصميم كاملة لـ Viktor (5.3c)'],
    addedEn: ['Added Heimerdinger', 'Added Ambessa to Wild Rift', 'Viktor VGU Rework'],
    removedOrChangedAr: ['إزالة بعض التعديلات المؤقتة لـ Hexgates بعد حدث Arcane', 'تعديل أدوات الـ Lethality'],
    removedOrChangedEn: ['Arcane event temporary Hexgates adjusted', 'Lethality item balance pass'],
  },
  {
    id: 'wr-5-2',
    game: 'wild-rift',
    patch: 'Patch 5.2 (HexTech)',
    date: 'Jul 2024',
    seasonAr: 'الموسم 14 (وايلد ريفت)',
    seasonEn: 'Wild Rift Patch 5.2',
    headlineAr: 'إضافة Mordekaiser و Lissandra و Milio + نظام T-Hex',
    headlineEn: 'Mordekaiser, Lissandra & Milio + HexTech Rift',
    addedAr: ['إضافة Lissandra (ساحر ميد / Mid Mage)', 'إضافة Mordekaiser (مقاتل بارون / Baron Juggernaut)', 'إضافة Milio (داعم مسحور / Enchanter Support)'],
    addedEn: ['Added Lissandra, Mordekaiser & Milio', 'T-Hex & HexTech Rift mechanics'],
    removedOrChangedAr: ['تعديل مدة التنين الأكبر (Elder Dragon) والبارون (Baron Nashor)', 'إزالة بعض أدوات الدعم القديمة'],
    removedOrChangedEn: ['Baron & Elder pacing updates', 'Old support quest item adjustments'],
  },
  {
    id: 'val-13-09',
    game: 'valorant',
    patch: '13.09',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-1309/',
    date: 'أكتوبر 2026',
    seasonAr: 'الحلقة 13 · الفصل 6',
    seasonEn: 'Episode 13 · Act 6',
    headlineAr: 'إطلاق Hush وتحديثات العملاء وتحسينات سلاح Warden',
    headlineEn: 'Hush release, Agent updates, and Warden handling improvements',
    addedAr: ['انضم Hush كـ Duelist جديد بقدرات تحريك الخصوم وتعليقهم مؤقتًا.'],
    addedEn: ['Hush joined as a new Duelist with abilities that displace and suspend enemies.'],
    removedOrChangedAr: ['انخفضت زيادة سرعة Clove من قدرة Pick-me-Up من 15% إلى 10%، واتعدلت مكافآت القتل أثناء تفعيل الألتيميت.'],
    removedOrChangedEn: ['Clove Pick-me-Up bonus movement speed fell from 15% to 10%; kill rewards during her ultimate were updated.'],
  },
  {
    id: 'val-13-00',
    game: 'valorant',
    patch: '13.00',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-00/',
    date: 'يونيو 2026',
    seasonAr: 'الحلقة 13 · الفصل 4',
    seasonEn: 'Episode 13 · Act 4',
    headlineAr: 'تعزيز Veto وتحديثات العملاء وتدوير خريطة Summit',
    headlineEn: 'Veto buffs, Agent updates, and Summit enters the competitive map pool',
    addedAr: ['دخلت خريطة Summit إلى التدوير التنافسي، وأضيف نمط Retake لفترة محدودة.'],
    addedEn: ['Summit entered the competitive map rotation, and the limited-time Retake mode launched.'],
    removedOrChangedAr: ['قلّ انتظار Interceptor لدى Veto من 30 إلى 20 ثانية، وزاد نطاق Crosscut من 24 إلى 30 مترًا مع تقليل زمن تفعيله.'],
    removedOrChangedEn: ['Veto Interceptor cooldown fell from 30 to 20 seconds; Crosscut range rose from 24m to 30m and its arming time was reduced.'],
  },
  {
    id: 'val-9-04',
    game: 'valorant',
    patch: 'Patch 9.04 – 9.10',
    date: 'Aug–Nov 2024',
    seasonAr: 'الحلقة 9 (Collision)',
    seasonEn: 'Episode 9 (Acts 1–3)',
    headlineAr: 'إضافة العميلة Vyse + خريطة Abyss + تعديلات الحارس (Sentinel)',
    headlineEn: 'New Sentinel Vyse, Abyss Map & Cypher/Sage Balance',
    addedAr: ['إضافة العميلة الجديدة Vyse (حارس / Sentinel)', 'إضافة خريطة Abyss (بدون حوائط خارجية - ممكن تقع!)'],
    addedEn: ['Added Vyse (Sentinel)', 'Added Abyss map with death drops'],
    removedOrChangedAr: ['إخراج خريطة Breeze و Icebox من Competitive Pool مؤقتاً', 'تعديل الـ Regen Shield الجديد', 'إضعاف Cypher Tripwire'],
    removedOrChangedEn: ['Breeze & Icebox rotated out of Competitive pool', 'Added Regen Shield', 'Cypher tripwire nerf'],
  },
  {
    id: 'val-8-05',
    game: 'valorant',
    patch: 'Patch 8.05',
    date: 'Mar 2024',
    seasonAr: 'الحلقة 8 (Defiance)',
    seasonEn: 'Episode 8 Act 2',
    headlineAr: 'إضافة العميلة Clove (متحكم / Controller) بقدرة الإحياء بعد الموت',
    headlineEn: 'New Controller Clove with post-death smokes & self-revive',
    addedAr: ['إضافة Clove (متحكم هجومي / Controller)', 'إمكانية رمي الدخان (Smokes) حتى بعد الموت'],
    addedEn: ['Added Clove (Aggressive Controller)', 'Post-death smoke placement'],
    removedOrChangedAr: ['إعادة ضبط سعر الـ Outlaw و تعديلات Haven'],
    removedOrChangedEn: ['Haven map rotation & Outlaw pricing'],
  },
];

export const CHAMPION_HISTORY_META: Record<string, ChampionReleaseMeta> = {
  Locke: {
    lolReleaseDate: 'Jun 24, 2026',
    lolReleasePatch: '26.13',
    inWildRift: false,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'أحدث بطل في LoL PC (نزل في يونيو 2026 — التحديث 26.13).',
    recentPatchNoteEn: 'Newest LoL PC champion (released Jun 24, 2026 in Patch 26.13).',
  },
  Yunara: {
    lolReleaseDate: 'Jul 16, 2025',
    lolReleasePatch: '25.14',
    wrReleaseDate: 'Jul 9, 2026',
    wrReleasePatch: '7.2',
    inWildRift: true,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'نزلت LoL PC في يوليو 2025 ووايلد ريفت في التحديث 7.2 (يوليو 2026).',
    recentPatchNoteEn: 'Released in LoL PC (Jul 2025) and Wild Rift Patch 7.2 (Jul 9, 2026).',
  },
  Milio: {
    lolReleaseDate: 'Mar 23, 2023',
    lolReleasePatch: '13.6',
    wrReleaseDate: 'Jul 2024',
    wrReleasePatch: '5.2',
    inWildRift: true,
  },
  Ambessa: {
    lolReleaseDate: 'Nov 6, 2024',
    lolReleasePatch: '14.22',
    wrReleaseDate: 'Nov 2024',
    wrReleasePatch: '5.3b',
    inWildRift: true,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'صدرت في League of Legends PC ووايلد ريفت في نوفمبر 2024.',
    recentPatchNoteEn: 'Released in LoL PC and Wild Rift in November 2024; this release entry is not a current balance rating.',
  },
  Zaahen: {
    lolReleaseDate: 'Nov 19, 2025',
    lolReleasePatch: '25.23',
    inWildRift: false,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'متاح في LoL PC فقط (نزل في نوفمبر 2025) — لم ينزل وايلد ريفت حتى الآن.',
    recentPatchNoteEn: 'LoL PC only (released Nov 19, 2025) — not yet in Wild Rift.',
  },
  Aurora: {
    lolReleaseDate: 'Jul 17, 2024',
    lolReleasePatch: '14.14',
    wrReleaseDate: 'Jul 17, 2025',
    wrReleasePatch: '6.2',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'متاحة في وايلد ريفت منذ التحديث 6.2 (يوليو 2025) وممتازة في الميد والتوب.',
    recentPatchNoteEn: 'Available in Wild Rift since Patch 6.2 (Jul 2025); strong Mid/Top flex.',
  },
  Naafiri: {
    lolReleaseDate: 'Jul 19, 2023',
    lolReleasePatch: '13.14',
    inWildRift: false,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'متاحة في LoL PC فقط — لم تنزل وايلد ريفت حتى الآن.',
    recentPatchNoteEn: 'LoL PC only — not yet released in Wild Rift.',
  },
  Smolder: {
    lolReleaseDate: 'Jan 31, 2024',
    lolReleasePatch: '14.3',
    wrReleaseDate: 'Jan 2026',
    wrReleasePatch: '7.0',
    inWildRift: true,
    recentPatchStatus: 'NERF',
    recentPatchNoteAr: 'نزل وايلد ريفت في 2026، وإضعاف بسيط للـ Stacks في المراحل المتأخرة.',
    recentPatchNoteEn: 'Joined Wild Rift in 2026; late-game Q execute scaling adjusted.',
  },
  Hwei: {
    lolReleaseDate: 'Dec 6, 2023',
    lolReleasePatch: '13.24',
    wrReleaseDate: 'Sep 2026',
    wrReleasePatch: '7.3',
    inWildRift: true,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'نزل وايلد ريفت في التحديث 7.3 (سبتمبر 2026) بـ 10 مهارات مختلفة!',
    recentPatchNoteEn: 'Joined Wild Rift in Patch 7.3 (Sep 2026) with 10 abilities.',
  },
  Mel: {
    lolReleaseDate: 'Jan 2025',
    lolReleasePatch: '15.2',
    wrReleaseDate: 'Mar 2026',
    wrReleasePatch: '7.0D',
    inWildRift: true,
    recentPatchStatus: undefined,
    recentPatchNoteAr: 'نزلت وايلد ريفت في التحديث 7.0D (مارس 2026).',
    recentPatchNoteEn: 'Released in Wild Rift Patch 7.0D (Mar 2026).',
  },
  KSante: {
    lolReleaseDate: 'Nov 3, 2022',
    lolReleasePatch: '12.21',
    wrReleaseDate: 'Apr 2026',
    wrReleasePatch: '7.1',
    inWildRift: true,
    recentPatchStatus: undefined,
  },
  Sylas: {
    lolReleaseDate: 'Jan 25, 2019',
    lolReleasePatch: '9.2',
    wrReleaseDate: 'Nov 2026',
    wrReleasePatch: '7.3f',
    inWildRift: true,
    recentPatchStatus: undefined,
  },
  RekSai: {
    lolReleaseDate: 'Dec 11, 2014',
    lolReleasePatch: '4.21',
    wrReleaseDate: 'Dec 4, 2026',
    wrReleasePatch: '7.3g',
    inWildRift: true,
    recentPatchStatus: 'NEW',
  },
  Briar: {
    lolReleaseDate: 'Sep 13, 2023',
    lolReleasePatch: '13.18',
    inWildRift: false,
  },
  Belveth: {
    lolReleaseDate: 'Jun 9, 2022',
    lolReleasePatch: '12.11',
    inWildRift: false,
  },
  Nilah: {
    lolReleaseDate: 'Jul 13, 2022',
    lolReleasePatch: '12.13',
    inWildRift: false,
  },
  Renata: {
    lolReleaseDate: 'Feb 17, 2022',
    lolReleasePatch: '12.4',
    inWildRift: false,
  },
  LeeSin: {
    lolReleaseDate: 'Apr 1, 2011',
    lolReleasePatch: '1.0.0.114',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'تحصل على ASU (تحديث شكل وأنيميشن كامل) في 2024 ومسيطر على الجانجل.',
    recentPatchNoteEn: 'Received full ASU visual update; S+ tempo jungler.',
  },
  Yasuo: {
    lolReleaseDate: 'Dec 13, 2013',
    lolReleasePatch: '3.15',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'ADJUST',
    recentPatchNoteAr: 'دايماً في الميتا مع تعديلات أدوات الضربة الحرجة (Yun Tal / IE).',
    recentPatchNoteEn: 'Benefits heavily from Crit itemization updates.',
  },
  Jinx: {
    lolReleaseDate: 'Oct 10, 2013',
    lolReleasePatch: '3.12',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'أعلى Winrate في البوت لين بفضل سكينات Arcane وبيلد Yun Tal.',
    recentPatchNoteEn: 'Top-performing Crit ADC in Season 14 Split 3.',
  },
  Ahri: {
    lolReleaseDate: 'Dec 14, 2011',
    lolReleasePatch: '1.0.0.131',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'ممتازة مع Malignance في الميد لين وعملية جداً في الـ Roaming.',
    recentPatchNoteEn: 'Strong pick potential with Malignance rush.',
  },
  Kaisa: {
    lolReleaseDate: 'Mar 7, 2018',
    lolReleasePatch: '8.5',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'من أقوى الـ ADCs في وايلد ريفت ولول بفضل الـ Hybrid Burst.',
    recentPatchNoteEn: 'High-priority ADC with flexible AP/AD evolutions.',
  },
  Aatrox: {
    lolReleaseDate: 'Jun 13, 2013',
    lolReleasePatch: '3.8',
    wrReleaseDate: 'Nov 2022',
    wrReleasePatch: '3.5',
    inWildRift: true,
    recentPatchStatus: 'ADJUST',
    recentPatchNoteAr: 'بيلد Eclipse + Sundered Sky خلاه يرجع يكتسح التوب لين.',
    recentPatchNoteEn: 'Drain-tank bruiser thriving with Eclipse + Sundered Sky.',
  },
  Viego: {
    lolReleaseDate: 'Jan 21, 2021',
    lolReleasePatch: '11.2',
    wrReleaseDate: 'May 2024',
    wrReleasePatch: '5.1',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'نزل وايلد ريفت في التحديث 5.1 وبقى من أخطر أبطال الجانجل.',
    recentPatchNoteEn: 'Joined Wild Rift in Patch 5.1; reset monster in both games.',
  },
  Heimerdinger: {
    lolReleaseDate: 'Oct 10, 2009',
    lolReleasePatch: 'Beta',
    wrReleaseDate: 'Oct 2024',
    wrReleasePatch: '5.3a',
    inWildRift: true,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'نزل أخيراً في وايلد ريفت التحديث 5.3a بالتزامن مع Arcane S2!',
    recentPatchNoteEn: 'Newly added to Wild Rift in Patch 5.3a.',
  },
  Mordekaiser: {
    lolReleaseDate: 'Feb 24, 2010',
    lolReleasePatch: '1.0.0.75',
    wrReleaseDate: 'Aug 2024',
    wrReleasePatch: '5.2',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'انضم لوايلد ريفت في التحديث 5.2 وبقى صعب جداً في الـ 1v1.',
    recentPatchNoteEn: 'Added to Wild Rift in Patch 5.2.',
  },
  Viktor: {
    lolReleaseDate: 'Dec 29, 2011',
    lolReleasePatch: '1.0.0.132',
    wrReleaseDate: 'Dec 2024',
    wrReleasePatch: '5.3c',
    inWildRift: true,
    recentPatchStatus: 'REWORK',
    recentPatchNoteAr: 'حصل على Rework كامل للشكل والمهارات (Arcane Herald) في اللعبتين.',
    recentPatchNoteEn: 'Full VGU rework tied to Arcane Season 2.',
  },
  Lux: {
    lolReleaseDate: 'Oct 19, 2010',
    lolReleasePatch: '1.0.0.103',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
  },
  Darius: {
    lolReleaseDate: 'May 23, 2012',
    lolReleasePatch: '1.0.0.140',
    wrReleaseDate: 'Oct 2020',
    wrReleasePatch: '1.0',
    inWildRift: true,
  },
  Thresh: {
    lolReleaseDate: 'Jan 23, 2013',
    lolReleasePatch: '3.01',
    wrReleaseDate: 'Jul 2021',
    wrReleasePatch: '2.4',
    inWildRift: true,
  },
  Garen: { lolReleaseDate: 'Apr 27, 2010', lolReleasePatch: '1.0.0.83', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Ashe: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Ezreal: { lolReleaseDate: 'Mar 16, 2010', lolReleasePatch: '1.0.0.79', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Zed: { lolReleaseDate: 'Nov 13, 2012', lolReleasePatch: '1.0.0.151', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Akali: { lolReleaseDate: 'May 11, 2010', lolReleasePatch: '1.0.0.85', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0a', inWildRift: true },
  Varus: { lolReleaseDate: 'May 8, 2012', lolReleasePatch: '1.0.0.139', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Malphite: { lolReleaseDate: 'Sep 2, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Orianna: { lolReleaseDate: 'Jun 1, 2011', lolReleasePatch: '1.0.0.119', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Fiora: { lolReleaseDate: 'Feb 29, 2012', lolReleasePatch: '1.0.0.135', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Jax: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Vayne: { lolReleaseDate: 'May 10, 2011', lolReleasePatch: '1.0.0.118', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Ziggs: { lolReleaseDate: 'Feb 1, 2012', lolReleasePatch: '1.0.0.133', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Nasus: { lolReleaseDate: 'Oct 1, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Blitzcrank: { lolReleaseDate: 'Sep 2, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Fizz: { lolReleaseDate: 'Nov 15, 2011', lolReleasePatch: '1.0.0.129', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Soraka: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Draven: { lolReleaseDate: 'Jun 6, 2012', lolReleasePatch: '1.0.0.141', wrReleaseDate: 'Dec 2020', wrReleasePatch: '1.1', inWildRift: true },
  Teemo: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Jan 2021', wrReleasePatch: '2.0', inWildRift: true },
  Lulu: { lolReleaseDate: 'Mar 20, 2012', lolReleasePatch: '1.0.0.136', wrReleaseDate: 'Jan 2021', wrReleasePatch: '2.0', inWildRift: true },
  Katarina: { lolReleaseDate: 'Sep 19, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Mar 2021', wrReleasePatch: '2.1a', inWildRift: true },
  Leona: { lolReleaseDate: 'Jul 13, 2011', lolReleasePatch: '1.0.0.121', wrReleaseDate: 'Mar 2021', wrReleasePatch: '2.1b', inWildRift: true },
  Diana: { lolReleaseDate: 'Aug 7, 2012', lolReleasePatch: '1.0.0.144', wrReleaseDate: 'Mar 2021', wrReleasePatch: '2.1b', inWildRift: true },
  Galio: { lolReleaseDate: 'Aug 10, 2010', lolReleasePatch: '1.0.0.98', wrReleaseDate: 'Apr 2021', wrReleasePatch: '2.2', inWildRift: true },
  Rammus: { lolReleaseDate: 'Jul 10, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Apr 2021', wrReleasePatch: '2.2a', inWildRift: true },
  Renekton: { lolReleaseDate: 'Jan 18, 2011', lolReleasePatch: '1.0.0.109', wrReleaseDate: 'May 2021', wrReleasePatch: '2.2b', inWildRift: true },
  Irelia: { lolReleaseDate: 'Nov 16, 2010', lolReleasePatch: '1.0.0.105', wrReleaseDate: 'Jun 2021', wrReleasePatch: '2.3', inWildRift: true },
  Riven: { lolReleaseDate: 'Sep 14, 2011', lolReleasePatch: '1.0.0.125', wrReleaseDate: 'Jun 2021', wrReleasePatch: '2.3', inWildRift: true },
  Lucian: { lolReleaseDate: 'Aug 22, 2013', lolReleasePatch: '3.10a', wrReleaseDate: 'Jul 2021', wrReleasePatch: '2.3c', inWildRift: true },
  Braum: { lolReleaseDate: 'May 12, 2014', lolReleasePatch: '4.7', wrReleaseDate: 'Oct 2020', wrReleasePatch: '1.0', inWildRift: true },
  Veigar: { lolReleaseDate: 'Jul 24, 2009', lolReleasePatch: 'Beta', wrReleaseDate: 'Oct 2021', wrReleasePatch: '2.5', inWildRift: true },
  Caitlyn: { lolReleaseDate: 'Jan 4, 2011', lolReleasePatch: '1.0.0.108', wrReleaseDate: 'Oct 2021', wrReleasePatch: '2.5', inWildRift: true },
  Morgana: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Dec 2021', wrReleasePatch: '2.6', inWildRift: true },
  Kayle: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Dec 2021', wrReleasePatch: '2.6', inWildRift: true },
  Sett: { lolReleaseDate: 'Jan 14, 2020', lolReleasePatch: '10.1', wrReleaseDate: 'Jan 2022', wrReleasePatch: '3.0', inWildRift: true },
  Karma: { lolReleaseDate: 'Feb 1, 2011', lolReleasePatch: '1.0.0.110', wrReleaseDate: 'Mar 2022', wrReleasePatch: '3.1', inWildRift: true },
  Nautilus: { lolReleaseDate: 'Feb 14, 2012', lolReleasePatch: '1.0.0.134', wrReleaseDate: 'Jun 2022', wrReleasePatch: '3.2b', inWildRift: true },
  Samira: { lolReleaseDate: 'Sep 21, 2020', lolReleasePatch: '10.19', wrReleaseDate: 'Aug 2022', wrReleasePatch: '3.3b', inWildRift: true },
  Yone: { lolReleaseDate: 'Aug 6, 2020', lolReleasePatch: '10.16', wrReleaseDate: 'Sep 2022', wrReleasePatch: '3.4', inWildRift: true },
  Gwen: { lolReleaseDate: 'Apr 15, 2021', lolReleasePatch: '11.8', wrReleaseDate: 'Sep 2022', wrReleasePatch: '3.4', inWildRift: true },
  Swain: { lolReleaseDate: 'Oct 5, 2010', lolReleasePatch: '1.0.0.102', wrReleaseDate: 'May 2023', wrReleasePatch: '4.2', inWildRift: true },
  Sivir: { lolReleaseDate: 'Feb 21, 2009', lolReleasePatch: 'Alpha', wrReleaseDate: 'Nov 2023', wrReleasePatch: '4.4b', inWildRift: true },
  Syndra: { lolReleaseDate: 'Sep 13, 2012', lolReleasePatch: '1.0.0.146', wrReleaseDate: 'Jan 2024', wrReleasePatch: '5.0', inWildRift: true },
};

export const VALORANT_HISTORY_META: Record<string, ValorantReleaseMeta> = {
  Hush: {
    releaseEpisode: 'Episode 13 Act 6 (Patch 13.09)',
    releaseDate: 'Oct 27, 2026',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-1309/',
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'أحدث عملاء VALORANT؛ مبارز (Duelist) بقدرات سحب الخصوم والتحكم في مواقعهم.',
    recentPatchNoteEn: 'Newest VALORANT Agent; a Duelist who displaces and suspends enemies.',
  },
  Vyse: {
    releaseEpisode: 'Episode 9 Act 2 (Patch 9.04)',
    releaseDate: 'Aug 2024',
    recentPatchNoteAr: 'حارسة (Sentinel) تتحكم في المساحات بأدوات معدنية وفلاش وقدرة تمنع الخصوم من استخدام أسلحتهم.',
    recentPatchNoteEn: 'Sentinel who controls space with metal utility and can disarm enemies with her ultimate.',
  },
  Veto: {
    releaseEpisode: 'Season 2025 Act 5 (Patch 11.07b)',
    releaseDate: 'Oct 7, 2025',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-00/',
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'تلقى تعزيزًا في التحديث 13.00: قلّ انتظار Interceptor من 30 إلى 20 ثانية واتسع نطاق Crosscut.',
    recentPatchNoteEn: 'Buffed in Patch 13.00: Interceptor cooldown reduced from 30s to 20s and Crosscut range increased.',
  },
  Clove: {
    releaseEpisode: 'Episode 8 Act 2 (Patch 8.05)',
    releaseDate: 'Mar 2024',
    sourceUrl: 'https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-1309/',
    recentPatchStatus: 'NERF',
    recentPatchNoteAr: 'في التحديث 13.09، انخفضت سرعة Pick-me-Up الإضافية من 15% إلى 10%.',
    recentPatchNoteEn: 'Patch 13.09 reduced Pick-me-Up bonus movement speed from 15% to 10%.',
  },
  Iso: {
    releaseEpisode: 'Episode 7 Act 3 (Patch 7.09)',
    releaseDate: 'Oct 2023',
    recentPatchStatus: 'ADJUST',
    recentPatchNoteAr: 'الـ Double Tap Shield بقى بيتفعل فوراً وبيصد طلقة Operator كاملة.',
    recentPatchNoteEn: 'Double Tap shield blocks single high-damage shots like Operator.',
  },
  Jett: {
    releaseEpisode: 'Beta / Launch (Patch 1.0)',
    releaseDate: 'Jun 2020',
    recentPatchStatus: 'ADJUST',
    recentPatchNoteAr: 'الـ Dash بقى بمؤقت تفعيل، بس لسه ملكة الـ Entry والـ Operator.',
    recentPatchNoteEn: 'Remains the premier Entry & Operator duelist.',
  },
  Sova: {
    releaseEpisode: 'Beta / Launch (Patch 1.0)',
    releaseDate: 'Jun 2020',
    recentPatchStatus: 'BUFF',
  },
  Viper: {
    releaseEpisode: 'Beta / Launch (Patch 1.0)',
    releaseDate: 'Jun 2020',
    recentPatchStatus: 'NERF',
    recentPatchNoteAr: 'إضعاف عدد الـ Snake Bite (بقى 1 بدل 2) ومدة الـ Smoke.',
    recentPatchNoteEn: 'Snake Bite charges reduced to 1; still core on Icebox & Breeze.',
  },
  Omen: {
    releaseEpisode: 'Beta / Launch (Patch 1.0)',
    releaseDate: 'Jun 2020',
    recentPatchStatus: 'BUFF',
  },
  Killjoy: {
    releaseEpisode: 'Episode 1 Act 2 (Patch 1.05)',
    releaseDate: 'Aug 2020',
  },
  // Release episodes for the rest of the roster (well-known launch order);
  // Miks has no verified local release record, so it stays unlisted and the
  // UI labels the date unavailable instead of inventing one.
  Breach: { releaseEpisode: 'Episode 1 Act 3 (Patch 1.10)', releaseDate: 'Oct 2020' },
  Skye: { releaseEpisode: 'Episode 1 Act 3 (Patch 1.11)', releaseDate: 'Oct 2020' },
  Yoru: { releaseEpisode: 'Episode 2 Act 1 (Patch 2.0)', releaseDate: 'Jan 2021' },
  Astra: { releaseEpisode: 'Episode 2 Act 2 (Patch 2.04)', releaseDate: 'Mar 2021' },
  'KAY/O': { releaseEpisode: 'Episode 3 Act 1 (Patch 3.0)', releaseDate: 'Jun 2021' },
  Chamber: { releaseEpisode: 'Episode 3 Act 3 (Patch 3.10)', releaseDate: 'Nov 2021' },
  Neon: { releaseEpisode: 'Episode 4 Act 1 (Patch 4.0)', releaseDate: 'Jan 2022' },
  Fade: { releaseEpisode: 'Episode 4 Act 3 (Patch 4.08)', releaseDate: 'Apr 2022' },
  Harbor: { releaseEpisode: 'Episode 5 Act 2 (Patch 5.08)', releaseDate: 'Oct 2022' },
  Gekko: { releaseEpisode: 'Episode 6 Act 2 (Patch 6.04)', releaseDate: 'Mar 2023' },
  Deadlock: { releaseEpisode: 'Episode 7 Act 1 (Patch 7.0)', releaseDate: 'Jun 2023' },
  Tejo: { releaseEpisode: 'Season 2025 Act 1 (Patch 10.0)', releaseDate: 'Jan 2025' },
  Waylay: { releaseEpisode: 'Season 2025 Act 2 (Patch 10.05)', releaseDate: 'Mar 2025' },
  Reyna: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
  Raze: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
  Sage: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
  Phoenix: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
  Brimstone: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
  Cypher: { releaseEpisode: 'Beta / Launch (Patch 1.0)', releaseDate: 'Jun 2020' },
};

export interface MultiBuildPreset {
  id: string;
  labelAr: string;
  labelEn: string;
  summaryAr: string;
  summaryEn: string;
  keystone: string;
  runes?: string[];
  startingItems?: { id: string; name: string; nameAr: string }[];
  skillPriority?: string;
  items: { id: string; name: string; nameAr: string; noteAr: string; noteEn: string }[];
  spells: string[];
  boots?: { id: string; name: string; nameAr: string };
  bootEnchant?: { id: string; name: string; nameAr: string };
}

function buildLolArchetypePreset(
  mode: 'offensive' | 'defensive',
  id: string,
  live: LiveChampionData,
  tags: string[]
): MultiBuildPreset {
  const baseSeen = new Set<string>();
  const baseCore = (live.items || [])
    .filter((it) => {
      if (!it?.id || baseSeen.has(it.id)) return false;
      baseSeen.add(it.id);
      return true;
    })
    .slice(0, 5)
    .map((it) => ({ ...it }));
  const baseIds = new Set(baseCore.map((it) => it.id));

  const isMage = tags.includes('Mage') || baseIds.has('3089') || baseIds.has('6655') || baseIds.has('3118') || baseIds.has('4645');
  const isEnchanter = tags.includes('Support') && !tags.includes('Tank') && !isMage;
  const isTank = tags.includes('Tank') && !tags.includes('Fighter') && !tags.includes('Assassin');
  const isMarksman = tags.includes('Marksman') || baseIds.has('3031') || baseIds.has('6672');
  const isAssassin = tags.includes('Assassin') && !isMage;

  const offensivePool: { id: string; name: string }[] = isEnchanter
    ? [
        { id: '4005', name: 'Imperial Mandate' },
        { id: '3504', name: 'Ardent Censer' },
        { id: '6616', name: 'Staff of Flowing Water' },
        { id: '3089', name: "Rabadon's Deathcap" },
      ]
    : isMage
    ? [
        { id: '3089', name: "Rabadon's Deathcap" },
        { id: '4645', name: 'Shadowflame' },
        { id: '4646', name: 'Stormsurge' },
        { id: '3135', name: 'Void Staff' },
        { id: '3100', name: 'Lich Bane' },
      ]
    : isMarksman
    ? [
        { id: '3031', name: 'Infinity Edge' },
        { id: '6676', name: 'The Collector' },
        { id: '3036', name: "Lord Dominik's Regards" },
        { id: '6672', name: 'Kraken Slayer' },
        { id: '3094', name: 'Rapid Firecannon' },
      ]
    : isAssassin
    ? [
        { id: '6697', name: 'Hubris' },
        { id: '6701', name: 'Opportunity' },
        { id: '3142', name: "Youmuu's Ghostblade" },
        { id: '6694', name: "Serylda's Grudge" },
        { id: '6692', name: 'Eclipse' },
      ]
    : isTank
    ? [
        { id: '3084', name: 'Heartsteel' },
        { id: '3068', name: 'Sunfire Aegis' },
        { id: '3748', name: 'Titanic Hydra' },
        { id: '6653', name: "Liandry's Torment" },
      ]
    : [
        { id: '6692', name: 'Eclipse' },
        { id: '6610', name: 'Sundered Sky' },
        { id: '3078', name: 'Trinity Force' },
        { id: '3161', name: 'Spear of Shojin' },
        { id: '3153', name: 'Blade of the Ruined King' },
      ];

  const defensivePool: { id: string; name: string }[] = isEnchanter
    ? [
        { id: '3190', name: 'Locket of the Iron Solari' },
        { id: '3222', name: "Mikael's Blessing" },
        { id: '3107', name: 'Redemption' },
        { id: '3157', name: "Zhonya's Hourglass" },
      ]
    : isMage
    ? [
        { id: '3157', name: "Zhonya's Hourglass" },
        { id: '3102', name: "Banshee's Veil" },
        { id: '6657', name: 'Rod of Ages' },
        { id: '3165', name: 'Morellonomicon' },
      ]
    : isTank
    ? [
        { id: '6665', name: "Jak'Sho, The Protean" },
        { id: '3143', name: "Randuin's Omen" },
        { id: '3110', name: 'Frozen Heart' },
        { id: '3075', name: 'Thornmail' },
        { id: '2504', name: 'Kaenic Rookern' },
      ]
    : isMarksman
    ? [
        { id: '6673', name: 'Immortal Shieldbow' },
        { id: '3026', name: 'Guardian Angel' },
        { id: '3072', name: 'Bloodthirster' },
        { id: '3033', name: 'Mortal Reminder' },
      ]
    : [
        { id: '3053', name: "Sterak's Gage" },
        { id: '6333', name: "Death's Dance" },
        { id: '3156', name: 'Maw of Malmortius' },
        { id: '3065', name: 'Spirit Visage' },
        { id: '3026', name: 'Guardian Angel' },
      ];

  const pool = mode === 'offensive' ? offensivePool : defensivePool;
  const picks = pool.filter((cand) => !baseIds.has(cand.id));
  const items = baseCore.map((it) => ({ ...it }));
  let pickIdx = 0;
  for (const slotIdx of [4, 3, 2]) {
    if (pickIdx >= 2 || pickIdx >= picks.length) break;
    if (slotIdx < items.length) {
      items[slotIdx] = picks[pickIdx++];
    }
  }

  const boot =
    mode === 'offensive'
      ? isMage
        ? { id: '3020', name: "Sorcerer's Shoes", nameAr: "Sorcerer's Shoes" }
        : isMarksman
        ? { id: '3006', name: "Berserker's Greaves", nameAr: "Berserker's Greaves" }
        : { id: '3158', name: 'Ionian Boots of Lucidity', nameAr: 'Ionian Boots of Lucidity' }
      : live.boots?.id === '3047'
      ? { id: '3111', name: "Mercury's Treads", nameAr: "Mercury's Treads" }
      : { id: '3047', name: 'Plated Steelcaps', nameAr: 'Plated Steelcaps' };

  const baseRunes = [...(live.runes || [])];
  if (mode === 'defensive' && baseRunes.length >= 5) {
    baseRunes[baseRunes.length - 1] = 'Bone Plating';
  } else if (mode === 'offensive' && baseRunes.length >= 5) {
    baseRunes[baseRunes.length - 1] = isMage ? 'Scorch' : 'Sudden Impact';
  }

  return {
    id: `${id.toLowerCase()}-lol-${mode}`,
    labelAr: mode === 'offensive' ? 'بيلد هجومي' : 'بيلد دفاعي',
    labelEn: mode === 'offensive' ? 'Offensive' : 'Defensive',
    summaryAr: '',
    summaryEn: '',
    keystone: live.keystone || '—',
    runes: baseRunes,
    startingItems: [],
    skillPriority: live.skillPriority,
    items: items.map((it, idx) => ({
      id: it.id,
      name: it.name,
      nameAr: it.name,
      noteAr: `ترتيب العنصر ${idx + 1}`,
      noteEn: `Item slot ${idx + 1}`,
    })),
    spells: live.spells,
    boots: live.boots === null ? undefined : boot,
  };
}

function liveToPreset(
  live: LiveChampionData,
  id: string,
  game: 'lol-pc' | 'wild-rift',
): MultiBuildPreset {
  const baseSeen = new Set<string>();
  const sourceItems = live.items
    .filter((it) => {
      if (!it?.id || baseSeen.has(it.id)) return false;
      baseSeen.add(it.id);
      return true;
    })
    .slice(0, 5)
    .map((it) => ({ ...it }));
  const items = sourceItems.map((it, idx) => ({
    id: it.id,
    name: it.name,
    nameAr: it.name,
    noteAr: `ترتيب العنصر ${idx + 1}`,
    noteEn: `Item slot ${idx + 1}`,
  }));
  return {
    id: `${id.toLowerCase()}-${game === 'wild-rift' ? 'wr' : 'lol'}-standard`,
    labelAr: 'الأساسي',
    labelEn: 'Core',
    summaryAr: '',
    summaryEn: '',
    keystone: live.keystone || '—',
    runes: live.runes,
    startingItems: [],
    skillPriority: live.skillPriority,
    items,
    spells: live.spells,
    boots: live.boots ? { id: live.boots.id, name: live.boots.name, nameAr: live.boots.name } : undefined,
    bootEnchant: live.bootEnchant
      ? { id: live.bootEnchant.id, name: live.bootEnchant.name, nameAr: live.bootEnchant.nameAr || live.bootEnchant.name }
      : undefined,
  };
}

export function getLolCombos(champId: string): string[][] {
  return LOL_CHAMPION_DATA[champId.trim()]?.combos || [];
}

export function getChampionBuildsList(tags: string[], champId = ''): MultiBuildPreset[] {
  const id = champId.trim();
  const live = LOL_CHAMPION_DATA[id];
  if (live && live.items.length) {
    return [
      liveToPreset(live, id, 'lol-pc'),
      buildLolArchetypePreset('offensive', id, live, tags),
      buildLolArchetypePreset('defensive', id, live, tags),
    ];
  }
  const primary = tags[0] || 'Fighter';

  // 0. AP On-Hit Marksmen / Hybrids (Teemo, Kayle, Azir)
  if (['Teemo', 'Kayle', 'Azir'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-ap-onhit`,
        labelAr: `بيلد ${id} (AP + سرعة هجوم)`,
        labelEn: `${id} AP Attack Speed`,
        summaryAr: `بيلد ${id} الصحيح يعتمد على سرعة الهجوم مع ضرر AP عبر Nashor's Tooth و Liandry's / Rabadon's.`,
        summaryEn: `${id} scales with AP attack speed via Nashor's Tooth and Rabadon's.`,
        keystone: id === 'Teemo' ? 'Press the Attack / Aery' : 'Lethal Tempo',
        items: [
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث (سن ناشور)', noteAr: 'سرعة هجوم + قوة المهارات On-hit.', noteEn: 'Attack speed + AP on-hit.' },
          { id: '6653', name: "Liandry's Torment", nameAr: 'لياندري (عذاب لياندري)', noteAr: 'حرق مستمر + الصحة.', noteEn: '%HP burn.' },
          { id: '4633', name: 'Riftmaker', nameAr: 'صانع الصدوع', noteAr: 'امتصاص شامل واستمرارية.', noteEn: 'Omnivamp + sustain.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة قوة المهارات.', noteEn: 'Massive AP spike.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية في التيم فايت.', noteEn: 'Stasis safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  // 0b. Juggernauts (Darius, Garen, Sett, Nasus, Urgot, Volibear, Illaoi, Trundle, Yorick)
  if (['Darius', 'Garen', 'Sett', 'Nasus', 'Urgot', 'Volibear', 'Illaoi', 'Trundle', 'Yorick'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-juggernaut`,
        labelAr: `بيلد ${id} (Juggernaut + HP)`,
        labelEn: `${id} Juggernaut Bruiser`,
        summaryAr: `بيلد الجاجرنوت القياسي لـ ${id}: ضرر قريب عالي مع سرعة لحاق ودروع ضد التيم فايت.`,
        summaryEn: `${id} core juggernaut build mixing Trinity/Cleaver with heavy HP & resistances.`,
        keystone: id === 'Garen' || id === 'Darius' ? 'Conqueror' : 'Grasp / Conqueror',
        items: [
          { id: '3078', name: 'Trinity Force', nameAr: 'قوة الثالوث', noteAr: 'ضرر وسرعة حركة.', noteEn: 'Spellblade + move speed.' },
          { id: '3071', name: 'Black Cleaver', nameAr: 'الساطور الأسود', noteAr: 'تكسير دروع + الصحة.', noteEn: 'Armor shred + HP.' },
          { id: '3053', name: "Sterak's Gage", nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد ضخم في الفايت.', noteEn: 'Lifeline shield.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة للحاق بالخصوم.', noteEn: 'Move speed + armor.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'وجه الروح', noteAr: 'مقاومة سحر وتقوية الشفاء.', noteEn: 'MR + heal amp.' },
        ],
        spells: ['SummonerFlash', 'SummonerHaste'],
      },
    ];
  }

  // 0c. True Frontline Tanks & AP Tanks (Ornn, Sion, Malphite, Shen, Poppy, Amumu, Zac, Maokai, Sejuani, Nunu, Singed, DrMundo, Chogath)
  if (['Ornn', 'Sion', 'Malphite', 'Shen', 'Poppy', 'Amumu', 'Zac', 'Maokai', 'Sejuani', 'Singed', 'DrMundo', 'Chogath', 'Skarner', 'TahmKench'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-tank`,
        labelAr: `بيلد ${id} (تانك صلب)`,
        labelEn: `${id} Frontline Tank`,
        summaryAr: `بيلد التانك الكامل لـ ${id} لتحمل دمج الـ 5 خصوم وبدء الفايتات بثبات.`,
        summaryEn: `Pure tank durability for ${id} with Sunfire, Heartsteel, and anti-heal.`,
        keystone: 'Grasp / Aftershock',
        items: [
          { id: '3068', name: 'Sunfire Aegis', nameAr: 'الدرع الشمسي', noteAr: 'ضرر حرق مستمر ودروع.', noteEn: 'AoE burn + Armor.' },
          { id: '3084', name: 'Heartsteel', nameAr: 'القلب الفولاذي', noteAr: 'تزويد الصحة دائم.', noteEn: 'Infinite HP stacking.' },
          { id: '3075', name: 'Thornmail', nameAr: 'الدرع الشوكي', noteAr: 'دروع ومضاد الشفاء.', noteEn: 'Armor + Grievous Wounds.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'وجه الروح', noteAr: 'مقاومة سحر.', noteEn: 'MR + heal amp.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة فتح فايت.', noteEn: 'Move speed + armor.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  // 0d. Mana-Scaling Battlemages (Ryze, Kassadin, Cassiopeia, AurelionSol, Anivia)
  if (['Ryze', 'Kassadin', 'Cassiopeia', 'AurelionSol', 'Anivia'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-mana-mage`,
        labelAr: `بيلد ${id} (مانا + لييت جيم)`,
        labelEn: `${id} Mana Scaling AP`,
        summaryAr: `بيلد المانا والـ AP المتصاعد لـ ${id} للسيطرة على الليت جيم بالصمود والدمج المستمر.`,
        summaryEn: `${id} Rod of Ages + Seraph's scaling for unstoppable late-game DPS.`,
        keystone: 'Conqueror / Phase Rush',
        items: [
          { id: '6657', name: 'Rod of Ages', nameAr: 'قصبة العصور', noteAr: 'الصحة ومانا وقوة المهارات متصاعد.', noteEn: 'Scaling HP, Mana & AP.' },
          { id: '3003', name: "Archangel's Staff", nameAr: 'أرك أنجل (عصا رئيس الملائكة)', noteAr: 'شيلد مانا ضخم.', noteEn: 'Mana scaling + Lifeline shield.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية ذهبية.', noteEn: 'Stasis safety.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'أقصى قوة قوة المهارات.', noteEn: 'Peak AP.' },
          { id: '3135', name: 'Void Staff', nameAr: 'صولجان الفويد', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  // 0e. AP Poke & Battle Mages (Galio, Gragas, Swain, Brand, Zyra, Morgana, Lux, Xerath, Velkoz)
  if (['Galio', 'Gragas', 'Swain', 'Brand', 'Zyra'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-ap-burn`,
        labelAr: `بيلد ${id} (Liandry's + صمود)`,
        labelEn: `${id} AP Burn & Control`,
        summaryAr: `بيلد ${id} يركز على حرق الـ HP المستمر مع أدوات تعطي صحة وحماية في وسط القتال.`,
        summaryEn: `${id} sustained %HP burn and survivability in teamfights.`,
        keystone: id === 'Galio' ? 'Aftershock' : 'Arcane Comet / Conqueror',
        items: [
          { id: '6653', name: "Liandry's Torment", nameAr: 'لياندري (عذاب لياندري)', noteAr: 'حرق %الصحة مستمر.', noteEn: '%HP burn over time.' },
          { id: '3116', name: "Rylai's Crystal Scepter", nameAr: 'ريلاي (صولجان الكريستال)', noteAr: 'تبطيء مع كل ضربة سحر.', noteEn: 'Slows on spell hit.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية في وسط الفايت.', noteEn: 'Stasis survival.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة قوة المهارات.', noteEn: 'AP amplifier.' },
          { id: '3135', name: 'Void Staff', nameAr: 'صولجان الفويد', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // 1. Wind Brothers & Crit Skirmishers (Yasuo, Yone, Tryndamere)
  if (['Yasuo', 'Yone', 'Tryndamere'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-crit`,
        labelAr: `بيلد ${id} (Crit + سرعة هجوم)`,
        labelEn: `${id} Signature Crit`,
        summaryAr: 'بيلد الكريت الكامل للوصول لـ 100% Crit بسرعة مع لايف ستيل وصمود في التيم فايت.',
        summaryEn: '100% Crit scaling with attack speed and sustain for skirmishes.',
        keystone: 'Lethal Tempo / Conqueror',
        items: [
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', noteAr: 'أول أداة ممتازة للتريدات واللايف ستيل.', noteEn: 'Early sustain + %HP on-hit.' },
          { id: '3046', name: 'Phantom Dancer', nameAr: 'الراقص الشبح', noteAr: 'سرعة هجوم وكريت وحركة.', noteEn: 'Attack speed + Crit + ghosting.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'السيف الأبدي', noteAr: 'مضاعفة ضرر الكريت.', noteEn: 'Massive Crit damage spike.' },
          { id: '6673', name: 'Immortal Shieldbow', nameAr: 'القوس المدرع الخالد', noteAr: 'شيلد يحميك من الانفجار.', noteEn: 'Lifeline shield vs burst.' },
          { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود وشفاء مع الكيلات.', noteEn: 'Anti-burst sustain.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // 2. Spellblade / Tear ADCs (Ezreal, Corki, Smolder)
  if (['Ezreal', 'Corki', 'Smolder'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-sheen`,
        labelAr: `بيلد ${id} (Trinity + Muramana)`,
        labelEn: `${id} Spellblade Poke`,
        summaryAr: 'تراكم المانا وتفعيل ضربة الـ Sheen مع كل مهارة لدمج بعيد المدى مستمر.',
        summaryEn: 'Tear scaling with Sheen procs for heavy spell-weaving DPS.',
        keystone: 'Press the Attack / Conqueror',
        items: [
          { id: '3078', name: 'Trinity Force', nameAr: 'قوة الثالوث', noteAr: 'ضربة Sheen مضاعفة بعد كل Q.', noteEn: 'Core Spellblade proc.' },
          { id: '3004', name: 'Manamune', nameAr: 'ماناميون', noteAr: 'ضرر إضافي ضخم من المانا.', noteEn: 'Massive AD & on-hit from Mana.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا (ضغينة سيريلدا)', noteAr: 'اختراق دروع وتبطيء بالمهارات.', noteEn: 'Armor Pen + ability slow.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'القلب المتجمد', noteAr: 'دروع ومانا ضد الأساسينز.', noteEn: 'Armor + Mana + AS slow.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'أمان في آخر اللعبة.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  // 3. Burst / Lethality-Crit ADCs (Jhin, MissFortune, Samira, Draven)
  if (['Jhin', 'MissFortune', 'Samira', 'Draven'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-burst`,
        labelAr: `بيلد ${id} (Collector + IE)`,
        labelEn: `${id} Burst Crit`,
        summaryAr: 'انفجار دمج عالي في الضربات الأولى مع Collector و Infinity Edge لإعدام الأهداف الهشة.',
        summaryEn: 'High-AD burst Crit build focused on Collector + Infinity Edge.',
        keystone: id === 'Jhin' ? 'Fleet Footwork' : 'Conqueror / Press the Attack',
        items: [
          { id: '6676', name: 'The Collector', nameAr: 'الجامع', noteAr: 'إعدام الخصم تحت 5% الصحة.', noteEn: 'Lethality + Crit + 5% execute.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'السيف الأبدي', noteAr: 'أقوى ضربة حاسمة.', noteEn: 'Massive Crit amplifier.' },
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'مدفع النار السريع', noteAr: 'مدى إضافي للضربة.', noteEn: 'Extended range poke.' },
          { id: '3036', name: "Lord Dominik's Regards", nameAr: 'لورد دومينيك (تحية دومينيك)', noteAr: 'اختراق دروع التانكات.', noteEn: '% Armor Penetration.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'المتعطش للدماء', noteAr: 'لايف ستيل عالي.', noteEn: 'Lifesteal + shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerBarrier'],
      },
    ];
  }

  // 4. On-Hit Hypercarries (Vayne, Kaisa, KogMaw, Kalista, Varus)
  if (['Vayne', 'Kaisa', 'KogMaw', 'Kalista', 'Varus'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-onhit`,
        labelAr: `بيلد ${id} (On-Hit + Rageblade)`,
        labelEn: `${id} On-Hit Shred`,
        summaryAr: 'بيلد سرعة الهجوم والـ On-Hit لتذويب التانكات وتفعيل الباسيف بسرعة مضاعفة.',
        summaryEn: 'Rapid attack speed and Guinsoo on-hit triggers to melt tanks.',
        keystone: 'Lethal Tempo / Hail of Blades',
        items: [
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', noteAr: 'ضرر %الصحة وتبطيء.', noteEn: '% Current HP on-hit.' },
          { id: '3124', name: "Guinsoo's Rageblade", nameAr: 'جينسو (نصل الغضب)', noteAr: 'تفعيل الـ عند الإصابة مرتين.', noteEn: 'Doubles on-hit procs.' },
          { id: '6672', name: 'Kraken Slayer', nameAr: 'قاتل الكراكن', noteAr: 'ضرر كل 3 ضربات.', noteEn: '3rd-hit burst.' },
          { id: '3091', name: "Wit's End", nameAr: 'ويتس إند (نهاية الدهاء)', noteAr: 'مقاومة سحر وسرعة.', noteEn: 'MR + Tenacity.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'فرصة حياة ثانية.', noteEn: 'Revive passive.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  // 5. Enchanter Supports (Lulu, Nami, Janna, Soraka, Sona, Yuumi, Milio, Karma, Seraphine, Renata, Zilean, Bard, Ivern)
  if (['Lulu', 'Nami', 'Janna', 'Soraka', 'Sona', 'Yuumi', 'Milio', 'Karma', 'Seraphine', 'Renata', 'Zilean', 'Bard', 'Ivern'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-enchanter`,
        labelAr: `بيلد ${id} (هيل ودروع للفريق)`,
        labelEn: `${id} Enchanter Support`,
        summaryAr: 'تقوية الهيل والشيلد وزيادة سرعة هجوم الـ ADC في التيم فايت.',
        summaryEn: 'Maximizes heal/shield power and attack-speed buffs for your carry.',
        keystone: 'Summon Aery / Guardian',
        items: [
          { id: '6617', name: 'Moonstone Renewer', nameAr: 'حجر القمر المنعش', noteAr: 'يربط الشفاء والشيلد لزميل تاني.', noteEn: 'Chain healing & shielding.' },
          { id: '3504', name: 'Ardent Censer', nameAr: 'المجس الوهاج', noteAr: 'يزود سرعة هجوم الـ الرامي.', noteEn: 'Attack speed buff on shield/heal.' },
          { id: '6616', name: 'Staff of Flowing Water', nameAr: 'صولجان الماء المتدفق', noteAr: 'يزود سرعة الحركة وقوة المهارات.', noteEn: 'Ability haste + AP buff.' },
          { id: '3107', name: 'Redemption', nameAr: 'الافتداء', noteAr: 'شفاء جماعي في التيم فايت.', noteEn: 'AoE team heal.' },
          { id: '3222', name: "Mikael's Blessing", nameAr: 'ميكائيل (بركة ميكائيل)', noteAr: 'يفك الـ تقييد عن الـ Carry.', noteEn: 'Cleanse ally CC.' },
        ],
        spells: ['SummonerFlash', 'SummonerExhaust'],
      },
    ];
  }

  // 6. Engage / Hook Supports (Thresh, Blitzcrank, Nautilus, Leona, Alistar, Rakan, Braum)
  if (['Thresh', 'Blitzcrank', 'Nautilus', 'Leona', 'Alistar', 'Rakan', 'Braum'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-engage`,
        labelAr: `بيلد ${id} (دروع وفتح فايت)`,
        labelEn: `${id} Engage Tank`,
        summaryAr: 'دروع ومقاومة سحر رخيصة لحماية الفريق وبدء القتال بثبات.',
        summaryEn: 'Cost-effective armor, MR, and aura protection for teamfight engages.',
        keystone: 'Aftershock / Glacial Augment',
        items: [
          { id: '3190', name: 'Locket of the Iron Solari', nameAr: 'قلادة سولاري الحديدي', noteAr: 'درع جماعي ضد الانفجار.', noteEn: 'AoE team shield active.' },
          { id: '3050', name: "Zeke's Convergence", nameAr: 'زيكز (تقارب زيك)', noteAr: 'تبطيء وضرر مع استخدام الـ R.', noteEn: 'Slow aura on Ult cast.' },
          { id: '3109', name: "Knight's Vow", nameAr: 'نايتس فاو (عهد الفارس)', noteAr: 'يتحمل جزء من ضرر الـ الرامي.', noteEn: 'Redirects carry damage.' },
          { id: '3075', name: 'Thornmail', nameAr: 'الدرع الشوكي', noteAr: 'دروع ومضاد الشفاء.', noteEn: 'Armor + Grievous Wounds.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'القلب المتجمد', noteAr: 'يقلل سرعة هجوم الأعداء.', noteEn: 'AS slow aura.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // 6b. Senna & Pyke
  if (id === 'Senna') {
    return [
      {
        id: 'senna-support',
        labelAr: 'بيلد Senna (مدى + كريت)',
        labelEn: 'Senna Marksman Support',
        summaryAr: 'بيلد Senna: مدى هجوم أطول بـ Rapid Firecannon مع Infinity Edge واختراق الدروع.',
        summaryEn: 'Senna range & Crit scaling build.',
        keystone: 'Fleet Footwork / Grasp',
        items: [
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'مدفع النار السريع', noteAr: 'مدى أطول للضربات.', noteEn: 'Extended range.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'السيف الأبدي', noteAr: 'مضاعفة الكريت.', noteEn: 'Crit spike.' },
          { id: '3036', name: "Lord Dominik's Regards", nameAr: 'لورد دومينيك', noteAr: 'اختراق دروع.', noteEn: '% Armor Pen.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'عباءة الليل', noteAr: 'درع ضد الـ تقييد.', noteEn: 'Spellshield.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'حياة ثانية.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  if (id === 'Pyke') {
    return [
      {
        id: 'pyke-lethality',
        labelAr: 'بيلد Pyke (Lethality)',
        labelEn: 'Pyke Lethality Support',
        summaryAr: 'بيلد Pyke: أعلى Lethality وسرعة تجول لتنفيذ الإعدام بـ R.',
        summaryEn: 'Pyke Lethality & roaming build for R executes.',
        keystone: 'Hail of Blades',
        items: [
          { id: '3142', name: "Youmuu's Ghostblade", nameAr: 'يوموز (شبح يومو)', noteAr: 'سرعة تجول وLethality.', noteEn: 'Roam speed + Lethality.' },
          { id: '6692', name: 'Eclipse', nameAr: 'الكسوف', noteAr: 'شيلد وضرر.', noteEn: 'Shield + burst.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'عباءة الليل', noteAr: 'درع ضد الـ تقييد.', noteEn: 'Spellshield.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا', noteAr: 'اختراق دروع وتبطيء.', noteEn: 'Armor Pen + slow.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'أمان في الفايت.', noteEn: 'Revive safety.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // 7. Manaless AP Assassins & Bruisers (Akali, Katarina, Vladimir, Mordekaiser, Kennen, Rumble)
  if (['Akali', 'Katarina', 'Vladimir', 'Mordekaiser', 'Kennen', 'Rumble'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-ap`,
        labelAr: `بيلد ${id} (AP بدون مانا)`,
        labelEn: `${id} Manaless AP`,
        summaryAr: 'بيلد AP مخصص بدون أي أداة مانا مهدرة — يركز على الاختراق السحري والـ Omnivamp والـ Zhonya.',
        summaryEn: 'Pure AP burst and sustain with zero wasted mana stats.',
        keystone: id === 'Katarina' || id === 'Akali' ? 'Electrocute / Conqueror' : 'Conqueror / Phase Rush',
        items: [
          { id: '3152', name: 'Hextech Rocketbelt', nameAr: 'حزام صواريخ الهيكستيك', noteAr: 'اندفاع إضافي والصحة.', noteEn: 'Dash gap-closer + Magic Pen.' },
          { id: '4633', name: 'Riftmaker', nameAr: 'صانع الصدوع', noteAr: 'امتصاص شامل وضرر حقيقي في القتال.', noteEn: 'Omnivamp + ramping damage.' },
          { id: '4645', name: 'Shadowflame', nameAr: 'لهيب الأشباح', noteAr: 'اختراق سحري عالي.', noteEn: 'Magic Pen burst.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية أثناء التيم فايت.', noteEn: 'Stasis survival.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'أقصى قوة قوة المهارات.', noteEn: 'Peak AP scaling.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
    ];
  }

  // 8. On-Hit / Spellblade AP Fighters (Diana, Gwen, Ekko, Sylas)
  if (['Diana', 'Gwen', 'Ekko', 'Sylas'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-ap-fighter`,
        labelAr: `بيلد ${id} (Lich Bane / Nashor's)`,
        labelEn: `${id} AP Skirmisher`,
        summaryAr: 'دمج سحري قوي مع الضربات الأساسية واستمرارية في الاشتباكات.',
        summaryEn: 'Blends spellweaving and auto-attack AP scaling for skirmishes.',
        keystone: id === 'Ekko' ? 'Electrocute' : 'Conqueror',
        items: [
          { id: '3100', name: 'Lich Bane', nameAr: 'عفونة الموتى', noteAr: 'ضرر سحري مع الضربة بعد المهارة.', noteEn: 'AP Spellblade burst.' },
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث (سن ناشور)', noteAr: 'سرعة هجوم وقوة المهارات On-hit.', noteEn: 'Attack speed + AP on-hit.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية عند الدخول في وسط الخصوم.', noteEn: 'Dive stasis.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة قوة المهارات.', noteEn: 'Massive AP spike.' },
          { id: '3135', name: 'Void Staff', nameAr: 'صولجان الفويد', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  // 9. Duelist / Trinity Fighters (Irelia, Jax, Fiora, Camille)
  if (['Irelia', 'Jax', 'Fiora', 'Camille'].includes(id)) {
    return [
      {
        id: `${id.toLowerCase()}-duelist`,
        labelAr: `بيلد ${id} (Trinity + Duelist)`,
        labelEn: `${id} Split-Push Duelist`,
        summaryAr: 'أعلى قوة في المواجهات الفردية (1v1) وتدمير الأبراج مع Trinity و Sundered Sky.',
        summaryEn: 'Elite 1v1 dueling and turret pressure with Spellblade + sustain.',
        keystone: id === 'Jax' || id === 'Camille' ? 'Grasp / Conqueror' : 'Conqueror / Lethal Tempo',
        items: [
          { id: '3078', name: 'Trinity Force', nameAr: 'قوة الثالوث', noteAr: 'ضربة Sheen وسرعة حركة.', noteEn: 'Core Spellblade + AS.' },
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', noteAr: 'تذويب التانكات ولايف ستيل.', noteEn: '%HP on-hit + sustain.' },
          { id: '6610', name: 'Sundered Sky', nameAr: 'السماء المتكسرة', noteAr: 'كريت وشفاء في بداية كل اشتباك.', noteEn: 'Guaranteed crit + heal.' },
          { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود ضد الضرر الفيزيائي.', noteEn: 'Anti-burst sustain.' },
          { id: '3053', name: "Sterak's Gage", nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد في التيم فايت.', noteEn: 'Lifeline shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  if (primary === 'Mage') {
    return [
      {
        id: 'mage-burst',
        labelAr: 'بيلد البيرست والوان شوت',
        labelEn: 'Burst One-Shot',
        summaryAr: 'بيلد تدمير فوري للأهداف السكويشي مع Magic Penetration عالي وCooldown قليل.',
        summaryEn: 'High AP burst and Magic Penetration to delete squishy targets instantly.',
        keystone: 'Electrocute / First Strike',
        items: [
          { id: '6655', name: 'Luden\'s Echo', nameAr: 'صدى لودن', noteAr: 'مانا وبيرست ضرر إضافي في اللين.', noteEn: 'Mana + burst poke proc.' },
          { id: '4645', name: 'Shadowflame', nameAr: 'لهيب الأشباح', noteAr: 'بيزود الضرر لما الخصم دمه يقل.', noteEn: 'Crit magic damage on low HP enemies.' },
          { id: '3089', name: 'Rabadon\'s Deathcap', nameAr: 'قبعة موت رابادون', noteAr: 'يضاعف قوة قوة المهارات بنسبة كبيرة.', noteEn: 'Massive AP multiplier.' },
          { id: '3157', name: 'Zhonya\'s Hourglass', nameAr: 'ساعة زونيا الرملية', noteAr: 'حماية ذهبية من الأساسينز.', noteEn: 'Stasis survival vs dive.' },
          { id: '3135', name: 'Void Staff', nameAr: 'صولجان الفويد', noteAr: 'اختراق مقاومة السحر ضد التانكات.', noteEn: '% Magic Penetration vs tanks.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
      {
        id: 'mage-scaling',
        labelAr: 'بيلد التحكم والليت جيم',
        labelEn: 'Control & Burn DPS',
        summaryAr: 'ممتاز ضد الفرق التانكي والفايتات الطويلة، بيدي HP إضافي وحرق مستمر.',
        summaryEn: 'Sustained burn damage and survivability for extended teamfights.',
        keystone: 'Arcane Comet / Conqueror',
        items: [
          { id: '6653', name: 'Liandry\'s Torment', nameAr: 'عذاب لياندري', noteAr: 'حرق مستمر حسب الصحة الخصم.', noteEn: '% Max HP burn over time.' },
          { id: '4628', name: 'Horizon Focus', nameAr: 'تركيز الأفق', noteAr: 'بيكشف الخصم ويزود الضرر 10%.', noteEn: '10% damage amp at range.' },
          { id: '3116', name: 'Rylai\'s Crystal Scepter', nameAr: 'صولجان كريستال رايلاي', noteAr: 'تبطيء الخصوم مع كل ضربة سحر.', noteEn: 'Slows enemies on spell hits.' },
          { id: '3137', name: 'Cryptbloom', nameAr: 'ازدهار السرداب', noteAr: 'اختراق سحري + شفاء للتيم.', noteEn: 'Magic Pen + AoE heal on takedown.' },
          { id: '3089', name: 'Rabadon\'s Deathcap', nameAr: 'قبعة موت رابادون', noteAr: 'أقصى قوة قوة المهارات في آخر اللعبة.', noteEn: 'Peak late-game AP.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  if (primary === 'Marksman') {
    return [
      {
        id: 'adc-crit',
        labelAr: 'بيلد الكريت الكلاسيكي',
        labelEn: 'Crit Hypercarry',
        summaryAr: 'أعلى دمج في التيم فايت في الميد والليت جيم بضربات Critical مضاعفة.',
        summaryEn: 'Maximum late-game teamfight DPS with 100% Critical Strike scaling.',
        keystone: 'Lethal Tempo',
        items: [
          { id: '3032', name: 'Yun Tal Wildarrows', nameAr: 'سهام اليون تال البرية', noteAr: 'بداية مثالية للـ حاسمة الرماة.', noteEn: 'Attack speed + stacking Crit chance.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'السيف الأبدي', noteAr: 'يزود ضرر الـ حاسمة بشكل هائل.', noteEn: 'Massive Crit damage amplifier.' },
          { id: '3085', name: 'Runaan\'s Hurricane', nameAr: 'إعصار رونان', noteAr: 'ضرب 3 أهداف في نفس الوقت.', noteEn: 'Multi-target bolts in teamfights.' },
          { id: '3036', name: 'Lord Dominik\'s Regards', nameAr: 'تحية اللورد دومينيك', noteAr: 'اختراق دروع ضد التانكات.', noteEn: 'Armor penetration vs tanks.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'المتعطش للدماء', noteAr: 'لايف ستيل وشيلد للحماية.', noteEn: 'Lifesteal + overheal shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerBarrier'],
      },
      {
        id: 'adc-onhit',
        labelAr: 'بيلد On-Hit وسرعة هجوم',
        labelEn: 'On-Hit Shredder',
        summaryAr: 'ممتاز ضد التانكات أصحاب الـ HP العالي، سرعة هجوم خارقة ودمج مختلط.',
        summaryEn: 'Melts tank frontlines with rapid attack speed and %HP on-hit damage.',
        keystone: 'Press the Attack / Lethal Tempo',
        items: [
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'نصل الملك المحطَم', noteAr: 'ضرر % من صحة الخصم وسرقة سرعة.', noteEn: '% Current HP on-hit + slow.' },
          { id: '3124', name: 'Guinsoo\'s Rageblade', nameAr: 'نصل غضب غينسو', noteAr: 'يفعّل الـ عند الإصابة مرتين كل 3 ضربات.', noteEn: 'Doubles on-hit triggers.' },
          { id: '6672', name: 'Kraken Slayer', nameAr: 'قاتل الكراكن', noteAr: 'ضرر إضافي كل 3 ضربات.', noteEn: 'Bonus 3rd-hit burst.' },
          { id: '3091', name: 'Wit\'s End', nameAr: 'الموقف الحرج', noteAr: 'مقاومة سحر + سرعة هجوم.', noteEn: 'Magic Resist + Tenacity + On-hit.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'فرصة حياة ثانية في الفايت.', noteEn: 'Revive safety in late game.' },
        ],
        spells: ['SummonerFlash', 'SummonerHeal'],
      },
    ];
  }

  if (primary === 'Assassin') {
    return [
      {
        id: 'assassin-lethality',
        labelAr: 'بيلد Lethality وان شوت',
        labelEn: 'Full Lethality One-Shot',
        summaryAr: 'دمج خارق في الإيرلي والميد جيم لاصطياد الـ ADC والـ Mage في ثانية.',
        summaryEn: 'Explosive early/mid-game burst to assassinate backline carries.',
        keystone: 'Electrocute / First Strike',
        items: [
          { id: '3142', name: 'Youmuu\'s Ghostblade', nameAr: 'نصل يومو الشبحي', noteAr: 'سرعة حركة للرومينج والجانكات.', noteEn: 'Out-of-combat speed + active sprint.' },
          { id: '6692', name: 'Eclipse', nameAr: 'الكسوف', noteAr: 'شيلد وضرر %الصحة في التريدات.', noteEn: 'Burst proc + dueling shield.' },
          { id: '6694', name: 'Serylda\'s Grudge', nameAr: 'ضغينة سيريلدا', noteAr: 'اختراق دروع وتبطيء بالمهارات.', noteEn: 'Armor Pen + ability slow.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'عباءة الليل', noteAr: 'درع يصد أول مهارة تقييد.', noteEn: 'Spellshield against crowd control.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'الملاك الحارس', noteAr: 'أمان عند الدخول في التيم فايت.', noteEn: 'Revive passive.' },
        ],
        spells: ['SummonerFlash', 'SummonerDot'],
      },
      {
        id: 'assassin-bruiser',
        labelAr: 'بيلد Bruiser للاستمرارية',
        labelEn: 'Bruiser / Extended Fight',
        summaryAr: 'لو فريق الخصم فيه تانكات أو CC تقيل، البيلد ده يديك HP وقدرة قتال أطول.',
        summaryEn: 'More HP and ability haste when facing tanky or heavy-CC teams.',
        keystone: 'Conqueror',
        items: [
          { id: '6692', name: 'Eclipse', nameAr: 'الكسوف', noteAr: 'شيلد متكرر في القتال.', noteEn: 'Short-CD shield & burst.' },
          { id: '3071', name: 'Black Cleaver', nameAr: 'الساطور الأسود', noteAr: 'تكسير دروع + الصحة + سرعة.', noteEn: 'Armor shred + health.' },
          { id: '6333', name: 'Death\'s Dance', nameAr: 'رقصة الموت', noteAr: 'بيأخر الضرر ويشفيك مع الكيلات.', noteEn: 'Damage stagger + takedown heal.' },
          { id: '3156', name: 'Maw of Malmortius', nameAr: 'فم مالمورتيوس', noteAr: 'درع ضد السحر.', noteEn: 'Lifeline shield vs AP.' },
          { id: '3053', name: 'Sterak\'s Gage', nameAr: 'قفاز ستيراك', noteAr: 'شيلد ضخم لو دمك نزل.', noteEn: 'Massive lifeline shield.' },
        ],
        spells: ['SummonerFlash', 'SummonerTeleport'],
      },
    ];
  }

  // Fighter / Tank / Support default multi-builds
  return [
    {
      id: 'core-meta',
      labelAr: 'البيلد الأساسي (Standard Meta)',
      labelEn: 'Standard Meta',
      summaryAr: 'أفضل توازن بين الدمج والبقاء في التيم فايت، مناسب لأغلب المباريات.',
      summaryEn: 'Balanced damage and durability for most ranked matchups.',
      keystone: primary === 'Support' ? 'Aftershock / Aery' : primary === 'Tank' ? 'Grasp of the Undying' : 'Conqueror',
      items: [
        { id: '6692', name: 'Eclipse', nameAr: 'الكسوف', noteAr: 'شيلد وضرر سريع في التريدات.', noteEn: 'Quick trade shield + burst.' },
        { id: '6610', name: 'Sundered Sky', nameAr: 'السماء المتكسرة', noteAr: 'أول ضربة كريت وشفاء مضمون.', noteEn: 'Guaranteed crit + heal on first hit.' },
        { id: '3071', name: 'Black Cleaver', nameAr: 'الساطور الأسود', noteAr: 'تكسير دروع التانكات.', noteEn: 'Stacks armor shred.' },
        { id: '3053', name: 'Sterak\'s Gage', nameAr: 'قفاز ستيراك', noteAr: 'حماية من البيرست.', noteEn: 'Anti-burst lifeline shield.' },
        { id: '6333', name: 'Death\'s Dance', nameAr: 'رقصة الموت', noteAr: 'صمود وشفاء مع الكيلات.', noteEn: 'Survive dive + heal on kills.' },
      ],
      spells: ['SummonerFlash', 'SummonerTeleport'],
    },
    {
      id: 'tank-frontline',
      labelAr: 'بيلد التانك والفرونت لاين',
      labelEn: 'Full Frontline Tank',
      summaryAr: 'لما فريقك يحتاج تانك يستحمل دمج الـ 5 أعداء ويفتح الفايتات.',
      summaryEn: 'Maximum armor, MR, and health to anchor teamfights.',
      keystone: 'Grasp / Aftershock',
      items: [
        { id: '3068', name: 'Sunfire Aegis', nameAr: 'الدرع الشمسي', noteAr: 'ضرر حرق مستمر حواليك.', noteEn: 'AoE burn aura + Armor.' },
        { id: '3084', name: 'Heartsteel', nameAr: 'القلب الفولاذي', noteAr: 'تزويد الصحة لا نهائي طول المباراة.', noteEn: 'Infinite max HP stacking.' },
        { id: '3075', name: 'Thornmail', nameAr: 'الدرع الشوكي', noteAr: 'عكس ضرر ومضاد الشفاء.', noteEn: 'Reflects damage + Grievous Wounds.' },
        { id: '3065', name: 'Spirit Visage', nameAr: 'وجه الروح', noteAr: 'يزود قوة كل الشفاء والشيلد.', noteEn: 'Amplifies all healing & shields.' },
        { id: '3742', name: 'Dead Man\'s Plate', nameAr: 'درع صدر الرجل الميت', noteAr: 'سرعة حركة لفتح الفايت.', noteEn: 'Momentum speed + armor.' },
      ],
      spells: ['SummonerFlash', 'SummonerTeleport'],
    },
  ];
}

// Smart build template for any of the 169+ champions from Data Dragon
export function getRecommendedBuildByTags(tags: string[]): {
  roleAr: string;
  roleEn: string;
  keystone: string;
  items: { id: string; name: string }[];
  spells: string[];
} {
  const primary = tags[0] || 'Fighter';
  if (primary === 'Mage') {
    return {
      roleAr: 'Mid / Mage',
      roleEn: 'Mid / Mage',
      keystone: 'Arcane Comet / Electrocute',
      items: [
        { id: '6655', name: 'Luden\'s Companion' },
        { id: '4645', name: 'Shadowflame' },
        { id: '3089', name: 'Rabadon\'s Deathcap' },
        { id: '3157', name: 'Zhonya\'s Hourglass' },
        { id: '3135', name: 'Void Staff' },
      ],
      spells: ['SummonerFlash', 'SummonerTeleport'],
    };
  }
  if (primary === 'Marksman') {
    return {
      roleAr: 'Bot / ADC',
      roleEn: 'Bot / ADC',
      keystone: 'Lethal Tempo / Press the Attack',
      items: [
        { id: '3032', name: 'Yun Tal Wildarrows' },
        { id: '3031', name: 'Infinity Edge' },
        { id: '3094', name: 'Rapid Firecannon' },
        { id: '3036', name: 'Lord Dominik\'s Regards' },
        { id: '3072', name: 'Bloodthirster' },
      ],
      spells: ['SummonerFlash', 'SummonerBarrier'],
    };
  }
  if (primary === 'Assassin') {
    return {
      roleAr: 'Mid / Jungle Assassin',
      roleEn: 'Assassin',
      keystone: 'Electrocute / Conqueror',
      items: [
        { id: '3142', name: 'Youmuu\'s Ghostblade' },
        { id: '6692', name: 'Eclipse' },
        { id: '6694', name: 'Serylda\'s Grudge' },
        { id: '3814', name: 'Edge of Night' },
        { id: '3026', name: 'Guardian Angel' },
      ],
      spells: ['SummonerFlash', 'SummonerDot'],
    };
  }
  if (primary === 'Support') {
    return {
      roleAr: 'Support',
      roleEn: 'Support',
      keystone: 'Summon Aery / Guardian',
      items: [
        { id: '3865', name: 'World Atlas' },
        { id: '3190', name: 'Locket / Shurelya' },
        { id: '3504', name: 'Ardent Censer' },
        { id: '3107', name: 'Redemption' },
        { id: '3222', name: 'Mikael\'s Blessing' },
      ],
      spells: ['SummonerFlash', 'SummonerExhaust'],
    };
  }
  if (primary === 'Tank') {
    return {
      roleAr: 'Top / Support Tank',
      roleEn: 'Tank',
      keystone: 'Grasp of the Undying / Aftershock',
      items: [
        { id: '3068', name: 'Sunfire Aegis' },
        { id: '3084', name: 'Heartsteel' },
        { id: '3075', name: 'Thornmail' },
        { id: '3065', name: 'Spirit Visage' },
        { id: '3742', name: 'Dead Man\'s Plate' },
      ],
      spells: ['SummonerFlash', 'SummonerTeleport'],
    };
  }
  // Fighter default
  return {
    roleAr: 'Top / Jungle Fighter',
    roleEn: 'Fighter',
    keystone: 'Conqueror',
    items: [
      { id: '6692', name: 'Eclipse' },
      { id: '6610', name: 'Sundered Sky' },
      { id: '3071', name: 'Black Cleaver' },
      { id: '3053', name: 'Sterak\'s Gage' },
      { id: '6333', name: 'Death\'s Dance' },
    ],
    spells: ['SummonerFlash', 'SummonerTeleport'],
  };
}
