export interface StoryRelationshipCandidate {
  id: string;
  name: string;
  nameAr?: string;
}

export interface StoryRelationshipEntry extends StoryRelationshipCandidate {
  reason: string;
}

const NAME_ALIASES: Record<string, string[]> = {
  Aatrox: ['أتركس', 'أتروكس'],
  Ahri: ['آري'],
  AurelionSol: ['Aurelion Sol'],
  Akali: ['أكالي'],
  Akshan: ['أكشان'],
  Belveth: ["Bel'Veth"],
  Caitlyn: ['كايتلين'],
  Camille: ['كاميلا'],
  Chogath: ["Cho'Gath"],
  DrMundo: ['Dr. Mundo'],
  Draven: ['درايفن'],
  Ekko: ['إيكو'],
  Fizz: ['فيز'],
  Garen: ['غارين'],
  Gwen: ['غوين'],
  Hwei: ['هوي'],
  Illaoi: ['إيلاوي'],
  Ivern: ['إيفرن'],
  Jax: ['جاكس'],
  Jhin: ['جين'],
  Jinx: ['جينكس'],
  JarvanIV: ['Jarvan IV'],
  Kaisa: ["Kai'Sa", 'كايسا'],
  Kayn: ['كاين'],
  Kennen: ['كينن'],
  Khazix: ["Kha'Zix"],
  KogMaw: ["Kog'Maw"],
  KSante: ["K'Sante"],
  Leblanc: ['ليبلانك', 'لوبلانك'],
  Lillia: ['ليليا'],
  LeeSin: ['Lee Sin'],
  Lucian: ['لوسيان'],
  Lux: ['لوكس'],
  MasterYi: ['Master Yi'],
  MissFortune: ['Miss Fortune', 'ميس فورتشن'],
  Mordekaiser: ['موردكايزر'],
  MonkeyKing: ['Wukong'],
  Naafiri: ['نافعيري'],
  Nami: ['نامي'],
  Nautilus: ['ناوتيلوس'],
  Pantheon: ['بانثيون'],
  RekSai: ["Rek'Sai"],
  Riven: ['ريفن'],
  Senna: ['سينا'],
  Shen: ['شين'],
  Swain: ['سوين'],
  Sylas: ['سيلس', 'سيلاس'],
  TahmKench: ['Tahm Kench'],
  Taliyah: ['تاليّة', 'تالية'],
  Thresh: ['ثريش'],
  Tryndamere: ['تريدامير'],
  TwistedFate: ['Twisted Fate'],
  Varus: ['فاروس'],
  Velkoz: ["Vel'Koz"],
  Viego: ['فييغو', 'فيجو'],
  Viktor: ['فيكتور'],
  XinZhao: ['Xin Zhao'],
  Yasuo: ['ياسوو', 'ياسو'],
  Yone: ['يوني'],
  Zed: ['زِد', 'زيد'],
  Zeri: ['زيري'],
};

const normalizeName = (value: string): string =>
  value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const sentenceNamesChampion = (sentence: string, champion: StoryRelationshipCandidate): boolean => {
  const normalizedSentence = ' ' + normalizeName(sentence) + ' ';
  const aliases = [champion.name, champion.id, champion.nameAr || '', ...(NAME_ALIASES[champion.id] || [])]
    .map(normalizeName)
    .filter((alias) => alias.length > 1);
  return aliases.some((alias) => normalizedSentence.includes(' ' + alias + ' '));
};

const sentenceDeniesDirectTie = (sentence: string): boolean =>
  /(?:لا|ليس|ليست|من دون|بدون).{0,80}(لقاء|صلة|علاقة|ارتباط|قصة|رفيق|صديق|عدو|حليف)|لا كصديقين|لا خصمين|does not establish.{0,45}(direct|personal)|no direct (meeting|relationship|connection)|no published story.{0,50}(confirm|establish)/i.test(sentence);

const reasonForChampion = (texts: string[], champion: StoryRelationshipCandidate): string | undefined => {
  const sentences = texts
    .filter(Boolean)
    .flatMap((text) => text.split(/\n+|(?<=[.!?؟])\s+|[;؛]\s*/u))
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  return sentences.find((sentence) => sentenceNamesChampion(sentence, champion) && !sentenceDeniesDirectTie(sentence));
};

/** Only returns linked champions whose names appear in the displayed story with a clear narrative reason. */
export function getStoryRelationshipEntries(
  ids: string[],
  champions: StoryRelationshipCandidate[],
  storyTexts: string[]
): StoryRelationshipEntry[] {
  const seen = new Set<string>();
  const entries: StoryRelationshipEntry[] = [];

  ids.forEach((id) => {
    const key = id.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    const champion = champions.find((candidate) => candidate.id.toLowerCase() === key);
    if (!champion) return;
    const reason = reasonForChampion(storyTexts, champion);
    if (reason) entries.push({ ...champion, reason });
  });

  return entries;
}
