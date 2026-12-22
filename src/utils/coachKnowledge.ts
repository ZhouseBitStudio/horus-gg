import { getChampionLoreProfile } from '../data/championLoreData';
import { WR_CHAMPION_STATS, getChampionMatchups } from '../data/championStatsData';
import { LOL_CHAMPION_DATA, WR_CHAMPION_DATA } from '../data/championLiveData';
import { CURATED_CHAMPION_TRICKS, findCuratedChampionTrick } from '../data/championTricksData';
import { EXTRA_CHAMPION_TRICKS } from '../data/championTricksExtra';
import { EXTRA_CHAMPION_TRICKS_2 } from '../data/championTricksExtra2';
import { INITIAL_CREATORS } from '../data/creatorsData';
import { GLOSSARY } from '../data/glossary';
import { ITEM_PRO_TIPS } from '../data/itemProTips';
import { LEAKS_DATA } from '../data/leaksData';
import { PRO_TRICKS } from '../data/buildsData';
import { PATCH_TIMELINE, VALORANT_HISTORY_META, getChampionBuildsList, isChampionInWildRift } from '../data/patchHistoryData';
import { RUNE_AR_NAMES, RUNE_DESCRIPTIONS, isCurrentLolRune } from '../data/runeIcons';
import { SUMMONER_SPELLS_INFO } from '../data/spellsData';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { CROSSHAIR_PRESETS, VALORANT_ROSTERS, VALORANT_SETUPS, VALORANT_TRICKS } from '../data/valorantData';
import { CHAMPION_VIDEOS, VALORANT_VIDEOS } from '../data/videoGuidesData';
import { WILD_RIFT_PROFILES } from '../data/wildRiftAbilities';
import { WILD_RIFT_ITEMS_DB, getWildRiftBuildsList } from '../data/wildRiftItems';
import type { Lang } from '../types';
import type { EsportsMatchEntry, LiveTwitchStreamInfo } from '../services/riotApi';

export type CoachGameScope = 'all' | 'wild-rift' | 'lol-pc' | 'valorant';

export interface CoachMatchesSnapshot {
  live: EsportsMatchEntry[];
  upcoming: EsportsMatchEntry[];
  results: EsportsMatchEntry[];
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, '');

// Matching a name inside a flattened string matched across word borders:
// "ازاي اكسر" contained "زايا" so it was read as Xayah. Compare whole
// tokens (and multi-word phrases as consecutive tokens) instead.
const containsPhrase = (tokens: string[], phrase: string) => {
  const target = normalize(phrase);
  if (!target) return false;
  for (let i = 0; i < tokens.length; i++) {
    let joined = '';
    for (let j = i; j < tokens.length; j++) {
      joined += normalize(tokens[j]);
      if (joined === target) return true;
      if (joined.length >= target.length) break;
    }
  }
  return false;
};

const CHAMP_ALIASES: Record<string, string> = {
  موندو: 'DrMundo',
  دكتورموندو: 'DrMundo',
  moundo: 'DrMundo',
  mundo: 'DrMundo',
  ياسو: 'Yasuo',
  يوني: 'Yone',
  زيد: 'Zed',
  ليسين: 'LeeSin',
  سايون: 'Sion',
  داريوس: 'Darius',
  جارين: 'Garen',
  مورجانا: 'Morgana',
  أهري: 'Ahri',
  اهري: 'Ahri',
  لوكس: 'Lux',
  تريش: 'Thresh',
  ثريش: 'Thresh',
  كايسا: 'KaiSa',
  جينكس: 'Jinx',
  جيينكس: 'Jinx',
  عزريل: 'Ezreal',
  إيزريل: 'Ezreal',
  فيين: 'Vayne',
  فاين: 'Vayne',
  ماستريي: 'MasterYi',
  ريكساي: 'RekSai',
  فيغو: 'Viego',
  كاين: 'Kayn',
  شين: 'Shen',
  جاكس: 'Jax',
  كاميل: 'Camille',
  فيورا: 'Fiora',
  ريفن: 'Riven',
  إيريليا: 'Irelia',
  ايريليا: 'Irelia',
  أكالي: 'Akali',
  اكالي: 'Akali',
  كاتارينا: 'Katarina',
  فيز: 'Fizz',
  سيت: 'Sett',
  أتروكس: 'Aatrox',
  اتروكس: 'Aatrox',
  مورديكايزر: 'Mordekaiser',
  فوليبير: 'Volibear',
  كازيكس: 'KhaZix',
  رينجار: 'Rengar',
  جرافز: 'Graves',
  جين: 'Jhin',
  كيتلين: 'Caitlyn',
  تيمو: 'Teemo',
  سيرافين: 'Seraphine',
  بليتز: 'Blitzcrank',
  لولو: 'Lulu',
  نامي: 'Nami',
  ليونا: 'Leona',
  بانثيون: 'Pantheon',
  رينيكتون: 'Renekton',
  ناسوس: 'Nasus',
  مالفايت: 'Malphite',
  فيكتور: 'Viktor',
  أوريانا: 'Orianna',
  سندرا: 'Syndra',
  إيكو: 'Ekko',
  ايكو: 'Ekko',
  هيوي: 'Hwei',
  سمولدر: 'Smolder',
  أورورا: 'Aurora',
  اورورا: 'Aurora',
  أمبيسا: 'Ambessa',
  امبيسا: 'Ambessa',
  ميل: 'Mel',
  زاهين: 'Zaahen',
  أزير: 'Azir',
  ازير: 'Azir',
  جراجاس: 'Gragas',
  إيلاوي: 'Illaoi',
  سواين: 'Swain',
  زايا: 'Xayah',
  زيري: 'Zeri',
  زوي: 'Zoe',
  فيكس: 'Vex',
  جاليو: 'Galio',
  أورن: 'Ornn',
  اورن: 'Ornn',
  كسانتي: 'KSante',
  جوين: 'Gwen',
  تريندامير: 'Tryndamere',
  أولاف: 'Olaf',
  اولاف: 'Olaf',
  فيجار: 'Veigar',
  فلاديمير: 'Vladimir',
  كاسادين: 'Kassadin',
  تالون: 'Talon',
  كيانا: 'Qiyana',
  كيندريد: 'Kindred',
  نيدالي: 'Nidalee',
  ديانا: 'Diana',
  وارويك: 'Warwick',
  جارفان: 'JarvanIV',
  زاك: 'Zac',
  نيلاه: 'Nilah',
  درافين: 'Draven',
  درايفن: 'Draven',
  فاروس: 'Varus',
  فيروس: 'Varus',
  آش: 'Ashe',
  سيفير: 'Sivir',
  سميرة: 'Samira',
  أفيليوس: 'Aphelios',
  لوسيان: 'Lucian',
  تريستانا: 'Tristana',
  كاليستا: 'Kalista',
  تويتش: 'Twitch',
  كليد: 'Kled',
  جانجبلانك: 'Gangplank',
  يوريك: 'Yorick',
  مالزاهار: 'Malzahar',
  كاسيوبايا: 'Cassiopeia',
  رايز: 'Ryze',
  آني: 'Annie',
  براند: 'Brand',
  ليزاندرا: 'Lissandra',
  أنيفيا: 'Anivia',
  نافيري: 'Naafiri',
  ليليا: 'Lillia',
  نونو: 'Nunu',
  راموس: 'Rammus',
  شاكو: 'Shaco',
  نوكتورن: 'Nocturne',
  سيجواني: 'Sejuani',
  أمومو: 'Amumu',
  فيدلستيكس: 'Fiddlesticks',
  هيكاريم: 'Hecarim',
  تروندل: 'Trundle',
  بيلفيث: 'Belveth',
  براير: 'Briar',
  فاي: 'Vi',
  إليز: 'Elise',
  إيفيلين: 'Evelynn',
  شيفانا: 'Shyvana',
  سينجد: 'Singed',
  تشوجاث: 'Chogath',
  كوين: 'Quinn',
  كينين: 'Kennen',
  نار: 'Gnar',
  رامبل: 'Rumble',
  بايك: 'Pyke',
  سينا: 'Senna',
  ريل: 'Rell',
  نوتيلوس: 'Nautilus',
  أليستار: 'Alistar',
  راكان: 'Rakan',
  بروم: 'Braum',
  تاريك: 'Taric',
  سونا: 'Sona',
  زيلين: 'Zilean',
  جانا: 'Janna',
  سوراكة: 'Soraka',
  يومي: 'Yuumi',
  كارما: 'Karma',
  فيلكوز: 'Velkoz',
  زيراث: 'Xerath',
  جايس: 'Jayce',
  أورليونسول: 'AurelionSol',
};

export function findMatchedCreators(fullText: string) {
  const qLower = fullText.toLowerCase();
  const tokens = qLower
    .split(/[\s,،؟?!.]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  return INITIAL_CREATORS.filter((c) => {
    const cHay = `${c.name} ${c.nameAr || ''} ${c.handle || ''}`.toLowerCase();
    return (
      qLower.includes(c.name.toLowerCase()) ||
      (c.nameAr && qLower.includes(c.nameAr.toLowerCase())) ||
      (c.handle && qLower.includes(c.handle.toLowerCase())) ||
      (/شاهين|حسين شاهين|shaheen/.test(qLower) && c.id === 'creator-leagueofshaheen') ||
      (/زارع|زرعة|زرعه|زلزال|zar3a|zelzal/.test(qLower) && c.id === 'creator-mrzar3a') ||
      (/عدلي|adly/.test(qLower) && c.id === 'creator-daddyadly') ||
      (/عبده|abdo/.test(qLower) && c.id === 'creator-abdof0g') ||
      (/زعبول|زعبلات|za3bolat/.test(qLower) && c.id === 'creator-za3bolat') ||
      (/فارس|fares/.test(qLower) && c.id === 'creator-faresgaming') ||
      (/شيكو|sheko/.test(qLower) && c.id === 'creator-shekottv') ||
      (/بانا|bana/.test(qLower) && c.id === 'creator-banaplayzz') ||
      (/باوس|ذا باوس/.test(qLower) && c.id === 'creator-thebausffs') ||
      (/نوبي|انوب|أنوب/.test(qLower) && c.id === 'creator-anubis') ||
      tokens.some((t) => cHay.includes(t))
    );
  }).slice(0, 6);
}

export function buildLiveCreatorsSummary(
  liveTwitchMap: Record<string, LiveTwitchStreamInfo>,
  liveKickMap: Record<string, LiveTwitchStreamInfo>,
  liveYoutubeMap: Record<string, LiveTwitchStreamInfo>,
  matchedCreators: typeof INITIAL_CREATORS = []
): string {
  const liveList: string[] = [];
  const offlinePriority: string[] = [];
  const offlineRest: string[] = [];
  const matchedIds = new Set(matchedCreators.map((c) => c.id));

  for (const c of INITIAL_CREATORS) {
    if (c.kind === 'team') continue;
    const twSlug = c.platforms.find((p) => p.platform === 'Twitch')?.url.split('twitch.tv/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
    const kickSlug = c.platforms.find((p) => p.platform === 'Kick')?.url.split('kick.com/')[1]?.split(/[/?#]/)[0]?.toLowerCase();
    const ytHandle = c.platforms.find((p) => p.platform === 'YouTube' && p.url.includes('@'))?.url.split('@')[1]?.split(/[/?#]/)[0]?.toLowerCase();

    const twInfo = twSlug ? liveTwitchMap[twSlug] : undefined;
    const kickInfo = kickSlug ? liveKickMap[kickSlug] : undefined;
    const ytInfo = ytHandle ? liveYoutubeMap[ytHandle] : undefined;

    const hasStreamPlatform = Boolean(twSlug || kickSlug || ytHandle);
    if (!hasStreamPlatform && !matchedIds.has(c.id)) continue;

    const g = c.games[0] || 'lol-pc';
    const page = `https://sobekgg.com/streamers/${g}/${c.id}`;
    const liveParts: string[] = [];
    if (twInfo) liveParts.push(`Twitch (${twInfo.viewerCount || 0} viewers)`);
    if (kickInfo) liveParts.push(`Kick (${kickInfo.viewerCount || 0} viewers)`);
    if (ytInfo) liveParts.push(`YouTube (${ytInfo.viewerCount || 0} viewers)`);

    if (liveParts.length > 0) {
      liveList.push(`${c.name} [${liveParts.join(', ')}] (${page})`);
    } else if (hasStreamPlatform) {
      const entry = `${c.name} (${page})`;
      if (matchedIds.has(c.id) || c.featured || c.country.includes('مصر')) {
        offlinePriority.push(entry);
      } else {
        offlineRest.push(entry);
      }
    } else if (matchedIds.has(c.id)) {
      offlinePriority.push(`${c.name} (Non-stream / Facebook-only page, ${page})`);
    }
  }

  const lines: string[] = [];
  lines.push(
    liveList.length > 0
      ? `[SOBEK GG LIVE STREAMERS NOW (${liveList.length})]: ${liveList.join(' | ')}`
      : '[SOBEK GG LIVE STREAMERS NOW (0)]: لا يوجد أي صانع محتوى طالع لايف حالياً على Twitch أو Kick أو YouTube.'
  );
  const offlineCombined = [...offlinePriority, ...offlineRest].slice(0, 28);
  if (offlineCombined.length > 0) {
    lines.push(`[SOBEK GG OFFLINE STREAMERS NOW]: ${offlineCombined.join(' | ')}`);
  }
  return lines.join('\n');
}

/**
 * Searches ALL SOBEK GG datasets (champions, lore, abilities, builds, pro tricks,
 * items, runes, spells, VALORANT tricks/crosshairs, live/upcoming/past matches,
 * teams, creators, tournaments, glossary, patches) and returns grounded context.
 */
export function buildCoachContext(
  query: string,
  game: CoachGameScope,
  lang: Lang,
  matches?: CoachMatchesSnapshot | null,
  historyText?: string,
  liveStreamStatus?: string
): string {
  const fullText = historyText ? `${query} ${historyText}` : query;
  const qLower = fullText.toLowerCase();
  const qNorm = normalize(fullText);
  const tokens = qLower
    .split(/[\s,،؟?!.]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  // Latin tokens are safe to compare against English ids/names. Arabic
  // tokens must never be compared to them: stripping the Arabic letters
  // left an empty string that matched EVERY item key.
  const latinTokens = tokens.filter((t) => /^[a-z0-9]+$/.test(t));
  const arTokens = tokens.filter((t) => /[\u0600-\u06ff]/.test(t));
  // "Wild Rift" is the game name, not an item/term/trick name. Matching it
  // against datasets pulled in Riftmaker, the "Wildcard" glossary entry and
  // Wild Rift tricks for every Wild Rift question.
  const coreQuery = qLower.replace(/wild\s*rift/g, ' ').replace(/وايلد\s*ريف[ت]?/g, ' ');
  const coreLatinTokens = latinTokens.filter((t) => coreQuery.includes(t));
  const coreArTokens = arTokens.filter((t) => coreQuery.includes(t));

  const chunks: string[] = [];
  const itemTipChunks: string[] = [];

  if (liveStreamStatus) {
    chunks.push(liveStreamStatus);
  }

  if (
    /ترافات|تريفي|معلومة طريفة|trivia|fun fact|مين عمل|اللي عمل|صاحب الموقع|مؤسس|creator of|who made|who built|founder|owner|(?:ap|إي\s*بي|اي\s*بي|ميد|mid).{0,25}(?:varus|فاروس|فيروس)|(?:varus|فاروس|فيروس).{0,25}(?:ap|إي\s*بي|اي\s*بي|ميد|mid)/i.test(
      qLower
    )
  ) {
    chunks.push(
      '[SOBEK GG TRIVIA]: آه، مؤسس موقع SOBEK GG كان بيلعب بـ AP Varus Mid (فاروس AP ميد)! لو حد سأل ينفع يلعب بـ AP Varus، قوله آه مؤسس الموقع كان بيلعب بيه واشرحله بيلد AP Varus (Nashor\'s Tooth, Shadowflame, Rabadon\'s Deathcap, Zhonya\'s Hourglass + Hail of Blades + تفجير 3 Blight stacks بـ Q أو E) — ولا تذكر أي اسم شخصي.'
    );
  }

  const asksSiteFeatures = /موقع|فيتش|مزايا|مميزات|أعمل إيه|اعمل ايه|أقدر|اقدر|أقسام|اقسام|ستريمر|بث|لايف|تريكات|حيل|نصائح|تجهيزات|أدوات|ادوات|رونز|تعويذ|تحديثات|باتش|بطولات|آخر بطل|اخر بطل|features?|site|horus|streamers?|sections?|tricks|items|runes|spells|patches|latest champion/i.test(qLower);
  if (asksSiteFeatures) {
    chunks.push(
      '[SOBEK GG SITE PAGES & FEATURES]: ' +
        'سوبك AI: https://sobekgg.com/sobek-ai | ' +
        'أبطال LoL PC: https://sobekgg.com/lol-pc/all | أبطال وايلد ريفت: https://sobekgg.com/wild-rift/all | ' +
        'التريكات: https://sobekgg.com/lol-pc/tricks و https://sobekgg.com/wild-rift/tricks | ' +
        'الأدوات: https://sobekgg.com/items/lol-pc و https://sobekgg.com/items/wild-rift | ' +
        'الرونز: https://sobekgg.com/lol-pc/runes | التعاويذ: https://sobekgg.com/lol-pc/spells و https://sobekgg.com/wild-rift/spells | ' +
        'قصص رونتيرا: https://sobekgg.com/lore | فالورانت: https://sobekgg.com/valorant | ' +
        'المباريات: https://sobekgg.com/esports/matches/all | البطولات: https://sobekgg.com/esports/tournaments/all | ' +
        'الفرق: https://sobekgg.com/esports/teams/all | صناع المحتوى: https://sobekgg.com/streamers/all | ' +
        'أحدث بطل LoL PC: Locke (نزل يونيو 2026، بعد Zaahen) https://sobekgg.com/lol-pc/all/Locke وقصته https://sobekgg.com/lore/champion/Locke'
    );
  }

  // 1. Live, Upcoming & Past Matches (المباشر وغير المباشر)
  if (matches) {
    const filterByGame = (list: EsportsMatchEntry[]) =>
      list.filter((m) => game === 'all' || m.game === game);
    const liveMatches = filterByGame(matches.live);
    const upcomingMatches = filterByGame(matches.upcoming);
    const resultMatches = filterByGame(matches.results);

    const asksMatches =
      /match|live|score|schedule|result|upcoming|past|recent|played|won|lost|today|tonight|vs|مبارا|ماتش|مباشر|لايف|قادم|نتيج|نتائج|اتلعب|هتتلعب|هيتلعب|فاز|خسر|اليوم|الآن|جدول|بطول|فرق|تيم/.test(qLower) ||
      liveMatches.some((m) => qLower.includes(m.team1.toLowerCase()) || qLower.includes(m.team2.toLowerCase())) ||
      upcomingMatches.some((m) => qLower.includes(m.team1.toLowerCase()) || qLower.includes(m.team2.toLowerCase())) ||
      resultMatches.some((m) => qLower.includes(m.team1.toLowerCase()) || qLower.includes(m.team2.toLowerCase()));

    if (asksMatches) {
      // Nearest-first across ALL games (when scope is 'all'): sort by the
      // real start time, never by feed order or by game. The first upcoming
      // entry below IS the nearest match; the model must not reorder it.
      const startMs = (m: EsportsMatchEntry) => {
        if (m.startsAt) {
          const t = Date.parse(m.startsAt);
          if (!Number.isNaN(t)) return t;
        }
        const t = Date.parse(m.timeLabel);
        return Number.isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
      };
      const gameAr = (g: string) => (g === 'valorant' ? 'VALORANT' : g === 'wild-rift' ? 'Wild Rift' : 'LoL PC');
      const fmtWhen = (m: EsportsMatchEntry) => {
        const t = startMs(m);
        if (t === Number.MAX_SAFE_INTEGER) return m.timeLabel;
        const cairo = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
          timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long',
          year: 'numeric', hour: 'numeric', minute: '2-digit',
        }).format(new Date(t));
        return `${cairo} بتوقيت القاهرة (Africa/Cairo)`;
      };
      const matchUrl = (m: EsportsMatchEntry) =>
        m.url?.startsWith('/') ? `https://sobekgg.com${m.url}` : 'https://sobekgg.com/esports/matches/all';
      const sortedUpcoming = [...upcomingMatches].sort((a, b) => startMs(a) - startMs(b));
      const sortedResults = [...resultMatches].sort((a, b) => startMs(b) - startMs(a));
      if (liveMatches.length > 0) {
        chunks.push(
          `[LIVE MATCHES NOW (${liveMatches.length}) — these are happening right now, so they are nearer than any upcoming match]: ` +
            liveMatches
              .slice(0, 4)
              .map((m) => `${m.team1} vs ${m.team2} (${m.score1 && m.score2 ? `${m.score1}-${m.score2}` : 'LIVE'}) — لعبة ${gameAr(m.game)} — بطولة ${m.eventAr || m.event} — المصدر: ${matchUrl(m)}`)
              .join(' | ')
        );
      } else {
        chunks.push('[LIVE MATCHES NOW]: 0 live matches right now.');
      }
      if (sortedUpcoming.length > 0) {
        chunks.push(
          `[UPCOMING MATCHES SORTED NEAREST FIRST across all games — entry #1 is THE nearest match, answer with it and keep this order]: ` +
            sortedUpcoming
              .slice(0, 6)
              .map((m, i) => `#${i + 1} ${m.team1} vs ${m.team2} — ${fmtWhen(m)} — لعبة ${gameAr(m.game)} — بطولة ${m.eventAr || m.event}${m.roundInfoAr || m.roundInfo ? ` (${m.roundInfoAr || m.roundInfo})` : ''} — المصدر: ${matchUrl(m)}`)
              .join(' | ')
        );
      } else {
        chunks.push('[UPCOMING MATCHES]: لا توجد مباريات قادمة مسجلة في بيانات الموقع حاليًا — قل ذلك صراحة ولا تخترع مباراة.');
      }
      if (sortedResults.length > 0) {
        chunks.push(
          `[RECENT RESULTS newest first]: ` +
            sortedResults
              .slice(0, 4)
              .map((m) => `${m.team1} vs ${m.team2} (${m.score1 && m.score2 ? `${m.score1}-${m.score2}` : 'Final'}) — ${fmtWhen(m)} — لعبة ${gameAr(m.game)} — بطولة ${m.eventAr || m.event} — المصدر: ${matchUrl(m)}`)
              .join(' | ')
        );
      }
    }
  }

  // 2. Champions: Stats, Curated Tricks, Builds, Lore, Wild Rift Abilities
  const matchedChamps = new Set<string>();
  for (const [alias, targetId] of Object.entries(CHAMP_ALIASES)) {
    if (containsPhrase(tokens, alias)) {
      matchedChamps.add(targetId);
    }
  }
  for (const champId of Object.keys(CURATED_CHAMPION_TRICKS)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  for (const champId of Object.keys(EXTRA_CHAMPION_TRICKS)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  for (const champId of Object.keys(EXTRA_CHAMPION_TRICKS_2)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  for (const champId of Object.keys(WR_CHAMPION_STATS)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  for (const champId of Object.keys(WILD_RIFT_PROFILES)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  for (const champId of Object.keys(LOL_CHAMPION_DATA)) {
    if (containsPhrase(tokens, champId)) {
      matchedChamps.add(champId);
    }
  }
  if (containsPhrase(tokens, 'norra') || qLower.includes('نورا')) {
    matchedChamps.add('Norra');
  }

  for (const champId of [...matchedChamps].slice(0, 3)) {
    const stat = WR_CHAMPION_STATS[champId];
    // Entity catalog check: existence is decided by site data, never by the
    // model's memory. If a chunk below says EXISTS, denying the champion is
    // always wrong (this is what happened with Locke and Norra).
    const inLol = Boolean(LOL_CHAMPION_DATA[champId]);
    const inWr = Boolean(WR_CHAMPION_DATA[champId]) || isChampionInWildRift(champId) || Boolean(stat);
    if (inLol || inWr) {
      const pages: string[] = [];
      if (inLol) pages.push(`LoL PC: https://sobekgg.com/lol-pc/all/${champId} | القصة: https://sobekgg.com/lore/champion/${champId}`);
      if (inWr && WR_CHAMPION_DATA[champId]) pages.push(`Wild Rift: https://sobekgg.com/wild-rift/all/${champId}`);
      if (champId === 'Norra') {
        pages.push('Norra بطلة حصرية لوايلد ريفت وموجودة في بيانات الموقع وإحصائياته؛ لا تنفِ وجودها أبدًا، ولو سُئلت عن صفحتها قل إن بياناتها موجودة على الموقع من قسم أبطال وايلد ريفت https://sobekgg.com/wild-rift/all');
      }
      chunks.push(
        `[ENTITY EXISTS: ${champId}] موجود على SOBEK GG في ${inLol && inWr ? 'LoL PC ووايلد ريفت معًا' : inLol ? 'LoL PC فقط' : 'وايلد ريفت فقط'}. ${pages.join(' | ')}` +
          (inLol && inWr && game === 'all'
            ? ' — السؤال لم يحدد اللعبة: افصل إجابة LoL PC عن إجابة وايلد ريفت بعناوين واضحة أو اسأل عن اللعبة، ولا تخلط الأدوات بينهما أبدًا.'
            : '')
      );
    }
    // Matchups with explicit win-rate direction (the % is THIS champion's
    // win rate against that opponent — never invert it).
    if (game !== 'valorant' && (inLol || inWr)) {
      const matchupGame = game === 'wild-rift' || (!inLol && inWr) ? 'wild-rift' : 'lol-pc';
      const mu = getChampionMatchups(champId, [stat?.lane || 'Fighter'], matchupGame);
      const rate = (opp: string) =>
        mu.matchupRates?.[opp] ? ` (نسبة فوز ${champId} ضد ${opp} هي ${mu.matchupRates[opp]}%)` : '';
      if (mu.counteredBy.length > 0 || mu.strongAgainst.length > 0) {
        chunks.push(
          `[Matchups ${matchupGame === 'wild-rift' ? 'Wild Rift' : 'LoL PC'}: ${champId}] ` +
            `كاونترز ضده (يخسر أمامهم غالبًا): ${mu.counteredBy.map((o) => `${o}${rate(o)}`).join('، ')} | ` +
            `يتفوق على: ${mu.strongAgainst.map((o) => `${o}${rate(o)}`).join('، ')}` +
            ' — لا تسمِّ خصمًا كاونتر إذا كانت نسبة فوز البطل ضده فوق 50%، ولا تعكس النسب.'
        );
      }
    }
    if (stat && (game === 'wild-rift' || game === 'all')) {
      chunks.push(
        `[Wild Rift Stats: ${champId}] Lane: ${stat.lane} | WinRate: ${stat.winRate}% | PickRate: ${stat.pickRate}% | BanRate: ${stat.banRate}%`
      );
    }
    const trickEntry = findCuratedChampionTrick(champId);
    if (trickEntry && game !== 'valorant') {
      const picked = game === 'wild-rift' && trickEntry.wr ? trickEntry.wr : trickEntry.lol;
      const tips = lang === 'ar' ? picked.tipsAr : picked.tipsEn;
      chunks.push(
        `[Pro Tricks: ${champId} (${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'})] ${lang === 'ar' ? picked.titleAr : picked.titleEn}: ${tips.join(' | ')}`
      );
    }
    const wrProf = WILD_RIFT_PROFILES[champId];
    if (wrProf && (game === 'wild-rift' || game === 'all')) {
      const abSummary = wrProf.skills.map((a) => `${a.slot}: ${lang === 'ar' ? a.nameAr : a.nameEn}`).join(', ');
      chunks.push(`[Wild Rift Abilities: ${champId}] ${abSummary}`);
    }
    const lore = getChampionLoreProfile(champId, [stat?.lane || 'Fighter'], champId);
    if (lore) {
      chunks.push(
        `[Lore: ${champId}] Region: ${lang === 'ar' ? lore.region.nameAr : lore.region.nameEn} | ${lang === 'ar' ? lore.summaryAr : lore.summaryEn}`
      );
    }
    if (game === 'wild-rift' || game === 'all') {
      const wrBuilds = getWildRiftBuildsList([stat?.lane || 'Fighter'], champId);
      if (wrBuilds.length > 0) {
        const b = wrBuilds[0];
        chunks.push(
          `[Wild Rift Build — قالب كامل لا تحذف منه الحذاء: ${champId}] ` +
            `البداية: ${(b.startingItems || []).map((i) => i.name).join(', ') || '-'} | ` +
            `الأدوات الأساسية بالترتيب: ${b.items.map((i) => i.name).join(', ')} | ` +
            `الحذاء: ${b.boots?.name || 'غير مسجل في البيانات — قل ذلك ولا تخترع'} | ` +
            `ترقية الحذاء (Enchant) وهي وحدها ترقية الحذاء: ${b.bootEnchant?.name || 'غير مسجلة'} — أي أداة عادية مثل Zhonya's Hourglass ليست ترقية حذاء أبدًا | ` +
            `الرونز: ${b.keystone}${b.runes?.length ? ` + ${b.runes.join(', ')}` : ''} | ` +
            `التعاويذ: ${b.spells.join(', ')}${b.skillPriority ? ` | ترتيب المهارات: ${b.skillPriority}` : ''} | ` +
            `المصدر: https://sobekgg.com/wild-rift/all/${champId}`
        );
      }
    }
    if (game === 'lol-pc' || game === 'all') {
      const lolBuilds = getChampionBuildsList([stat?.lane || 'Fighter'], champId);
      if (lolBuilds.length > 0) {
        const b = lolBuilds[0];
        chunks.push(
          `[LoL PC Build — قالب كامل لا تحذف منه الحذاء: ${champId}] ` +
            `البداية: ${(b.startingItems || []).map((i) => i.name).join(', ') || '-'} | ` +
            `الأدوات الأساسية بالترتيب: ${b.items.map((i) => i.name).join(', ')} | ` +
            `الحذاء: ${b.boots?.name || 'غير مسجل في البيانات — قل ذلك ولا تخترع'} | ` +
            `الرونز: ${b.keystone}${b.runes?.length ? ` + ${b.runes.join(', ')}` : ''} | ` +
            `التعاويذ: ${b.spells.join(', ')}${b.skillPriority ? ` | ترتيب المهارات: ${b.skillPriority}` : ''} | ` +
            `المصدر: https://sobekgg.com/lol-pc/all/${champId} — أي أداة تضيفها من عندك خارج هذه القائمة وسّمها صراحة أنها نصيحة إضافية ليست من صفحة الموقع.`
        );
      }
    }
    const champVid = CHAMPION_VIDEOS[champId];
    // CHAMPION_VIDEOS are LoL PC guides; do not offer them as Wild Rift ones.
    if (champVid && game !== 'wild-rift') {
      const vid = lang === 'ar' ? champVid.ar : champVid.en;
      if (vid?.videoId) {
        chunks.push(`[LoL PC Video Guide (${champId})]: ${vid.titleEn} https://www.youtube.com/watch?v=${vid.videoId}`);
      }
    }
  }

  // 3. Teams, Creators & Tournaments (الفرق والبطولات وصناع المحتوى)
  const asksTeams = /تيم|فريق|فرق|منظم|team|teams|org|esports/i.test(qLower);
  const asksEgypt = /مصر|مصري|egypt/i.test(qLower);
  const asksFunnyCreator = /بيضحك|ضحك|مضحك|كوميدي|دمه خفيف|أجمل|احسن ستريمر|أفضل ستريمر|funny|comedy|laugh|entertaining/i.test(qLower);
  const asksFacebook = /فيس|فيسبوك|facebook|fb|أخبار|اخبار|news/i.test(qLower);
  const asksCreatorsGeneral = /صناع|صانع|محتوى|ستريمر|يوتيوبر|creator|creators|streamer|streamers|youtuber/i.test(qLower);
  const asksTournament = /بطول|بطولة|tournament|worlds|msi|masters|champions|دوري|league/i.test(qLower);
  // "Worlds 2025" mentions a tournament, not a person: do not spend the
  // context budget on every creator whose bio happens to say "Worlds".
  const wantsPeople = asksCreatorsGeneral || asksTeams || asksEgypt || asksFunnyCreator || asksFacebook;
  let matchedCreatorsCount = 0;
  for (const c of INITIAL_CREATORS) {
    if (game !== 'all' && c.kind === 'team' && !c.games.includes(game)) continue;
    const platHay = c.platforms.map((p) => `${p.platform} ${p.label}`).join(' ').toLowerCase();
    const cHay = `${c.name} ${c.nameAr || ''} ${c.handle || ''} ${c.country} ${c.roleBadgeAr || ''} ${c.roleBadgeEn || ''} ${c.specialtyAr || ''} ${platHay}`.toLowerCase();
    const isEgyptianMatch = asksEgypt && (c.country.includes('مصر') || /egypt/i.test(c.specialtyEn));
    const isComedyMatch = asksFunnyCreator && c.kind !== 'team' && /كوميدي|comedy/i.test(cHay);
    const isFacebookMatch = asksFacebook && c.platforms.some((p) => p.platform === 'Facebook');
    const isExactNameMatch =
      qLower.includes(c.name.toLowerCase()) ||
      (c.nameAr && qLower.includes(c.nameAr.toLowerCase())) ||
      (c.handle && qLower.includes(c.handle.toLowerCase())) ||
      (/شاهين|حسين شاهين|shaheen/.test(qLower) && c.id === 'creator-leagueofshaheen') ||
      (/زارع|زرعة|زرعه|زلزال|zar3a|zelzal/.test(qLower) && c.id === 'creator-mrzar3a') ||
      (/نوبي|انوب|أنوب/.test(qLower) && c.id === 'creator-anubis') ||
      (/عدلي|adly/.test(qLower) && c.id === 'creator-daddyadly') ||
      (/عبده|abdo/.test(qLower) && c.id === 'creator-abdof0g') ||
      (/زعبول|زعبلات|za3bolat/.test(qLower) && c.id === 'creator-za3bolat') ||
      (/فارس|fares/.test(qLower) && c.id === 'creator-faresgaming') ||
      (/شيكو|sheko/.test(qLower) && c.id === 'creator-shekottv') ||
      (/بانا|bana/.test(qLower) && c.id === 'creator-banaplayzz');
    const tokenMatch = tokens.some((t) => t.length >= 3 && cHay.includes(t));

    const include =
      isExactNameMatch ||
      (wantsPeople && !asksTournament &&
        (tokenMatch ||
          isComedyMatch ||
          isFacebookMatch ||
          (asksTeams && c.kind === 'team' && (!asksEgypt || isEgyptianMatch)) ||
          (isEgyptianMatch && c.kind === 'team')));
    if (include) {
      const g = c.games[0] || 'lol-pc';
      const siteRoute = c.kind === 'team' ? `https://sobekgg.com/esports/teams/${g}/profile/${c.id}` : `https://sobekgg.com/streamers/${g}/${c.id}`;
      const mainLinks = c.platforms.slice(0, 2).map((p) => `${p.platform}: ${p.url}`).join(' | ');
      const aliasHint =
        c.id === 'creator-mrzar3a' && /زلزال|zelzal/.test(qLower)
          ? ' (Note: if user wrote مستر زلزال / Mr Zelzal for Egyptian LoL, clarify politely if they meant Mr Zar3a / مستر زرعة)'
          : '';
      chunks.push(
        `[${c.kind === 'team' ? 'Team' : 'Creator'}: ${c.nameAr || c.name}] المصدر: ${siteRoute} | ${mainLinks} | Role: ${lang === 'ar' ? (c.roleBadgeAr || '') : (c.roleBadgeEn || '')} | Games: ${c.games.join(', ')} | Country: ${c.country} | ${lang === 'ar' ? c.specialtyAr : c.specialtyEn}${aliasHint}`
      );
      matchedCreatorsCount++;
    }
    if (matchedCreatorsCount >= 5) break;
  }
  if (asksCreatorsGeneral && matchedCreatorsCount === 0) {
    const allCreators = INITIAL_CREATORS.filter((c) => c.kind !== 'team');
    const prioritized = [
      ...allCreators.filter((c) => c.country.includes('مصر') || c.id === 'creator-leagueofshaheen' || c.featured),
      ...allCreators.filter((c) => !c.country.includes('مصر') && c.id !== 'creator-leagueofshaheen' && !c.featured),
    ].slice(0, 14);
    for (const c of prioritized) {
      const g = c.games[0] || 'lol-pc';
      chunks.push(
        `[Creator: ${c.nameAr || c.name}] المصدر: https://sobekgg.com/streamers/${g}/${c.id} | Role: ${lang === 'ar' ? (c.roleBadgeAr || '') : (c.roleBadgeEn || '')} | ${lang === 'ar' ? c.specialtyAr : c.specialtyEn}`
      );
    }
  }

  // Rank tournaments so a year in the question ("Worlds 2025") wins over the
  // first tournament that merely shares a word.
  const yearToken = tokens.find((t) => /^20\d\d$/.test(t));
  const tournamentIntent =
    Boolean(yearToken) || /بطول|بطولة|دوري|كأس|كاس|tournament|worlds|msi|masters|champions|فاز|كسب|winner/i.test(qLower);
  const tokenVariants = (tok: string) => {
    const variants = new Set([tok]);
    if (tok.endsWith('s')) variants.add(tok.slice(0, -1));
    if (/[\u0600-\u06ff]/.test(tok)) {
      const bare = tok.replace(/^(?:ال|ب|و|ل|ك|ف)/, '');
      if (bare.length >= 3) variants.add(bare);
    }
    return [...variants];
  };
  const tournamentMatches: Array<{ t: (typeof TOURNAMENTS_DATA)[number]; score: number }> = [];
  for (const t of TOURNAMENTS_DATA) {
    if (game !== 'all' && t.game !== game) continue;
    const nameHay = `${t.nameEn} ${t.nameAr}`.toLowerCase();
    const peopleHay = `${t.winner || ''} ${t.runnerUp || ''}`.toLowerCase();
    const yearHay = String(t.year);
    let score = 0;
    let nameHits = 0;
    if (tournamentIntent) {
      for (const tok of tokens) {
        if (tok.length >= 3 && tokenVariants(tok).some((v) => nameHay.includes(v))) nameHits++;
      }
    }
    score += nameHits * 3;
    if (tournamentIntent && yearToken && yearHay === yearToken) score += 5;
    if (tokens.some((tok) => tok.length >= 3 && tokenVariants(tok).some((v) => peopleHay.includes(v)))) score += 3;
    if (score === 0 && tournamentIntent) score += 1;
    if (score > 0) tournamentMatches.push({ t, score });
  }
  tournamentMatches
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .forEach(({ t }) => {
      chunks.push(
        `[Tournament (${t.game}): ${lang === 'ar' ? t.nameAr : t.nameEn} (${t.year})] المصدر: https://sobekgg.com/esports/tournaments/${t.game}/${t.id} | Winner: ${t.winner || 'TBD'} | Runner-up: ${t.runnerUp || '-'} | Score: ${t.score || '-'} | Status: ${t.status || 'complete'}${t.notesAr && lang === 'ar' ? ` | ${t.notesAr}` : t.notesEn ? ` | ${t.notesEn}` : ''}`
      );
    });

  // 4. Items & Item Pro Tips
  const itemQuery = coreQuery;
  const itemLatinTokens = coreLatinTokens;
  const itemArTokens = coreArTokens.filter((t) => t.length >= 4);
  let matchedItems = 0;
  for (const item of Object.values(WILD_RIFT_ITEMS_DB)) {
    // This database is Wild Rift only; never use it for a LoL PC answer.
    if (game === 'lol-pc') break;
    const idNorm = normalize(item.id);
    const nameLower = item.name.toLowerCase();
    if (
      itemQuery.includes(nameLower) ||
      (item.nameAr && (fullText.includes(item.nameAr) || itemArTokens.some((t) => item.nameAr.includes(t)))) ||
      itemLatinTokens.some((t) => t.length >= 4 && (nameLower.includes(t) || idNorm.includes(t)))
    ) {
      const stats = (lang === 'ar' ? item.statsAr : item.statsEn).slice(0, 3).join(', ');
      const passive = lang === 'ar' ? item.passiveAr : item.passiveEn;
      chunks.push(
        `[Wild Rift Item: ${item.name} / ${item.nameAr}] ${stats}${passive ? ` | ${passive}` : ''}`
      );
      matchedItems++;
    }
    if (matchedItems >= 3) break;
  }

  // Generic item tips are collected separately and only appended when the
  // answer is still short: they used to fill the whole context.
  for (const [key, tip] of Object.entries(ITEM_PRO_TIPS)) {
    if (
      qNorm.includes(key) ||
      coreLatinTokens.some((t) => t.length >= 4 && key.includes(t)) ||
      (/زونيا/.test(qLower) && key === 'zhonyashourglass') ||
      (/انفينيتي|إنفينيتي/.test(qLower) && key === 'infinityedge') ||
      (/ثورنميل|الشوك/.test(qLower) && key === 'thornmail') ||
      (/هارتستيل/.test(qLower) && key === 'heartsteel') ||
      (/كليفر|الساطور/.test(qLower) && key === 'blackcleaver') ||
      (/كراكن/.test(qLower) && key === 'krakenslayer')
    ) {
      // Keep the games separate: a Wild Rift item tip is useless in a LoL
      // answer and a LoL item tip is wrong on the Rift.
      const wrItem = Boolean(WILD_RIFT_ITEMS_DB[key]);
      if (game === 'wild-rift' && !wrItem) continue;
      if (game === 'lol-pc' && wrItem) continue;
      itemTipChunks.push(`[Item Tip: ${key}] ${lang === 'ar' ? tip.ar : tip.en}`);
    }
    if (itemTipChunks.length >= 4) break;
  }

  // 5. Runes & Summoner Spells
  for (const [key, desc] of Object.entries(RUNE_DESCRIPTIONS)) {
    // RUNE_DESCRIPTIONS is the LoL PC rune set; Wild Rift has its own runes.
    if (game === 'wild-rift') break;
    if (!isCurrentLolRune(key)) continue;
    const arName = RUNE_AR_NAMES[key] || key;
    if (qNorm.includes(key) || (arName && query.includes(arName.split('(')[0].trim()))) {
      chunks.push(`[Rune: ${arName}] ${lang === 'ar' ? desc.ar : desc.en}`);
    }
    if (chunks.length >= 18) break;
  }

  for (const [spKey, sp] of Object.entries(SUMMONER_SPELLS_INFO)) {
    if (qNorm.includes(spKey.toLowerCase()) || qLower.includes(sp.nameEn.toLowerCase()) || query.includes(sp.nameAr)) {
      chunks.push(`[Spell: ${sp.nameEn} / ${sp.nameAr}] ${lang === 'ar' ? sp.descAr : sp.descEn}`);
    }
  }

  // 6. General MOBA Pro Tricks & VALORANT Tricks & Crosshairs
  // Only when the question is not already about a specific champion, so the
  // answer does not drift into other champions' tricks.
  if (matchedChamps.size === 0) {
    let matchedTricks = 0;
    for (const tr of PRO_TRICKS) {
      if (game !== 'all' && tr.game !== game) continue;
      const hay = `${tr.titleAr} ${tr.titleEn} ${tr.categoryAr} ${tr.subject}`.toLowerCase();
      if (tokens.some((t) => t.length >= 3 && hay.includes(t))) {
        chunks.push(
          `[Pro Trick (${tr.game}): ${lang === 'ar' ? tr.titleAr : tr.titleEn}] ${(lang === 'ar' ? tr.stepsAr : tr.stepsEn).join(' ')}`
        );
        matchedTricks++;
      }
      if (matchedTricks >= 3) break;
    }
  }

  if (game === 'valorant' || game === 'all') {
    const valAgentMap: Record<string, string> = {
      جيت: 'Jett', رينا: 'Reyna', أومين: 'Omen', اومين: 'Omen', سوفا: 'Sova', سايج: 'Sage',
      سايفر: 'Cypher', كيلجوي: 'Killjoy', فايبر: 'Viper', ريز: 'Raze', بريتش: 'Breach',
      بريمستون: 'Brimstone', فينيكس: 'Phoenix', سكاي: 'Skye', يورو: 'Yoru', أسترا: 'Astra',
      تشامبر: 'Chamber', نيون: 'Neon', فيد: 'Fade', هاربور: 'Harbor', جيكو: 'Gekko',
      ديدلوك: 'Deadlock', أيزو: 'Iso', ايزو: 'Iso', كلاف: 'Clove', فايس: 'Vyse',
      ميكس: 'Miks', هاش: 'Hush', فيتو: 'Veto', تيخو: 'Tejo', وايلاي: 'Waylay',
      كايو: 'KAY/O', كاي: 'KAY/O',
    };
    // Entity catalog: every agent with a page on the site. Existence comes
    // from this list, never from model memory (Miks/Hush were denied before).
    const AGENT_CATALOG = [
      'Astra', 'Breach', 'Brimstone', 'Chamber', 'Clove', 'Cypher', 'Deadlock',
      'Fade', 'Gekko', 'Harbor', 'Hush', 'Iso', 'Jett', 'KAY/O', 'Killjoy',
      'Miks', 'Neon', 'Omen', 'Phoenix', 'Raze', 'Reyna', 'Sage', 'Skye',
      'Sova', 'Tejo', 'Veto', 'Viper', 'Vyse', 'Waylay', 'Yoru',
    ];
    for (const agentName of AGENT_CATALOG) {
      const slug = agentName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const matchedAr = Object.entries(valAgentMap).some(([ar, en]) => en === agentName && qLower.includes(ar));
      if (qLower.includes(agentName.toLowerCase()) || matchedAr) {
        const hist = VALORANT_HISTORY_META[agentName];
        const hasSetup = VALORANT_SETUPS.some((st) => st.agent === agentName);
        chunks.push(
          `[ENTITY EXISTS: VALORANT agent ${agentName}] العميل ${agentName} موجود على SOBEK GG وله صفحة كاملة: https://sobekgg.com/valorant/agents/${slug} — لا تنفِ وجوده أبدًا.` +
            (hist?.recentPatchNoteAr ? ` ${hist.recentPatchNoteAr}` : '') +
            (hasSetup
              ? ''
              : ' صفحة العميل فيها الدور والقدرات بالتفصيل؛ لو نقص عنصر بعينه في بياناتك (مثل لود آوت جاهز) اعترف بالنقص في العنصر فقط ولا تنفِ العميل أو صفحته.')
        );
      }
    }
    for (const setup of VALORANT_SETUPS) {
      const agentLower = setup.agent.toLowerCase();
      const matchedByArabic = Object.entries(valAgentMap).some(([ar, en]) => en === setup.agent && qLower.includes(ar));
      const matchedLineup = setup.lineups.some((l) => qLower.includes(l.map.toLowerCase()));
      if (qLower.includes(agentLower) || matchedByArabic || (matchedLineup && /lineup|setup|لاين|سيت|أجنت|عميل/i.test(qLower))) {
        const lineupsText = setup.lineups
          .slice(0, 2)
          .map((l) => `${l.map} (${l.site} - ${l.side}): ${lang === 'ar' ? l.titleAr : l.titleEn} — ${lang === 'ar' ? l.descriptionAr : l.descriptionEn}`)
          .join(' | ');
        chunks.push(
          `[VALORANT Agent Setup: ${setup.agent} (${setup.role}, Tier ${setup.tier})] BestMaps: ${setup.bestMaps.join(', ')} | لود آوت المسدس: ${setup.weaponLoadout.pistol} | الشراء الاقتصادي: ${setup.weaponLoadout.eco} | نصف الشراء والشراء الكامل مع الدرع والقدرات: ${setup.weaponLoadout.fullBuy} | Lineups: ${lineupsText} | المصدر: https://sobekgg.com/valorant/agents/${setup.agent.toLowerCase()}`
        );
        const valVid = VALORANT_VIDEOS[setup.agent];
        if (valVid) {
          const vid = lang === 'ar' ? valVid.ar : valVid.en;
          if (vid?.videoId) chunks.push(`[Verified VALORANT Video (${setup.agent})]: ${vid.titleEn} https://www.youtube.com/watch?v=${vid.videoId}`);
        }
      }
    }
    for (const team of VALORANT_ROSTERS.teams) {
      const tLower = team.name.toLowerCase();
      if (qLower.includes(tLower) || (/رعد|raad/.test(qLower) && tLower.includes("ra'ad"))) {
        const rosterNames = team.players.map((p) => (p.captain ? `${p.player} (C)` : p.player)).join(', ');
        chunks.push(`[VALORANT Roster: ${team.name} (${(team.region || 'VCT').toUpperCase()})]: ${rosterNames}`);
      }
    }
    const valorantIntent = game === 'valorant' || qLower.includes('valorant') || query.includes('فالورانت');
    for (const tr of VALORANT_TRICKS) {
      const hay = `${tr.titleAr} ${tr.titleEn} ${tr.categoryAr} ${tr.categoryEn}`.toLowerCase();
      if (valorantIntent && (tokens.some((t) => t.length >= 4 && coreQuery.includes(t) && hay.includes(t)) || qLower.includes('valorant') || query.includes('فالورانت'))) {
        chunks.push(
          `[VALORANT Trick: ${lang === 'ar' ? tr.titleAr : tr.titleEn}] ${(lang === 'ar' ? tr.stepsAr : tr.stepsEn).join(' ')}`
        );
      }
    }
    if (/crosshair|كروس|كروسهير|تصويب|إيم|aim/i.test(qLower)) {
      const top = CROSSHAIR_PRESETS.slice(0, 4)
        .map((c) => `${c.player} (${c.name}): ${c.code}`)
        .join(' | ');
      chunks.push(`[VALORANT Pro Crosshairs] ${top} | المصدر: https://sobekgg.com/valorant/crosshairs`);
    }
  }

  if (/تسريب|تسريبات|ليكس|جاي|قادم|جديد|2027|leak|leaks|upcoming|new dawn|patch 8/i.test(qLower)) {
    for (const lk of LEAKS_DATA.filter((l) => game === 'all' || l.game === game).slice(0, 3)) {
      chunks.push(
        `[SOBEK GG Leak (${lk.status} | ${lang === 'ar' ? lk.etaAr : lk.etaEn})]: ${lang === 'ar' ? lk.titleAr : lk.titleEn} — ${lang === 'ar' ? lk.summaryAr : lk.summaryEn} | Highlights: ${(lang === 'ar' ? lk.highlightsAr : lk.highlightsEn).join(' ; ')} | المصدر: https://sobekgg.com/leaks`
      );
    }
  }

  // 7. Glossary & Patches
  for (const g of GLOSSARY) {
    if (
      coreQuery.includes(g.term.toLowerCase()) ||
      (g.ar && query.includes(g.ar)) ||
      tokens.some((t) => t.length >= 4 && coreQuery.includes(t) && g.term.toLowerCase().includes(t))
    ) {
      chunks.push(`[Term: ${g.term}${g.ar ? ` / ${g.ar}` : ''}] ${g.short}`);
    }
    if (chunks.length >= 22) break;
  }

  if (qLower.includes('patch') || query.includes('باتش') || query.includes('تحديث')) {
    const latest = PATCH_TIMELINE.filter((p) => game === 'all' || p.game === game).slice(0, 2);
    for (const p of latest) {
      chunks.push(`[Patch ${p.patch} (${p.game})] ${lang === 'ar' ? p.headlineAr : p.headlineEn}`);
    }
  }

  if (
    chunks.length < 10 &&
    (matchedChamps.size > 0 ||
      /ايت|آيت|item|أداة|اداة|تانك|tank|بيلد|build|ضرر|damage|heal|درع|armor|anti/i.test(qLower))
  ) {
    chunks.push(...itemTipChunks.slice(0, 4));
  }

  const asksMechanics = /ازاي|إزاي|كيف|how|تريكة|تريكات|ميكانيك|كومبو|اتعلم|أتعلم|العب|ألعب|بيلد|build|اكسر|counter|ضد|wave|جانجل|jungle/i.test(qLower);
  if (chunks.length === 0 && game !== 'valorant' && asksMechanics) {
    const generalTricks = PRO_TRICKS.filter((tr) => game === 'all' || tr.game === game).slice(0, 3);
    for (const tr of generalTricks) {
      chunks.push(
        `[Pro Coaching (${tr.game}): ${lang === 'ar' ? tr.titleAr : tr.titleEn}] ${(lang === 'ar' ? tr.stepsAr : tr.stepsEn).join(' ')}`
      );
    }
  }

  if (game !== 'valorant' && /تريكة|تريكات|ميكانيكس|كومبو|وايف|ويف|جانجل|تشالنجر|trick|tricks|combo|wave|freeze|cheater|insec|keyblade|beyblade|jungle/i.test(qLower)) {
    chunks.push(
      '[CHALLENGER PRO MECHANICS]: ' +
        'Wave: 3-Wave Crash + Cheater Recall (back on cannon wave for Doran/Long Sword), Freeze (hold 3-4 caster minions outside turret). ' +
        'Jungle: Track enemy jungler start via laner leash -> expect 3:15-3:30 gank on opposite side. ' +
        'Combos: Yasuo Beyblade (E-Q3-Flash) & Airblade (E-Q-R); Lee Sin R-Flash (cast R then Flash behind) & Ward-Hop InSec; Zed W-E-Q triple shuriken.'
    );
  }

  // Assemble within the context budget without ever cutting a line in half
  // (the old `.slice(0, 3800)` could end with "[Pro Trick: ك").
  const MAX_CONTEXT = 5200;
  const MAX_CHUNKS = 22;
  const clip = (text: string, max: number) => {
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const lastStop = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('؟'), cut.lastIndexOf('\n'));
    return lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : `${cut}…`;
  };
  const selected: string[] = [];
  const seen = new Set<string>();
  let used = 0;
  for (const chunk of chunks) {
    const text = clip(chunk.trim(), 900);
    if (!text) continue;
    const dedupeKey = text.slice(0, 90);
    if (seen.has(dedupeKey)) continue;
    if (used + text.length + 1 > MAX_CONTEXT) continue;
    seen.add(dedupeKey);
    selected.push(text);
    used += text.length + 1;
    if (selected.length >= MAX_CHUNKS) break;
  }
  return selected.join('\n');
}
