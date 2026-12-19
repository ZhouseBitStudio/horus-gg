import { getRouteParts, navigateRoute } from '../utils/navigation';
import { matchesSearch } from '../utils/searchMatch';
import { readableTextOn } from '../utils/contrast';
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { SortDropdown } from './SortDropdown';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  Compass,
  ExternalLink,
  Gem,
  History,
  Lightbulb,
  Loader2,
  Package,
  Play,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { getChampIcon, getItemIcon, getSpellIcon } from '../data/cdn';
import { WR_CHAMPION_STATS, type ChampionLiveStat, getChampionMatchups, getLiveChampionData } from '../data/championStatsData';
import { findWildRiftBaseStats, getWildRiftBaseStats, type WildRiftChampionBaseStats } from '../data/wildRiftBaseStats';
import {
  CHAMPION_HISTORY_META,
  PATCH_TIMELINE,
  getChampionBuildsList,
  getLolCombos,
  getWildRiftOfficialImage,
  isChampionInWildRift,
} from '../data/patchHistoryData';
import { WILD_RIFT_PROFILES } from '../data/wildRiftAbilities';
import { WILD_RIFT_ITEMS_DB, WR_ITEM_AR_NAMES, getWildRiftBuildsList, getWildRiftCombos } from '../data/wildRiftItems';
import { getRuneDesc, getRuneIcon, getRuneNameAr, getRuneTreeInfo, getSubRuneCountLabel } from '../data/runeIcons';
import {
  WILD_RIFT_RUNE_PATHS,
  getWrRuneDesc,
  getWrRuneIcon,
  getWrRuneNameAr,
  wrRuneMatchKey,
} from '../data/wildRiftRunesData';
import { getChampionStatShards, getStatShardLabel, getStatShardName } from '../data/buildsData';
import { SUMMONER_SPELLS_INFO } from '../data/spellsData';
import { getWildRiftAbilityVideo } from '../data/wildRiftAbilityVideos';
import { CHAMPION_LORE_VIDEOS, CHAMPION_VIDEOS } from '../data/videoGuidesData';
import { getChampionTricks } from '../data/championTricksData';
import { getChampionLoreProfile } from '../data/championLoreData';
import { CHAMPION_LORE_STORIES } from '../data/championLoreStories';
import { getArchiveChampionStory } from '../data/runeterraArchive';
import { StoryRelationshipCards } from './StoryRelationshipCards';
import { getStoryRelationshipEntries } from '../utils/storyRelationshipEntries';
import { CHAMPION_VS_TIPS } from '../data/championVsTips';
import {
  type DDragonChampionDetail,
  type DDragonChampionSummary,
  type DDragonItemInfo,
  type DDragonSummonerSpell,
  fetchChampionDetail,
  getDDragonChampSquare,
  getDDragonLoadingPortrait,
  getDDragonLoadingPortraitRemote,
  getDDragonPassiveIcon,
  getDDragonSpellIcon,
  getDDragonSplash,
} from '../services/riotApi';
import type { Lang, MobaBuild, TrickEntry } from '../types';
import { ItemTooltip } from './ItemTooltip';
const ItemsEncyclopediaTab = lazy(() =>
  import('./ItemsEncyclopediaTab').then((m) => ({ default: m.ItemsEncyclopediaTab }))
);
import { LazyYouTubePlayer } from './LazyYouTubePlayer';
import { BrandMark } from './GameBrandIcon';
import { HorusCreatorsIcon, HorusTournamentsIcon } from './HorusNavIcons';
import { DragScrollRow } from './DragScrollRow';
import { patchDateLabel, patchLabel, t3 } from '../utils/i18n';
import { RuneTreeBrowser } from './RuneTreeBrowser';
import {
  abilityHints,
  abilityTags,
  abilityTermExplain,
  abilityTermLabel,
  detectAbilityTerms,
  splitAbilitySentences,
} from '../utils/abilityExplainer';

interface AbilityMeta {
  key: string;
  name: string;
  desc: string;
  icon: string;
  fallbackIcon: string;
  cd?: string;
  cost?: string;
  /** Official Riot ability preview video (LoL PC), when one exists. */
  videoUrl?: string;
}

// Riot publishes an ability preview clip per champion ability on its CDN, the
// same clips the official champion page plays. We only link/stream them (never
// download). This is the CDN the current official champion pages use; it also
// carries the newest champions (e.g. Locke).
const ABILITY_VIDEO_BASE = 'https://lol.dyn.riotcdn.net/x/videos/champion-abilities';

function officialAbilityVideo(championKey: string, slot: string): string | undefined {
  const key = String(championKey || '').trim();
  if (!/^\d+$/.test(key)) return undefined;
  const padded = key.padStart(4, '0');
  return `${ABILITY_VIDEO_BASE}/${padded}/ability_${padded}_${slot}1.mp4`;
}

// Stream Riot's clip directly in the native player. A separate metadata probe
// can time out or be throttled even when the actual video URL is healthy, which
// used to hide clips such as Morgana's ultimate altogether.
const AbilityVideo: React.FC<{ url: string; abilityKey: string; lang: Lang; color: string }> = ({
  url,
  abilityKey,
  lang,
  color,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [loadedUrl, setLoadedUrl] = useState('');
  const [failedUrl, setFailedUrl] = useState('');
  const [hiddenFor, setHiddenFor] = useState('');
  const ready = loadedUrl === url;
  const failed = failedUrl === url;
  const open = hiddenFor !== abilityKey;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (open) {
              videoRef.current?.pause();
              setHiddenFor(abilityKey);
            } else {
              setHiddenFor('');
              if (ready) videoRef.current?.play().catch(() => {});
            }
          }}
          aria-expanded={open}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-opacity hover:opacity-85 cursor-pointer"
          style={{ borderColor: color, color }}
        >
          <Play className="w-3 h-3" />
          {open
            ? lang !== 'en'
              ? 'إخفاء الفيديو'
              : 'Hide video'
            : lang !== 'en'
            ? 'فيديو رسمي'
            : 'Official video'}
        </button>
      </div>
      {!ready && !failed && (
        <p className="text-[11px]" role="status" style={{ color: 'var(--text-secondary)' }}>
          {lang !== 'en' ? 'جاري تحميل فيديو المهارة…' : 'Loading skill video…'}
        </p>
      )}
      {failed && (
        <p className="text-[11px]" role="status" style={{ color: 'var(--text-secondary)' }}>
          {lang !== 'en' ? 'الفيديو مش متاح دلوقتي.' : 'This clip is not available right now.'}
        </p>
      )}
      <video
        ref={videoRef}
        src={url || undefined}
        controls
        autoPlay={ready && open}
        playsInline
        preload="metadata"
        dir="ltr"
        muted
        onLoadedMetadata={(event) => {
          if (!url || event.currentTarget.currentSrc !== new URL(url, window.location.href).href) return;
          setLoadedUrl(url);
          if (open) event.currentTarget.play().catch(() => {});
        }}
        onError={(event) => {
          if (url && event.currentTarget.currentSrc === new URL(url, window.location.href).href) setFailedUrl(url);
        }}
        className={`${ready && open ? 'block' : 'hidden'} w-full max-w-2xl rounded-xl border`}
        style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#000' }}
      />
    </div>
  );
};

// Shared "terms explained" block for ability text and champion tips: detects
// the jargon that actually appears and explains it in plain Arabic.
const TermExplanations: React.FC<{ text: string; lang: Lang; accentText: string }> = ({
  text,
  lang,
  accentText,
}) => {
  const terms = detectAbilityTerms(text);
  if (!terms.length) return null;
  return (
    <div className="rounded-lg border px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
      <div className="text-[11px] font-extrabold mb-1" style={{ color: accentText }}>
        {lang === 'en' ? `Terms explained (${terms.length})` : `مصطلحات مشروحة (${terms.length})`}
      </div>
      <ul className="text-[11px] leading-relaxed space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
        {terms.map((term) => (
          <li key={term.id}>
            <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
              {abilityTermLabel(term, lang)}:
            </span>{' '}
            {abilityTermExplain(term, lang)}
          </li>
        ))}
      </ul>
    </div>
  );
};

const formatBuildTabLabel = (raw: string, champId: string, idx: number, lang: Lang): string => {
  let clean = raw
    .replace(new RegExp(`^${champId}\\s*[—\\-–:]\\s*`, 'i'), '')
    .replace(/^(?:أو\s*بديل|بديل|Alt|Alternative)\s*[:—\-–]\s*/i, '')
    .replace(/^(?:TOP|JUNGLE|MID|ADC|BOT|SUPPORT)\s*[—\-–]\s*/i, '')
    .trim();
  if (!clean || /^البيلد\s*الأساسي$/i.test(clean) || /^Core\s*Meta$/i.test(clean)) {
    return idx === 0 ? (lang !== 'en' ? 'البيلد الأساسي' : 'Core Build') : clean;
  }
  return clean;
};

const stripHtmlText = (html: string) => html.replace(/<[^>]+>/g, '');

const CHAMPION_ID_DISPLAY: Record<string, string> = {
  RekSai: "Rek'Sai",
  MissFortune: 'Miss Fortune',
  TwistedFate: 'Twisted Fate',
  DrMundo: 'Dr. Mundo',
  XinZhao: 'Xin Zhao',
  JarvanIV: 'Jarvan IV',
  LeeSin: 'Lee Sin',
  MasterYi: 'Master Yi',
  TahmKench: 'Tahm Kench',
  KogMaw: 'Kog’Maw',
  VelKoz: 'Vel’Koz',
  ChoGath: 'Cho’Gath',
  KaiSa: 'Kai’Sa',
  LeBlanc: 'LeBlanc',
  MonkeyKing: 'Wukong',
};

/** DDragon ids like "RekSai"/"MissFortune" -> readable champion names. */
function formatChampionId(id: string): string {
  if (!id) return '';
  if (CHAMPION_ID_DISPLAY[id]) return CHAMPION_ID_DISPLAY[id];
  return id.replace(/([a-z])([A-Z])/g, '$1 $2');
}

/** Arabic labels for MobaLane ids (used on build cards / modals). */
function laneArLabel(lane: string): string {
  switch (lane.toLowerCase()) {
    case 'top':
      return 'المسار العلوي';
    case 'jungle':
      return 'الغابة (الجانجل)';
    case 'mid':
      return 'المسار الأوسط';
    case 'adc':
      return 'المسار السفلي (ADC)';
    case 'support':
      return 'الدعم';
    default:
      return lane;
  }
}

// Riot's champion tips use the LoL PC keys (Q/W/E/R/Ult). On Wild Rift pages
// the same advice must speak Wild Rift (1/2/3/4).
const toWildRiftTerms = (text: string, lang: Lang) =>
  text
    .replace(/\bQ\b/g, '1')
    .replace(/\bW\b/g, '2')
    .replace(/\bE\b/g, '3')
    .replace(/\bR\b/gi, lang === 'en' ? 'Ult (4)' : 'ألت (4)')
    .replace(/\bUlt(?:imate)?\b/gi, lang === 'en' ? 'Ult (4)' : 'ألت (4)');

function buildAbilitiesForChamp(
  detail: DDragonChampionDetail,
  champId: string,
  version: string,
  game: 'wild-rift' | 'lol-pc',
  lang: Lang
): AbilityMeta[] {
  const wrProfile = game === 'wild-rift' ? WILD_RIFT_PROFILES[champId] : undefined;
  const wrSkillBySlot = new Map((wrProfile?.skills || []).map((s) => [s.slot === 'Passive' ? 'P' : s.slot, s]));
  return [
    {
      key: 'P',
      name: wrSkillBySlot.get('P')
        ? lang !== 'en'
          ? wrSkillBySlot.get('P')!.nameAr
          : wrSkillBySlot.get('P')!.nameEn
        : detail.passive.name,
      desc: wrSkillBySlot.get('P')
        ? lang !== 'en'
          ? wrSkillBySlot.get('P')!.descAr
          : wrSkillBySlot.get('P')!.descEn
        : stripHtmlText(detail.passive.description),
      icon: wrSkillBySlot.get('P')?.icon || getDDragonPassiveIcon(version, detail.passive.image.full),
      fallbackIcon: getDDragonPassiveIcon(version, detail.passive.image.full),
      cd: 'Passive',
      cost: '',
      videoUrl:
        game === 'lol-pc' ? officialAbilityVideo(detail.key, 'P') : getWildRiftAbilityVideo(champId, 'P'),
    },
    ...detail.spells.map((sp, i) => {
      // Wild Rift uses 1 / 2 / 3 / 4 as keybinds; show the fourth skill as Ult (4) in Arabic.
      const slotKey = game === 'wild-rift' ? ['1', '2', '3', '4'][i] : ['Q', 'W', 'E', 'R'][i];
      const wrSk = wrSkillBySlot.get(slotKey);
      return {
        key: slotKey,
        name: wrSk
          ? lang !== 'en'
            ? wrSk.nameAr
            : wrSk.nameEn
          : sp.name,
        desc: wrSk ? (lang !== 'en' ? wrSk.descAr : wrSk.descEn) : stripHtmlText(sp.description),
        icon: wrSk?.icon || getDDragonSpellIcon(version, sp.image.full),
        fallbackIcon: getDDragonSpellIcon(version, sp.image.full),
        // Cooldowns and costs on this page come from the LoL PC data file;
        // never present them as Wild Rift numbers.
        cd: wrSk ? '' : `${sp.cooldownBurn}s`,
        cost: wrSk || sp.costBurn === '0' ? '' : sp.costBurn,
        // Wild Rift has its own kit and its own preview clips, so each game uses
        // its own source.
        videoUrl:
          game === 'lol-pc'
            ? officialAbilityVideo(detail.key, ['Q', 'W', 'E', 'R'][i])
            : getWildRiftAbilityVideo(champId, slotKey),
      };
    }),
  ];
}

function resolveAbilityFromToken(token: string, abilities: AbilityMeta[]): AbilityMeta | undefined {
  if (!abilities || abilities.length === 0) return undefined;
  const raw = token.trim();
  const stripped = raw.replace(/[()]/g, '').trim();
  const low = stripped.toLowerCase();

  // Exact or contained ability name match (e.g. "Decisive Strike")
  if (low.length >= 3) {
    const byName = abilities.find((ab) => {
      const abLow = ab.name.toLowerCase();
      return abLow === low || abLow.includes(`(${low})`) || abLow.startsWith(`${low} (`);
    });
    if (byName) return byName;
  }

  if (low === 'p' || low === 'passive' || low === 'الـ passive' || low === 'الباسيف' || low === 'الpassive') {
    return abilities[0];
  }
  if (/^(q[123]?|1|skill\s*1|المهارة\s*1)$/i.test(stripped)) return abilities[1];
  if (/^(w[123]?|2|skill\s*2|المهارة\s*2)$/i.test(stripped)) return abilities[2];
  if (/^(e[123]?|3|skill\s*3|المهارة\s*3)$/i.test(stripped)) return abilities[3];
  if (/^(r[123]?|4|ult|ultimate|ألت(?:\s*\(4\))?|الألتميت(?:\s*\(ult\))?)$/i.test(stripped)) return abilities[4];
  return undefined;
}

interface ChampionsDirectoryViewProps {
  game: 'wild-rift' | 'lol-pc';
  lang: Lang;
  liveVersion: string;
  allChampions: DDragonChampionSummary[];
  allItems: Record<string, DDragonItemInfo>;
  allSpells: DDragonSummonerSpell[];
  loadingChampions: boolean;
  curatedBuilds: MobaBuild[];
  tricks: TrickEntry[];
  searchQuery: string;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  navResetNonce: number;
}

const ARABIC_CHAMP_ALIASES: Record<string, string> = {
  اهري: 'ahri',
  ياسو: 'yasuo',
  يون: 'yone',
  زيد: 'zed',
  جيكس: 'jax',
  جينكس: 'jinx',
  لوكس: 'lux',
  ليسين: 'leesin',
  'لي سين': 'leesin',
  داريوس: 'darius',
  جارين: 'garen',
  غارين: 'garen',
  تيمو: 'teemo',
  براوم: 'braum',
  ثريش: 'thresh',
  مورجانا: 'morgana',
  مورغانا: 'morgana',
  كايسا: 'kaisa',
  ازريال: 'ezreal',
  فاروس: 'varus',
  اكالي: 'akali',
  ايريليا: 'irelia',
  يومي: 'yuumi',
  ميليو: 'milio',
  اش: 'ashe',
  فاين: 'vayne',
  كاتارينا: 'katarina',
  فيز: 'fizz',
  ايكو: 'ekko',
  سيلس: 'sylas',
  سايلس: 'sylas',
  جين: 'jhin',
  درايفن: 'draven',
  لوسيان: 'lucian',
  سينا: 'senna',
  سيرافين: 'seraphine',
  سيت: 'sett',
  مورديكايزر: 'mordekaiser',
  فيجو: 'viego',
  بايك: 'pyke',
};

function normalizeArQuery(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
}

function parseReleaseTs(dateStr?: string): number {
  if (!dateStr) return 0;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? 0 : parsed;
}

const CHAMPION_CUSTOM_TIPS: Record<string, { allyAr: string[]; allyEn: string[]; enemyAr: string[]; enemyEn: string[] }> = {
  mel: {
    allyAr: [
      'استخدمي مهارة W (Rebuttal) في اللحظة الصح لعكس المقذوفات والمهارات الخطيرة على أصحابها.',
      'راكمي علامات الباسيف (Searing Brilliance) على الهدف بالمهارات والضربات العادية قبل ما تفجريها بـ R.',
      'اضبطي مسافة Q وE عشان تسيطري على الـ Wave وتضغطي على الخصم من بعيد بأمان.',
    ],
    allyEn: [
      'Time W (Rebuttal) carefully to reflect key enemy projectiles and crowd control back at them.',
      'Stack your passive marks with abilities and auto-attacks before executing with R.',
      'Use Q and E at max range to poke safely and control minion waves.',
    ],
    enemyAr: [
      'متضربش مهاراتك الأساسية (زي Stun أو Hook) وهي لسه معاها W، استنى تخلصها الأول.',
      'اتحرك بزاوية عشان تتفادى Q وE، وحاول تقفل عليها المسافة لما مهارات الدفاع عندها تكون في Cooldown.',
      'احذر من البقاء بـ HP قليل لما يكون عليك علامات الباسيف لأن الألتيميت بتاعها بينفجر من أي مسافة.',
    ],
    enemyEn: [
      'Bait out Mel’s W (Rebuttal) before committing key projectiles or crowd control.',
      'Sidestep her Q and E and punish her when her defensive cooldowns are down.',
      'Watch your passive stacks at low HP—her ultimate can execute from anywhere.',
    ],
  },
  lux: {
    allyAr: [
      'استغلي الباسيف (Illumination) واضربي ضربة عادية بعد كل مهارة عشان تطلعي أعلى دمج في اللين.',
      'احتفظي بـ Q (Light Binding) للدفاع ضد الـ Ganks أو لما تتأكدي من إصابة الخصم.',
      'تقدري تستخدمي E للإبطاء وكشف الأماكن المظلمة قبل ما تدخلي.',
    ],
    allyEn: [
      'Weave auto-attacks between abilities to proc your Illumination passive for maximum burst.',
      'Save Q (Light Binding) to peel divers or guarantee a full combo.',
      'Use E to scout brush and zone enemies off waves.',
    ],
    enemyAr: [
      'اتحرك يمين وشمال باستمرار عشان تتفادى Q، ولو ضاعت منها تقدر تهجم عليها فوراً.',
      'خليك ورا المينيونز عشان تصد Q، وحاول تشتري Tenacity أو Cleanse لو عندها Burst عالي.',
      'اقفل عليها المسافة بسرعة لأنها ضعيفة جداً في القتال القريب من غير Q.',
    ],
    enemyEn: [
      'Stay behind minions and sidestep her Q; punish her aggressively whenever it is on cooldown.',
      'Build early Magic Resist or Tenacity to survive her full-combo burst.',
      'Close the gap quickly—Lux is immobile and vulnerable once her snare misses.',
    ],
  },
  ambessa: {
    allyAr: [
      'استخدمي الـ Dash من الباسيف بعد كل مهارة عشان تتحركي بين الضربات وتسترجعي طاقة.',
      'وفري W لصد الضربات القوية في التريدات، وادخلي بـ R على الـ Carry المعزول.',
    ],
    allyEn: [
      'Chain passive dashes between abilities to stick to targets and refund energy.',
      'Save W to absorb burst trades and look for R angles onto isolated carries.',
    ],
    enemyAr: [
      'اشتري Anti-Heal بدري وحاول تثبتها بـ CC لأن حركتها السريعة بتعتمد على استخدام المهارات.',
      'اتفرقوا في التيم فايت عشان متاخدش R على أكتر من لاعب وتكسب الدرع والدم.',
    ],
    enemyEn: [
      'Lock her down with hard CC and build early Anti-Heal to curb her sustain.',
      'Avoid lining up so she cannot catch multiple targets with her R.',
    ],
  },
  aurora: {
    allyAr: [
      'فعلي الباسيف بـ 3 ضربات أو مهارات عشان تكسبي سرعة حركة وهيل وتكسبي التريدات.',
      'استخدمي W للاختفاء وإعادة التمركز، وR لعزل الأعداء في التيم فايت.',
    ],
    allyEn: [
      'Trigger your 3-hit passive for bonus movement speed and healing in trades.',
      'Use W to reposition safely and R to trap priority targets in teamfights.',
    ],
    enemyAr: [
      'ابعد عن حواف الألتيميت بتاعها واستنى W تخلص قبل ما ترمي مهاراتك الأساسية.',
    ],
    enemyEn: [
      'Respect her R boundary and wait out her W invisibility before committing key spells.',
    ],
  },
};

function getFallbackTips(champ: { id: string; name: string; role?: string }, lang: Lang): { allytips: string[]; enemytips: string[] } {
  const key = champ.id.toLowerCase();
  const custom = CHAMPION_CUSTOM_TIPS[key];
  if (custom) {
    return {
      allytips: lang !== 'en' ? custom.allyAr : custom.allyEn,
      enemytips: lang !== 'en' ? custom.enemyAr : custom.enemyEn,
    };
  }
  const role = (champ.role || '').toLowerCase();
  const isSupport = role.includes('support');
  const isMage = role.includes('mage');
  const isMarksman = role.includes('marksman') || role.includes('adc');
  const isAssassin = role.includes('assassin');
  const isTank = role.includes('tank');

  if (lang !== 'en') {
    const allytips = isSupport
      ? [
          `ركز على حماية الـ Carry وتوفير الرؤية (Wards) حول الأهداف المهمة باستخدام ${champ.name}.`,
          'احتفظ بمهارات الـ CC أو الحماية لصد هجمات الـ Assassins وقت الفايت.',
        ]
      : isMarksman
      ? [
          `حافظ على مسافتك في التيم فايت واضرب أقرب هدف آمن باستخدام ${champ.name}.`,
          'اهتم بالـ Farm في بداية الجيم واستغل تفوقك بعد أول أو تاني Item أساسي.',
        ]
      : isAssassin
      ? [
          `استنى الـ CC بتاع الخصم يخلص قبل ما تدخل بـ ${champ.name} على الـ Carry.`,
          'استغل الـ Roaming والـ Flanking من الأماكن المظلمة لخطف أهداف معزولة.',
        ]
      : isTank
      ? [
          `افتح الفايتات لصالح فريقك بـ ${champ.name} وامتص الضرر عن الـ Carries.`,
          'راقب تمركز فريقك قبل ما تندفع عشان يلحقوا يتابعوا معاك.',
        ]
      : isMage
      ? [
          `اضغط على الخصم من مسافة آمنة وحافظ على مهارات التحكم لوقت الحاجة.`,
          'ادفع الـ Wave بسرعة قبل ما تتحرك تساعد الجنجل أو اللينات التانية.',
        ]
      : [
          `استغل قوة ${champ.name} في التريدات القصيرة وادخل لما مهارات الخصم تكون في Cooldown.`,
          'راقب الخريطة باستمرار واستفد من تفوقك في الـ Side Lanes أو التيم فايت.',
        ];
    const enemytips = [
      `راقب فترات الـ Cooldown لمهارات ${champ.name} الأساسية واستغلها للدخول في تريد.`,
      'حافظ على تمركزك في الفايت واشتري Items دفاعية مناسبة (Armor / MR / Anti-Heal) حسب نوع ضرره.',
    ];
    return { allytips, enemytips };
  }

  const allytips = isSupport
    ? [
        `Focus on peeling your carries and controlling vision around objectives with ${champ.name}.`,
        'Hold your key crowd control or utility spells for enemy divers.',
      ]
    : isMarksman
    ? [
        `Maintain safe positioning in teamfights and hit the closest priority target with ${champ.name}.`,
        'Focus on consistent farming early to hit your core item spikes.',
      ]
    : isAssassin
    ? [
        `Wait for key enemy crowd control to be used before diving the backline with ${champ.name}.`,
        'Look for flanks from fog of war to catch isolated targets.',
      ]
    : isTank
    ? [
        `Engage when your team is in range to follow up and absorb frontline damage with ${champ.name}.`,
        'Peel for your carries if enemy divers threaten your backline.',
      ]
    : [
        `Trade around ${champ.name}'s key ability cooldowns and manage wave control.`,
        'Track the enemy jungler before committing to extended trades.',
      ];
  const enemytips = [
    `Track ${champ.name}'s key cooldowns and punish aggressively when they are down.`,
    'Position carefully in teamfights and itemize defensively against their primary damage type.',
  ];
  return { allytips, enemytips };
}

function simplifyChampionTip(tip: string, lang: Lang): string {
  if (lang === 'en') return tip;
  if (/محاطًا بأعدائه|محاطا بأعدائه|إمكانية قتل ووكونغ أصعب/.test(tip)) {
    return 'الباسيف بتاع Wukong بيزودله الدروع (Armor) والهيل كل ما يكون حواليه أعداء أكتر في الفايت، فحاول تعزله وتضربه لوحده بدل ما تتجمعوا حواليه.';
  }
  return tip
    .replace(/القدرة الخارقة/g, 'الألتيميت')
    .replace(/التأثير الكامن/g, 'الباسيف')
    .replace(/فترة التبريد/g, 'الـ Cooldown')
    .replace(/تأثيرات إعاقة الحركة/g, 'التثبيت والـ CC')
    .replace(/نقاط الصحة/g, 'الدم (HP)')
    .replace(/نقاط السحر/g, 'المانا')
    .replace(/ضرر الهجوم/g, 'الضرر (AD)')
    .replace(/قوة القدرة/g, 'السحر (AP)')
    .replace(/معدل تجديد الصحة/g, 'الهيل')
    .replace(/إمكانية قتل/g, 'قتل')
    .replace(/يُلحق ضررًا|يلحق ضررًا/g, 'يعمل ضرر')
    .replace(/الحلفاء/g, 'تيمك')
    // Riot's Arabic tips sometimes put the sign first ("%55") or forget the
    // space after a full stop ("آري.وتستعيد").
    .replace(/%(\d+(?:\.\d+)?)/g, '$1%')
    .replace(/([.!?])(?=[\u0600-\u06FF])/g, '$1 ')
    .replace(/[ \t]{2,}/g, ' ');
}

export const ChampionsDirectoryView: React.FC<ChampionsDirectoryViewProps> = ({
  game,
  lang,
  liveVersion,
  allChampions,
  allItems,
  allSpells,
  loadingChampions,
  curatedBuilds,
  tricks,
  searchQuery: _searchQuery,
  savedIds,
  onToggleSave: _onToggleSave,
  navResetNonce,
}) => {
  const [subTab, setSubTab] = useState<'all' | 'builds' | 'runes' | 'items' | 'spells' | 'tricks' | 'patches'>(() => {
    const parts = getRouteParts();
    const tab = parts[1];
    if (tab === 'builds' || tab === 'runes' || tab === 'items' || tab === 'spells' || tab === 'tricks' || tab === 'patches' || tab === 'all') {
      return tab;
    }
    return 'all';
  });
  const [tricksFilter, setTricksFilter] = useState<'all' | 'mechanics' | 'macro' | 'pc' | 'champions'>('all');
  const [tricksDiffFilter, setTricksDiffFilter] = useState<'all' | 'basic' | 'intermediate' | 'pro'>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [localChampSearch, setLocalChampSearch] = useState<string>('');
  const [champSort, setChampSort] = useState<'newest' | 'winrate' | 'az' | 'za' | 'difficulty' | 'attack'>('newest');
  const [liveStatsMap, setLiveStatsMap] = useState<Record<string, ChampionLiveStat>>(WR_CHAMPION_STATS);
  const [wildRiftBaseStats, setWildRiftBaseStats] = useState<Record<string, WildRiftChampionBaseStats>>({});
  const [activeChamp, setActiveChamp] = useState<DDragonChampionSummary | null>(() => {
    const parts = getRouteParts();
    const champSlug = parts[2];
    if (champSlug && allChampions.length > 0) {
      const found = allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase()) || null;
      // A LoL-only champion deep link must not open inside the Wild Rift roster.
      if (found && game === 'wild-rift' && !isChampionInWildRift(found.id)) return null;
      return found;
    }
    return null;
  });
  const [champReturnTab, setChampReturnTab] = useState<'all' | 'builds'>('all');
  // Every champion page opens on the passive, like the official client page.
  // Without this, the previous champion's selected slot carried over.
  useEffect(() => {
    setSelectedAbilityIdx(0);
  }, [activeChamp?.id]);
  const scrollBeforeChampRef = useRef<number>(0);
  const prevActiveChampRef = useRef<DDragonChampionSummary | null>(activeChamp);

  const openChampion = (champ: DDragonChampionSummary, fromTab: 'all' | 'builds' = 'all') => {
    if (game === 'wild-rift' && !isChampionInWildRift(champ.id)) return;
    scrollBeforeChampRef.current = window.scrollY;
    setChampReturnTab(fromTab);
    setActiveChamp(champ);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const closeChampion = () => {
    setActiveChamp(null);
    setSubTab(champReturnTab);
  };

  React.useLayoutEffect(() => {
    const prev = prevActiveChampRef.current;
    prevActiveChampRef.current = activeChamp;
    if (prev && !activeChamp && scrollBeforeChampRef.current > 0) {
      const targetY = scrollBeforeChampRef.current;
      window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      });
    }
  }, [activeChamp]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/champion-stats')
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
      .then((d) => {
        if (mounted && d?.ok && d?.stats && Object.keys(d.stats).length > 0) {
          setLiveStatsMap(d.stats);
        }
      })
      .catch(() => {
        // local fallback already loaded via WR_CHAMPION_STATS
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    getWildRiftBaseStats()
      .then((stats) => { if (mounted) setWildRiftBaseStats(stats); })
      .catch(() => { if (mounted) setWildRiftBaseStats({}); });
    return () => { mounted = false; };
  }, []);
  const openItemInItemsPage = (itemName: string, itemId?: string) => {
    const slug = game === 'lol-pc' && itemId ? itemId : itemName;
    navigateRoute(`/items/${game}/${encodeURIComponent(slug)}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const [selectedBuildIdx, setSelectedBuildIdx] = useState<number>(0);
  const [selectedBuildCard, setSelectedBuildCard] = useState<MobaBuild | null>(null);
  const [selectedBuildDetail, setSelectedBuildDetail] = useState<DDragonChampionDetail | null>(null);
  useEffect(() => {
    let active = true;
    if (!selectedBuildCard?.championKey) {
      setSelectedBuildDetail(null);
      return;
    }
    fetchChampionDetail(liveVersion, selectedBuildCard.championKey)
      .then((d) => {
        if (active) setSelectedBuildDetail(d);
      })
      .catch(() => {
        if (active) setSelectedBuildDetail(null);
      });
    return () => {
      active = false;
    };
  }, [selectedBuildCard?.championKey, liveVersion]);
  const [buildLaneFilter, setBuildLaneFilter] = useState<string>('all');
  const [selectedSkinNum, setSelectedSkinNum] = useState<number>(0);

  useEffect(() => {
    if (activeChamp) {
      window.dispatchEvent(
        new CustomEvent('horus-backdrop-change', {
          detail: {
            img: getDDragonSplash(activeChamp.id, selectedSkinNum),
          },
        })
      );
    } else {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    }
    return () => {
      window.dispatchEvent(new CustomEvent('horus-backdrop-change', { detail: { img: null } }));
    };
  }, [activeChamp, selectedSkinNum, game]);
  const [selectedAbilityIdx, setSelectedAbilityIdx] = useState<number>(0);
  const [expandedPrimaryRunes, setExpandedPrimaryRunes] = useState<boolean>(false);
  const [expandedSecondaryRunes, setExpandedSecondaryRunes] = useState<boolean>(false);
  const [expandedWildRiftPrimary, setExpandedWildRiftPrimary] = useState<boolean>(false);
  const [expandedWildRiftSecondary, setExpandedWildRiftSecondary] = useState<boolean>(false);
  const [champViewTab, setChampViewTab] = useState<'kit' | 'lore'>('kit');
  const [champDetail, setChampDetail] = useState<DDragonChampionDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    setExpandedPrimaryRunes(false);
    setExpandedSecondaryRunes(false);
    setExpandedWildRiftPrimary(false);
    setExpandedWildRiftSecondary(false);
  }, [activeChamp?.id, game, selectedBuildIdx]);

  const accent = game === 'lol-pc' ? '#8c661c' : '#0284c7';
  // Readable text tone for headings/labels (accent itself is tuned for fills).
  const accentText = game === 'lol-pc' ? 'var(--game-lol-text)' : 'var(--game-wr-text)';
  const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;
  const activeChampionLoreProfile = activeChamp
    ? getChampionLoreProfile(activeChamp.id, activeChamp.tags || [], activeChamp.name)
    : null;

  // Restore active champion from hash once allChampions loads
  useEffect(() => {
    if (allChampions.length === 0) return;
    const parts = getRouteParts();
    const champSlug = parts[2];
    if (champSlug && !activeChamp) {
      const found = allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase());
      if (found && !(game === 'wild-rift' && !isChampionInWildRift(found.id))) setActiveChamp(found);
    }
  }, [allChampions, game]);

  // Keep URL hash synced with current game, subTab, and activeChamp
  useEffect(() => {
    const parts = getRouteParts();
    // Avoid clobbering a deep champion URL while allChampions is still loading
    if (parts[0] === game && parts[2] && !activeChamp && allChampions.length === 0) return;
    if (parts[0] && parts[0] !== game) return;
    const nextHash = activeChamp
      ? `/${game}/${champReturnTab}/${activeChamp.id}`
      : `/${game}/${subTab}`;
    if (window.location.pathname !== nextHash) {
      // Normalize bare #/lol-pc or #/wild-rift without adding a duplicate history entry
      if (parts.length <= 1 && !activeChamp) {
        window.history.replaceState(null, '', nextHash);
      } else {
        window.history.pushState(null, '', nextHash);
      }
    }
  }, [game, subTab, activeChamp, champReturnTab, allChampions.length]);

  // Support browser/phone back button cleanly
  useEffect(() => {
    const handlePopState = () => {
      const parts = getRouteParts();
      if (parts[0] !== game) return;
      const tab = parts[1];
      const champSlug = parts[2];
      if (tab === 'all' || tab === 'builds' || tab === 'runes' || tab === 'items' || tab === 'spells' || tab === 'tricks' || tab === 'patches') {
        setSubTab(tab);
      }
      if (!champSlug) {
        setActiveChamp(null);
      } else if (allChampions.length > 0) {
        const found = allChampions.find((c) => c.id.toLowerCase() === champSlug.toLowerCase());
        if (found && !(game === 'wild-rift' && !isChampionInWildRift(found.id))) setActiveChamp(found);
        else if (found) setActiveChamp(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [allChampions, game]);

  const prevNavResetNonceRef = React.useRef(navResetNonce);
  useEffect(() => {
    if (navResetNonce !== prevNavResetNonceRef.current) {
      prevNavResetNonceRef.current = navResetNonce;
      setActiveChamp(null);
    }
  }, [navResetNonce]);

  useEffect(() => {
    setSelectedBuildIdx(0);
    setSelectedSkinNum(0);
    setSelectedAbilityIdx(0);
    setChampViewTab('kit');
    if (!activeChamp) {
      setChampDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    fetchChampionDetail(liveVersion, activeChamp.id, lang).then((detail) => {
      if (!cancelled) {
        setChampDetail(detail);
        setLoadingDetail(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeChamp, liveVersion, lang]);

  const roleLabelMap: Record<string, string> = {
    Fighter: 'مقاتل',
    Mage: 'ساحر',
    Assassin: 'قاتل',
    Marksman: 'رامي',
    Tank: 'مدافع',
    Support: 'داعم',
  };

  // One-line explanation of the champion's main role, so "ساحر • قاتل" means
  // something to a beginner instead of being two labels.
  const roleExplainMap: Record<string, { ar: string; en: string }> = {
    Fighter: {
      ar: 'مقاتل: بيحب القتال القريب وبيخلط الضربات العادية بالمهارات.',
      en: 'Fighter: thrives in close combat, mixing attacks with abilities.',
    },
    Mage: {
      ar: 'ساحر: ضرره سحري من مسافة وبيعتمد على مهاراته (AP).',
      en: 'Mage: ranged magic damage built around abilities (AP).',
    },
    Assassin: {
      ar: 'قاتل: بيدخل بسرعة، يقتل الهدف الضعيف، ويخرج.',
      en: 'Assassin: dives in, kills a squishy target, and gets out.',
    },
    Marksman: {
      ar: 'رامي: ضرر مستمر من بعيد بالضربات العادية (AD).',
      en: 'Marksman: sustained ranged damage with basic attacks (AD).',
    },
    Tank: {
      ar: 'مدافع: بيتحمل الضرر ويفتح الفايت لفريقه.',
      en: 'Tank: soaks damage and starts fights for the team.',
    },
    Support: {
      ar: 'داعم: بيحمي فريقه ويجهّز القتلات بدل ما ياخدها.',
      en: 'Support: protects the team and sets up kills.',
    },
  };

  const roles = [
    { id: 'all', labelAr: 'الكل', labelEn: 'ALL' },
    { id: 'new', labelAr: 'أحدث الأبطال', labelEn: 'NEW & REWORKED' },
    { id: 'Fighter', labelAr: 'مقاتل', labelEn: 'FIGHTER' },
    { id: 'Mage', labelAr: 'ساحر', labelEn: 'MAGE' },
    { id: 'Assassin', labelAr: 'قاتل', labelEn: 'ASSASSIN' },
    { id: 'Marksman', labelAr: 'رامي', labelEn: 'MARKSMAN' },
    { id: 'Tank', labelAr: 'مدافع', labelEn: 'TANK' },
    { id: 'Support', labelAr: 'داعم', labelEn: 'SUPPORT' },
  ];

  // Directory search is local to this page; the global header query must not
  // silently filter the roster/builds here.
  const q = localChampSearch.trim().toLowerCase();

  const filteredChampions = useMemo(() => {
    const list = allChampions.filter((c) => {
      if (game === 'wild-rift' && !isChampionInWildRift(c.id)) {
        return false;
      }
      if (q) {
        const normQ = normalizeArQuery(q);
        const mappedId = ARABIC_CHAMP_ALIASES[normQ];
        const matchesDirect =
          [c.name, c.nameEn, c.id, c.title].filter(Boolean).some((value) => matchesSearch(String(value), q)) ||
          normalizeArQuery(c.name).includes(normQ);
        const matchesAlias = mappedId ? c.id.toLowerCase().includes(mappedId) : false;
        if (!matchesDirect && !matchesAlias) {
          return false;
        }
      }
      if (roleFilter === 'new') {
        const meta = CHAMPION_HISTORY_META[c.id];
        return meta?.recentPatchStatus === 'NEW' || meta?.recentPatchStatus === 'REWORK' || Number(c.key) > 880;
      }
      if (roleFilter !== 'all') {
        return c.tags.includes(roleFilter);
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const favA = savedIds.includes(`champ:${game}:${a.id}`);
      const favB = savedIds.includes(`champ:${game}:${b.id}`);
      if (favA !== favB) return Number(favB) - Number(favA);
      if (champSort === 'winrate') {
        const wrA = liveStatsMap[a.id]?.winRate || 0;
        const wrB = liveStatsMap[b.id]?.winRate || 0;
        return wrB - wrA;
      }
      if (champSort === 'az') return a.name.localeCompare(b.name);
      if (champSort === 'za') return b.name.localeCompare(a.name);
      if (champSort === 'difficulty') return b.info.difficulty - a.info.difficulty;
      if (champSort === 'attack') return b.info.attack - a.info.attack;
      // Sort by actual release date for the selected game (Wild Rift vs LoL PC), fallback to key
      const metaA = CHAMPION_HISTORY_META[a.id];
      const metaB = CHAMPION_HISTORY_META[b.id];
      const tsA = parseReleaseTs(game === 'wild-rift' ? metaA?.wrReleaseDate : metaA?.lolReleaseDate);
      const tsB = parseReleaseTs(game === 'wild-rift' ? metaB?.wrReleaseDate : metaB?.lolReleaseDate);
      if (tsA !== tsB) return tsB - tsA;
      return Number(b.key) - Number(a.key);
    });
  }, [allChampions, game, q, roleFilter, champSort, liveStatsMap, savedIds]);

  const rosterCount =
    game === 'wild-rift'
      ? allChampions.filter((c) => isChampionInWildRift(c.id)).length
      : allChampions.length;
  const gamePatches = PATCH_TIMELINE.filter((p) => p.game === game);
  const isComboTrick = (t: TrickEntry) =>
    !t.categoryEn.startsWith('PC ') &&
    (t.categoryEn === 'Champion Combos' ||
      t.categoryEn === 'Flash Buffers' ||
      /combo|كومبو/i.test(`${t.id} ${t.titleEn} ${t.titleAr} ${t.categoryAr}`));

  const gameTricks = tricks.filter((t) => !isComboTrick(t) && t.game === game);

  const MULTI_WORD_CHAMPS = [
    'Aurelion Sol',
    'Dr. Mundo',
    'Jarvan IV',
    "Kha'Zix",
    "Kog'Maw",
    'Lee Sin',
    'Master Yi',
    'Miss Fortune',
    'Renata Glasc',
    'Tahm Kench',
    'Twisted Fate',
    "Vel'Koz",
    'Xin Zhao',
  ];

  const champByToken = useMemo(() => {
    const map = new Map<string, DDragonChampionSummary>();
    for (const c of allChampions) {
      map.set(c.id.toLowerCase(), c);
      map.set(c.name.toLowerCase(), c);
      map.set(c.id.toLowerCase().replace(/[^a-z]/g, ''), c);
    }
    return map;
  }, [allChampions]);

  const TRICK_ITEM_IDS: Array<{ label: string; id: string }> = [
    { label: "Lord Dominik's Regards", id: '3036' },
    { label: "Lord Dominik's", id: '3036' },
    { label: 'Blade of the Ruined King', id: '3153' },
    { label: 'BotRK', id: '3153' },
    { label: 'Black Cleaver', id: '3071' },
    { label: "Liandry's Torment", id: '6653' },
    { label: 'Void Staff', id: '3135' },
    { label: "Executioner's Calling", id: '3123' },
    { label: 'Oblivion Orb', id: '3916' },
    { label: 'Bramble Vest', id: '3076' },
    { label: "Serpent's Fang", id: '6695' },
    { label: "Zhonya's Hourglass", id: '3157' },
    { label: "Zhonya's", id: '3157' },
    { label: "Youmuu's Ghostblade", id: '3142' },
    { label: "Youmuu's", id: '3142' },
    { label: "Serylda's Grudge", id: '6694' },
    { label: 'Frozen Heart', id: '3110' },
    { label: "Randuin's", id: '3143' },
    { label: 'Plated Steelcaps', id: '3047' },
    { label: 'Mortal Reminder', id: '3033' },
    { label: 'Morellonomicon', id: '3165' },
    { label: 'Eclipse', id: '6692' },
    { label: 'Hubris', id: '6697' },
    { label: 'Opportunity', id: '6701' },
    { label: 'Kraken Slayer', id: '6672' },
    { label: 'Control Ward', id: '2055' },
    { label: 'Long Sword', id: '1036' },
    { label: 'Amplifying Tome', id: '1052' },
    { label: 'Dark Seal', id: '1082' },
    { label: 'Cull', id: '1083' },
    { label: "Sterak's Gage", id: '3053' },
    { label: 'Immortal Shieldbow', id: '6673' },
  ];

  // Trick item references are LoL PC items unless the item also exists in
  // Wild Rift; link each one to the game whose items page actually has it.
  const trickItemGame = (itemLabel: string): 'wild-rift' | 'lol-pc' => {
    if (game !== 'wild-rift') return game;
    const inWildRift = Object.values(WILD_RIFT_ITEMS_DB).some(
      (m) => m.name.trim().toLowerCase() === itemLabel.trim().toLowerCase()
    );
    return inWildRift ? 'wild-rift' : 'lol-pc';
  };
  const openTrickItem = (itemLabel: string) => {
    navigateRoute(`/items/${trickItemGame(itemLabel)}/${encodeURIComponent(itemLabel)}`);
  };

  const renderSkillPriorityIcons = (priority: string | string[], abilities: AbilityMeta[]) => {
    const steps = Array.isArray(priority)
      ? priority
      : String(priority)
          .split(/\s*(?:>|→|,|\/)\s*/)
          .map((s) => s.trim())
          .filter(Boolean);

    const resolved = steps
      .map((st) => ({ raw: st, ab: resolveAbilityFromToken(st, abilities) }))
      .filter((x) => Boolean(x.ab));

    if (resolved.length === 0) {
      return (
        <span
          className="text-[12px] font-bold tabular-nums px-2 py-0.5 rounded border"
          dir="ltr"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)', color: accentText }}
        >
          {Array.isArray(priority) ? priority.join(' > ') : priority}
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
        {resolved.map((entry, idx) => {
          const ab = entry.ab!;
          return (
            <React.Fragment key={`${ab.key}-${idx}`}>
              <ItemTooltip
                game={game}
                name={ab.name}
                nameAr={ab.name}
                categoryLabel={lang !== 'en' ? `مهارة (${ab.key})` : `Ability (${ab.key})`}
                customIconSrc={ab.icon}
                customNoteAr={ab.desc}
                customNoteEn={ab.desc}
                lang={lang}
              >
                <span
                  className="relative inline-flex w-7 h-7 horus-icon-bevel overflow-hidden cursor-help transition-transform hover:scale-110"
                  style={{ backgroundColor: 'var(--bg-surface)', boxShadow: `inset 0 0 0 1px var(--border-subtle)` }}
                >
                  <img
                    src={ab.icon}
                    alt={ab.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className="absolute bottom-0 inset-x-0 text-[8px] font-black text-center leading-tight py-[0.5px]"
                    style={{ backgroundColor: 'rgba(10,13,18,0.85)', color: '#fff' }}
                  >
                    {ab.key}
                  </span>
                </span>
              </ItemTooltip>
              {idx < resolved.length - 1 && (
                <span className="text-xs font-black opacity-55" style={{ color: accentText }}>
                  ›
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderTextWithChampLinks = (text: string, trick?: TrickEntry, activeAbilities?: AbilityMeta[]) => {
    const itemPattern = TRICK_ITEM_IDS.map((i) => i.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const multiChampPattern = MULTI_WORD_CHAMPS.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const spellNamePatterns =
      activeAbilities && activeAbilities.length > 0
        ? activeAbilities
            .flatMap((ab) => {
              const parts = [ab.name];
              const paren = ab.name.match(/\(([^)]+)\)/);
              if (paren && paren[1]) parts.push(paren[1]);
              for (const p of [...parts]) {
                if (p.includes('/')) {
                  p.split('/').forEach((sub) => parts.push(sub.trim()));
                }
              }
              return parts;
            })
            .map((s) => s.trim())
            .filter((s) => s.length >= 3)
            .sort((a, b) => b.length - a.length)
            .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        : [];
    const skillPatternParts = [
      ...spellNamePatterns,
      'المهارة\\s*[1234]',
      'الألتميت(?:\\s*\\(Ult\\))?',
      'الـ?\\s*Passive',
      'Skill\\s*[1234]',
      '\\((?:Q[123]?|W[123]?|E[123]?|R[123]?|Ult|Passive|P|[1234])\\)',
    ];
    const skillPattern =
      activeAbilities && activeAbilities.length > 0 ? `${skillPatternParts.join('|')}|` : '';
    const regex = new RegExp(`(${skillPattern}${itemPattern}|${multiChampPattern}|\\b[A-Z][A-Za-z'.]{2,15}\\b)`, 'g');
    const tokens = text.split(regex);
    return tokens.map((part, idx) => {
      if (!part) return null;
      if (activeAbilities && activeAbilities.length > 0) {
        const abMatch = resolveAbilityFromToken(part, activeAbilities);
        if (abMatch) {
          return (
            <ItemTooltip
              key={idx}
              game={game}
              name={abMatch.name}
              nameAr={abMatch.name}
              categoryLabel={lang !== 'en' ? `مهارة (${abMatch.key})` : `Ability (${abMatch.key})`}
              customIconSrc={abMatch.icon}
              customNoteAr={abMatch.desc}
              customNoteEn={abMatch.desc}
              lang={lang}
            >
              <span
                className="relative inline-flex align-middle w-6 h-6 rounded-md overflow-hidden border transition-transform hover:scale-110 hover:border-[var(--brand-gold)] cursor-help mx-1"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
              >
                <img
                  src={abMatch.icon}
                  alt={abMatch.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <span
                  className="absolute bottom-0 inset-x-0 text-[8px] font-black text-center leading-none py-[1px]"
                  style={{ backgroundColor: 'rgba(10,13,18,0.82)', color: '#fff' }}
                >
                  {abMatch.key}
                </span>
              </span>
            </ItemTooltip>
          );
        }
      }
      const itemHit = TRICK_ITEM_IDS.find((i) => i.label.toLowerCase() === part.toLowerCase());
      if (itemHit) {
        const iconUrl = getItemIcon(itemHit.id, liveVersion);
        return (
          <ItemTooltip
            key={idx}
            game={trickItemGame(itemHit.label)}
            itemId={itemHit.id}
            name={itemHit.label}
            itemData={allItems[itemHit.id]}
            lang={lang}
          >
            <button
              type="button"
              onClick={() => openTrickItem(itemHit.label)}
              aria-label={itemHit.label}
              className="inline-flex align-middle w-6 h-6 rounded-md overflow-hidden border transition-transform hover:scale-110 hover:border-[var(--brand-gold)] cursor-pointer mx-1"
              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
            >
              {iconUrl && (
                <img
                  src={iconUrl}
                  alt={itemHit.label}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              )}
            </button>
          </ItemTooltip>
        );
      }
      const cleaned = part.toLowerCase().replace(/[^a-z]/g, '');
      const match = champByToken.get(part.toLowerCase()) || champByToken.get(cleaned);
      if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const contextNote = trick?.champNotes?.[match.id];
      return (
        <ItemTooltip
          key={idx}
          game={game}
          name={match.name}
          nameAr={match.name}
          categoryLabel={lang !== 'en' ? 'بطل' : 'Champion'}
          customIconSrc={getChampIcon(match.id)}
          customNoteAr={contextNote?.ar || match.title}
          customNoteEn={contextNote?.en || match.title}
          lang={lang}
        >
          <button
            type="button"
            onClick={() => openChampion(match, 'all')}
            aria-label={match.name}
            className="inline-flex align-middle w-6 h-6 rounded-full overflow-hidden border transition-transform hover:scale-110 hover:border-[var(--brand-gold)] cursor-pointer mx-1"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
          >
            <img
              src={getChampIcon(match.id)}
              alt={match.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </button>
        </ItemTooltip>
      );
    });
  };

  const matchedCuratedBuild = activeChamp && game === 'lol-pc'
    ? curatedBuilds.find((b) => b.game === 'lol-pc' && b.championKey.toLowerCase() === activeChamp.id.toLowerCase())
    : undefined;

  const stripHtml = (html: string) => html.replace(/<[^>]+>/g, '');

  // FULL-PAGE CHAMPION SHOWCASE (Riot Universe / LeagueOfLegends.com style)
  if (activeChamp) {
    const multiBuilds =
      game === 'wild-rift'
        ? getWildRiftBuildsList(activeChamp.tags, activeChamp.id)
        : getChampionBuildsList(activeChamp.tags, activeChamp.id);
    const allBuildOptions = matchedCuratedBuild
      ? [
          {
            id: matchedCuratedBuild.id,
            labelAr: `${matchedCuratedBuild.lane.toUpperCase()} — ميتا البطل`,
            labelEn: `${matchedCuratedBuild.lane.toUpperCase()} — Signature Meta`,
            summaryAr: matchedCuratedBuild.tipsAr[0] || matchedCuratedBuild.titleAr,
            summaryEn: matchedCuratedBuild.tipsEn[0] || matchedCuratedBuild.titleEn,
            keystone: matchedCuratedBuild.runes.keystone,
            runes: [...matchedCuratedBuild.runes.primaryRunes, ...matchedCuratedBuild.runes.secondaryRunes],
            shards: matchedCuratedBuild.runes.shards,
            items: matchedCuratedBuild.coreItems.map((it) => ({
              id: it.itemId || '',
              name: it.name,
              nameAr: it.nameAr,
              noteAr: `أداة أساسية (${it.tag || 'Core'})`,
              noteEn: `Core slot (${it.tag || 'Core'})`,
            })),
            boots: matchedCuratedBuild.boots
              ? { id: matchedCuratedBuild.boots.itemId || '', name: matchedCuratedBuild.boots.name, nameAr: matchedCuratedBuild.boots.nameAr }
              : undefined,
            skillPriority: matchedCuratedBuild.skillPriority.join(' > '),
            startingItems: matchedCuratedBuild.startingItems.map((it) => ({
              id: it.itemId || '',
              name: it.name,
              nameAr: it.nameAr,
            })),
            spells: matchedCuratedBuild.spells.map((s) => s.spellKey),
          },
          ...multiBuilds,
        ]
      : multiBuilds;
    const currentBuild = allBuildOptions[selectedBuildIdx] || allBuildOptions[0];
    const noBootsNeeded = game === 'lol-pc' && (activeChamp.id === 'Yuumi' || activeChamp.id === 'Cassiopeia');
    const currentBoots =
      'boots' in currentBuild && currentBuild.boots
        ? currentBuild.boots
        : noBootsNeeded
        ? null
        : activeChamp.tags.includes('Mage') ||
          ['Lulu', 'Nami', 'Janna', 'Soraka', 'Sona', 'Yuumi', 'Milio', 'Karma', 'Seraphine', 'Renata', 'Zilean', 'Bard', 'Ivern'].includes(activeChamp.id)
        ? { id: game === 'wild-rift' ? 'boots-of-mana' : '3158', name: 'Ionian Boots of Lucidity', nameAr: 'أحذية إيونيا للصفاء' }
        : activeChamp.tags.includes('Marksman')
        ? { id: game === 'wild-rift' ? 'berserkers-greaves' : '3006', name: game === 'wild-rift' ? 'Gluttonous Greaves' : "Berserker's Greaves", nameAr: game === 'wild-rift' ? 'أحذية الشره' : 'أحذية الغضب' }
        : activeChamp.tags.includes('Tank')
        ? { id: game === 'wild-rift' ? 'plated-steelcaps' : '3047', name: 'Plated Steelcaps', nameAr: 'أحذية الدروع الفولاذية' }
        : { id: game === 'wild-rift' ? 'mercurys-treads' : '3111', name: "Mercury's Treads", nameAr: 'أحذية مقاومة السحر' };

    const currentBootEnchant =
      'bootEnchant' in currentBuild && currentBuild.bootEnchant ? currentBuild.bootEnchant : undefined;
    const currentRunes: string[] =
      'runes' in currentBuild && Array.isArray(currentBuild.runes) ? currentBuild.runes : [];
    const currentShards: string[] =
      'shards' in currentBuild && Array.isArray(currentBuild.shards)
        ? currentBuild.shards
        : game === 'lol-pc'
          ? getChampionStatShards(activeChamp.tags)
          : [];

    const itemGold = (itemId: string) =>
      game === 'lol-pc' ? allItems[itemId]?.gold?.total || 0 : WILD_RIFT_ITEMS_DB[itemId]?.gold || 0;
    const rawCombos =
      game === 'wild-rift' ? getWildRiftCombos(activeChamp.id) : getLolCombos(activeChamp.id);
    const liveCombos = rawCombos.map((steps, index) => ({
      id: `${activeChamp.id}-${game}-combo-${index}`,
      titleAr: index === 0 ? 'الكومبو الأساسي' : index === 1 ? 'كومبو الإقصاء الكامل' : `كومبو ${index + 1}`,
      titleEn: index === 0 ? 'Core Trade Combo' : index === 1 ? 'Full All-In Combo' : `Combo ${index + 1}`,
      steps,
    }));
    const trickCombos = tricks
      .filter(
        (trick) =>
          (trick.game === game || !trick.game) &&
          (trick.subject.toLowerCase() === activeChamp.name.toLowerCase() ||
            trick.subject.toLowerCase() === activeChamp.id.toLowerCase())
      )
      .map((trick) => ({
        id: trick.id,
        titleAr: trick.titleAr,
        titleEn: trick.titleEn,
        steps: lang !== 'en' ? trick.stepsAr : trick.stepsEn,
      }));
    const championCombos = [...liveCombos, ...trickCombos];

    const abilitiesList: AbilityMeta[] = champDetail
      ? buildAbilitiesForChamp(champDetail, activeChamp.id, liveVersion, game, lang)
      : [];

    const activeAbility = abilitiesList[selectedAbilityIdx] || abilitiesList[0];
    const champStat = game === 'wild-rift' ? liveStatsMap[activeChamp.id] : undefined;
    const pcChampionStat = game === 'lol-pc' ? getLiveChampionData(activeChamp.id, 'lol-pc') : undefined;
    const wildRiftChampionBaseStat = game === 'wild-rift' ? findWildRiftBaseStats(wildRiftBaseStats, activeChamp.id) : undefined;
    const matchups = getChampionMatchups(activeChamp.id, activeChamp.tags, game, liveStatsMap);
    // Arabic champion names come from the roster (DDragon Arabic), not the id.
    const champDisplayName = (cid: string) =>
      lang !== 'en'
        ? allChampions.find((c) => c.id.toLowerCase() === cid.toLowerCase())?.name || formatChampionId(cid)
        : formatChampionId(cid);
    const localizeMatchupReason = (text?: string) => {
      if (!text || lang === 'en') return text;
      let out = text;
      for (const cid of [...matchups.strongAgainst, ...matchups.counteredBy]) {
        out = out.split(cid).join(champDisplayName(cid));
        out = out.split(formatChampionId(cid)).join(champDisplayName(cid));
      }
      return out;
    };
    // Arabic build item/boots names resolved from the game's own item data:
    // LoL PC from allItems (Riot Arabic), Wild Rift from WR Arabic names.
    const itemDisplayNameAr = (itemId: string, fallbackAr?: string, fallbackEn?: string) => {
      const hasArabic = (value?: string) => Boolean(value && /[\u0600-\u06FF]/.test(value));
      const fromData =
        game === 'lol-pc'
          ? itemId
            ? allItems[itemId]?.name
            : undefined
          : WR_ITEM_AR_NAMES[itemId] || WILD_RIFT_ITEMS_DB[itemId]?.nameAr;
      if (hasArabic(fromData)) return fromData as string;
      if (hasArabic(fallbackAr)) return fallbackAr as string;
      return fromData || fallbackAr || fallbackEn || '';
    };
    const allyTips = champDetail?.allytips?.length ? champDetail.allytips : getFallbackTips(activeChamp, lang).allytips;
    // Our own simple Arabic bullets come first; Riot's tips (localized) are the
    // fallback for champions we have not written yet or for the English UI.
    const customVsTips = lang !== 'en' ? CHAMPION_VS_TIPS[activeChamp.id] : undefined;
    const enemyTips = customVsTips?.length
      ? customVsTips
      : champDetail?.enemytips?.length
      ? champDetail.enemytips
      : getFallbackTips(activeChamp, lang).enemytips;
    const openChampById = (cid: string) => {
      const found = allChampions.find((c) => c.id.toLowerCase() === cid.toLowerCase());
      if (found && !(game === 'wild-rift' && !isChampionInWildRift(found.id))) {
        setActiveChamp(found);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };

    return (
      <div className="pb-16">
        {/* Clean Editorial Champion Hero */}
        <section className="relative min-h-[380px] sm:min-h-[440px] flex flex-col justify-between border-b overflow-hidden" style={{ borderColor: 'var(--border-subtle)' }}>
          <img loading="lazy" decoding="async"
            src={getDDragonSplash(activeChamp.id, selectedSkinNum)}
            alt={activeChamp.name}
            className="absolute inset-0 w-full h-full object-cover object-[60%_20%] transition-all duration-500"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,8,13,0.22) 0%, rgba(6,8,13,0.72) 58%, #090c11 100%)',
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 page-wrap pt-5 flex items-center justify-between gap-3">
            <button
              onClick={closeChampion}
              className="px-3.5 min-h-11 border border-white/20 bg-black/50 hover:bg-white/15 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
              style={{ borderRadius: 'var(--r-sm)', backdropFilter: 'blur(4px)' }}
            >
              <BackIcon className="w-4 h-4" />
              <span>
                {champReturnTab === 'builds'
                  ? lang !== 'en' ? 'العودة للبيلدات' : 'Back to Builds'
                  : lang !== 'en' ? 'العودة للأبطال' : 'Back to Champions'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setChampViewTab('kit');
                  window.setTimeout(() => {
                    document
                      .getElementById('champ-video-section')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 60);
                }}
                className="horus-btn-chamfer px-4 py-2 min-h-11 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                style={{ backgroundColor: accent, color: readableTextOn(accent) }}
              >
                <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                <span>{lang !== 'en' ? 'فيديو الشرح' : 'Video Guide'}</span>
              </button>
            </div>
          </div>

          {/* Champion Title + Clean Inline Metrics */}
          <div className="relative z-10 page-wrap pb-7 pt-10 sm:pt-14 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="flex items-center sm:items-end gap-3.5 sm:gap-5">
              <img loading="lazy" decoding="async"
                src={
                  game === 'wild-rift'
                    ? getWildRiftOfficialImage(activeChamp.id) || getDDragonChampSquare(liveVersion, activeChamp.id)
                    : getDDragonChampSquare(liveVersion, activeChamp.id)
                }
                alt={activeChamp.name}
                className="w-20 h-20 sm:w-24 sm:h-24 horus-icon-bevel shrink-0 object-cover object-top"
                style={{ border: `2px solid ${accent}` }}
              />
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="px-2.5 py-0.5 horus-btn-soft text-[11px] font-extrabold"
                    style={{ backgroundColor: `${accent}22`, color: accentText }}
                  >
                    {lang !== 'en' ? (game === 'wild-rift' ? 'وايلد ريفت' : 'لول بي سي') : game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'}
                  </span>
                  <span className="text-xs font-semibold text-zinc-300">
                    {activeChamp.tags
                      .map((t) => (lang !== 'en' ? roleLabelMap[t] || t : t))
                      .join(' • ')}
                  </span>
                </div>
                {activeChamp.tags[0] && roleExplainMap[activeChamp.tags[0]] && (
                  <p className="text-[11px] leading-4 text-zinc-400">
                    {lang !== 'en' ? roleExplainMap[activeChamp.tags[0]].ar : roleExplainMap[activeChamp.tags[0]].en}
                  </p>
                )}
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight truncate">{activeChamp.name}</h1>
                <p className="text-sm sm:text-base text-zinc-300 capitalize">{activeChamp.title}</p>
              </div>
            </div>

            {/* Right Hero Metrics: Live Win/Pick/Ban + Base Stats (Symmetric Mobile-First) */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
              {champStat && (
                <div className="w-full sm:w-auto grid grid-cols-3 text-center items-center gap-2 px-3.5 py-2.5 horus-btn-chamfer bg-black/60 border border-white/10">
                  <div className="min-w-0">
                    <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? 'نسبة الفوز' : 'Win Rate'}</div>
                    <div dir="ltr" className="text-sm sm:text-base font-black tabular-nums text-white">
                      {champStat.winRate.toFixed(1)}%
                    </div>
                  </div>
                  <div className="border-x border-white/10 px-1.5 min-w-0">
                    <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? 'الاختيار' : 'Pick'}</div>
                    <div dir="ltr" className="text-sm sm:text-base font-black tabular-nums text-white">{champStat.pickRate.toFixed(1)}%</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? 'البان' : 'Ban'}</div>
                    <div dir="ltr" className="text-sm sm:text-base font-black tabular-nums text-white">{champStat.banRate.toFixed(1)}%</div>
                  </div>
                </div>
              )}

              {pcChampionStat?.winRate != null && (
                <div className="w-full sm:w-auto grid grid-cols-2 text-center items-center gap-2 px-3.5 py-2.5 horus-btn-chamfer bg-black/60 border border-white/10">
                  <div className="min-w-0">
                    <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? 'نسبة الفوز — PC' : 'Win Rate — PC'}</div>
                    <div dir="ltr" className="text-sm sm:text-base font-black tabular-nums text-white">{pcChampionStat.winRate.toFixed(1)}%</div>
                  </div>
                  <div className="border-s border-white/10 px-1.5 min-w-0">
                    <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? 'التصنيف' : 'Tier'}</div>
                    <div dir="ltr" className="text-sm sm:text-base font-black tabular-nums text-white">{pcChampionStat.tier || '—'}</div>
                  </div>
                </div>
              )}

              {/* Raw base stats are LoL PC values. Keep them labeled and avoid
                  presenting them as Wild Rift stats; both games get their own
                  win-rate panel above. */}
              {champDetail && game === 'lol-pc' && (
                <div className="w-full sm:w-auto horus-btn-chamfer bg-black/60 border border-white/10 px-3.5 py-2.5">
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-center">
                    {[
                      { ar: 'الصحة', en: 'Health', v: champDetail.stats.hp },
                      { ar: 'المانا', en: 'Mana', v: champDetail.stats.mp },
                      { ar: 'الهجوم', en: 'AD', v: champDetail.stats.attackdamage },
                      { ar: 'الدرع', en: 'Armor', v: champDetail.stats.armor },
                      { ar: 'السرعة', en: 'Speed', v: champDetail.stats.movespeed },
                      { ar: 'المدى', en: 'Range', v: champDetail.stats.attackrange },
                    ].map((row) => (
                      <div key={row.en} className="min-w-0">
                        <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? row.ar : row.en}</div>
                        <div className="font-display text-xs sm:text-[13px] font-black tabular-nums text-white">
                          {row.v}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {wildRiftChampionBaseStat && game === 'wild-rift' && (
                <div className="w-full sm:w-auto horus-btn-chamfer bg-black/60 border border-white/10 px-3.5 py-2.5">
                  <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-center">
                    {[
                      { ar: 'الصحة', en: 'Health', v: wildRiftChampionBaseStat.hp[0], col: '#34d399' },
                      { ar: 'المانا', en: 'Mana', v: wildRiftChampionBaseStat.mana?.[0] ?? '—', col: '#60a5fa' },
                      { ar: 'الهجوم', en: 'AD', v: wildRiftChampionBaseStat.ad[0], col: '#f87171' },
                      { ar: 'الدرع', en: 'Armor', v: wildRiftChampionBaseStat.armor[0], col: 'var(--amber-hover)' },
                      { ar: 'مقاومة السحر', en: 'MR', v: wildRiftChampionBaseStat.mr[0], col: '#c084fc' },
                      { ar: 'السرعة', en: 'Speed', v: wildRiftChampionBaseStat.ms, col: '#e2e8f0' },
                    ].map((row) => (
                      <div key={row.en} className="min-w-0">
                        <div className="text-[10px] text-zinc-400 truncate">{lang !== 'en' ? row.ar : row.en}</div>
                        <div className="font-display text-xs sm:text-[13px] font-black tabular-nums" style={{ color: row.col }}>{row.v}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10 text-[9px] text-center text-zinc-500">{lang !== 'en' ? 'إحصاءات وايلد ريفت الأساسية · المستوى 1 · الصين' : 'Wild Rift base stats · Level 1 · China'}</div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Clean LoL-Esports-style Sub-Navigation Bar */}
        <div className="border-b" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
          <div className="page-wrap flex flex-wrap items-center gap-4 pt-2">
            {(
              [
                { id: 'kit', ar: 'المهارات والبيلد والمواجهات', en: 'Abilities, Builds & Matchups' },
                { id: 'lore', ar: 'القصة', en: 'Lore' },
              ] as const
            ).map((tab) => {
              const active = champViewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setChampViewTab(tab.id)}
                  className="horus-btn-tab px-2 pb-3 pt-1.5 min-h-11 inline-flex items-center text-xs sm:text-sm font-extrabold whitespace-nowrap cursor-pointer"
                  style={{
                    borderColor: active ? accent : 'transparent',
                    color: active ? accentText : 'var(--text-secondary)',
                  }}
                >
                  {lang !== 'en' ? tab.ar : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className="page-wrap pt-8 space-y-8">
          {/* TAB 1: ABILITIES, BUILDS & MATCHUPS */}
          {champViewTab === 'kit' && (
            <>
              {activeChampionLoreProfile && (
                <section className="riot-panel p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="text-[10px] font-black" style={{ color: accentText }}>{lang !== 'en' ? 'أسلوب القتال' : 'Combat style'}</div>
                    <span className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
                      {lang !== 'en' ? activeChampionLoreProfile.primaryRoleAr : activeChampionLoreProfile.primaryRoleEn}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { key: 'attack', ar: 'هجوم', en: 'Attack' },
                      { key: 'magic', ar: 'سحر', en: 'Magic' },
                      { key: 'defense', ar: 'دفاع', en: 'Defense' },
                      { key: 'difficulty', ar: 'صعوبة', en: 'Difficulty' },
                    ].map((stat) => (
                      <div key={stat.key} className="min-w-0 rounded-xl px-3 py-2.5" style={{ backgroundColor: 'var(--bg-muted)' }}>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? stat.ar : stat.en}</span>
                          <span className="text-xs font-black tabular-nums" style={{ color: 'var(--text-primary)' }}>{activeChamp.info[stat.key as keyof typeof activeChamp.info]}/10</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)' }}>
                          <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(0, Math.min(100, activeChamp.info[stat.key as keyof typeof activeChamp.info] * 10))}%`, backgroundColor: accent }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              <div className="champ-kit-grid grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 Cols: Interactive Abilities + Combos right beneath */}
                <div className="champ-kit-main lg:col-span-7 space-y-6 lg:space-y-0">
                  <div className="champ-kit-panel--abilities riot-panel p-6 space-y-5">
                  <h2 className="text-base font-black" style={{ color: accentText }}>
                    {game === 'wild-rift'
                      ? lang !== 'en'
                        ? 'مهارات وايلد ريفت (السلبية + 1 / 2 / 3 / ألت (4))'
                        : 'Wild Rift Abilities (Passive + 1 / 2 / 3 / 4)'
                      : lang !== 'en'
                        ? 'المهارات (السلبية + Q / W / E / R)'
                        : 'Abilities (Passive + Q / W / E / R)'}
                  </h2>

                  {loadingDetail ? (
                        <div className="py-8 flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{lang !== 'en' ? 'جاري تحميل المهارات...' : 'Loading abilities...'}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-3">
                            {abilitiesList.map((ab, idx) => {
                              const active = selectedAbilityIdx === idx;
                              return (
                                <button
                                  key={ab.key}
                                  onClick={() => {
                                    setSelectedAbilityIdx(idx);
                                  }}
                                  className={`relative p-1 min-h-11 min-w-11 rounded-xl transition-all cursor-pointer ${
                                    active ? 'scale-105 ring-2' : 'opacity-65 hover:opacity-100'
                                  }`}
                                  style={active ? { '--tw-ring-color': accent } as React.CSSProperties : undefined}
                                  aria-label={game === 'wild-rift' && ab.key === '4' && lang !== 'en' ? `ألت (4): ${ab.name}` : `${ab.key}: ${ab.name}`}
                                  title={game === 'wild-rift' && ab.key === '4' && lang !== 'en' ? `ألت (4) — ${ab.name}` : ab.name}
                                >
                                  <img
                                    loading="lazy"
                                    decoding="async"
                                    src={ab.icon}
                                    alt={ab.name}
                                    onError={(event) => {
                                      const image = event.currentTarget;
                                      if (image.src !== ab.fallbackIcon && ab.fallbackIcon) image.src = ab.fallbackIcon;
                                      else image.style.visibility = 'hidden';
                                    }}
                                    className="w-12 h-12 sm:w-14 sm:h-14 horus-icon-bevel object-cover"
                                  />
                                  <span
                                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-[var(--bg-base)] text-[10px] font-display font-bold"
                                    style={{ color: accentText }}
                                  >
                                    {game === 'wild-rift' && ab.key === '4' && lang !== 'en' ? 'ألت' : ab.key}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {activeAbility && (
                            <div className="p-4 sm:p-5 rounded-2xl space-y-2" style={{ backgroundColor: 'var(--bg-muted)' }}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-base sm:text-lg font-extrabold">
                                  <span style={{ color: accentText }}>
                                    {game === 'wild-rift' && activeAbility.key === '4' && lang !== 'en'
                                      ? 'ألت (4)'
                                      : activeAbility.key}
                                  </span>{' '}
                                  — {activeAbility.name}
                                </h3>
                                <div className="text-xs font-display font-bold" style={{ color: 'var(--text-secondary)' }}>
                                  {activeAbility.cd && (
                                    <span>
                                      {lang !== 'en'
                                        ? `التبريد: ${activeAbility.cd === 'Passive' ? 'السلبية' : activeAbility.cd}`
                                        : `CD: ${activeAbility.cd}`}
                                    </span>
                                  )}
                                  {activeAbility.cost && (
                                    <span> • {lang !== 'en' ? 'التكلفة' : 'Cost'}: {activeAbility.cost}</span>
                                  )}
                                </div>
                              </div>
                              {activeAbility.videoUrl && (
                                <AbilityVideo
                                  url={activeAbility.videoUrl}
                                  abilityKey={`${activeChamp.id}-${activeAbility.key}`}
                                  lang={lang}
                                  color={accentText}
                                />
                              )}
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en'
                                  ? (activeAbility.desc || '')
                                      .replace(/([.!?])(?=[\u0600-\u06FF])/g, '$1 ')
                                      .replace(/%(\d+(?:\.\d+)?)/g, '$1%')
                                      .replace(/[ \t]{2,}/g, ' ')
                                  : activeAbility.desc}
                              </p>
                              {(() => {
                                const desc = activeAbility.desc || '';
                                const sentences = splitAbilitySentences(desc);
                                const tags = abilityTags(desc);
                                const terms = detectAbilityTerms(desc);
                                const hints = abilityHints(desc, activeAbility.key);
                                return (
                                  <div className="space-y-3 pt-2">
                                    {tags.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5">
                                        {tags.map((tag) => (
                                          <span
                                            key={tag.id}
                                            className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
                                            style={{ borderColor: `${accent}66`, color: accentText, backgroundColor: `${accent}14` }}
                                          >
                                            {lang === 'en' ? tag.en : tag.ar}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                    {sentences.length > 1 && (
                                      <div>
                                        <div className="text-xs font-extrabold mb-1" style={{ color: accentText }}>
                                          {lang === 'en' ? 'In short' : 'ببساطة'}
                                        </div>
                                        <ul
                                          className="text-xs leading-relaxed space-y-1 list-disc ms-4"
                                          style={{ color: 'var(--text-secondary)' }}
                                        >
                                          {sentences.slice(0, 8).map((s, i) => (
                                            <li key={i}>{s}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                    {terms.length > 0 && (
                                      <div>
                                        <div className="text-xs font-extrabold mb-1" style={{ color: accentText }}>
                                          {lang === 'en'
                                            ? `Terms in this ability (${terms.length})`
                                            : `مصطلحات في المهارة (${terms.length})`}
                                        </div>
                                        <ul className="text-xs leading-relaxed space-y-1" style={{ color: 'var(--text-secondary)' }}>
                                          {terms.map((term) => (
                                            <li key={term.id}>
                                              <span className="font-bold" style={{ color: 'var(--text-primary)' }}>
                                                {abilityTermLabel(term, lang)}:
                                              </span>{' '}
                                              {abilityTermExplain(term, lang)}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                    {hints.length > 0 && (
                                      <div>
                                        <div className="text-xs font-extrabold mb-1" style={{ color: accentText }}>
                                          {lang === 'en' ? 'How to use it' : 'تستخدمها في إيه؟'}
                                        </div>
                                        <ul
                                          className="text-xs leading-relaxed space-y-1 list-disc ms-4"
                                          style={{ color: 'var(--text-secondary)' }}
                                        >
                                          {hints.map((h, i) => (
                                            <li key={i}>{lang === 'en' ? h.en : h.ar}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </>
                      )}
                  </div>

                  {championCombos.length > 0 && (
                    <section className="champ-kit-panel--combos riot-panel p-5 sm:p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Swords className="w-4 h-4" style={{ color: accentText }} />
                          <h2 className="text-base font-black" style={{ color: accentText }}>
                            {lang !== 'en' ? 'الكومبوهات (ترتيب الضربات)' : 'Combos'}
                          </h2>
                        </div>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border"
                          style={{ borderColor: accent, color: accentText }}
                          dir={lang !== 'en' ? 'rtl' : 'ltr'}
                        >
                          {lang !== 'en' ? 'كومبو' : 'COMBO'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {championCombos.map((combo) => {
                          const normalizeAbilityName = (s: string) =>
                            s.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim();
                          const matchAbilitySlot = (stepStr: string) => {
                            const norm = normalizeAbilityName(stepStr);
                            if (!norm) return -1;
                            return abilitiesList.findIndex((ab) => {
                              const abNorm = normalizeAbilityName(ab.name || '');
                              return abNorm && (norm.includes(abNorm) || abNorm.includes(norm));
                            });
                          };

                          const resolvedTokens: {
                            id: string;
                            iconUrl?: string;
                            isAutoAttack: boolean;
                            badge: string;
                            label: string;
                            desc?: string;
                          }[] = [];

                          for (let sIdx = 0; sIdx < combo.steps.length && resolvedTokens.length < 10; sIdx++) {
                            const step = String(combo.steps[sIdx] || '').trim();
                            const directMatches = step.match(
                              /(?:\b(?:Q[123]?|W[123]?|E[123]?|R[123]?|Ult|Passive|P|AA|Auto\s*Attack|Auto|Flash|Ignite|Smite|1|2|3|4)\b|هجمة\s*أساسية|أوتو\s*أتاك|وميض|فلاش|إشعال|سحق)/gi
                            );
                            if (directMatches && directMatches.length > 0) {
                              for (const tok of directMatches) {
                                if (resolvedTokens.length >= 10) break;
                                const up = tok.toUpperCase().trim();
                                let iconUrl: string | undefined;
                                let isAutoAttack = false;
                                let badge = tok;
                                let label = tok;
                                let desc: string | undefined;
                                if (up === 'PASSIVE' || up === 'P') {
                                  iconUrl = abilitiesList[0]?.icon;
                                  badge = 'P';
                                  label = abilitiesList[0]?.name || (lang !== 'en' ? 'السلبية' : 'Passive');
                                  desc = abilitiesList[0]?.desc;
                                } else if (up.startsWith('Q') || up === '1') {
                                  iconUrl = abilitiesList[1]?.icon;
                                  badge = game === 'wild-rift' ? '1' : up;
                                  label = abilitiesList[1]?.name || badge;
                                  desc = abilitiesList[1]?.desc;
                                } else if (up.startsWith('W') || up === '2') {
                                  iconUrl = abilitiesList[2]?.icon;
                                  badge = game === 'wild-rift' ? '2' : up;
                                  label = abilitiesList[2]?.name || badge;
                                  desc = abilitiesList[2]?.desc;
                                } else if (up.startsWith('E') || up === '3') {
                                  iconUrl = abilitiesList[3]?.icon;
                                  badge = game === 'wild-rift' ? '3' : up;
                                  label = abilitiesList[3]?.name || badge;
                                  desc = abilitiesList[3]?.desc;
                                } else if (up.startsWith('R') || up === 'ULT' || up === '4') {
                                  iconUrl = abilitiesList[4]?.icon;
                                  badge = game === 'wild-rift' ? '4' : up;
                                  label = abilitiesList[4]?.name || badge;
                                  desc = abilitiesList[4]?.desc;
                                } else if (up === 'FLASH' || tok === 'وميض' || tok === 'فلاش') {
                                  iconUrl = getSpellIcon('SummonerFlash', liveVersion, game);
                                  badge = lang !== 'en' ? 'وميض' : 'Flash';
                                  label = badge;
                                } else if (up === 'IGNITE' || tok === 'إشعال') {
                                  iconUrl = getSpellIcon('SummonerDot', liveVersion, game);
                                  badge = lang !== 'en' ? 'إشعال' : 'Ignite';
                                  label = badge;
                                } else if (up === 'SMITE' || tok === 'سحق') {
                                  iconUrl = getSpellIcon('SummonerSmite', liveVersion, game);
                                  badge = lang !== 'en' ? 'سحق' : 'Smite';
                                  label = badge;
                                } else {
                                  isAutoAttack = true;
                                  badge = 'AA';
                                  label = lang !== 'en' ? 'هجمة أساسية' : 'Auto Attack';
                                }
                                resolvedTokens.push({ id: `${combo.id}-tok-${resolvedTokens.length}`, iconUrl, isAutoAttack, badge, label, desc });
                              }
                            } else {
                              const slotIdx = matchAbilitySlot(step);
                              if (slotIdx >= 0) {
                                const slotBadges = game === 'wild-rift' ? ['P', '1', '2', '3', '4'] : ['P', 'Q', 'W', 'E', 'R'];
                                resolvedTokens.push({
                                  id: `${combo.id}-tok-${resolvedTokens.length}`,
                                  iconUrl: abilitiesList[slotIdx]?.icon,
                                  isAutoAttack: false,
                                  badge: slotBadges[slotIdx] || abilitiesList[slotIdx]?.key || '?',
                                  label: abilitiesList[slotIdx]?.name || step,
                                  desc: abilitiesList[slotIdx]?.desc,
                                });
                              }
                            }
                          }
                          const tokens = resolvedTokens;

                          return (
                            <article
                              key={combo.id}
                              className="rounded-xl p-4 space-y-3 border"
                              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="text-sm font-bold">{lang !== 'en' ? combo.titleAr : combo.titleEn}</h3>
                                <span
                                  className="text-[10px] font-bold px-2 py-0.5 rounded"
                                  style={{ backgroundColor: 'var(--bg-surface)', color: accentText }}
                                  dir={lang !== 'en' ? 'rtl' : 'ltr'}
                                >
                                  {lang !== 'en' ? 'كومبو' : 'Combo'}
                                </span>
                              </div>

                              {tokens.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 py-1" dir="ltr">
                                  {tokens.map((t, i) => {
                                    const stepTile = (
                                      <div
                                        className="relative w-10 h-10 horus-icon-bevel overflow-hidden flex items-center justify-center shrink-0 shadow-sm cursor-help"
                                        style={{ backgroundColor: 'var(--bg-surface)' }}
                                      >
                                        {t.iconUrl ? (
                                          <img
                                            loading="lazy"
                                            decoding="async"
                                            src={t.iconUrl}
                                            alt={t.label}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : t.isAutoAttack ? (
                                          <Swords className="w-5 h-5 mb-2" style={{ color: accentText }} aria-hidden="true" />
                                        ) : (
                                          <span className="text-[11px] font-black" style={{ color: accentText }}>
                                            {t.badge}
                                          </span>
                                        )}
                                        <span
                                          className="absolute bottom-0 inset-x-0 text-[9px] font-black text-center leading-tight py-[1px]"
                                          style={{ backgroundColor: 'rgba(10,13,18,0.85)', color: '#fff' }}
                                        >
                                          {t.badge}
                                        </span>
                                      </div>
                                    );
                                    return (
                                      <React.Fragment key={t.id}>
                                        {t.iconUrl ? (
                                          <ItemTooltip
                                            game={game}
                                            name={t.label}
                                            nameAr={t.label}
                                            categoryLabel={lang !== 'en' ? `مهارة (${t.badge})` : `Ability (${t.badge})`}
                                            customIconSrc={t.iconUrl}
                                            customNoteAr={t.desc || t.label}
                                            customNoteEn={t.desc || t.label}
                                            lang={lang}
                                          >
                                            {stepTile}
                                          </ItemTooltip>
                                        ) : (
                                          stepTile
                                        )}
                                        {i < tokens.length - 1 && (
                                          <span className="text-xs font-black opacity-50 px-0.5" style={{ color: accentText }}>
                                            →
                                          </span>
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </div>
                              )}

                              {tokens.length === 0 && (
                                <p
                                  className="text-xs leading-relaxed"
                                  dir={combo.steps.every((s) => /^[\x00-\x7F]+$/.test(s)) ? 'ltr' : 'auto'}
                                  style={{ color: 'var(--text-secondary)' }}
                                >
                                  {combo.steps
                                    .map((step) => (game === 'wild-rift' && /^ult(imate)?$/i.test(step.trim()) ? '4' : step))
                                    .join(' → ')}
                                </p>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>

                {/* Right 5 Cols: Matchups & Quick Tips */}
                <div className="champ-kit-rail lg:col-span-5 space-y-5">
                  <div className="riot-panel p-6 space-y-5">
                    <h2 className="text-base font-black" style={{ color: accentText }}>
                      {lang !== 'en' ? 'المواجهات' : 'Counter Matchups'}
                    </h2>

                    {matchups.strongAgainst.length === 0 && matchups.counteredBy.length === 0 ? (
                      <p className="text-xs leading-relaxed p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? 'لا توجد بيانات مواجهات' : 'No matchup data'}
                      </p>
                    ) : (
                      <>
                    {(matchups.reasonAr || matchups.reasonEn) && (
                      <p className="text-xs leading-relaxed p-3 rounded-xl" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? localizeMatchupReason(matchups.reasonAr) : matchups.reasonEn}
                      </p>
                    )}

                    <div className="space-y-2.5">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {lang !== 'en' ? `قوي ضد (${activeChamp.name} يتفوق على):` : `${activeChamp.name} Strong Against:`}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {matchups.strongAgainst.map((cid) => {
                          const wr = matchups.matchupRates?.[cid];
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => openChampById(cid)}
                              className="flex items-center gap-2 px-3 py-1.5 min-h-10 rounded-full text-xs font-bold cursor-pointer hover:opacity-85 transition-opacity"
                              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                            >
                              <img loading="lazy" decoding="async" src={getChampIcon(cid)} alt={champDisplayName(cid)} className="w-6 h-6 rounded-full" />
                              <span>{champDisplayName(cid)}</span>
                              {typeof wr === 'number' && (
                                <span className="text-[10px] font-black text-emerald-400 tabular-nums" dir="ltr">
                                  {wr.toFixed(1)}%
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div className="text-xs font-extrabold text-rose-400">
                        {lang !== 'en' ? `أبطال ${activeChamp.name} بيخسر قدامهم:` : `Countered By:`}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {matchups.counteredBy.map((cid) => {
                          const wr = matchups.matchupRates?.[cid];
                          return (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => openChampById(cid)}
                              className="flex items-center gap-2 px-3 py-1.5 min-h-10 rounded-full text-xs font-bold cursor-pointer hover:opacity-85 transition-opacity"
                              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
                            >
                              <img loading="lazy" decoding="async" src={getChampIcon(cid)} alt={champDisplayName(cid)} className="w-6 h-6 rounded-full" />
                              <span>{champDisplayName(cid)}</span>
                              {typeof wr === 'number' && (
                                <span className="text-[10px] font-black text-rose-400 tabular-nums" dir="ltr">
                                  {wr.toFixed(1)}%
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                      </>
                    )}
                  </div>

                  {(allyTips.length > 0 || enemyTips.length > 0) && (
                    <div className="riot-panel p-6 space-y-4">
                      {allyTips.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-extrabold text-emerald-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{lang !== 'en' ? `نصايح اللعب بـ ${activeChamp.name}` : `Playing As ${activeChamp.name}`}</span>
                          </h3>
                          {(() => {
                            const shown = allyTips
                              .map((tip) => simplifyChampionTip(game === 'wild-rift' ? toWildRiftTerms(tip, lang) : tip, lang));
                            return (
                              <>
                                <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                  {shown.map((tip, i) => (
                                    <li key={i}>• {tip}</li>
                                  ))}
                                </ul>
                                <TermExplanations text={shown.join(' ')} lang={lang} accentText={accentText} />
                              </>
                            );
                          })()}
                        </div>
                      )}
                      {enemyTips.length > 0 && (
                        <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                          <h3 className="text-xs font-extrabold text-rose-400 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>{lang !== 'en' ? `إزاي تلعب ضد ${activeChamp.name}` : `Playing Against ${activeChamp.name}`}</span>
                          </h3>
                          {customVsTips?.length ? (
                            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                              الشرح مبسّط: بنشرحلك أخطر حاجة في مهاراته وإيه اللي تعمله. Q/W/E/R أزرار المهارات في لول بي سي، و1/2/3/4 في وايلد ريفت.
                            </p>
                          ) : null}
                          {(() => {
                            const shown = enemyTips
                              .map((tip) => simplifyChampionTip(game === 'wild-rift' ? toWildRiftTerms(tip, lang) : tip, lang));
                            return (
                              <>
                                <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                                  {shown.map((tip, i) => (
                                    <li key={i}>• {tip}</li>
                                  ))}
                                </ul>
                                <TermExplanations text={shown.join(' ')} lang={lang} accentText={accentText} />
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Build + Full Rune Tree (Mobile-First) */}
              <div className="space-y-4">
                <section className="p-3.5 sm:p-6 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                  {/* Compact Header + Clean Build Variant Tabs */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <h2 className="text-sm sm:text-lg font-black" style={{ color: accentText }}>
                      {formatBuildTabLabel(
                        lang !== 'en'
                          ? currentBuild.labelAr.split(activeChamp.id).join(activeChamp.name)
                          : currentBuild.labelEn,
                        activeChamp.id,
                        selectedBuildIdx,
                        lang
                      )}
                    </h2>
                    {allBuildOptions.length > 1 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {allBuildOptions.map((opt, idx) => {
                          const active = selectedBuildIdx === idx;
                          return (
                            <button
                              key={opt.id}
                              onClick={() => setSelectedBuildIdx(idx)}
                              className="horus-btn-chamfer px-3 py-1.5 min-h-10 inline-flex items-center text-[11px] font-extrabold cursor-pointer"
                              style={{
                                backgroundColor: active ? accent : 'var(--bg-muted)',
                                color: active ? readableTextOn(accent) : 'var(--text-secondary)',
                              }}
                            >
                              {formatBuildTabLabel(lang !== 'en' ? opt.labelAr.split(activeChamp.id).join(activeChamp.name) : opt.labelEn, activeChamp.id, idx, lang)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Single-Row Core Items (smaller icons on mobile so they stay side-by-side) */}
                  <div
                    className={`grid gap-1 sm:gap-2.5 mt-4 ${
                      currentBuild.items.length >= 6
                        ? 'grid-cols-6'
                        : currentBuild.items.length === 5
                        ? 'grid-cols-5'
                        : 'grid-cols-4'
                    }`}
                  >
                    {currentBuild.items.map((it, idx) => {
                      const gold = itemGold(it.id);
                      const displayNameAr = itemDisplayNameAr(it.id, it.nameAr, it.name);
                      return (
                        <ItemTooltip
                          key={idx}
                          game={game}
                          itemId={it.id}
                          name={it.name}
                          nameAr={displayNameAr}
                          itemData={game === 'lol-pc' && it.id ? allItems[it.id] : undefined}
                          wrItemData={game === 'wild-rift' && it.id ? WILD_RIFT_ITEMS_DB[it.id] : undefined}
                          customNoteAr={it.noteAr}
                          customNoteEn={it.noteEn}
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => openItemInItemsPage(it.name, it.id)}
                            className="w-full flex flex-col items-center gap-1 cursor-pointer group"
                          >
                            <span className="relative">
                              {getItemIcon(it.id, liveVersion) ? (
                                <img
                                  loading="lazy"
                                  decoding="async"
                                  src={getItemIcon(it.id, liveVersion)!}
                                  alt={it.name}
                                  className="w-9 h-9 sm:w-12 sm:h-12 horus-icon-bevel object-cover transition-transform group-hover:scale-105"
                                  style={{ backgroundColor: 'var(--bg-muted)' }}
                                />
                              ) : (
                                <span
                                  className="w-9 h-9 sm:w-12 sm:h-12 rounded-md flex items-center justify-center text-[9px] font-bold"
                                  style={{ backgroundColor: 'var(--bg-muted)', border: '1px solid var(--border-subtle)' }}
                                >
                                  {it.name.slice(0, 2)}
                                </span>
                              )}
                              <span
                                className="absolute -top-1 -start-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full text-[8px] sm:text-[9px] font-black flex items-center justify-center tabular-nums"
                                style={{ backgroundColor: 'var(--bg-surface)', color: accentText, border: '1px solid var(--border-subtle)' }}
                              >
                                {idx + 1}
                              </span>
                            </span>
                            <span className="text-[9px] sm:text-[11px] font-medium leading-tight text-center line-clamp-2 w-full">
                              {lang !== 'en' ? displayNameAr : it.name}
                            </span>
                            {gold > 0 && (
                              <span dir="ltr" className="text-[8px] sm:text-[10px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                {gold.toLocaleString('en-US')}
                              </span>
                            )}
                          </button>
                        </ItemTooltip>
                      );
                    })}
                  </div>

                  {/* Compact Loadout Row: Boots, Boot Upgrade, Spells, Skill Icons */}
                  <div
                    className={`grid grid-cols-2 gap-3 mt-4 pt-4 border-t items-start ${
                      2 + (game === 'wild-rift' && currentBootEnchant ? 1 : 0) + ('skillPriority' in currentBuild && currentBuild.skillPriority ? 1 : 0) >= 4
                        ? 'sm:grid-cols-4'
                        : 2 + (game === 'wild-rift' && currentBootEnchant ? 1 : 0) + ('skillPriority' in currentBuild && currentBuild.skillPriority ? 1 : 0) === 3
                        ? 'sm:grid-cols-3'
                        : 'sm:grid-cols-2'
                    }`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? 'الحذاء' : 'Boots'}
                      </div>
                      {currentBoots ? (
                        <ItemTooltip
                          game={game}
                          itemId={currentBoots.id}
                          name={currentBoots.name}
                          nameAr={itemDisplayNameAr(currentBoots.id, currentBoots.nameAr, currentBoots.name)}
                          itemData={game === 'lol-pc' && currentBoots.id ? allItems[currentBoots.id] : undefined}
                          wrItemData={game === 'wild-rift' && currentBoots.id ? WILD_RIFT_ITEMS_DB[currentBoots.id] : undefined}
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => openItemInItemsPage(currentBoots.name, currentBoots.id)}
                            className="flex items-center gap-1.5 cursor-pointer text-start"
                          >
                            {getItemIcon(currentBoots.id, liveVersion) && (
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getItemIcon(currentBoots.id, liveVersion)!}
                                alt=""
                                className="w-6 h-6 horus-icon-bevel shrink-0 object-cover"
                              />
                            )}
                            <span className="text-[11px] font-medium line-clamp-1">
                              {lang !== 'en' ? itemDisplayNameAr(currentBoots.id, currentBoots.nameAr, currentBoots.name) : currentBoots.name}
                            </span>
                          </button>
                        </ItemTooltip>
                      ) : (
                        <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en' ? 'بدون حذاء' : 'No Boots'}
                        </span>
                      )}
                    </div>

                    {game === 'wild-rift' && currentBootEnchant && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en' ? 'ترقية الحذاء' : 'Boot Upgrade'}
                        </div>
                        <ItemTooltip
                          game="wild-rift"
                          itemId={currentBootEnchant.id}
                          name={currentBootEnchant.name}
                          nameAr={itemDisplayNameAr(currentBootEnchant.id, currentBootEnchant.nameAr, currentBootEnchant.name)}
                          wrItemData={WILD_RIFT_ITEMS_DB[currentBootEnchant.id]}
                          customNoteAr="ترقية الحذاء للمستوى الثالث في وايلد ريفت"
                          customNoteEn="Tier 3 Boot Upgrade in Wild Rift"
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => openItemInItemsPage(currentBootEnchant.name, currentBootEnchant.id)}
                            className="flex items-center gap-1.5 cursor-pointer text-start"
                          >
                            {getItemIcon(currentBootEnchant.id, liveVersion) && (
                              <img
                                loading="lazy"
                                decoding="async"
                                src={getItemIcon(currentBootEnchant.id, liveVersion)!}
                                alt=""
                                className="w-6 h-6 horus-icon-bevel shrink-0 object-cover"
                              />
                            )}
                            <span className="text-[11px] font-medium line-clamp-1">
                              {lang !== 'en' ? itemDisplayNameAr(currentBootEnchant.id, currentBootEnchant.nameAr, currentBootEnchant.name) : currentBootEnchant.name}
                            </span>
                          </button>
                        </ItemTooltip>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? 'التعاويذ' : 'Spells'}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {currentBuild.spells.map((spKey) => {
                          const spInfo = SUMMONER_SPELLS_INFO[spKey];
                          return (
                            <ItemTooltip
                              key={spKey}
                              game={game}
                              name={spInfo?.nameEn || spKey.replace('Summoner', '')}
                              nameAr={spInfo?.nameAr}
                              customNoteAr={spInfo?.descAr}
                              customNoteEn={spInfo?.descEn}
                              lang={lang}
                            >
                              <div className="flex items-center gap-1 cursor-help">
                                <img
                                  loading="lazy"
                                  decoding="async"
                                  src={getSpellIcon(spKey, liveVersion, game)}
                                  alt=""
                                  className="w-6 h-6 horus-icon-bevel shrink-0 object-cover"
                                />
                                <span className="text-[11px] font-medium">
                                  {lang !== 'en' ? spInfo?.nameAr : spInfo?.nameEn}
                                </span>
                              </div>
                            </ItemTooltip>
                          );
                        })}
                      </div>
                    </div>

                    {'skillPriority' in currentBuild && currentBuild.skillPriority && (
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
                          {lang !== 'en' ? 'أولوية المهارات' : 'Skill Priority'}
                        </div>
                        {renderSkillPriorityIcons(currentBuild.skillPriority, abilitiesList)}
                      </div>
                    )}
                  </div>
                </section>

                {/* Runes: Wild Rift has its own rune set, so it gets a flat
                    list instead of the LoL PC rune tree. */}
                {game === 'wild-rift' ? (() => {
                  const getWildRiftPath = (runeName: string) => WILD_RIFT_RUNE_PATHS.find((path) =>
                    !path.isKeystonePath && path.slots.some((slot) =>
                      slot.runes.some((candidate) => wrRuneMatchKey(candidate) === wrRuneMatchKey(runeName))
                    )
                  );
                  const runePaths = currentRunes.map((runeName) => ({ runeName, path: getWildRiftPath(runeName) }));
                  const pathCounts = new Map<string, number>();
                  runePaths.forEach(({ path }) => {
                    if (path) pathCounts.set(path.id, (pathCounts.get(path.id) || 0) + 1);
                  });
                  const primaryPath = WILD_RIFT_RUNE_PATHS.find((path) => path.id === [...pathCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]);
                  const secondaryPath = WILD_RIFT_RUNE_PATHS.find((path) =>
                    !path.isKeystonePath && path.id !== primaryPath?.id && runePaths.some((rune) => rune.path?.id === path.id)
                  );
                  const pathRunes = (pathId?: string) => runePaths.filter((rune) => rune.path?.id === pathId).map((rune) => rune.runeName);
                  const selectedPrimary = pathRunes(primaryPath?.id);
                  const selectedSecondary = pathRunes(secondaryPath?.id);
                  const renderPathCard = (path: typeof primaryPath, selectedRunes: string[], kind: 'primary' | 'secondary') => {
                    if (!path) return null;
                    const color = path.color;
                    const expanded = kind === 'primary' ? expandedWildRiftPrimary : expandedWildRiftSecondary;
                    const setExpanded = kind === 'primary' ? setExpandedWildRiftPrimary : setExpandedWildRiftSecondary;
                    return (
                      <div
                        key={path.id}
                        className="rounded-2xl p-3 sm:p-4 border space-y-3 min-w-0"
                        style={{ background: 'var(--bg-muted)', borderColor: `${color}55` }}
                      >
                        <button type="button" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded} className="w-full flex items-center justify-between gap-2.5 pb-2 border-b text-start cursor-pointer" style={{ borderColor: `${color}33` }}>
                          <span className="flex items-center gap-2.5 min-w-0">
                            {path.icon && <img src={path.icon} alt="" className="w-8 h-8 object-contain shrink-0" />}
                            <span className="min-w-0">
                              <span className="block text-xs sm:text-sm font-black" style={{ color }}>{lang !== 'en' ? path.nameAr : path.nameEn}<span className="ms-1.5 text-[10px] opacity-75">{lang !== 'en' ? (kind === 'primary' ? 'أساسي' : 'ثانوي') : kind}</span></span>
                              <span className="block text-[10px] leading-5 truncate" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? path.descAr : path.descEn}</span>
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0">
                            {!expanded && selectedRunes.map((rune) => getWrRuneIcon(rune) ? <img key={rune} src={getWrRuneIcon(rune)} alt="" className="w-6 h-6 rounded-full object-cover border" style={{ borderColor: color }} /> : null)}
                            <ChevronDown className={expanded ? 'w-4 h-4 rotate-180 transition-transform' : 'w-4 h-4 transition-transform'} style={{ color }} />
                          </span>
                        </button>
                        {expanded ? (
                          <div className="relative ps-5 space-y-2.5 pt-1">
                            <span aria-hidden className="absolute top-3 bottom-3 start-2 w-0.5 rounded-full" style={{ background: `linear-gradient(180deg, ${color}88, ${color}22)` }} />
                            {selectedRunes.map((runeName) => {
                              const icon = getWrRuneIcon(runeName);
                              return (
                                <ItemTooltip key={runeName} game={game} name={runeName} nameAr={getWrRuneNameAr(runeName)} customNoteAr={getWrRuneDesc(runeName, 'ar')} customNoteEn={getWrRuneDesc(runeName, 'en')} customIconSrc={icon} categoryLabel={lang !== 'en' ? 'رونة وايلد ريفت' : 'Wild Rift Rune'} lang={lang}>
                                  <div className="relative flex items-center gap-3 p-2 rounded-xl border cursor-help transition-colors hover:border-white/25" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                                    {icon && <span className="w-8 h-8 horus-icon-hex p-[1.5px] shrink-0 flex items-center justify-center" style={{ backgroundColor: `${color}99` }}><img loading="lazy" decoding="async" src={icon} alt="" className="w-full h-full horus-icon-hex object-cover" style={{ backgroundColor: 'var(--bg-surface)' }} /></span>}
                                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{lang !== 'en' ? getWrRuneNameAr(runeName) : runeName}</span>
                                  </div>
                                </ItemTooltip>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 ps-1">
                            {selectedRunes.map((rune) => {
                              const icon = getWrRuneIcon(rune);
                              return icon ? <img key={rune} src={icon} alt={lang !== 'en' ? getWrRuneNameAr(rune) : rune} title={lang !== 'en' ? getWrRuneNameAr(rune) : rune} className="w-6 h-6 rounded-full object-cover border" style={{ borderColor: color, backgroundColor: 'var(--bg-surface)' }} /> : null;
                            })}
                            <span className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>{getSubRuneCountLabel(selectedRunes.length, lang)}</span>
                          </div>
                        )}
                      </div>
                    );
                  };

                  return (
                    <section className="p-3.5 sm:p-5 rounded-2xl border space-y-4 overflow-visible relative z-20" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}><h2 className="text-sm sm:text-base font-black flex items-center gap-2" style={{ color: accentText }}><Sparkles className="w-4 h-4" />{lang !== 'en' ? 'شجرة رونز وايلد ريفت' : 'Wild Rift Rune Tree'}</h2><span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>{lang !== 'en' ? 'المفتاح والمساران الأساسي والثانوي' : 'Keystone, primary and secondary paths'}</span></div>

                      {currentBuild.keystone && (
                        <ItemTooltip
                          game={game}
                          name={currentBuild.keystone}
                          nameAr={getWrRuneNameAr(currentBuild.keystone)}
                          customNoteAr={getWrRuneDesc(currentBuild.keystone, 'ar')}
                          customNoteEn={getWrRuneDesc(currentBuild.keystone, 'en')}
                          customIconSrc={getWrRuneIcon(currentBuild.keystone)}
                          categoryLabel={lang !== 'en' ? 'رونة أساسية (Keystone)' : 'Keystone'}
                          lang={lang}
                        >
                          <div className="flex items-center gap-3 p-3 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: `${accent}88` }}>
                            {getWrRuneIcon(currentBuild.keystone) && <img loading="lazy" decoding="async" src={getWrRuneIcon(currentBuild.keystone)} alt="" className="w-10 h-10 sm:w-12 sm:h-12 object-contain shrink-0" />}
                            <div className="min-w-0">
                              <div className="text-[10px] font-black uppercase tracking-wide" style={{ color: accent }}>{lang !== 'en' ? 'المفتاح' : 'Keystone'}</div>
                              <div className="text-xs sm:text-sm font-black" style={{ color: 'var(--text-primary)' }}>{lang !== 'en' ? getWrRuneNameAr(currentBuild.keystone) : currentBuild.keystone}</div>
                            </div>
                          </div>
                        </ItemTooltip>
                      )}

                      <div className={`grid grid-cols-1 ${primaryPath && secondaryPath ? 'lg:grid-cols-2' : ''} gap-3.5 items-start`}>
                        {renderPathCard(primaryPath, selectedPrimary, 'primary')}
                        {renderPathCard(secondaryPath, selectedSecondary, 'secondary')}
                        {!primaryPath && currentRunes.length > 0 && (
                          <div className="lg:col-span-2 flex flex-wrap gap-2">
                            {currentRunes.map((rune) => <span key={rune} className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-bold" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>{getWrRuneIcon(rune) && <img src={getWrRuneIcon(rune)} alt="" className="w-4 h-4 object-contain" />}{lang !== 'en' ? getWrRuneNameAr(rune) : rune}</span>)}
                          </div>
                        )}
                      </div>
                    </section>
                  );
                })() : (() => {
                  const primaryRunesList = currentRunes.slice(0, 3);
                  const secondaryRunesList = currentRunes.slice(3);
                  const primaryTree =
                    getRuneTreeInfo(currentBuild.keystone) ||
                    (primaryRunesList[0] ? getRuneTreeInfo(primaryRunesList[0]) : undefined);
                  const secondaryTree =
                    secondaryRunesList[0] ? getRuneTreeInfo(secondaryRunesList[0]) : undefined;
                  const pColor = primaryTree?.color || accent;
                  const sColor = secondaryTree?.color || accent;

                  return (
                    <section
                      className="p-3.5 sm:p-5 rounded-2xl border space-y-4 overflow-visible relative z-20"
                      style={{
                        background: `linear-gradient(180deg, color-mix(in srgb, var(--bg-muted) 65%, var(--bg-surface)) 0%, var(--bg-surface) 100%)`,
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                        <h2 className="text-sm sm:text-base font-black flex items-center gap-2" style={{ color: accentText }}>
                          <Sparkles className="w-4 h-4" />
                          <span>{lang !== 'en' ? 'شجرة الرونز' : 'Rune Tree'}</span>
                        </h2>
                        {primaryTree && (
                          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold">
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border"
                              style={{ borderColor: `${pColor}55`, color: pColor, backgroundColor: `${pColor}14` }}
                            >
                              {primaryTree.icon && <img src={primaryTree.icon} alt="" className="w-3.5 h-3.5 object-contain" />}
                              <span>{lang !== 'en' ? primaryTree.nameAr : primaryTree.nameEn}</span>
                            </span>
                            {secondaryTree && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border"
                                style={{ borderColor: `${sColor}55`, color: sColor, backgroundColor: `${sColor}14` }}
                              >
                                {secondaryTree.icon && <img src={secondaryTree.icon} alt="" className="w-3.5 h-3.5 object-contain" />}
                                <span>{lang !== 'en' ? secondaryTree.nameAr : secondaryTree.nameEn}</span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {/* Primary Path Tree */}
                        <div
                          className="rounded-2xl p-3.5 sm:p-4 border space-y-3"
                          style={{
                            background: 'var(--bg-muted)',
                            borderColor: `${pColor}40`,
                          }}
                        >
                          {/* Glowing Keystone Socket */}
                          <ItemTooltip
                            game={game}
                            name={currentBuild.keystone}
                            nameAr={getRuneNameAr(currentBuild.keystone)}
                            customNoteAr={getRuneDesc(currentBuild.keystone, 'ar')}
                            customNoteEn={getRuneDesc(currentBuild.keystone, 'en')}
                            customIconSrc={getRuneIcon(currentBuild.keystone)}
                            categoryLabel={lang !== 'en' ? 'رونة أساسية (Keystone)' : 'Keystone'}
                            lang={lang}
                          >
                            <div
                              className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl border cursor-help transition-colors hover:border-opacity-80"
                              style={{ backgroundColor: 'var(--bg-muted)', borderColor: `${pColor}60` }}
                            >
                              {getRuneIcon(currentBuild.keystone) && (
                                <span
                                  className="relative w-12 h-12 sm:w-14 sm:h-14 horus-icon-hex p-[2px] shrink-0 flex items-center justify-center"
                                  style={{
                                    background: `linear-gradient(135deg, ${pColor}, #ffffff55, ${pColor})`,
                                  }}
                                >
                                  <img
                                    loading="lazy"
                                    decoding="async"
                                    src={getRuneIcon(currentBuild.keystone)!}
                                    alt={currentBuild.keystone}
                                    className="w-full h-full horus-icon-hex object-cover"
                                    style={{ backgroundColor: 'var(--bg-surface)' }}
                                  />
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: pColor }}>
                                  {lang !== 'en' ? 'الرونة الأساسية' : 'Keystone'}
                                </div>
                                <div className="text-xs sm:text-sm font-black truncate" style={{ color: 'var(--text-primary)' }}>
                                  {lang !== 'en' ? getRuneNameAr(currentBuild.keystone) : currentBuild.keystone}
                                </div>
                                {getRuneDesc(currentBuild.keystone, lang) && (
                                  <div className="text-[10px] line-clamp-1 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                                    {getRuneDesc(currentBuild.keystone, lang)}
                                  </div>
                                )}
                              </div>
                            </div>
                          </ItemTooltip>

                          {/* Primary Tree Emblem Toggle */}
                          {primaryRunesList.length > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => setExpandedPrimaryRunes((prev) => !prev)}
                                className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all"
                                style={{
                                  backgroundColor: expandedPrimaryRunes ? `${pColor}1c` : 'var(--bg-muted)',
                                  borderColor: expandedPrimaryRunes ? `${pColor}75` : 'var(--border-subtle)',
                                }}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {primaryTree?.icon && (
                                    <span
                                      className="w-10 h-10 horus-icon-hex flex items-center justify-center shrink-0 p-[2px]"
                                      style={{
                                        background: `linear-gradient(135deg, ${pColor}, ${pColor}66)`,
                                      }}
                                    >
                                      <span className="w-full h-full horus-icon-hex flex items-center justify-center p-1.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
                                        <img
                                          src={primaryTree.icon}
                                          alt={primaryTree.nameEn}
                                          className="w-full h-full object-contain"
                                        />
                                      </span>
                                    </span>
                                  )}
                                  <div className="text-start min-w-0">
                                    <div className="text-xs font-black truncate" style={{ color: pColor }}>
                                      {primaryTree
                                        ? lang !== 'en'
                                          ? primaryTree.nameAr
                                          : primaryTree.nameEn
                                        : lang !== 'en'
                                        ? 'المسار الأساسي'
                                        : 'Primary Tree'}
                                    </div>
                                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                      {getSubRuneCountLabel(primaryRunesList.length, lang)}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {!expandedPrimaryRunes && (
                                    <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
                                      {primaryRunesList.map((rn) => {
                                        const ic = getRuneIcon(rn);
                                        return ic ? (
                                          <img
                                            key={rn}
                                            src={ic}
                                            alt={rn}
                                            className="w-6 h-6 rounded-full object-cover border"
                                            style={{ borderColor: pColor, backgroundColor: 'var(--bg-surface)' }}
                                          />
                                        ) : null;
                                      })}
                                    </div>
                                  )}
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-300 ${expandedPrimaryRunes ? 'rotate-180' : ''}`}
                                    style={{ color: pColor }}
                                  />
                                </div>
                              </button>

                              {/* Collapsible Primary Circular Rune Nodes */}
                              <div
                                className={`grid transition-all duration-300 ease-out ${
                                  expandedPrimaryRunes ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                }`}
                              >
                                <div className="overflow-hidden">
                                  <div className="relative ps-5 space-y-2.5 pt-1">
                                    <span
                                      aria-hidden
                                      className="absolute top-3 bottom-3 start-2 w-0.5 rounded-full"
                                      style={{ background: `linear-gradient(180deg, ${pColor}88, ${pColor}22)` }}
                                    />
                                    {primaryRunesList.map((runeName) => {
                                      const rIcon = getRuneIcon(runeName);
                                      return (
                                        <ItemTooltip
                                          key={runeName}
                                          game={game}
                                          name={runeName}
                                          nameAr={getRuneNameAr(runeName)}
                                          customNoteAr={getRuneDesc(runeName, 'ar')}
                                          customNoteEn={getRuneDesc(runeName, 'en')}
                                          customIconSrc={rIcon}
                                          categoryLabel={lang !== 'en' ? 'رونة أساسية' : 'Primary Rune'}
                                          lang={lang}
                                        >
                                          <div className="relative flex items-center gap-3 p-2 rounded-xl border cursor-help transition-colors hover:border-white/25"
                                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                                          >
                                            {rIcon && (
                                              <span
                                                className="w-8 h-8 horus-icon-hex p-[1.5px] shrink-0 flex items-center justify-center"
                                                style={{ backgroundColor: `${pColor}99` }}
                                              >
                                                <img
                                                  loading="lazy"
                                                  decoding="async"
                                                  src={rIcon}
                                                  alt={runeName}
                                                  className="w-full h-full horus-icon-hex object-cover"
                                                  style={{ backgroundColor: 'var(--bg-surface)' }}
                                                />
                                              </span>
                                            )}
                                            <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                                              {lang !== 'en' ? getRuneNameAr(runeName) : runeName}
                                            </span>
                                          </div>
                                        </ItemTooltip>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        {/* Secondary Path Tree */}
                        <div
                          className="rounded-2xl p-3.5 sm:p-4 border space-y-3"
                          style={{
                            background: 'var(--bg-muted)',
                            borderColor: `${sColor}40`,
                          }}
                        >
                          {secondaryRunesList.length > 0 ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setExpandedSecondaryRunes((prev) => !prev)}
                                className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all"
                                style={{
                                  backgroundColor: expandedSecondaryRunes ? `${sColor}1c` : 'var(--bg-muted)',
                                  borderColor: expandedSecondaryRunes ? `${sColor}75` : 'var(--border-subtle)',
                                }}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {secondaryTree?.icon && (
                                    <span
                                      className="w-10 h-10 horus-icon-hex flex items-center justify-center shrink-0 p-[2px]"
                                      style={{
                                        background: `linear-gradient(135deg, ${sColor}, ${sColor}66)`,
                                      }}
                                    >
                                      <span className="w-full h-full horus-icon-hex flex items-center justify-center p-1.5" style={{ backgroundColor: 'var(--bg-surface)' }}>
                                        <img
                                          src={secondaryTree.icon}
                                          alt={secondaryTree.nameEn}
                                          className="w-full h-full object-contain"
                                        />
                                      </span>
                                    </span>
                                  )}
                                  <div className="text-start min-w-0">
                                    <div className="text-xs font-black truncate" style={{ color: sColor }}>
                                      {secondaryTree
                                        ? lang !== 'en'
                                          ? `${secondaryTree.nameAr} (ثانوي)`
                                          : `${secondaryTree.nameEn} (Secondary)`
                                        : lang !== 'en'
                                        ? 'المسار الثانوي'
                                        : 'Secondary Tree'}
                                    </div>
                                    <div className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                      {getSubRuneCountLabel(secondaryRunesList.length, lang)}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {!expandedSecondaryRunes && (
                                    <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
                                      {secondaryRunesList.map((rn) => {
                                        const ic = getRuneIcon(rn);
                                        return ic ? (
                                          <img
                                            key={rn}
                                            src={ic}
                                            alt={rn}
                                            className="w-6 h-6 rounded-full object-cover border"
                                            style={{ borderColor: sColor, backgroundColor: 'var(--bg-surface)' }}
                                          />
                                        ) : null;
                                      })}
                                    </div>
                                  )}
                                  <ChevronDown
                                    className={`w-4 h-4 transition-transform duration-300 ${expandedSecondaryRunes ? 'rotate-180' : ''}`}
                                    style={{ color: sColor }}
                                  />
                                </div>
                              </button>

                              {/* Collapsible Secondary Circular Rune Nodes */}
                              <div
                                className={`grid transition-all duration-300 ease-out ${
                                  expandedSecondaryRunes ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                                }`}
                              >
                                <div className="overflow-hidden">
                                  <div className="relative ps-5 space-y-2.5 pt-1">
                                    <span
                                      aria-hidden
                                      className="absolute top-3 bottom-3 start-2 w-0.5 rounded-full"
                                      style={{ background: `linear-gradient(180deg, ${sColor}88, ${sColor}22)` }}
                                    />
                                    {secondaryRunesList.map((runeName) => {
                                      const rIcon = getRuneIcon(runeName);
                                      return (
                                        <ItemTooltip
                                          key={runeName}
                                          game={game}
                                          name={runeName}
                                          nameAr={getRuneNameAr(runeName)}
                                          customNoteAr={getRuneDesc(runeName, 'ar')}
                                          customNoteEn={getRuneDesc(runeName, 'en')}
                                          customIconSrc={rIcon}
                                          categoryLabel={lang !== 'en' ? 'رونة ثانوية' : 'Secondary Rune'}
                                          lang={lang}
                                        >
                                          <div className="relative flex items-center gap-3 p-2 rounded-xl border cursor-help transition-colors hover:border-white/25"
                                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                                          >
                                            {rIcon && (
                                              <span
                                                className="w-8 h-8 horus-icon-hex p-[1.5px] shrink-0 flex items-center justify-center"
                                                style={{ backgroundColor: `${sColor}99` }}
                                              >
                                                <img
                                                  loading="lazy"
                                                  decoding="async"
                                                  src={rIcon}
                                                  alt={runeName}
                                                  className="w-full h-full horus-icon-hex object-cover"
                                                  style={{ backgroundColor: 'var(--bg-surface)' }}
                                                />
                                              </span>
                                            )}
                                            <span className="text-xs font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                                              {lang !== 'en' ? getRuneNameAr(runeName) : runeName}
                                            </span>
                                          </div>
                                        </ItemTooltip>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            </>
                          ) : (
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? 'اضغط على أي رونة لعرض شرحها الكامل.' : 'Tap any rune to view its full effect.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                })()}
                {game === 'lol-pc' && currentShards.length >= 3 && (
                  <div className="grid grid-cols-3 gap-2.5" aria-label={lang !== 'en' ? 'شظايا الإحصاءات' : 'Stat shards'}>
                    {currentShards.slice(0, 3).map((shard, index) => (
                      <div
                        key={`${index}-${shard}`}
                        className="min-w-0 rounded-xl border px-2.5 py-2.5 text-center"
                        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                      >
                        <div className="text-[10px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                          {getStatShardLabel(index, lang)}
                        </div>
                        <div className="mt-1 text-[11px] sm:text-xs font-extrabold leading-snug" style={{ color: accentText }}>
                          {getStatShardName(shard, lang)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Champion Specific Pro Tricks (All Champions — LoL PC & Wild Rift) */}
              {(() => {
                const champRegex = new RegExp(
                  `\\b(?:${activeChamp.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}|${activeChamp.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`,
                  'i'
                );
                const directCurated = tricks.filter(
                  (t) =>
                    !isComboTrick(t) &&
                    t.game === game &&
                    (t.subject.toLowerCase() === activeChamp.id.toLowerCase() ||
                      t.subject.toLowerCase() === activeChamp.name.toLowerCase()),
                );
                const challengerMentioned = tricks.filter((t) => {
                  if (isComboTrick(t) || t.game !== game) return false;
                  if (
                    t.subject.toLowerCase() === activeChamp.id.toLowerCase() ||
                    t.subject.toLowerCase() === activeChamp.name.toLowerCase()
                  ) {
                    return false;
                  }
                  if (t.champNotes && (t.champNotes[activeChamp.id] || t.champNotes[activeChamp.name])) {
                    return true;
                  }
                  const blob = [t.titleAr, t.titleEn, t.proNoteAr, t.proNoteEn, ...t.stepsAr, ...t.stepsEn].join(' ');
                  return champRegex.test(blob);
                });
                const matchedCurated = [...directCurated, ...challengerMentioned];
                const spellSlotTokens = game === 'wild-rift' ? ['1', '2', '3', '4'] : ['Q', 'W', 'E', 'R'];
                const generatedTricks =
                  directCurated.length > 0
                    ? []
                    : getChampionTricks(
                        activeChamp.id,
                        activeChamp.tags || [],
                        game === 'wild-rift' ? 'Passive' : 'P',
                        spellSlotTokens,
                        game,
                        lang,
                      );

                return (
                  <section className="riot-panel p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-black flex items-center gap-2" style={{ color: accentText }}>
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {lang !== 'en'
                            ? `تريكات ونصايح ${activeChamp.name}`
                            : `${activeChamp.name} Pro Tricks & Tips`}
                        </span>
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {matchedCurated.map((t) => (
                        <article
                          key={t.id}
                          className="rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3"
                          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold" style={{ color: accentText }}>
                                {lang !== 'en' ? t.categoryAr : t.categoryEn}
                              </span>
                              <span style={{ color: 'var(--text-secondary)' }}>
                                {lang !== 'en' ? t.difficulty : t.difficultyEn}
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                              {lang !== 'en' ? t.titleAr : t.titleEn}
                            </h3>
                            <ul className="space-y-2 text-[13px] sm:text-sm leading-7">
                              {(lang !== 'en' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                                <li key={idx} className="flex gap-2 items-start">
                                  <span className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                                  <span className="min-w-0 flex-1" style={{ color: 'var(--text-primary)' }}>
                                    {renderTextWithChampLinks(st, t, abilitiesList)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div
                            className="rounded-lg px-3 py-2 text-xs leading-relaxed border"
                            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                          >
                            <span className="font-bold" style={{ color: 'var(--gold-text)' }}>
                              {lang !== 'en' ? 'الخلاصة: ' : 'Summary: '}
                            </span>
                            <span style={{ color: 'var(--text-primary)' }}>
                              {renderTextWithChampLinks(lang !== 'en' ? t.proNoteAr : t.proNoteEn, t, abilitiesList)}
                            </span>
                          </div>
                        </article>
                      ))}

                      {generatedTricks.map((gt, idx) => (
                        <article
                          key={`${activeChamp.id}-gen-trick-${idx}`}
                          className="md:col-span-2 rounded-xl border p-4 sm:p-5 space-y-3"
                          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold" style={{ color: accentText }}>
                              {activeChamp.name}
                            </span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {lang !== 'en' ? gt.level : gt.levelEn}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>
                            {lang !== 'en' ? gt.titleAr : gt.titleEn}
                          </h3>
                          <ul className="space-y-2 text-[13px] sm:text-sm leading-7">
                            {(lang !== 'en' ? gt.tipsAr : gt.tipsEn).map((tipLine, tIdx) => (
                              <li key={tIdx} className="flex gap-2 items-start">
                                <span className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                                <span className="min-w-0 flex-1" style={{ color: 'var(--text-primary)' }}>
                                  {renderTextWithChampLinks(tipLine, undefined, abilitiesList)}
                                </span>
                              </li>
                            ))}
                          </ul>
                          <div
                            className="rounded-lg px-3 py-2 text-xs leading-relaxed border"
                            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                          >
                            <span className="font-bold" style={{ color: 'var(--gold-text)' }}>
                              {lang !== 'en' ? 'الخلاصة: ' : 'Summary: '}
                            </span>
                            <span style={{ color: 'var(--text-primary)' }}>
                              {renderTextWithChampLinks(lang !== 'en' ? gt.summaryAr : gt.summaryEn, undefined, abilitiesList)}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })()}
              <section id="champ-video-section" className="riot-panel p-5 sm:p-6 space-y-4 scroll-mt-24">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-black flex items-center gap-2" style={{ color: accentText }}>
                    <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />
                    {lang !== 'en' ? `شرح مهارات ${activeChamp.name}` : `${activeChamp.name} Ability Guides`}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: lang !== 'en' ? 'بحث عن شرح عربي' : 'Search Arabic guides', query: `شرح ${activeChamp.name} ${game === 'wild-rift' ? 'وايلد ريفت' : 'ليج اوف ليجيندز'}` },
                      { label: lang !== 'en' ? 'بحث عن شرح إنجليزي' : 'Search English guides', query: `${activeChamp.name} ${game === 'wild-rift' ? 'Wild Rift' : 'League of Legends'} champion guide` },
                    ].map((search) => (
                      <a key={search.label} href={`https://www.youtube.com/results?search_query=${encodeURIComponent(search.query)}`} target="_blank" rel="noreferrer" className="px-3.5 py-2 min-h-10 rounded-full text-xs font-bold inline-flex items-center gap-1.5" style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}>
                        <BrandMark brand="youtube" className="w-4 h-4 shrink-0" />{search.label}
                      </a>
                    ))}
                  </div>
                </div>
                {game !== 'wild-rift' && CHAMPION_VIDEOS[activeChamp.id] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {CHAMPION_VIDEOS[activeChamp.id].ar && (
                      <LazyYouTubePlayer key={`${activeChamp.id}-ar`} videoId={CHAMPION_VIDEOS[activeChamp.id].ar!.videoId} title={lang !== 'en' ? CHAMPION_VIDEOS[activeChamp.id].ar!.titleAr : CHAMPION_VIDEOS[activeChamp.id].ar!.titleEn} badgeText={lang !== 'en' ? 'شرح عربي' : 'Arabic guide'} accentColor={accent} accentTextColor={accentText} lang={lang} />
                    )}
                    {CHAMPION_VIDEOS[activeChamp.id].en && (
                      <LazyYouTubePlayer key={`${activeChamp.id}-en`} videoId={CHAMPION_VIDEOS[activeChamp.id].en!.videoId} title={lang !== 'en' ? CHAMPION_VIDEOS[activeChamp.id].en!.titleAr : CHAMPION_VIDEOS[activeChamp.id].en!.titleEn} badgeText={lang !== 'en' ? 'شرح إنجليزي' : 'English guide'} accentColor="#0284c7" accentTextColor="var(--game-wr-text)" lang={lang} />
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => navigateRoute(`/lore/${getChampionLoreProfile(activeChamp.id, activeChamp.tags || [], activeChamp.name).region.id}`)}
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl text-sm font-black cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }}
                >
                  <Compass className="w-4 h-4" />
                  {lang !== 'en' ? 'استكشف عالم البطل' : 'Explore this champion’s world'}
                </button>
              </section>
            </>
          )}

          {/* TAB 2: CHAMPION LORE */}
          {champViewTab === 'lore' && (() => {
            const loreProfile = getChampionLoreProfile(activeChamp.id, activeChamp.tags || [], activeChamp.name);
            const archiveStory = getArchiveChampionStory(activeChamp.id, activeChamp.name);
            const championStory = CHAMPION_LORE_STORIES[activeChamp.id];
            const relationshipCopy = lang !== 'en' ? loreProfile.relationshipsAr : loreProfile.relationshipsEn;
            const authoredStoryText = championStory
              ? [
                  lang === 'en' ? championStory.openingEn : championStory.openingAr,
                  lang === 'en' ? championStory.turningPointEn : championStory.turningPointAr,
                  lang === 'en' ? championStory.presentEn : championStory.presentAr,
                ]
              : lang !== 'en'
                ? archiveStory?.paragraphsAr || []
                : [];
            const relationshipCandidates = [...new Set([...loreProfile.allies, ...loreProfile.rivals, ...loreProfile.related])]
              .flatMap((id) => {
                const champion = allChampions.find((item) => item.id.toLowerCase() === id.toLowerCase());
                if (!champion) return [];
                return [{
                  id: champion.id,
                  name: champion.name,
                  nameAr: getArchiveChampionStory(champion.id, champion.name)?.nameAr,
                }];
              });
            const relationshipEntries = getStoryRelationshipEntries(
              relationshipCandidates.map((champion) => champion.id),
              relationshipCandidates,
              [relationshipCopy, ...authoredStoryText]
            );
            const hasRelationshipSection = relationshipEntries.length > 0;
            return (
            <div className="space-y-6">
              <section className="riot-panel p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <h2 className="text-base sm:text-lg font-black flex items-center gap-2" style={{ color: accentText }}>
                      <BookOpen className="w-4 h-4" />
                      <span>{lang !== 'en' ? `قصة ${activeChamp.name}` : `${activeChamp.name} Lore`}</span>
                    </h2>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {activeChamp.title}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold border" style={{ borderColor: `${loreProfile.region.color}55`, color: loreProfile.region.color, backgroundColor: `${loreProfile.region.color}14` }}>
                    {lang !== 'en' ? loreProfile.region.nameAr : loreProfile.region.nameEn}
                  </span>
                </div>

                {lang !== 'en' && archiveStory && !championStory ? (
                  <article className="rounded-xl p-4 border space-y-3" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
                    <>
                      <div className="pb-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                        <h3 className="text-base sm:text-lg font-black" style={{ color: 'var(--text-primary)' }}>{archiveStory.titleAr}</h3>
                        <p className="text-xs font-bold mt-1" style={{ color: 'var(--brand-gold)' }}>{archiveStory.epithetAr}</p>
                      </div>
                      <div className="space-y-4">
                        {archiveStory.paragraphsAr.map((paragraph, index) => (
                          <p key={index} className="text-sm leading-8" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                        ))}
                      </div>
                    </>
                  </article>
                ) : championStory ? (
                  <article className="rounded-xl p-4 sm:p-5 border space-y-5" style={{ backgroundColor: 'var(--bg-muted)', borderColor: `${loreProfile.region.color}66` }}>
                    <h3 className="text-base sm:text-lg font-black flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                      <BookOpen className="w-4 h-4" style={{ color: 'var(--brand-gold)' }} />
                      {lang !== 'en' ? `حكاية ${activeChamp.name}` : `${activeChamp.name}’s story`}
                    </h3>
                    {(['opening', 'turningPoint', 'present'] as const).map((part, index) => {
                      const copy = championStory[`${part}${lang === 'en' ? 'En' : 'Ar'}`];
                      const labelsAr = ['البداية', 'اللحظة الفاصلة', 'حكايته الآن'];
                      const labelsEn = ['Where it begins', 'The turning point', 'Where the story stands'];
                      return (
                        <section key={part} className="space-y-2">
                          <h4 className="text-xs font-black" style={{ color: loreProfile.region.color }}>{lang !== 'en' ? labelsAr[index] : labelsEn[index]}</h4>
                          {copy.split(/\n\s*\n/).filter(Boolean).map((paragraph, paragraphIndex) => (
                            <p key={paragraphIndex} className="text-sm leading-8" style={{ color: 'var(--text-primary)' }}>{paragraph}</p>
                          ))}
                        </section>
                      );
                    })}
                  </article>
                ) : (
                  <div className="rounded-xl p-4 border space-y-2.5" style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}>
                    <p className="text-xs sm:text-sm font-semibold leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                      {lang !== 'en' ? loreProfile.summaryAr : loreProfile.summaryEn}
                    </p>
                    {loadingDetail ? (
                      <div className="py-3 flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{lang !== 'en' ? 'جاري تحميل القصة...' : 'Loading lore...'}</span>
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm leading-loose pt-2 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                        {champDetail?.lore || activeChamp.blurb}
                      </p>
                    )}
                  </div>
                )}

                {hasRelationshipSection && (
                  <StoryRelationshipCards
                    entries={relationshipEntries}
                    lang={lang === 'en' ? 'en' : 'ar'}
                    onOpen={openChampById}
                    accentColor={loreProfile.region.color}
                  />
                )}

                {(CHAMPION_LORE_VIDEOS[activeChamp.id] || []).length > 0 && (
                  <div className="pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-5" style={{ borderColor: 'var(--border-subtle)' }}>
                    {(CHAMPION_LORE_VIDEOS[activeChamp.id] || []).map((lv, idx) => (
                      <LazyYouTubePlayer
                        key={`${activeChamp.id}-lore-${lv.videoId}-${idx}`}
                        videoId={lv.videoId}
                        title={lang !== 'en' ? lv.labelAr : lv.labelEn}
                        lang={lang}
                        badgeText={lv.lang !== 'en' ? `قصة البطل — عربي (${lv.channel})` : `Champion Lore (${lv.channel})`}
                        accentColor={lv.lang !== 'en' ? '#0ac8b9' : '#0284c7'}
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigateRoute(`/lore/${loreProfile.region.id}`)}
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl text-sm font-black cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: 'var(--brand-gold)', color: '#0b0d12' }}
                >
                  <Compass className="w-4 h-4" />
                  {lang !== 'en' ? 'استكشف العالم' : 'Explore the world'}
                </button>

              </section>

            </div>
            );
          })()}

        </div>
      </div>
    );
  }

  return (
    <div className="page-wrap py-8 space-y-6">
      {/* Header + Sub-Nav */}
      <div className="page-head">
        <div className="page-head__row">
          <div>
            <h1 className="page-head__title game-hero">
              <BrandMark brand={game} className="game-hero__logo" />
              <span>
                {game === 'wild-rift'
                  ? (lang !== 'en' ? 'وايلد ريفت' : 'Wild Rift')
                  : (lang !== 'en' ? 'ليج أوف ليجيندز' : 'League of Legends')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? filteredChampions.length !== rosterCount
                  ? `عرض ${filteredChampions.length} من ${rosterCount} بطل`
                  : `بيانات رسمية من Riot لـ ${rosterCount} بطل`
                : filteredChampions.length !== rosterCount
                ? `Showing ${filteredChampions.length} of ${rosterCount} champions`
                : `Official Riot roster (${rosterCount} champions)`}
            </p>
            {localChampSearch.trim() && (
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setLocalChampSearch('')}
                  className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-full border text-xs font-bold cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', backgroundColor: 'var(--bg-muted)' }}
                >
                  <span>{lang !== 'en' ? `بحث: ${localChampSearch.trim()}` : `Search: ${localChampSearch.trim()}`}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="page-head__actions mt-4">
              <button
                type="button"
                onClick={() => {
                  navigateRoute(`/esports/tournaments/${game}`);
                }}
                className="btn-outline min-h-11 px-3"
              >
                <HorusTournamentsIcon className="w-4 h-4 shrink-0" />
                <span>
                  {lang !== 'en'
                    ? `بطولات وفرق ${game === 'wild-rift' ? 'وايلد ريفت' : 'لول بي سي'}`
                    : `${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} Esports`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateRoute(`/streamers/${game}`);
                }}
                className="btn-outline min-h-11 px-3"
              >
                <HorusCreatorsIcon className="w-4 h-4 shrink-0" />
                <span>
                  {lang !== 'en'
                    ? `صنّاع محتوى ${game === 'wild-rift' ? 'وايلد ريفت' : 'لول بي سي'}`
                    : `${game === 'wild-rift' ? 'Wild Rift' : 'LoL PC'} Creators`}
                </span>
              </button>
            </div>
          </div>
        </div>

        <DragScrollRow className="flex items-center gap-5 w-full border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {[
            { id: 'all', ar: `الأبطال (${filteredChampions.length}${filteredChampions.length !== rosterCount ? `/${rosterCount}` : ''})`, en: `Champions (${filteredChampions.length}${filteredChampions.length !== rosterCount ? `/${rosterCount}` : ''})`, icon: <BookOpen className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'builds', ar: `التجهيزات (${curatedBuilds.length})`, en: `Meta (${curatedBuilds.length})`, icon: <Swords className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'runes', ar: 'الرونز', en: 'Runes', icon: <Gem className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'items', ar: 'الأدوات', en: 'All Items', icon: <Package className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'spells', ar: 'التعاويذ', en: 'Spells', icon: <Zap className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'tricks', ar: `حيل ونصائح (${gameTricks.length})`, en: `Tricks (${gameTricks.length})`, icon: <Lightbulb className="w-3.5 h-3.5 shrink-0" /> },
            { id: 'patches', ar: 'التحديثات', en: 'Patches', icon: <History className="w-3.5 h-3.5 shrink-0" /> },
          ].map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className="ed-tab min-h-11 gap-1.5 whitespace-nowrap"
                aria-pressed={active}
              >
                {tab.icon}
                <span>{lang !== 'en' ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </DragScrollRow>
      </div>

      {/* TAB 1: RIOT UNIVERSE POSTER GRID */}
      {subTab === 'all' && (
        <div className="space-y-5">
          {/* One toolbar: search, role filters and sort share a single row. */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="relative w-full sm:w-56 md:w-64 shrink-0">
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
                style={{ color: 'var(--text-secondary)' }}
              />
              <input
                type="text"
                value={localChampSearch}
                onChange={(e) => setLocalChampSearch(e.target.value)}
                aria-label={t3(lang, 'ابحث عن بطل بالاسم أو اللقب', 'دوّر على بطل بالاسم أو اللقب', 'Search champion by name or title')}
                placeholder={t3(lang, 'ابحث عن بطل بالاسم أو اللقب...', 'دوّر على بطل بالاسم أو اللقب...', 'Search champion by name or title...')}
                className="w-full h-11 ps-10 pe-3 rounded-md border text-[13px] outline-none transition-colors"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>

            <DragScrollRow
              className="flex items-center gap-2 min-w-0 flex-1 order-3 sm:order-none w-full sm:w-auto"
            >
              {roles.map((r) => {
                const active = roleFilter === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setRoleFilter(r.id)}
                    className="px-3 py-1.5 min-h-10 inline-flex items-center rounded-md text-xs font-bold whitespace-nowrap cursor-pointer border transition-colors"
                    style={{
                      borderColor: active ? accent : 'var(--border-subtle)',
                      backgroundColor: active ? `color-mix(in srgb, ${accent} 14%, transparent)` : 'transparent',
                      color: active ? accentText : 'var(--text-secondary)',
                    }}
                  >
                    {lang !== 'en' ? r.labelAr : r.labelEn}
                  </button>
                );
              })}
            </DragScrollRow>

            <SortDropdown
              value={champSort}
              onChange={setChampSort}
              label={lang !== 'en' ? 'ترتيب حسب:' : 'Sort by:'}
              accent={accent}
              options={[
                { value: 'newest', label: lang !== 'en' ? 'الأحدث إصداراً' : 'Newest Release' },
                ...(game === 'wild-rift'
                  ? [{ value: 'winrate' as const, label: lang !== 'en' ? 'الأعلى نسبة فوز (WR%)' : 'Highest Win Rate' }]
                  : []),
                { value: 'az', label: lang !== 'en' ? 'الاسم (A - Z)' : 'Name (A - Z)' },
                { value: 'za', label: lang !== 'en' ? 'الاسم (Z - A)' : 'Name (Z - A)' },
                { value: 'difficulty', label: lang !== 'en' ? 'الأعلى صعوبة' : 'Highest Difficulty' },
                { value: 'attack', label: lang !== 'en' ? 'الأقوى هجومياً' : 'Highest Attack' },
              ]}
            />
          </div>

          {loadingChampions ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-7 h-7 animate-spin" style={{ color: accentText }} />
              <span className="text-sm">{lang !== 'en' ? 'جاري تحميل الأبطال من Riot...' : 'Loading champions from Riot...'}</span>
            </div>
          ) : filteredChampions.length === 0 ? (
            <div className="py-20 text-center space-y-2" style={{ color: 'var(--text-secondary)' }}>
              <div className="text-base font-bold">
                {lang !== 'en' ? 'مفيش أبطال مطابقة للبحث ده' : 'No champions match your search'}
              </div>
              <div className="text-xs">
                {lang !== 'en' ? 'جرب تبحث بالاسم العربي أو الإنجليزي' : 'Try searching by English or Arabic name'}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {filteredChampions.map((champ) => {
                return (
                  <div
                    key={champ.id}
                    className="group relative pb-3 border-b transition-colors"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <a
                      href={`/${game}/all/${champ.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        openChampion(champ, 'all');
                      }}
                      className="block text-start cursor-pointer space-y-2.5"
                    >
                      <div className="relative w-full overflow-hidden rounded-lg aspect-[4/5]">
                        <img
                          src={
                            game === 'wild-rift'
                              ? getWildRiftOfficialImage(champ.id) || getDDragonLoadingPortrait(champ.id, 0)
                              : getDDragonLoadingPortrait(champ.id, 0)
                          }
                          alt={champ.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) => {
                            const remote = getDDragonLoadingPortraitRemote(champ.id, 0);
                            const sq = getDDragonChampSquare(liveVersion, champ.id);
                            if (!e.currentTarget.src.endsWith(remote.slice(-24))) {
                              e.currentTarget.src = remote;
                            } else if (e.currentTarget.src !== sq) {
                              e.currentTarget.src = sq;
                            }
                          }}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>
                      <div className="px-0.5 space-y-0.5">
                        <div
                          className="font-bold text-xs sm:text-sm leading-tight break-words line-clamp-2"
                          style={{ color: 'var(--text-primary)' }}
                          title={champ.name}
                        >
                          {champ.name}
                        </div>
                        <div className="text-[10px] sm:text-xs flex items-center gap-1 flex-wrap leading-tight" style={{ color: 'var(--text-secondary)' }}>
                          <span>{lang !== 'en' ? roleLabelMap[champ.tags[0]] || champ.tags[0] : champ.tags[0]}</span>
                          {game === 'wild-rift' && liveStatsMap[champ.id] && (
                            <>
                              <span>•</span>
                              <bdi dir="ltr" className="font-display font-semibold">
                                {liveStatsMap[champ.id].winRate.toFixed(1)}%
                              </bdi>
                            </>
                          )}
                        </div>
                      </div>
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CURATED BUILDS (Standalone Build Cards + Detail Modal) */}
      {subTab === 'builds' && (() => {
        const filteredBuildCards = curatedBuilds.filter((b) => {
          if (buildLaneFilter !== 'all' && b.lane !== buildLaneFilter) return false;
          if (q && !b.champion.toLowerCase().includes(q) && !b.titleAr.toLowerCase().includes(q) && !b.titleEn.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        });

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', ar: 'كل المسارات', en: 'All Lanes' },
                { id: 'top', ar: game === 'wild-rift' ? 'بارون / توب' : 'المسار العلوي', en: 'Top' },
                { id: 'jungle', ar: 'جانجل', en: 'Jungle' },
                { id: 'mid', ar: 'ميد', en: 'Mid' },
                { id: 'adc', ar: game === 'wild-rift' ? 'دراجون / ADC' : 'المسار السفلي (ADC)', en: 'ADC' },
                { id: 'support', ar: 'سبورت', en: 'Support' },
              ].map((ln) => (
                <button
                  key={ln.id}
                  onClick={() => setBuildLaneFilter(ln.id)}
                  className="px-3.5 py-1.5 min-h-10 inline-flex items-center rounded-full text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: buildLaneFilter === ln.id ? accent : 'var(--bg-muted)',
                    color: buildLaneFilter === ln.id ? '#06080d' : 'var(--text-secondary)',
                  }}
                >
                  {lang !== 'en' ? ln.ar : ln.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBuildCards.map((b) => {
                const buildChampName =
                  lang !== 'en'
                    ? allChampions.find((c) => c.id.toLowerCase() === b.championKey.toLowerCase())?.name || b.champion
                    : b.champion;
                return (
                  <div key={b.id} className="riot-card h-full overflow-hidden flex flex-col justify-between">
                    <div>
                      <div
                        onClick={() => {
                          const found = allChampions.find((c) => c.id.toLowerCase() === b.championKey.toLowerCase());
                          if (found) {
                            openChampion(found, 'builds');
                          } else {
                            setSelectedBuildCard(b);
                          }
                        }}
                        className="relative h-36 overflow-hidden cursor-pointer group"
                      >
                        <img loading="lazy" decoding="async"
                          src={getDDragonSplash(b.championKey, 0)}
                          alt={b.champion}
                          className="w-full h-full object-cover object-[60%_20%] opacity-80"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#091428] via-transparent to-transparent" />
                        <div className="absolute bottom-3 start-4 end-4 flex items-end justify-between">
                          <div className="flex items-center gap-3">
                            <img loading="lazy" decoding="async"
                              src={getDDragonChampSquare(liveVersion, b.championKey)}
                              alt={b.champion}
                              className="w-11 h-11 rounded-xl border object-cover object-top"
                              style={{ borderColor: accent }}
                            />
                            <div>
                              <div className="font-extrabold text-base text-[#f0e6d2]">{buildChampName}</div>
                              <div className="text-[11px]" style={{ color: accentText }}>
                                {lang !== 'en' ? (
                                  <>
                                    {laneArLabel(b.lane)} • نسبة الفوز <bdi dir="ltr">{b.winRate}</bdi>
                                  </>
                                ) : (
                                  `${b.lane} • ${b.winRate} WR`
                                )}
                              </div>
                            </div>
                          </div>
                          <span
                            dir="ltr"
                            className="px-2.5 py-0.5 rounded-full text-xs font-display font-bold border bg-[var(--bg-base)]/85"
                            style={{ borderColor: `${accent}80`, color: accentText }}
                          >
                            {b.tier}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 space-y-3">
                        <div className="text-xs leading-4 font-bold line-clamp-2 min-h-8">{lang !== 'en' ? b.titleAr : b.titleEn}</div>
                        <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
                          {b.coreItems.map((item, i) => {
                            const src = getItemIcon(item.itemId);
                            return src ? (
                              <ItemTooltip
                                key={i}
                                game={game}
                                itemId={item.itemId}
                                name={item.name}
                                nameAr={item.nameAr}
                                itemData={game === 'lol-pc' && item.itemId ? allItems[item.itemId] : undefined}
                                wrItemData={game === 'wild-rift' && item.itemId ? WILD_RIFT_ITEMS_DB[item.itemId] : undefined}
                                lang={lang}
                              >
                                <img loading="lazy" decoding="async"
                                  src={src}
                                  alt={item.name}
                                  className="w-9 h-9 rounded-lg border border-[var(--brand-gold)]/30 hover:border-[var(--brand-gold)] cursor-help"
                                />
                              </ItemTooltip>
                            ) : null;
                          })}
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <span className="font-semibold" style={{ color: accentText }}>{lang !== 'en' ? getRuneNameAr(b.runes.keystone) : b.runes.keystone}</span>
                          <div className="flex gap-1">
                            {b.spells.map((sp) => {
                              const spellName = lang !== 'en' ? SUMMONER_SPELLS_INFO[sp.spellKey]?.nameAr || sp.name : sp.name;
                              return (
                                <img loading="lazy" decoding="async" key={sp.spellKey} src={getSpellIcon(sp.spellKey, liveVersion, game)} alt={spellName} title={spellName} className="w-6 h-6 rounded border border-white/10" />
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                      <button
                        onClick={() => setSelectedBuildCard(b)}
                        className="text-xs font-extrabold hover:underline cursor-pointer min-h-10 inline-flex items-center"
                        style={{ color: accentText }}
                      >
                        {lang !== 'en' ? 'عرض تفاصيل البيلد ←' : 'View Build Details →'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Standalone Build Detail Modal */}
            {selectedBuildCard && (
              <div
                className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
                onClick={() => setSelectedBuildCard(null)}
              >
                <div
                  className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg p-6 space-y-5 border"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex items-center gap-3">
                      <img loading="lazy" decoding="async"
                        src={getDDragonChampSquare(liveVersion, selectedBuildCard.championKey)}
                        alt={selectedBuildCard.champion}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <h3 className="text-lg font-black">{lang !== 'en' ? allChampions.find((c) => c.id.toLowerCase() === selectedBuildCard.championKey.toLowerCase())?.name || selectedBuildCard.champion : selectedBuildCard.champion} — {lang !== 'en' ? selectedBuildCard.titleAr : selectedBuildCard.titleEn}</h3>
                        <div className="text-xs font-bold" style={{ color: accentText }}>
                          {lang !== 'en' ? (
                            <>
                              {laneArLabel(selectedBuildCard.lane)} • تصنيف <bdi dir="ltr">{selectedBuildCard.tier}</bdi> • نسبة الفوز{' '}
                              <bdi dir="ltr">{selectedBuildCard.winRate}</bdi>
                            </>
                          ) : (
                            `${selectedBuildCard.lane.toUpperCase()} • ${selectedBuildCard.tier} Tier • ${selectedBuildCard.winRate} WR`
                          )}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setSelectedBuildCard(null)} className="p-1 cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Core Items */}
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: accentText }}>
                      {lang !== 'en' ? 'الأدوات الأساسية:' : 'Core Build Items:'}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {selectedBuildCard.coreItems.map((it, idx) => (
                        <ItemTooltip
                          key={idx}
                          game={game}
                          itemId={it.itemId}
                          name={it.name}
                          nameAr={it.nameAr}
                          itemData={game === 'lol-pc' && it.itemId ? allItems[it.itemId] : undefined}
                          wrItemData={game === 'wild-rift' && it.itemId ? WILD_RIFT_ITEMS_DB[it.itemId] : undefined}
                          lang={lang}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBuildCard(null);
                              openItemInItemsPage(it.name, it.itemId);
                            }}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer hover:border-[var(--brand-gold)]"
                            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                          >
                            {getItemIcon(it.itemId) && <img loading="lazy" decoding="async" src={getItemIcon(it.itemId)!} alt={it.name} className="w-9 h-9 rounded-lg" />}
                            <span className="text-xs font-bold">
                              {lang !== 'en'
                                ? (game === 'lol-pc' && it.itemId && /[\u0600-\u06FF]/.test(allItems[it.itemId]?.name || '')
                                    ? allItems[it.itemId].name
                                    : game === 'wild-rift' && it.itemId
                                    ? WR_ITEM_AR_NAMES[it.itemId] || WILD_RIFT_ITEMS_DB[it.itemId]?.nameAr || it.nameAr
                                    : it.nameAr)
                                : it.name}
                            </span>
                          </button>
                        </ItemTooltip>
                      ))}
                    </div>
                  </div>

                  {/* Runes, Spells & Skill Order */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? 'الرونز الأساسية:' : 'Primary Runes:'}
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {[selectedBuildCard.runes.keystone, ...selectedBuildCard.runes.primaryRunes].map((runeName, idx) => {
                          const icon = getRuneIcon(runeName);
                          const label = lang !== 'en' ? getRuneNameAr(runeName) : runeName;
                          return (
                            <span
                              key={`${runeName}-${idx}`}
                              title={label}
                              className="inline-flex items-center gap-1.5 rounded-lg border"
                              style={{
                                padding: idx === 0 ? '6px 8px' : '4px 6px',
                                borderColor: idx === 0 ? 'color-mix(in srgb, var(--brand-gold) 55%, transparent)' : 'var(--border-subtle)',
                                backgroundColor: 'var(--bg-surface)',
                              }}
                            >
                              {icon ? (
                                <img
                                  loading="lazy"
                                  decoding="async"
                                  src={icon}
                                  alt=""
                                  className={idx === 0 ? 'w-6 h-6' : 'w-5 h-5'}
                                  style={{ borderRadius: 6 }}
                                />
                              ) : null}
                              <span className={`font-bold ${idx === 0 ? 'text-[11px]' : 'text-[10px]'}`} style={{ color: 'var(--text-primary)' }}>
                                {label}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' ? 'أولوية المهارات:' : 'Skill Priority:'}
                      </div>
                      {renderSkillPriorityIcons(
                        selectedBuildCard.skillPriority,
                        selectedBuildDetail
                          ? buildAbilitiesForChamp(selectedBuildDetail, selectedBuildCard.championKey, liveVersion, game, lang)
                          : []
                      )}
                      <div className="flex items-center gap-2 pt-1">
                        {selectedBuildCard.spells.map((sp) => {
                          const spellName = lang !== 'en' ? SUMMONER_SPELLS_INFO[sp.spellKey]?.nameAr || sp.name : sp.name;
                          return (
                            <span key={sp.spellKey} className="inline-flex items-center gap-1 text-[11px] font-bold">
                              <img loading="lazy" decoding="async" src={getSpellIcon(sp.spellKey, liveVersion, game)} alt={spellName} className="w-5 h-5 rounded" />
                              <span>{spellName}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Tips */}
                  {(lang !== 'en' ? selectedBuildCard.tipsAr : selectedBuildCard.tipsEn).length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-extrabold text-emerald-400">
                        {lang !== 'en' ? 'نصايح اللعب بالبيلد:' : 'Build Gameplay Tips:'}
                      </div>
                      <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {(lang !== 'en' ? selectedBuildCard.tipsAr : selectedBuildCard.tipsEn).map((tip, idx) => (
                          <li key={idx}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const found = allChampions.find((c) => c.id.toLowerCase() === selectedBuildCard.championKey.toLowerCase());
                        setSelectedBuildCard(null);
                        if (found) openChampion(found, 'builds');
                      }}
                      className="px-4 py-2 min-h-11 rounded-full text-xs font-extrabold cursor-pointer"
                      style={{ backgroundColor: accent, color: '#06080d' }}
                    >
                      {lang !== 'en' ? `فتح صفحة ${allChampions.find((c) => c.id.toLowerCase() === selectedBuildCard.championKey.toLowerCase())?.name || selectedBuildCard.champion} الكاملة` : `Open ${selectedBuildCard.champion} Full Page`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBuildCard(null)}
                      className="px-4 py-2 min-h-11 rounded-full text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-muted)' }}
                    >
                      {lang !== 'en' ? 'إغلاق' : 'Close'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* TAB 3: FULL ITEMS ENCYCLOPEDIA (Square Grid + Detail Modal) */}
      {subTab === 'items' && (
        <Suspense
          fallback={
            <div className="py-16 flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{lang !== 'en' ? 'جاري تحميل الأدوات...' : 'Loading items...'}</span>
            </div>
          }
        >
          <ItemsEncyclopediaTab
            game={game}
            lang={lang}
            liveVersion={liveVersion}
            allItems={allItems}
            searchQuery=""
            accent={accent}
            onNavigateItem={(slug) => {
              if (slug) {
                navigateRoute(`/items/${game}/${encodeURIComponent(slug)}`);
              } else {
                navigateRoute(`/items/${game}`);
              }
            }}
          />
        </Suspense>
      )}

      {/* TAB 3A: STANDALONE RUNES ENCYCLOPEDIA */}
      {subTab === 'runes' && (
        <RuneTreeBrowser
          lang={lang}
          accent={accent}
          accentText={accentText}
          game={game === 'wild-rift' ? 'wild-rift' : 'lol-pc'}
          allChampions={allChampions}
        />
      )}

      {/* TAB 3B: SUMMONER SPELLS ENCYCLOPEDIA */}
      {subTab === 'spells' && (
        <div className="space-y-6">
          <div className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en'
              ? 'جميع التعاويذ الأساسية مع فترة التبريد والشرح'
              : 'All core Summoner Spells with cooldowns and descriptions'}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {allSpells
              .filter((sp) => Boolean(SUMMONER_SPELLS_INFO[sp.id]))
              .map((sp) => {
                const info = SUMMONER_SPELLS_INFO[sp.id];
                return (
                  <div key={sp.id} className="riot-card p-4 grid grid-cols-[48px_minmax(0,1fr)] items-start gap-3.5 min-h-[164px]">
                    <img
                      src={getSpellIcon(sp.id, liveVersion, game)}
                      alt={lang !== 'en' && info ? info.nameAr : sp.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="w-12 h-12 rounded-xl shrink-0"
                    />
                    <div className="min-w-0 flex flex-col gap-2">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 min-h-10">
                        <div className="font-extrabold text-sm leading-5 line-clamp-2 min-w-0 overflow-hidden">
                          {lang !== 'en' && info ? info.nameAr : sp.name}
                        </div>
                        {game !== 'wild-rift' && (
                          <span className="text-[11px] leading-5 font-display font-bold text-[var(--brand-gold)] whitespace-nowrap shrink-0">
                            {lang !== 'en' ? `التبريد: ${sp.cooldownBurn}ث` : `CD: ${sp.cooldownBurn}s`}
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-4 line-clamp-3 min-h-12 overflow-hidden" style={{ color: 'var(--text-secondary)' }}>
                        {lang !== 'en' && info ? info.descAr : stripHtml(sp.description)}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 4: TRICKS */}
      {subTab === 'tricks' && (() => {
        const isPcControl = (t: TrickEntry) => t.categoryEn.startsWith('PC ');
        const isMechanics = (t: TrickEntry) =>
          !isPcControl(t) && ['Game Mechanics', 'Counter Building', 'Itemization'].includes(t.categoryEn);
        const isMacro = (t: TrickEntry) =>
          !isPcControl(t) &&
          !isMechanics(t) &&
          (['Wave Management', 'Jungle', 'Vision', 'Macro', 'Support'].some((k) => t.categoryEn.includes(k)) ||
            t.subject === 'General / Macro');
        const activeTricksFilter = game === 'lol-pc' || tricksFilter !== 'pc' ? tricksFilter : 'all';
        const filteredTricks = gameTricks.filter((t) => {
          const catMatch =
            activeTricksFilter === 'all'
              ? true
              : activeTricksFilter === 'pc'
              ? isPcControl(t)
              : activeTricksFilter === 'mechanics'
              ? isMechanics(t)
              : activeTricksFilter === 'macro'
              ? isMacro(t)
              : !isMechanics(t) && !isMacro(t) && !isPcControl(t);
          if (!catMatch) return false;
          if (tricksDiffFilter === 'basic') return t.difficultyEn === 'Basic';
          if (tricksDiffFilter === 'intermediate') return t.difficultyEn === 'Intermediate';
          if (tricksDiffFilter === 'pro') return t.difficultyEn === 'Pro';
          return true;
        });
        const pcControlCount = gameTricks.filter(isPcControl).length;

        const diffBadgeColor = (d: string) =>
          d === 'Basic' ? 'var(--stat-hp)' : d === 'Pro' ? 'var(--stat-crit)' : 'var(--gold-text)';

        return (
          <div className="space-y-4">
            {/* Clean Category + Difficulty Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all' as const, ar: `الكل (${gameTricks.length})`, en: `All (${gameTricks.length})` },
                  { id: 'mechanics' as const, ar: 'ميكانيكس الضرر والأدوات', en: 'Mechanics & Counter Items' },
                  { id: 'macro' as const, ar: 'إدارة اللين والرؤية', en: 'Wave, Vision & Macro' },
                  ...(game === 'lol-pc'
                    ? [
                        {
                          id: 'pc' as const,
                          ar: `🖱️ ماوس وإعدادات البي سي (${pcControlCount})`,
                          en: `🖱️ Mouse & PC Settings (${pcControlCount})`,
                        },
                      ]
                    : []),
                  { id: 'champions' as const, ar: 'تريكات الأبطال', en: 'Champion Tips' },
                ].map((pill) => {
                  const active = activeTricksFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setTricksFilter(pill.id)}
                      className="px-3.5 py-1.5 min-h-10 inline-flex items-center rounded-full text-xs font-extrabold border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? `${accent}22` : 'var(--bg-surface)',
                        borderColor: active ? accent : 'var(--border-subtle)',
                        color: active ? accentText : 'var(--text-secondary)',
                      }}
                    >
                      {lang !== 'en' ? pill.ar : pill.en}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all' as const, ar: 'كل المستويات', en: 'All Levels', color: accentText },
                  { id: 'basic' as const, ar: 'أساسي', en: 'Basic', color: 'var(--stat-hp)' },
                  { id: 'intermediate' as const, ar: 'متوسط', en: 'Intermediate', color: 'var(--gold-text)' },
                  { id: 'pro' as const, ar: 'احترافي', en: 'Pro', color: 'var(--stat-crit)' },
                ].map((lvl) => {
                  const active = tricksDiffFilter === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setTricksDiffFilter(lvl.id)}
                      className="px-2.5 py-1 min-h-10 inline-flex items-center rounded-lg text-[11px] font-bold border transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? `${lvl.color}18` : 'var(--bg-surface)',
                        borderColor: active ? lvl.color : 'var(--border-subtle)',
                        color: active ? lvl.color : 'var(--text-secondary)',
                      }}
                    >
                      {lang !== 'en' ? lvl.ar : lvl.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              {filteredTricks.map((t) => {
                const subjKey = t.subject.replace(/[^a-zA-Z]/g, '');
                const champVid = CHAMPION_VIDEOS[subjKey];
                const videoEntry = (lang !== 'en' ? champVid?.ar : champVid?.en) || champVid?.ar || champVid?.en;
                return (
                  <article
                    key={t.id}
                    className="relative overflow-hidden rounded-2xl border p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors hover:border-[var(--border-strong)]"
                    style={{
                      background: 'linear-gradient(160deg, var(--bg-elevated) 0%, var(--bg-surface) 70%)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-x-6 top-0 h-[2px] rounded-full opacity-80"
                      style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
                    />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className="font-bold tracking-wide" style={{ color: accentText }}>
                          {t.subject === 'General / Macro'
                            ? (lang !== 'en' ? t.categoryAr : t.categoryEn)
                            : t.subject}
                        </span>
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                          style={{
                            color: diffBadgeColor(t.difficultyEn),
                            backgroundColor: `${diffBadgeColor(t.difficultyEn)}14`,
                          }}
                        >
                          {lang !== 'en' ? t.difficulty : t.difficultyEn}
                        </span>
                      </div>

                      <h2 className="text-base sm:text-lg font-extrabold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {lang !== 'en' ? t.titleAr : t.titleEn}
                      </h2>

                      <ul className="space-y-2.5 text-sm sm:text-[15px] leading-8" style={{ color: 'var(--text-secondary)' }}>
                        {(lang !== 'en' ? t.stepsAr : t.stepsEn).map((st, idx) => (
                          <li key={idx} className="flex gap-2.5 items-start">
                            <span className="mt-3 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                            <span className="min-w-0 flex-1" style={{ color: 'var(--text-primary)' }}>
                              {renderTextWithChampLinks(st, t)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5">
                      <div
                        className="rounded-xl px-3.5 py-2.5 text-[13px] sm:text-sm leading-7 border"
                        style={{
                          backgroundColor: 'var(--bg-muted)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span className="font-bold" style={{ color: 'var(--gold-text)' }}>
                          {lang !== 'en' ? 'الخلاصة: ' : 'Summary: '}
                        </span>
                        <span style={{ color: 'var(--text-primary)' }}>
                          {renderTextWithChampLinks(lang !== 'en' ? t.proNoteAr : t.proNoteEn, t)}
                        </span>
                      </div>
                      {videoEntry && (
                        <a
                          href={`https://www.youtube.com/watch?v=${videoEntry.videoId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
                          style={{ color: 'var(--stat-crit)' }}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{lang !== 'en' ? videoEntry.titleAr : videoEntry.titleEn}</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* TAB 4: PATCHES */}
      {subTab === 'patches' && (
        <div className="space-y-4">
          {gamePatches.map((p) => (
            <div key={p.id} className="riot-card p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-0.5 text-xs font-extrabold border" style={{ borderColor: accent, color: accentText }}>
                    {patchLabel(p.patch)}
                  </span>
                  <span className="text-sm font-bold">{lang !== 'en' ? p.seasonAr : p.seasonEn}</span>
                </div>
                <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                  <Calendar className="w-3.5 h-3.5" />
                  {patchDateLabel(p.date, lang)}
                </span>
              </div>
              <h3 className="text-base font-bold">{lang !== 'en' ? p.headlineAr : p.headlineEn}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="p-3.5 border border-emerald-500/20 bg-emerald-500/[0.05] space-y-1">
                  <div className="text-emerald-400 font-bold">{lang !== 'en' ? '+ إضافات:' : '+ Added:'}</div>
                  {(lang !== 'en' ? p.addedAr : p.addedEn).map((item, i) => (
                    <div key={i} style={{ color: 'var(--text-secondary)' }}>• {item}</div>
                  ))}
                </div>
                <div className="p-3.5 border border-rose-500/20 bg-rose-500/[0.05] space-y-1">
                  <div className="text-rose-400 font-bold">{lang !== 'en' ? '- تغييرات / إزالة:' : '- Removed / Changed:'}</div>
                  {(lang !== 'en' ? p.removedOrChangedAr : p.removedOrChangedEn).map((item, i) => (
                    <div key={i} style={{ color: 'var(--text-secondary)' }}>• {item}</div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
