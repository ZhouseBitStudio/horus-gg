const MEMORY_KEY = 'horus_coach_memory_v1';

export interface CoachPlayerMemory {
  champs: Record<string, number>;
  roles: Record<string, number>;
  topics: Record<string, number>;
  styleHint?: 'concise' | 'detailed';
  liked: number;
  disliked: number;
}

const DEFAULT_MEMORY: CoachPlayerMemory = {
  champs: {},
  roles: {},
  topics: {},
  liked: 0,
  disliked: 0,
};

export function loadCoachMemory(): CoachPlayerMemory {
  try {
    const raw = localStorage.getItem(MEMORY_KEY);
    if (!raw) return { ...DEFAULT_MEMORY, champs: {}, roles: {}, topics: {} };
    const parsed = JSON.parse(raw) as Partial<CoachPlayerMemory>;
    return {
      champs: parsed.champs && typeof parsed.champs === 'object' ? parsed.champs : {},
      roles: parsed.roles && typeof parsed.roles === 'object' ? parsed.roles : {},
      topics: parsed.topics && typeof parsed.topics === 'object' ? parsed.topics : {},
      styleHint: parsed.styleHint === 'concise' || parsed.styleHint === 'detailed' ? parsed.styleHint : undefined,
      liked: typeof parsed.liked === 'number' ? parsed.liked : 0,
      disliked: typeof parsed.disliked === 'number' ? parsed.disliked : 0,
    };
  } catch {
    return { ...DEFAULT_MEMORY, champs: {}, roles: {}, topics: {} };
  }
}

function saveCoachMemory(mem: CoachPlayerMemory) {
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(mem));
    window.dispatchEvent(new Event('horus:cloud-sync-needed'));
  } catch {
    // ignore quota errors
  }
}

export function mergeCoachMemory(remote?: Partial<CoachPlayerMemory> | null): CoachPlayerMemory {
  const local = loadCoachMemory();
  if (!remote || typeof remote !== 'object') return local;
  const mergeMap = (a: Record<string, number>, b?: Record<string, number>) => {
    const out: Record<string, number> = { ...a };
    if (b && typeof b === 'object') {
      for (const [k, v] of Object.entries(b)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          out[k] = Math.max(out[k] || 0, v);
        }
      }
    }
    return out;
  };
  const merged: CoachPlayerMemory = {
    champs: mergeMap(local.champs, remote.champs),
    roles: mergeMap(local.roles, remote.roles),
    topics: mergeMap(local.topics, remote.topics),
    styleHint: local.styleHint || (remote.styleHint === 'concise' || remote.styleHint === 'detailed' ? remote.styleHint : undefined),
    liked: Math.max(local.liked || 0, typeof remote.liked === 'number' ? remote.liked : 0),
    disliked: Math.max(local.disliked || 0, typeof remote.disliked === 'number' ? remote.disliked : 0),
  };
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(merged));
  } catch {
    // ignore quota errors
  }
  return merged;
}

const ROLE_PATTERNS: Array<[RegExp, string]> = [
  [/\btop\b|توب|baron|بارون/i, 'Top/Baron'],
  [/\bjungle\b|\bjg\b|جانجل|جنجل/i, 'Jungle'],
  [/\bmid\b|ميد/i, 'Mid'],
  [/\badc\b|\bdragon\b|دراجون|بوت|carry/i, 'ADC/Dragon'],
  [/\bsupport\b|\bsupp\b|سبورت|دعم/i, 'Support'],
  [/duelist|ديولست/i, 'Duelist'],
  [/controller|كنترولر|سموك/i, 'Controller'],
  [/sentinel|سنتينل/i, 'Sentinel'],
  [/initiator|إنيشيتور/i, 'Initiator'],
];

const TOPIC_PATTERNS: Array<[RegExp, string]> = [
  [/بيلد|build|items?|أداة|أدوات|آيتم/i, 'Builds'],
  [/كاونتر|ضد|beat|counter|matchup/i, 'Matchups'],
  [/كومبو|تريكة|تريكات|combo|tricks?/i, 'Combos & Tricks'],
  [/رونز|runes?/i, 'Runes'],
  [/لاين|lineup|setup|crosshair|إيم/i, 'VALORANT Tactics'],
];

export function learnFromUserMessage(text: string): void {
  const mem = loadCoachMemory();
  for (const [re, role] of ROLE_PATTERNS) {
    if (re.test(text)) mem.roles[role] = (mem.roles[role] || 0) + 1;
  }
  for (const [re, topic] of TOPIC_PATTERNS) {
    if (re.test(text)) mem.topics[topic] = (mem.topics[topic] || 0) + 1;
  }
  if (/اختصر|بسرعة|ملخص|short|brief/i.test(text)) mem.styleHint = 'concise';
  if (/فصّل|بالتفصيل|شرح كامل|detailed|explain more/i.test(text)) mem.styleHint = 'detailed';
  saveCoachMemory(mem);
  // Lazy-load the heavy champion/item entity matcher only when the user actually chats
  void import('./coachItemMatcher')
    .then(({ splitTextWithEntities }) => {
      const segments = splitTextWithEntities(text);
      let updated = false;
      const latest = loadCoachMemory();
      for (const seg of segments) {
        if (seg.type === 'champ') {
          latest.champs[seg.champ.id] = (latest.champs[seg.champ.id] || 0) + 1;
          updated = true;
        }
      }
      if (updated) saveCoachMemory(latest);
    })
    .catch(() => {
      // ignore lazy chunk error
    });
}

export function recordCoachFeedback(liked: boolean): void {
  const mem = loadCoachMemory();
  if (liked) mem.liked += 1;
  else {
    mem.disliked += 1;
    if (!mem.styleHint) mem.styleHint = 'detailed';
  }
  saveCoachMemory(mem);
}

export function getPlayerProfileLine(options?: { includeMains?: boolean }): string {
  const mem = loadCoachMemory();
  // Learned mains belong to past conversations: they are only shared
  // inside a thread that already has messages, never leaked into a
  // brand-new chat's first answer.
  const topChamps = options?.includeMains
    ? Object.entries(mem.champs)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([k]) => k)
    : [];
  const topRoles = Object.entries(mem.roles)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([k]) => k);
  const topTopics = Object.entries(mem.topics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k]) => k);

  const parts: string[] = [];
  if (topChamps.length > 0) parts.push(`Mains: ${topChamps.join(', ')}`);
  if (topRoles.length > 0) parts.push(`Roles: ${topRoles.join(', ')}`);
  if (topTopics.length > 0) parts.push(`Focus: ${topTopics.join(', ')}`);
  if (mem.styleHint) parts.push(`Style: ${mem.styleHint}`);
  return parts.length > 0 ? `[USER LEARNED PROFILE]: ${parts.join(' | ')}` : '';
}
