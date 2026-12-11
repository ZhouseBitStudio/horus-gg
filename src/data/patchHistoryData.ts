import { WILD_RIFT_IMAGES } from './wildRiftImages';
import { CHAMPION_DATA_META, LOL_CHAMPION_DATA, type LiveChampionData } from './championLiveData';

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
  recentPatchStatus?: 'BUFF' | 'NERF' | 'ADJUST' | 'NEW';
  recentPatchNoteAr?: string;
  recentPatchNoteEn?: string;
}

export const PATCH_TIMELINE: PatchEvent[] = [
  {
    id: 'lol-16-24-1',
    game: 'lol-pc',
    patch: '16.24.1',
    date: 'ديسمبر 2026',
    seasonAr: 'الموسم 16',
    seasonEn: 'Season 16',
    headlineAr: 'تعديلات توازن نهاية الموسم وتحديثات الأدوات القتالية',
    headlineEn: 'End-of-season balance tuning & combat item adjustments',
    addedAr: ['تحسينات توازن أبطال الوسط والغابة', 'تحديثات استقرار الخادم للتحديث 16.24.1'],
    addedEn: ['Mid & Jungle champion balance tuning', 'Live server stability updates for 16.24.1'],
    removedOrChangedAr: ['ضبط قوة بعض الأدوات الحاسمة في نهاية المباراة'],
    removedOrChangedEn: ['Late-game critical item tuning'],
  },
  {
    id: 'wr-7-3g',
    game: 'wild-rift',
    patch: '7.3g',
    date: 'ديسمبر 2026',
    seasonAr: 'وايلد ريفت 7.3',
    seasonEn: 'Wild Rift 7.3',
    headlineAr: 'إطلاق البطلة الأحدث ريكساي (Rek\'Sai) في وايلد ريفت — التحديث 7.3g',
    headlineEn: 'Latest Wild Rift Champion Release: Rek\'Sai — Patch 7.3g',
    addedAr: ['إضافة البطلة الجديدة ريكساي (Rek\'Sai — Jungle / Fighter) إلى وايلد ريفت', 'تحديثات توازن الأدوات والأبطال في التحديث 7.3g'],
    addedEn: ['Added newest champion Rek\'Sai (Jungle / Fighter) to Wild Rift', 'Patch 7.3g champion & item balance updates'],
    removedOrChangedAr: ['تعديلات توازن في الغابة وبداية المباراة'],
    removedOrChangedEn: ['Early-game jungle & lane balance adjustments'],
  },
  {
    id: 'lol-16-23',
    game: 'lol-pc',
    patch: '16.23',
    date: 'نوفمبر 2026',
    seasonAr: 'الموسم 16',
    seasonEn: 'Season 16',
    headlineAr: 'تجهيزات ما قبل الموسم الجديد وتعديلات الرونز',
    headlineEn: 'Pre-season preparations & rune adjustments',
    addedAr: ['تحديث مسارات الرونز وتوازن الأبطال الجدد'],
    addedEn: ['Rune tree updates and new champion tuning'],
    removedOrChangedAr: ['تعديلات طفيفة على سرعة تنظيف الغابة'],
    removedOrChangedEn: ['Minor jungle clear speed adjustments'],
  },
  {
    id: 'lol-14-23',
    game: 'lol-pc',
    patch: 'Patch 14.23',
    date: 'نوفمبر 2024',
    seasonAr: 'الموسم 14 (Split 3)',
    seasonEn: 'Season 14 (Split 3)',
    headlineAr: 'تعديلات شاملة على Ambessa وتوازن الأيتمز القتالية',
    headlineEn: 'Ambessa balance follow-up & Yun Tal Wildarrows tuning',
    addedAr: ['تحسينات توازن لـ Ambessa (البطلة الأحدث)', 'تعديل أيتم Yun Tal Wildarrows للـ Crit ADCs'],
    addedEn: ['Ambessa post-launch tuning', 'Yun Tal Wildarrows Crit adjustments'],
    removedOrChangedAr: ['نيرف خفيف لـ Smolder في الليت جيم', 'تقليل دمج الـ Bounty Gold المبكر'],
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
    removedOrChangedAr: ['إزالة بعض تعارضات الـ Dash مع الحيطان في الأنظمة القديمة', 'تعديل Warwick & Singed'],
    removedOrChangedEn: ['Warwick QoL adjustments', 'Barrier & Smite clarity updates'],
  },
  {
    id: 'lol-14-14',
    game: 'lol-pc',
    patch: 'Patch 14.14',
    date: 'Jul 2024',
    seasonAr: 'الموسم 14 (Anima Squad)',
    seasonEn: 'Season 14 (Summer Event)',
    headlineAr: 'إضافة البطلة الجديدة Aurora + مود Swarm التعاوني',
    headlineEn: 'New Champion Aurora & Swarm PvE Mode',
    addedAr: ['إضافة Aurora (Mage / Top-Mid)', 'إطلاق مود Swarm PvE المؤقت'],
    addedEn: ['Added Aurora (Vastaya Mage)', 'Launched Swarm PvE mode'],
    removedOrChangedAr: ['إزالة مود Arena مؤقتاً بعد نهاية الحدث', 'إعادة ضبط قوة Warmog\'s Armor'],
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
    removedOrChangedAr: ['إزالة نظام الـ Mythic Items بالكامل', 'إزالة أيتمز زي Galeforce و Goredrinker و Duskblade', 'إزالة Stopwatch'],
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
    addedAr: ['إضافة Hwei (Patch 7.3 - Sep 2026)', 'إضافة Sylas (Patch 7.3f - Nov 2026)', 'إضافة Rek\'Sai (Patch 7.3g - Dec 2026)'],
    addedEn: ['Added Hwei (7.3)', 'Added Sylas (7.3f)', 'Added Rek\'Sai (7.3g)'],
    removedOrChangedAr: ['تعديلات توازن في الـ Jungle و Mid Lane'],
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
    removedOrChangedAr: ['تغييرات في نظام الـ Tank Items والـ Crit'],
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
    addedAr: ['إضافة Aurora في باتش 6.2 (Jul 17, 2025)', 'إضافة Bard و Vel\'Koz و Nidalee (6.3) و Rell و Kog\'Maw (6.3e)'],
    addedEn: ['Added Aurora (Patch 6.2, Jul 2025)', 'Added Bard, Vel\'Koz, Nidalee (6.3), Rell & Kog\'Maw'],
    removedOrChangedAr: ['تعديلات شاملة على أبطال الـ Mage و الـ Enchanters'],
    removedOrChangedEn: ['Mage & Enchanter balance pass'],
  },
  {
    id: 'wr-5-3',
    game: 'wild-rift',
    patch: 'Patch 5.3 (Arcane)',
    date: 'Oct–Dec 2024',
    seasonAr: 'الموسم 15 (وايلد ريفت)',
    seasonEn: 'Wild Rift Patch 5.3',
    headlineAr: 'وصول Ambessa و Heimerdinger لـ وايلد ريفت + ريورك Viktor',
    headlineEn: 'Ambessa & Heimerdinger arrive + Viktor Rework',
    addedAr: ['إضافة Heimerdinger (5.3a)', 'إضافة Ambessa في وايلد ريفت (5.3b)', 'ريورك كامل لـ Viktor (5.3c)'],
    addedEn: ['Added Heimerdinger', 'Added Ambessa to Wild Rift', 'Viktor VGU Rework'],
    removedOrChangedAr: ['إزالة بعض التعديلات المؤقتة لـ Hexgates بعد حدث Arcane', 'تعديل أيتمز الـ Lethality'],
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
    addedAr: ['إضافة Lissandra (Mid Mage)', 'إضافة Mordekaiser (Baron Juggernaut)', 'إضافة Milio (Enchanter Support)'],
    addedEn: ['Added Lissandra, Mordekaiser & Milio', 'T-Hex & HexTech Rift mechanics'],
    removedOrChangedAr: ['تعديل مدة الـ Elder Dragon و Baron Nashor', 'إزالة بعض أيتمز السبورت القديمة'],
    removedOrChangedEn: ['Baron & Elder pacing updates', 'Old support quest item adjustments'],
  },
  {
    id: 'val-9-04',
    game: 'valorant',
    patch: 'Patch 9.04 – 9.10',
    date: 'Aug–Nov 2024',
    seasonAr: 'Episode 9 (Collision)',
    seasonEn: 'Episode 9 (Acts 1–3)',
    headlineAr: 'إضافة الإيجنت Vyse + خريطة Abyss + تعديلات Sentinel',
    headlineEn: 'New Sentinel Vyse, Abyss Map & Cypher/Sage Balance',
    addedAr: ['إضافة الإيجنت الجديد Vyse (Sentinel)', 'إضافة خريطة Abyss (بدون حوائط خارجية - ممكن تقع!)'],
    addedEn: ['Added Vyse (Sentinel)', 'Added Abyss map with death drops'],
    removedOrChangedAr: ['إخراج خريطة Breeze و Icebox من Competitive Pool مؤقتاً', 'تعديل الـ Regen Shield الجديد', 'نيرف Cypher Tripwire'],
    removedOrChangedEn: ['Breeze & Icebox rotated out of Competitive pool', 'Added Regen Shield', 'Cypher tripwire nerf'],
  },
  {
    id: 'val-8-05',
    game: 'valorant',
    patch: 'Patch 8.05',
    date: 'Mar 2024',
    seasonAr: 'Episode 8 (Defiance)',
    seasonEn: 'Episode 8 Act 2',
    headlineAr: 'إضافة الإيجنت Clove (Controller) بقدرة الإحياء بعد الموت',
    headlineEn: 'New Controller Clove with post-death smokes & self-revive',
    addedAr: ['إضافة Clove (Controller هجومي)', 'إمكانية رمي Smokes حتى بعد الموت'],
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
    recentPatchNoteAr: 'أحدث بطل في LoL PC (نزل في يونيو 2026 — باتش 26.13).',
    recentPatchNoteEn: 'Newest LoL PC champion (released Jun 24, 2026 in Patch 26.13).',
  },
  Yunara: {
    lolReleaseDate: 'Jul 16, 2025',
    lolReleasePatch: '25.14',
    wrReleaseDate: 'Jul 9, 2026',
    wrReleasePatch: '7.2',
    inWildRift: true,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'نزلت LoL PC في يوليو 2025 ووايلد ريفت في باتش 7.2 (يوليو 2026).',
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
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'أحدث بطلة في اللعبتين! بقت أقوى Fighter في التوب لين بفضل الداشات اللانهائية.',
    recentPatchNoteEn: 'Newest champion in both LoL & Wild Rift with high-mobility dash resets.',
  },
  Zaahen: {
    lolReleaseDate: 'Nov 19, 2025',
    lolReleasePatch: '25.23',
    inWildRift: false,
    recentPatchStatus: 'NEW',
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
    recentPatchNoteAr: 'متاحة في وايلد ريفت منذ باتش 6.2 (يوليو 2025) وممتازة في الميد والتوب.',
    recentPatchNoteEn: 'Available in Wild Rift since Patch 6.2 (Jul 2025); strong Mid/Top flex.',
  },
  Naafiri: {
    lolReleaseDate: 'Jul 19, 2023',
    lolReleasePatch: '13.14',
    inWildRift: false,
    recentPatchStatus: 'ADJUST',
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
    recentPatchNoteAr: 'نزل وايلد ريفت في 2026، ونيرف خفيف على الـ Stacks في الليت جيم.',
    recentPatchNoteEn: 'Joined Wild Rift in 2026; late-game Q execute scaling adjusted.',
  },
  Hwei: {
    lolReleaseDate: 'Dec 6, 2023',
    lolReleasePatch: '13.24',
    wrReleaseDate: 'Sep 2026',
    wrReleasePatch: '7.3',
    inWildRift: true,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'نزل وايلد ريفت في باتش 7.3 (سبتمبر 2026) بـ 10 مهارات مختلفة!',
    recentPatchNoteEn: 'Joined Wild Rift in Patch 7.3 (Sep 2026) with 10 abilities.',
  },
  Mel: {
    lolReleaseDate: 'Jan 2025',
    lolReleasePatch: '15.2',
    wrReleaseDate: 'Mar 2026',
    wrReleasePatch: '7.0D',
    inWildRift: true,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'نزلت وايلد ريفت في باتش 7.0D (مارس 2026).',
    recentPatchNoteEn: 'Released in Wild Rift Patch 7.0D (Mar 2026).',
  },
  KSante: {
    lolReleaseDate: 'Nov 3, 2022',
    lolReleasePatch: '12.21',
    wrReleaseDate: 'Apr 2026',
    wrReleasePatch: '7.1',
    inWildRift: true,
    recentPatchStatus: 'NEW',
  },
  Sylas: {
    lolReleaseDate: 'Jan 25, 2019',
    lolReleasePatch: '9.2',
    wrReleaseDate: 'Nov 2026',
    wrReleasePatch: '7.3f',
    inWildRift: true,
    recentPatchStatus: 'NEW',
  },
  RekSai: {
    lolReleaseDate: 'Dec 11, 2014',
    lolReleasePatch: '4.21',
    wrReleaseDate: 'Dec 2026',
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
    recentPatchNoteAr: 'دايماً في الميتا مع تعديلات أيتمز الـ Crit (Yun Tal / IE).',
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
    recentPatchNoteAr: 'نزل وايلد ريفت في باتش 5.1 وبقى من أخطر أبطال الجانجل.',
    recentPatchNoteEn: 'Joined Wild Rift in Patch 5.1; reset monster in both games.',
  },
  Heimerdinger: {
    lolReleaseDate: 'Oct 10, 2009',
    lolReleasePatch: 'Beta',
    wrReleaseDate: 'Oct 2024',
    wrReleasePatch: '5.3a',
    inWildRift: true,
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'نزل أخيراً في وايلد ريفت باتش 5.3a بالتزامن مع Arcane S2!',
    recentPatchNoteEn: 'Newly added to Wild Rift in Patch 5.3a.',
  },
  Mordekaiser: {
    lolReleaseDate: 'Feb 24, 2010',
    lolReleasePatch: '1.0.0.75',
    wrReleaseDate: 'Aug 2024',
    wrReleasePatch: '5.2',
    inWildRift: true,
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'انضم لوايلد ريفت في باتش 5.2 وبقى صعب جداً في الـ 1v1.',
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
};

export const VALORANT_HISTORY_META: Record<string, ValorantReleaseMeta> = {
  Vyse: {
    releaseEpisode: 'Episode 9 Act 2 (Patch 9.04)',
    releaseDate: 'Aug 2024',
    recentPatchStatus: 'NEW',
    recentPatchNoteAr: 'أحدث Sentinel في اللعبة! بتقفل السايت بـ Shear وبتمنع الـ Primary Weapon بالألت.',
    recentPatchNoteEn: 'Newest Sentinel with metal thorns, flash rose, and primary-weapon disarm ult.',
  },
  Clove: {
    releaseEpisode: 'Episode 8 Act 2 (Patch 8.05)',
    releaseDate: 'Mar 2024',
    recentPatchStatus: 'BUFF',
    recentPatchNoteAr: 'أشهر Controller هجومي في الرانك عشان تقدر ترمي Smokes حتى بعد ما تموت.',
    recentPatchNoteEn: 'Top ranked Controller with post-death smokes and self-revive.',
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
    recentPatchNoteAr: 'نيرف على عدد الـ Snake Bite (بقى 1 بدل 2) ومدة الـ Smoke.',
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
};

export interface MultiBuildPreset {
  id: string;
  labelAr: string;
  labelEn: string;
  summaryAr: string;
  summaryEn: string;
  keystone: string;
  items: { id: string; name: string; nameAr: string; noteAr: string; noteEn: string }[];
  spells: string[];
  boots?: { id: string; name: string; nameAr: string };
}

function liveToPreset(live: LiveChampionData, id: string, game: 'lol-pc' | 'wild-rift'): MultiBuildPreset {
  const meta = game === 'wild-rift' ? CHAMPION_DATA_META.wildRift : CHAMPION_DATA_META.lol;
  const items = live.items.map((it, idx) => ({
    id: it.id,
    name: it.name,
    nameAr: it.name,
    noteAr: idx < live.items.length - 1 ? `أيتم أساسي (${idx + 1})` : 'خيار أساسي إضافي (أعلى فوز)',
    noteEn: idx < live.items.length - 1 ? `Core slot ${idx + 1}` : 'Extra core slot (highest win rate)',
  }));
  const strong = live.strongAgainst[0];
  const weak = live.counteredBy[0];
  const summaryEn = game === 'wild-rift'
    ? `${live.keystone ? live.keystone + ' · ' : ''}${meta.source} build guide for patch ${meta.patch}` +
      (weak ? `, counting ${weak.id} as the matchup to respect.` : '.')
    : `${live.keystone ? live.keystone + ' · ' : ''}${live.winRate ? live.winRate.toFixed(1) + '% win rate in ' + meta.bracket + ' on patch ' + meta.patch : meta.source + ' patch ' + meta.patch}` +
      (strong ? ` · best matchup ${strong.id}${strong.wr ? ' at ' + strong.wr.toFixed(1) + '%' : ''}` : '') + '.';
  const summaryAr = game === 'wild-rift'
    ? `${live.keystone ? live.keystone + ' · ' : ''}دليل ${meta.source} لباتش ${meta.patch}` +
      (weak ? `، وأصعب مواجهة ${weak.id}.` : '.')
    : `${live.keystone ? live.keystone + ' · ' : ''}${live.winRate ? 'نسبة فوز ' + live.winRate.toFixed(1) + '% في ' + meta.bracket + ' على باتش ' + meta.patch : meta.source + ' باتش ' + meta.patch}` +
      (strong ? ` · أفضل مواجهة ${strong.id}${strong.wr ? ' بنسبة ' + strong.wr.toFixed(1) + '%' : ''}` : '') + '.';
  return {
    id: `${id.toLowerCase()}-${game === 'wild-rift' ? 'wr' : 'lol'}-live`,
    labelAr: `${id} — البيلد الحالي (${meta.source})`,
    labelEn: `${id} — current build (${meta.source})`,
    summaryAr,
    summaryEn,
    keystone: live.keystone || '—',
    items,
    spells: live.spells,
    boots: live.boots ? { id: live.boots.id, name: live.boots.name, nameAr: live.boots.name } : undefined,
  };
}

export function getChampionBuildsList(tags: string[], champId = ''): MultiBuildPreset[] {
  const id = champId.trim();
  const live = LOL_CHAMPION_DATA[id];
  if (live && live.items.length) return [liveToPreset(live, id, 'lol-pc')];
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
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث (سن ناشور)', noteAr: 'سرعة هجوم + AP On-hit.', noteEn: 'Attack speed + AP on-hit.' },
          { id: '6653', name: "Liandry's Torment", nameAr: 'لياندري (عذاب لياندري)', noteAr: 'حرق مستمر + HP.', noteEn: '%HP burn.' },
          { id: '4633', name: 'Riftmaker', nameAr: 'ريفت ميكر (صانع الصدع)', noteAr: 'Omnivamp واستمرارية.', noteEn: 'Omnivamp + sustain.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP spike.' },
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
          { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'دمج وسرعة حركة.', noteEn: 'Spellblade + move speed.' },
          { id: '3071', name: 'Black Cleaver', nameAr: 'بلاك كليفر (الساطور الأسود)', noteAr: 'تكسير دروع + HP.', noteEn: 'Armor shred + HP.' },
          { id: '3053', name: "Sterak's Gage", nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد ضخم في الفايت.', noteEn: 'Lifeline shield.' },
          { id: '3742', name: "Dead Man's Plate", nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة للحاق بالخصوم.', noteEn: 'Move speed + armor.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'مقاومة سحر وتقوية الهيل.', noteEn: 'MR + heal amp.' },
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
          { id: '3068', name: 'Sunfire Aegis', nameAr: 'صن فاير (نار الشمس)', noteAr: 'دمج حرق مستمر ودروع.', noteEn: 'AoE burn + Armor.' },
          { id: '3084', name: 'Heartsteel', nameAr: 'هارت ستيل (قلب الفولاذ)', noteAr: 'تزويد HP دائم.', noteEn: 'Infinite HP stacking.' },
          { id: '3075', name: 'Thornmail', nameAr: 'ثورنميل (درع الأشواك)', noteAr: 'دروع ومضاد هيل.', noteEn: 'Armor + Grievous Wounds.' },
          { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'مقاومة سحر.', noteEn: 'MR + heal amp.' },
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
          { id: '6657', name: 'Rod of Ages', nameAr: 'رود أوف إيدجز (عصا العصور)', noteAr: 'HP ومانا وAP متصاعد.', noteEn: 'Scaling HP, Mana & AP.' },
          { id: '3003', name: "Archangel's Staff", nameAr: 'أرك أنجل (عصا رئيس الملائكة)', noteAr: 'شيلد مانا ضخم.', noteEn: 'Mana scaling + Lifeline shield.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية ذهبية.', noteEn: 'Stasis safety.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'أقصى قوة AP.', noteEn: 'Peak AP.' },
          { id: '3135', name: 'Void Staff', nameAr: 'فويد ستاف (عصا الفراغ)', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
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
          { id: '6653', name: "Liandry's Torment", nameAr: 'لياندري (عذاب لياندري)', noteAr: 'حرق %HP مستمر.', noteEn: '%HP burn over time.' },
          { id: '3116', name: "Rylai's Crystal Scepter", nameAr: 'ريلاي (صولجان الكريستال)', noteAr: 'تبطيء مع كل ضربة سحر.', noteEn: 'Slows on spell hit.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية في وسط الفايت.', noteEn: 'Stasis survival.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'AP amplifier.' },
          { id: '3135', name: 'Void Staff', nameAr: 'فويد ستاف (عصا الفراغ)', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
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
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك (نصل الملك المهزوم)', noteAr: 'أول أيتم ممتاز للتريدات واللايف ستيل.', noteEn: 'Early sustain + %HP on-hit.' },
          { id: '3046', name: 'Phantom Dancer', nameAr: 'فانتوم دانسر (راقص الشبح)', noteAr: 'سرعة هجوم وكريت وحركة.', noteEn: 'Attack speed + Crit + ghosting.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'مضاعفة دمج الكريت.', noteEn: 'Massive Crit damage spike.' },
          { id: '6673', name: 'Immortal Shieldbow', nameAr: 'شيلد بو (قوس الحماية)', noteAr: 'شيلد يحميك من الانفجار.', noteEn: 'Lifeline shield vs burst.' },
          { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود وهيل مع الكيلات.', noteEn: 'Anti-burst sustain.' },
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
          { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'ضربة Sheen مضاعفة بعد كل Q.', noteEn: 'Core Spellblade proc.' },
          { id: '3004', name: 'Manamune', nameAr: 'ماناميون (مورامانا)', noteAr: 'دمج إضافي ضخم من المانا.', noteEn: 'Massive AD & on-hit from Mana.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا (ضغينة سيريلدا)', noteAr: 'اختراق دروع وتبطيء بالمهارات.', noteEn: 'Armor Pen + ability slow.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'فروزن هارت (القلب المتجمد)', noteAr: 'دروع ومانا ضد الأساسينز.', noteEn: 'Armor + Mana + AS slow.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'أمان في الليت جيم.', noteEn: 'Revive safety.' },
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
          { id: '6676', name: 'The Collector', nameAr: 'ذا كوليكتور (الجامع)', noteAr: 'إعدام الخصم تحت 5% HP.', noteEn: 'Lethality + Crit + 5% execute.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'أقوى ضربة Crit.', noteEn: 'Massive Crit amplifier.' },
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'رابيد فايركانون (المدفع السريع)', noteAr: 'مدى إضافي للضربة.', noteEn: 'Extended range poke.' },
          { id: '3036', name: "Lord Dominik's Regards", nameAr: 'لورد دومينيك (تحية دومينيك)', noteAr: 'اختراق دروع التانكات.', noteEn: '% Armor Penetration.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'بلادثيرستر (متعطش الدماء)', noteAr: 'لايف ستيل عالي.', noteEn: 'Lifesteal + shield.' },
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
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك (نصل الملك المهزوم)', noteAr: 'دمج %HP وتبطيء.', noteEn: '% Current HP on-hit.' },
          { id: '3124', name: "Guinsoo's Rageblade", nameAr: 'جينسو (نصل الغضب)', noteAr: 'تفعيل الـ On-Hit مرتين.', noteEn: 'Doubles on-hit procs.' },
          { id: '6672', name: 'Kraken Slayer', nameAr: 'كراكن سلاير (قاتل الكراكن)', noteAr: 'دمج كل 3 ضربات.', noteEn: '3rd-hit burst.' },
          { id: '3091', name: "Wit's End", nameAr: 'ويتس إند (نهاية الدهاء)', noteAr: 'مقاومة سحر وسرعة.', noteEn: 'MR + Tenacity.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'فرصة حياة ثانية.', noteEn: 'Revive passive.' },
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
          { id: '6617', name: 'Moonstone Renewer', nameAr: 'مونستون (مجدد ضوء القمر)', noteAr: 'يربط الهيل والشيلد لزميل تاني.', noteEn: 'Chain healing & shielding.' },
          { id: '3504', name: 'Ardent Censer', nameAr: 'آردنت سينسر (المبخرة)', noteAr: 'يزود سرعة هجوم الـ ADC.', noteEn: 'Attack speed buff on shield/heal.' },
          { id: '6616', name: 'Staff of Flowing Water', nameAr: 'ستاف أوف فلوينج ووتر', noteAr: 'يزود سرعة الحركة والـ AP.', noteEn: 'Ability haste + AP buff.' },
          { id: '3107', name: 'Redemption', nameAr: 'ريديمبشن (الفداء)', noteAr: 'هيل جماعي في التيم فايت.', noteEn: 'AoE team heal.' },
          { id: '3222', name: "Mikael's Blessing", nameAr: 'ميكائيل (بركة ميكائيل)', noteAr: 'يفك الـ CC عن الـ Carry.', noteEn: 'Cleanse ally CC.' },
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
          { id: '3190', name: 'Locket of the Iron Solari', nameAr: 'لوكيت (قلادة سولاري)', noteAr: 'درع جماعي ضد الانفجار.', noteEn: 'AoE team shield active.' },
          { id: '3050', name: "Zeke's Convergence", nameAr: 'زيكز (تقارب زيك)', noteAr: 'تبطيء ودمج مع استخدام الـ R.', noteEn: 'Slow aura on Ult cast.' },
          { id: '3109', name: "Knight's Vow", nameAr: 'نايتس فاو (عهد الفارس)', noteAr: 'يتحمل جزء من دمج الـ ADC.', noteEn: 'Redirects carry damage.' },
          { id: '3075', name: 'Thornmail', nameAr: 'ثورنميل (درع الأشواك)', noteAr: 'دروع ومضاد هيل.', noteEn: 'Armor + Grievous Wounds.' },
          { id: '3110', name: 'Frozen Heart', nameAr: 'فروزن هارت (القلب المتجمد)', noteAr: 'يقلل سرعة هجوم الأعداء.', noteEn: 'AS slow aura.' },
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
          { id: '3094', name: 'Rapid Firecannon', nameAr: 'رابيد فايركانون', noteAr: 'مدى أطول للضربات.', noteEn: 'Extended range.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج', noteAr: 'مضاعفة الكريت.', noteEn: 'Crit spike.' },
          { id: '3036', name: "Lord Dominik's Regards", nameAr: 'لورد دومينيك', noteAr: 'اختراق دروع.', noteEn: '% Armor Pen.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'إيدج أوف نايت', noteAr: 'درع ضد الـ CC.', noteEn: 'Spellshield.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'حياة ثانية.', noteEn: 'Revive safety.' },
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
          { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس', noteAr: 'شيلد ودمج.', noteEn: 'Shield + burst.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'إيدج أوف نايت', noteAr: 'درع ضد الـ CC.', noteEn: 'Spellshield.' },
          { id: '6694', name: "Serylda's Grudge", nameAr: 'سيريلدا', noteAr: 'اختراق دروع وتبطيء.', noteEn: 'Armor Pen + slow.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'أمان في الفايت.', noteEn: 'Revive safety.' },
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
          { id: '3152', name: 'Hextech Rocketbelt', nameAr: 'روكيت بيلت (حزام الهيكستيك)', noteAr: 'اندفاع إضافي وHP.', noteEn: 'Dash gap-closer + Magic Pen.' },
          { id: '4633', name: 'Riftmaker', nameAr: 'ريفت ميكر (صانع الصدع)', noteAr: 'Omnivamp ودمج حقيقي في القتال.', noteEn: 'Omnivamp + ramping damage.' },
          { id: '4645', name: 'Shadowflame', nameAr: 'شادو فليم (لهب الظل)', noteAr: 'اختراق سحري عالي.', noteEn: 'Magic Pen burst.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية أثناء التيم فايت.', noteEn: 'Stasis survival.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'أقصى قوة AP.', noteEn: 'Peak AP scaling.' },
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
          { id: '3100', name: 'Lich Bane', nameAr: 'ليتش بين (لعنة الليتش)', noteAr: 'دمج سحري مع الضربة بعد المهارة.', noteEn: 'AP Spellblade burst.' },
          { id: '3115', name: "Nashor's Tooth", nameAr: 'ناشورز توث (سن ناشور)', noteAr: 'سرعة هجوم وAP On-hit.', noteEn: 'Attack speed + AP on-hit.' },
          { id: '3157', name: "Zhonya's Hourglass", nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية عند الدخول في وسط الخصوم.', noteEn: 'Dive stasis.' },
          { id: '3089', name: "Rabadon's Deathcap", nameAr: 'رابدون (قبعة الموت)', noteAr: 'مضاعفة الـ AP.', noteEn: 'Massive AP spike.' },
          { id: '3135', name: 'Void Staff', nameAr: 'فويد ستاف (عصا الفراغ)', noteAr: 'اختراق مقاومة السحر.', noteEn: '% Magic Pen.' },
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
          { id: '3078', name: 'Trinity Force', nameAr: 'ترينيتي فورس (قوة الثالوث)', noteAr: 'ضربة Sheen وسرعة حركة.', noteEn: 'Core Spellblade + AS.' },
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك (نصل الملك المهزوم)', noteAr: 'تذويب التانكات ولايف ستيل.', noteEn: '%HP on-hit + sustain.' },
          { id: '6610', name: 'Sundered Sky', nameAr: 'ساندرد سكاي (السماء الممزقة)', noteAr: 'كريت وهيل في بداية كل اشتباك.', noteEn: 'Guaranteed crit + heal.' },
          { id: '6333', name: "Death's Dance", nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود ضد الدمج الفيزيائي.', noteEn: 'Anti-burst sustain.' },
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
          { id: '6655', name: 'Luden\'s Echo', nameAr: 'لودينز إيكو (صدى لودين)', noteAr: 'مانا وبيرست دمج إضافي في اللين.', noteEn: 'Mana + burst poke proc.' },
          { id: '4645', name: 'Shadowflame', nameAr: 'شادو فليم (لهب الظل)', noteAr: 'بيزود الدمج لما الخصم دمه يقل.', noteEn: 'Crit magic damage on low HP enemies.' },
          { id: '3089', name: 'Rabadon\'s Deathcap', nameAr: 'رابدون (قبعة الموت)', noteAr: 'يضاعف قوة الـ AP بنسبة كبيرة.', noteEn: 'Massive AP multiplier.' },
          { id: '3157', name: 'Zhonya\'s Hourglass', nameAr: 'زونيا (ساعة رملية)', noteAr: 'حماية ذهبية من الأساسينز.', noteEn: 'Stasis survival vs dive.' },
          { id: '3135', name: 'Void Staff', nameAr: 'فويد ستاف (عصا الفراغ)', noteAr: 'اختراق Magic Resist ضد التانكات.', noteEn: '% Magic Penetration vs tanks.' },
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
          { id: '6653', name: 'Liandry\'s Torment', nameAr: 'لياندري (عذاب لياندري)', noteAr: 'حرق مستمر حسب HP الخصم.', noteEn: '% Max HP burn over time.' },
          { id: '4628', name: 'Horizon Focus', nameAr: 'هورايزون فوكس (تركيز الأفق)', noteAr: 'بيكشف الخصم ويزود الدمج 10%.', noteEn: '10% damage amp at range.' },
          { id: '3116', name: 'Rylai\'s Crystal Scepter', nameAr: 'ريلاي (صولجان الكريستال)', noteAr: 'تبطيء الخصوم مع كل ضربة سحر.', noteEn: 'Slows enemies on spell hits.' },
          { id: '3137', name: 'Cryptbloom', nameAr: 'كريبت بلوم (زهرة القبر)', noteAr: 'اختراق سحري + هيل للتيم.', noteEn: 'Magic Pen + AoE heal on takedown.' },
          { id: '3089', name: 'Rabadon\'s Deathcap', nameAr: 'رابدون (قبعة الموت)', noteAr: 'أقصى قوة AP في الليت جيم.', noteEn: 'Peak late-game AP.' },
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
          { id: '3032', name: 'Yun Tal Wildarrows', nameAr: 'يون تال (سهام يون تال)', noteAr: 'بداية مثالية للـ Crit ADCs.', noteEn: 'Attack speed + stacking Crit chance.' },
          { id: '3031', name: 'Infinity Edge', nameAr: 'إنفينيتي إيدج (حد اللانهاية)', noteAr: 'يزود دمج الـ Crit بشكل هائل.', noteEn: 'Massive Crit damage amplifier.' },
          { id: '3085', name: 'Runaan\'s Hurricane', nameAr: 'رونانز (إعصار رونان)', noteAr: 'ضرب 3 أهداف في نفس الوقت.', noteEn: 'Multi-target bolts in teamfights.' },
          { id: '3036', name: 'Lord Dominik\'s Regards', nameAr: 'لورد دومينيك (تحية دومينيك)', noteAr: 'اختراق دروع ضد التانكات.', noteEn: 'Armor penetration vs tanks.' },
          { id: '3072', name: 'Bloodthirster', nameAr: 'بلادثيرستر (متعطش الدماء)', noteAr: 'لايف ستيل وشيلد للحماية.', noteEn: 'Lifesteal + overheal shield.' },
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
          { id: '3153', name: 'Blade of the Ruined King', nameAr: 'بورك / بليد (نصل الملك المهزوم)', noteAr: 'دمج % من HP الخصم وسرقة سرعة.', noteEn: '% Current HP on-hit + slow.' },
          { id: '3124', name: 'Guinsoo\'s Rageblade', nameAr: 'جينسو (نصل الغضب)', noteAr: 'يفعّل الـ On-Hit مرتين كل 3 ضربات.', noteEn: 'Doubles on-hit triggers.' },
          { id: '6672', name: 'Kraken Slayer', nameAr: 'كراكن سلاير (قاتل الكراكن)', noteAr: 'دمج إضافي كل 3 ضربات.', noteEn: 'Bonus 3rd-hit burst.' },
          { id: '3091', name: 'Wit\'s End', nameAr: 'ويتس إند (نهاية الدهاء)', noteAr: 'مقاومة سحر + سرعة هجوم.', noteEn: 'Magic Resist + Tenacity + On-hit.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'فرصة حياة ثانية في الفايت.', noteEn: 'Revive safety in late game.' },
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
          { id: '3142', name: 'Youmuu\'s Ghostblade', nameAr: 'يوموز (شبح يومو)', noteAr: 'سرعة حركة للرومينج والجانكات.', noteEn: 'Out-of-combat speed + active sprint.' },
          { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس (الكسوف)', noteAr: 'شيلد ودمج %HP في التريدات.', noteEn: 'Burst proc + dueling shield.' },
          { id: '6694', name: 'Serylda\'s Grudge', nameAr: 'سيريلدا (ضغينة سيريلدا)', noteAr: 'اختراق دروع وتبطيء بالمهارات.', noteEn: 'Armor Pen + ability slow.' },
          { id: '3814', name: 'Edge of Night', nameAr: 'إيدج أوف نايت (حافة الليل)', noteAr: 'درع يصد أول مهارة CC.', noteEn: 'Spellshield against crowd control.' },
          { id: '3026', name: 'Guardian Angel', nameAr: 'جي إيه (الملاك الحارس)', noteAr: 'أمان عند الدخول في التيم فايت.', noteEn: 'Revive passive.' },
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
          { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس (الكسوف)', noteAr: 'شيلد متكرر في القتال.', noteEn: 'Short-CD shield & burst.' },
          { id: '3071', name: 'Black Cleaver', nameAr: 'بلاك كليفر (الساطور الأسود)', noteAr: 'تكسير دروع + HP + سرعة.', noteEn: 'Armor shred + health.' },
          { id: '6333', name: 'Death\'s Dance', nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'بيأخر الدمج ويهيلك مع الكيلات.', noteEn: 'Damage stagger + takedown heal.' },
          { id: '3156', name: 'Maw of Malmortius', nameAr: 'ماو (فك مالمورتيوس)', noteAr: 'درع ضد السحر.', noteEn: 'Lifeline shield vs AP.' },
          { id: '3053', name: 'Sterak\'s Gage', nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'شيلد ضخم لو دمك نزل.', noteEn: 'Massive lifeline shield.' },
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
        { id: '6692', name: 'Eclipse', nameAr: 'إيكليبس (الكسوف)', noteAr: 'شيلد ودمج سريع في التريدات.', noteEn: 'Quick trade shield + burst.' },
        { id: '6610', name: 'Sundered Sky', nameAr: 'ساندرد سكاي (السماء الممزقة)', noteAr: 'أول ضربة كريت وهيل مضمون.', noteEn: 'Guaranteed crit + heal on first hit.' },
        { id: '3071', name: 'Black Cleaver', nameAr: 'بلاك كليفر (الساطور الأسود)', noteAr: 'تكسير دروع التانكات.', noteEn: 'Stacks armor shred.' },
        { id: '3053', name: 'Sterak\'s Gage', nameAr: 'ستيراكس (مقياس ستيراك)', noteAr: 'حماية من البيرست.', noteEn: 'Anti-burst lifeline shield.' },
        { id: '6333', name: 'Death\'s Dance', nameAr: 'ديثس دانس (رقصة الموت)', noteAr: 'صمود وهيل مع الكيلات.', noteEn: 'Survive dive + heal on kills.' },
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
        { id: '3068', name: 'Sunfire Aegis', nameAr: 'صن فاير (درع نار الشمس)', noteAr: 'دمج حرق مستمر حواليك.', noteEn: 'AoE burn aura + Armor.' },
        { id: '3084', name: 'Heartsteel', nameAr: 'هارت ستيل (قلب الفولاذ)', noteAr: 'تزويد HP لا نهائي طول الجيم.', noteEn: 'Infinite max HP stacking.' },
        { id: '3075', name: 'Thornmail', nameAr: 'ثورنميل (درع الأشواك)', noteAr: 'عكس دمج ومضاد هيل.', noteEn: 'Reflects damage + Grievous Wounds.' },
        { id: '3065', name: 'Spirit Visage', nameAr: 'سبيريت فيسيدج (وجه الروح)', noteAr: 'يزود قوة كل الهيل والشيلد.', noteEn: 'Amplifies all healing & shields.' },
        { id: '3742', name: 'Dead Man\'s Plate', nameAr: 'ديد مانز بليت (درع الميت)', noteAr: 'سرعة حركة لفتح الفايت.', noteEn: 'Momentum speed + armor.' },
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
