import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Crosshair, Map as MapIcon, MapPin, Package, Search, Shield, Trophy, Tv, Users } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';
import { TOURNAMENTS_DATA } from '../data/tournamentsData';
import { WILD_RIFT_ITEMS_DB } from '../data/wildRiftItems';
import { type DDragonChampionSummary, type DDragonItemInfo, type ValorantApiAgent, getDDragonChampSquare } from '../services/riotApi';
import type { CreatorProfile, Lang, NavSection } from '../types';
import { matchesSearch, normalizeSearch, searchMatchScore } from '../utils/searchMatch';

export interface SearchSuggestion {
  id: string;
  category: 'champion' | 'agent' | 'weapon' | 'map' | 'story' | 'region' | 'glossary' | 'item' | 'player' | 'page' | 'creator' | 'team' | 'tournament';
  title: string;
  subtitle: string;
  href: string;
  image?: string;
  /** Ranking only; never displayed. Exact names outrank fuzzy neighbours. */
  score?: number;
}

/**
 * valorant-api returns agent names in the UI language only (جيت in Arabic,
 * Jett in English), so an English query in the Arabic UI — or the reverse —
 * found nothing. This stable UUID map carries both spellings. The same list
 * doubles as a fallback index when the agent API has not loaded yet.
 */
const AGENT_NAMES_BY_UUID: Record<string, { en: string; ar: string[] }> = {
  '41fb69c1-4189-7b37-f117-bcaf1e96f1bf': { en: 'Astra', ar: ['أسترا'] },
  '5f8d3a7f-467b-97f3-062c-13acf203c006': { en: 'Breach', ar: ['بريتش'] },
  '9f0d8ba9-4140-b941-57d3-a7ad57c6b417': { en: 'Brimstone', ar: ['بريمستون'] },
  '22697a3d-45bf-8dd7-4fec-84a9e28c69d7': { en: 'Chamber', ar: ['تشامبر'] },
  '1dbf2edd-4729-0984-3115-daa5eed44993': { en: 'Clove', ar: ['كلوف'] },
  '117ed9e3-49f3-6512-3ccf-0cada7e3823b': { en: 'Cypher', ar: ['سايفر'] },
  'cc8b64c8-4b25-4ff9-6e7f-37b4da43d235': { en: 'Deadlock', ar: ['ديدلوك'] },
  'dade69b4-4f5a-8528-247b-219e5a1facd6': { en: 'Fade', ar: ['فيد'] },
  'e370fa57-4757-3604-3648-499e1f642d3f': { en: 'Gekko', ar: ['جيكو'] },
  '95b78ed7-4637-86d9-7e41-71ba8c293152': { en: 'Harbor', ar: ['هاربور'] },
  'ddd5a15c-4fbe-42fa-3789-11a55ca5ee04': { en: 'Hush', ar: ['هاش'] },
  '0e38b510-41a8-5780-5e8f-568b2a4f2d6c': { en: 'Iso', ar: ['آيزو', 'ايزو'] },
  'add6443a-41bd-e414-f6ad-e58d267f4e95': { en: 'Jett', ar: ['جيت'] },
  '601dbbe7-43ce-be57-2a40-4abd24953621': { en: 'KAY/O', ar: ['كاي أو', 'كايو'] },
  '1e58de9c-4950-5125-93e9-a0aee9f98746': { en: 'Killjoy', ar: ['كيلجوي'] },
  '7c8a4701-4de6-9355-b254-e09bc2a34b72': { en: 'Miks', ar: ['ميكس'] },
  'bb2a4828-46eb-8cd1-e765-15848195d751': { en: 'Neon', ar: ['نيون'] },
  '8e253930-4c05-31dd-1b6c-968525494517': { en: 'Omen', ar: ['أومن', 'اومن'] },
  'eb93336a-449b-9c1b-0a54-a891f7921d69': { en: 'Phoenix', ar: ['فينيكس'] },
  'f94c3b30-42be-e959-889c-5aa313dba261': { en: 'Raze', ar: ['رايز'] },
  'a3bfb853-43b2-7238-a4f1-ad90e9e46bcc': { en: 'Reyna', ar: ['رينا'] },
  '569fdd95-4d10-43ab-ca70-79becc718b46': { en: 'Sage', ar: ['سيج'] },
  '6f2a04ca-43e0-be17-7f36-b3908627744d': { en: 'Skye', ar: ['سكاي'] },
  '320b2a48-4d9b-a075-30f1-1f93a9b638fa': { en: 'Sova', ar: ['سوفا'] },
  'b444168c-4e35-8076-db47-ef9bf368f384': { en: 'Tejo', ar: ['تيجو', 'تيخو'] },
  '92eeef5d-43b5-1d4a-8d03-b3927a09034b': { en: 'Veto', ar: ['فيتو'] },
  '707eab51-4836-f488-046a-cda6bf494859': { en: 'Viper', ar: ['فايبر'] },
  'efba5359-4016-a1e5-7626-b1ae76895940': { en: 'Vyse', ar: ['فايس'] },
  'df1cb487-4902-002e-5c17-d28e83e78588': { en: 'Waylay', ar: ['وايلاي'] },
  '7f94d92c-4234-0a36-9646-3a87eb8b5c89': { en: 'Yoru', ar: ['يورو'] },
};

const AGENT_ROLE_NAMES: Record<string, string[]> = {
  Duelist: ['Duelist', 'مبارز'],
  Initiator: ['Initiator', 'مبادر'],
  Controller: ['Controller', 'متحكم'],
  Sentinel: ['Sentinel', 'حارس'],
  'مبارز': ['Duelist', 'مبارز'],
  'مبادر': ['Initiator', 'مبادر'],
  'متحكم': ['Controller', 'متحكم'],
  'حارس': ['Sentinel', 'حارس'],
};

/** Weapons have no search data source of their own (fetched inside the
 *  Valorant view), so the index is static: English name = detail-page slug. */
const VALORANT_WEAPONS: { en: string; ar: string[]; kindAr: string; kindEn: string }[] = [
  { en: 'Classic', ar: ['كلاسيك'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Shorty', ar: ['شورتي'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Frenzy', ar: ['فرينزي'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Ghost', ar: ['جوست', 'غوست'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Sheriff', ar: ['شريف'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Bandit', ar: ['بانديت'], kindAr: 'مسدس', kindEn: 'Sidearm' },
  { en: 'Stinger', ar: ['ستينجر'], kindAr: 'رشاش', kindEn: 'SMG' },
  { en: 'Spectre', ar: ['سبيكتر'], kindAr: 'رشاش', kindEn: 'SMG' },
  { en: 'Bucky', ar: ['باكي'], kindAr: 'شوتغن', kindEn: 'Shotgun' },
  { en: 'Judge', ar: ['جادج'], kindAr: 'شوتغن', kindEn: 'Shotgun' },
  { en: 'Bulldog', ar: ['بولدوج'], kindAr: 'بندقية', kindEn: 'Rifle' },
  { en: 'Guardian', ar: ['جارديان'], kindAr: 'بندقية', kindEn: 'Rifle' },
  { en: 'Phantom', ar: ['فانتوم'], kindAr: 'بندقية', kindEn: 'Rifle' },
  { en: 'Vandal', ar: ['فاندال'], kindAr: 'بندقية', kindEn: 'Rifle' },
  { en: 'Marshal', ar: ['مارشال'], kindAr: 'قناص', kindEn: 'Sniper' },
  { en: 'Outlaw', ar: ['أوتلو', 'اوتلو'], kindAr: 'قناص', kindEn: 'Sniper' },
  { en: 'Operator', ar: ['أوبريتور', 'اوبريتور', 'أوب'], kindAr: 'قناص', kindEn: 'Sniper' },
  { en: 'Ares', ar: ['أريس', 'اريس'], kindAr: 'رشاش ثقيل', kindEn: 'Machine Gun' },
  { en: 'Odin', ar: ['أودين', 'اودين'], kindAr: 'رشاش ثقيل', kindEn: 'Machine Gun' },
  { en: 'Melee', ar: ['سلاح يدوي', 'ميلي', 'سكينة'], kindAr: 'يدوي', kindEn: 'Melee' },
];

/** Maps have no detail page in the app; results land on the maps list. */
const VALORANT_MAPS: { en: string; ar: string[] }[] = [
  { en: 'Ascent', ar: ['أسنت', 'اسنت'] },
  { en: 'Bind', ar: ['بايند'] },
  { en: 'Haven', ar: ['هافن', 'هايفن'] },
  { en: 'Split', ar: ['سبليت'] },
  { en: 'Icebox', ar: ['آيس بوكس', 'ايس بوكس'] },
  { en: 'Breeze', ar: ['بريز'] },
  { en: 'Fracture', ar: ['فراكتشر'] },
  { en: 'Pearl', ar: ['بيرل'] },
  { en: 'Lotus', ar: ['لوتس'] },
  { en: 'Sunset', ar: ['سانسيت'] },
  { en: 'Abyss', ar: ['أبيس', 'ابيس'] },
  { en: 'Corrode', ar: ['كورود'] },
  { en: 'District', ar: ['ديستريكت'] },
  { en: 'Kasbah', ar: ['قصبة', 'كسباه'] },
  { en: 'Piazza', ar: ['بيازا'] },
  { en: 'Drift', ar: ['دريفت'] },
  { en: 'Glitch', ar: ['جليتش'] },
  { en: 'The Range', ar: ['ميدان الرماية', 'الرينج'] },
];

/** Runeterra regions (ids and Arabic names match championLoreData). */
const RUNETERRA_REGION_INDEX: { id: string; en: string; ar: string[] }[] = [
  { id: 'ionia', en: 'Ionia', ar: ['أيونيا', 'ايونيا', 'الأراضي الأولى'] },
  { id: 'demacia', en: 'Demacia', ar: ['ديماسيا'] },
  { id: 'noxus', en: 'Noxus', ar: ['نوكسوس'] },
  { id: 'freljord', en: 'Freljord', ar: ['فريليورد'] },
  { id: 'piltover', en: 'Piltover', ar: ['بيلتوفر'] },
  { id: 'zaun', en: 'Zaun', ar: ['زاون', 'زون'] },
  { id: 'shurima', en: 'Shurima', ar: ['شوريما'] },
  { id: 'targon', en: 'Mount Targon', ar: ['جبل تارغون', 'تارغون'] },
  { id: 'ixtal', en: 'Ixtal', ar: ['إيكستال', 'ايكستال'] },
  { id: 'bilgewater', en: 'Bilgewater', ar: ['بيلج ووتر', 'بيلجووتر'] },
  { id: 'shadowisles', en: 'Shadow Isles', ar: ['جزر الظلال', 'الظلال'] },
  { id: 'void', en: 'The Void', ar: ['الفراغ', 'الفويد', 'فويد'] },
  { id: 'bandle', en: 'Bandle City', ar: ['باندل سيتي', 'مدينة باندل', 'باندل'] },
  { id: 'runeterra', en: 'Runeterra', ar: ['رونتيرا'] },
];

const bestScore = (names: (string | undefined)[], query: string): number =>
  names.reduce((best, name) => (name ? Math.max(best, searchMatchScore(name, query)) : best), 0);

const byScoreDesc = <T extends { score: number }>(list: T[]): T[] =>
  [...list].sort((a, b) => b.score - a.score);

export function buildGlobalSearchMatches(
  rawQuery: string,
  lang: Lang,
  allChampions: DDragonChampionSummary[],
  allItems: Record<string, DDragonItemInfo>,
  allAgents: ValorantApiAgent[],
  creators: CreatorProfile[],
  limitPerGroup = 12
): SearchSuggestion[] {
  const q = rawQuery.trim();
  // A symbols-only query ("!!!", "%", "_") is a search for nothing.
  if (!q || !normalizeSearch(q)) return [];
  const ar = lang !== 'en';

  const results: SearchSuggestion[] = [];

  // Intent words describe the kind of page wanted, not the name itself:
  // "قصة ياسو" / "Yasuo story" / "سلاح فاندال" / "خريطة هافن".
  const storyIntent = /قصة|قصه|حكاية|حكايه|\bstory\b|\blore\b/i.test(q);
  const regionIntent = /منطقة|منطقه|\bregion\b/i.test(q);
  const weaponIntent = /سلاح|\bweapon\b/i.test(q);
  const mapIntent = /خريطة|خريطه|\bmap\b/i.test(q);
  const agentIntent = /عميل|\bagent\b/i.test(q);
  const glossaryIntent = /مصطلح|معنى|\bglossary\b|\bmeaning\b/i.test(q);
  const core =
    q
      .replace(/قصة|قصه|حكاية|حكايه|منطقة|منطقه|سلاح|خريطة|خريطه|عميل|مصطلح|معنى|وايلد\s*ريفت|وايلد/gi, ' ')
      .replace(/\b(story|lore|region|weapon|map|agent|glossary|meaning|wild\s*rift|lol\s*pc)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim() || q;

  // Exact intent pages should outrank fuzzy creator matches.
  const queryHasBuildIntent = /\b(build|builds)\b|بيلد|بناء/i.test(q);
  const queryWithoutBuildIntent = q.replace(/\b(build|builds)\b|بيلد|بناء/gi, ' ').trim();
  const queryHasWildRiftIntent = /wild\s*rift|وايلد\s*ريفت|وايلد/i.test(q);
  const queryHasWildRiftItemsIntent = /wild\s*rift\s*items|items\s*wild\s*rift|أدوات\s*وايلد\s*ريفت|ايتيمات\s*وايلد/i.test(q);
  const requestedYear = q.match(/\b(20\d{2})\b/)?.[1];

  if (queryHasWildRiftItemsIntent) {
    results.push({ id: 'page-wild-rift-items', category: 'page', title: ar ? 'موسوعة أدوات وايلد ريفت' : 'Wild Rift Items Encyclopedia', subtitle: ar ? 'صفحة الأدوات' : 'Items page', href: '/items/wild-rift', score: 120 });
  }
  // Bare intent words land on their section page instead of zero results.
  if (core === q && storyIntent) {
    results.push({ id: 'page-lore', category: 'page', title: ar ? 'رونتيرا: القصص والمناطق' : 'Runeterra: Stories & Regions', subtitle: ar ? 'صفحة القصص' : 'Lore page', href: '/lore', score: 110 });
  }
  if (core === q && weaponIntent) {
    results.push({ id: 'page-valorant-weapons', category: 'page', title: ar ? 'أسلحة فالورانت' : 'VALORANT Weapons', subtitle: ar ? 'صفحة الأسلحة' : 'Weapons page', href: '/valorant/weapons', score: 110 });
  }
  if (core === q && mapIntent) {
    results.push({ id: 'page-valorant-maps', category: 'page', title: ar ? 'خرائط فالورانت' : 'VALORANT Maps', subtitle: ar ? 'صفحة الخرائط' : 'Maps page', href: '/valorant/maps', score: 110 });
  }
  if (core === q && agentIntent) {
    results.push({ id: 'page-valorant-agents', category: 'page', title: ar ? 'عملاء فالورانت' : 'VALORANT Agents', subtitle: ar ? 'صفحة العملاء' : 'Agents page', href: '/valorant/agents', score: 110 });
  }
  if (core === q && glossaryIntent) {
    results.push({ id: 'page-glossary', category: 'page', title: ar ? 'المصطلحات' : 'Esports Glossary', subtitle: ar ? 'صفحة المصطلحات' : 'Glossary page', href: '/glossary', score: 110 });
  }

  // "نصل اللانهاية (Infinity Edge)" must not become "... (Infinity Edge) (Infinity Edge)".
  const bilingualTitle = (arName: string, enName?: string): string => {
    if (!enName || arName.toLowerCase().includes(enName.toLowerCase())) return arName;
    return `${arName} (${enName})`;
  };

  // 1. Champions (LoL PC / Wild Rift) + their stories
  const champMatches = byScoreDesc(
    allChampions
      .map((c) => {
        // nameEn covers "Wukong" while the Arabic UI shows "ووكونغ";
        // searchMatchScore covers Arabic spelling variants and small typos.
        const nameScore = bestScore([c.name, c.nameEn, c.id], core);
        const score = nameScore || (c.title && matchesSearch(c.title, core) ? 35 : 0);
        return { c, score };
      })
      .filter(({ score }) => score > 0)
  ).slice(0, limitPerGroup);
  for (const { c, score } of champMatches) {
    results.push({
      id: `champ-${c.id}`,
      category: 'champion',
      title: c.name,
      subtitle: queryHasWildRiftIntent
        ? ar ? 'بطل وايلد ريفت' : 'Wild Rift Champion'
        : ar ? 'بطل LoL PC / وايلد ريفت' : `Champion • ${c.title}`,
      href: queryHasWildRiftIntent ? `/wild-rift/all/${c.id}` : `/lol-pc/all/${c.id}`,
      image: getDDragonChampSquare('16.24.1', c.id),
      score,
    });
    // Every champion has a story page; surface it next to the champion,
    // first when the query actually asked for the story.
    if (score >= 70 || storyIntent) {
      results.push({
        id: `story-${c.id}`,
        category: 'story',
        title: ar ? `قصة ${c.name}` : `${c.nameEn || c.name} Story`,
        subtitle: ar ? 'قصة البطل في رونتيرا' : 'Champion story in Runeterra',
        href: `/lore/champion/${c.id}`,
        image: getDDragonChampSquare('16.24.1', c.id),
        score: score - 8 + (storyIntent ? 45 : 0),
      });
    }
  }

  if (queryHasBuildIntent) {
    const ahri = allChampions.find((c) => /^(ahri|آري|أهري)$/i.test(c.nameEn || c.name || c.id));
    if (ahri && matchesSearch('Ahri آري أهري اهري', queryWithoutBuildIntent)) {
      results.unshift({ id: 'page-ahri-build', category: 'page', title: ar ? 'بيلد آري' : 'Ahri Build', subtitle: ar ? 'بناء البطل LoL PC' : 'LoL PC champion build', href: '/lol-pc/builds/Ahri', image: getDDragonChampSquare('16.24.1', ahri.id), score: 120 });
    }
  }

  // 2. Runeterra regions
  const regionMatches = byScoreDesc(
    RUNETERRA_REGION_INDEX.map((region) => ({
      region,
      score: bestScore([region.en, region.id, ...region.ar], core) + (regionIntent || storyIntent ? 20 : 0),
    })).filter(({ score }) => score > (regionIntent || storyIntent ? 20 : 0))
  ).slice(0, limitPerGroup);
  for (const { region, score } of regionMatches) {
    results.push({
      id: `region-${region.id}`,
      category: 'region',
      title: ar ? bilingualTitle(region.ar[0], region.en) : region.en,
      subtitle: ar ? 'منطقة في رونتيرا' : 'Runeterra region',
      href: `/lore/${region.id}`,
      image: region.id === 'runeterra' ? undefined : `/lore/regions/${region.id}-hero.webp`,
      score,
    });
  }

  // 3. VALORANT Agents — matched in both languages regardless of UI language
  const agentSource =
    allAgents.length > 0
      ? allAgents.map((a) => ({
          uuid: a.uuid,
          displayName: a.displayName,
          roleName: a.role?.displayName || '',
          image: a.displayIcon as string | undefined,
        }))
      : Object.entries(AGENT_NAMES_BY_UUID).map(([uuid, names]) => ({
          uuid,
          displayName: ar ? names.ar[0] : names.en,
          roleName: '',
          image: undefined as string | undefined,
        }));
  const agentMatches = byScoreDesc(
    agentSource
      .map((a) => {
        const names = AGENT_NAMES_BY_UUID[a.uuid];
        const enName = names?.en || a.displayName;
        const arNames = names?.ar || [];
        const nameScore = bestScore([a.displayName, enName, ...arNames], core);
        const roleScore = bestScore(AGENT_ROLE_NAMES[a.roleName] || [a.roleName], core);
        const score = Math.max(nameScore, roleScore ? Math.min(roleScore, 50) : 0) + (agentIntent && nameScore ? 25 : 0);
        return { a, enName, arNames, score };
      })
      .filter(({ score }) => score > 0)
  ).slice(0, limitPerGroup);
  for (const { a, enName, arNames, score } of agentMatches) {
    const slug = enName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const arName = arNames[0] || a.displayName;
    results.push({
      id: `agent-${a.uuid}`,
      category: 'agent',
      title: ar ? bilingualTitle(arName, enName) : enName,
      subtitle: ar
        ? `عميل VALORANT${a.roleName ? ` • ${a.roleName}` : ''}`
        : `VALORANT Agent${a.roleName ? ` • ${a.roleName}` : ''}${arNames[0] ? ` • ${arNames[0]}` : ''}`,
      href: `/valorant/agents/${slug}`,
      image: a.image,
      score,
    });
  }

  // 4. VALORANT weapons and maps
  const weaponMatches = byScoreDesc(
    VALORANT_WEAPONS.map((w) => ({
      w,
      score: bestScore([w.en, ...w.ar], core) + (weaponIntent ? 25 : 0),
    })).filter(({ score }) => score > (weaponIntent ? 25 : 0))
  ).slice(0, limitPerGroup);
  for (const { w, score } of weaponMatches) {
    results.push({
      id: `weapon-${w.en.toLowerCase()}`,
      category: 'weapon',
      title: ar ? bilingualTitle(w.ar[0], w.en) : w.en,
      subtitle: ar ? `سلاح VALORANT • ${w.kindAr}` : `VALORANT Weapon • ${w.kindEn}`,
      href: `/valorant/weapons/${encodeURIComponent(w.en)}`,
      score,
    });
  }

  const mapMatches = byScoreDesc(
    VALORANT_MAPS.map((m) => ({
      m,
      score: bestScore([m.en, ...m.ar], core) + (mapIntent ? 25 : 0),
    })).filter(({ score }) => score > (mapIntent ? 25 : 0))
  ).slice(0, limitPerGroup);
  for (const { m, score } of mapMatches) {
    results.push({
      id: `map-${m.en.toLowerCase().replace(/\s+/g, '-')}`,
      category: 'map',
      title: ar ? bilingualTitle(m.ar[0], m.en) : m.en,
      subtitle: ar ? 'خريطة VALORANT' : 'VALORANT Map',
      href: '/valorant/maps',
      score,
    });
  }

  // 5. Items (Wild Rift + LoL PC) — deduplicated across WR/LoL by normalized English name
  const seenWrItems = new Set<string>();
  const wrMatches = byScoreDesc(
    Object.values(WILD_RIFT_ITEMS_DB)
      .map((it) => ({ it, score: bestScore([it.name, it.nameAr], core) }))
      .filter(({ it, score }) => {
        const k = (it.name || '').trim().toLowerCase();
        if (!k || score === 0 || seenWrItems.has(k)) return false;
        seenWrItems.add(k);
        return true;
      })
  ).slice(0, limitPerGroup);
  for (const { it, score } of wrMatches) {
    results.push({
      id: `wr-item-${it.name}`,
      category: 'item',
      title: ar ? bilingualTitle(it.nameAr, it.name) : it.name,
      subtitle: ar ? 'أداة وايلد ريفت' : 'Wild Rift Item',
      href: `/items/wild-rift/${encodeURIComponent(it.name)}`,
      score,
    });
  }

  const seenLolItems = new Set<string>();
  const lolMatches: { id: string; info: DDragonItemInfo; score: number }[] = [];
  for (const [id, info] of Object.entries(allItems)) {
    if (!info.name) continue;
    const dedupeKey = (info.nameEn || info.name).trim().toLowerCase();
    if (seenLolItems.has(dedupeKey)) continue;
    const score = bestScore([info.name, info.nameEn], core);
    if (score > 0) {
      seenLolItems.add(dedupeKey);
      lolMatches.push({ id, info, score });
    }
  }
  for (const { id, info, score } of byScoreDesc(lolMatches).slice(0, limitPerGroup)) {
    results.push({
      id: `lol-item-${id}`,
      category: 'item',
      title: ar && info.nameEn ? bilingualTitle(info.name, info.nameEn) : info.name,
      subtitle: ar ? 'أداة LoL PC' : 'LoL PC Item',
      href: `/items/lol-pc/${encodeURIComponent(info.name)}`,
      score,
    });
  }

  // 6. Glossary terms
  const normalizedCore = normalizeSearch(core);
  const glossaryMatches = byScoreDesc(
    GLOSSARY.map((term) => {
      const nameScore = bestScore([term.term, term.ar, ...(term.aliases || [])], core);
      const inDefinition =
        !nameScore &&
        normalizedCore.length >= 3 &&
        normalizeSearch([term.short, term.detail || '', term.shortEn, term.detailEn || ''].join(' ')).includes(normalizedCore);
      return { term, score: (nameScore || (inDefinition ? 30 : 0)) + (glossaryIntent && nameScore ? 25 : 0) };
    }).filter(({ score }) => score > 0)
  ).slice(0, limitPerGroup);
  for (const { term, score } of glossaryMatches) {
    const definition = ar ? term.short : term.shortEn;
    results.push({
      id: `glossary-${term.id}`,
      category: 'glossary',
      title: term.ar ? `${term.term} (${term.ar})` : term.term,
      subtitle: `${ar ? 'مصطلح' : 'Glossary'} • ${definition.length > 90 ? `${definition.slice(0, 90)}…` : definition}`,
      href: `/glossary#${term.id}`,
      score,
    });
  }

  // 7. Creators & Teams
  const creatorMatches = byScoreDesc(
    creators
      .map((c) => {
        const nameScore = bestScore([c.name, c.nameAr, c.handle], core);
        const specialtyScore = bestScore([c.specialtyAr, c.specialtyEn], core);
        return { c, score: Math.max(nameScore, specialtyScore ? Math.min(specialtyScore, 45) : 0) };
      })
      .filter(({ score }) => score > 0)
  ).slice(0, limitPerGroup);
  for (const { c, score } of creatorMatches) {
    const g = c.games[0] || 'lol-pc';
    const isTeam = c.kind === 'team';
    results.push({
      id: `creator-${c.id}`,
      category: isTeam ? 'team' : 'creator',
      title: ar ? c.nameAr || c.name : c.name,
      subtitle: isTeam
        ? ar
          ? `فريق إيسبورتس • ${c.handle}`
          : `Esports Team • ${c.handle}`
        : ar
          ? `صانع محتوى • ${c.handle}`
          : `Content Creator • ${c.handle}`,
      href: isTeam
        ? `/esports/teams/${g}/profile/${encodeURIComponent(c.id)}`
        : `/streamers/${g}/${encodeURIComponent(c.id)}`,
      image: c.avatarUrl,
      score,
    });
  }

  // Player names come from tournament rosters and take precedence over creator
  // profiles that happen to use the same handle (for example Faker).
  const playerMatches = TOURNAMENTS_DATA
    .filter((t) => !requestedYear || t.year.includes(requestedYear))
    .flatMap((t) => t.roster.map((player) => ({ t, player, score: bestScore([player.ign, player.realName], core) })))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || Number(b.t.year.match(/20\d{2}/)?.[0] || 0) - Number(a.t.year.match(/20\d{2}/)?.[0] || 0));
  const seenPlayers = new Set<string>();
  for (const { t, player, score } of playerMatches) {
    const key = player.ign.toLowerCase();
    if (seenPlayers.has(key)) continue;
    seenPlayers.add(key);
    results.push({ id: `player-${key}`, category: 'player', title: player.ign, subtitle: ar ? `لاعب ${t.game === 'lol-pc' ? 'LoL PC' : t.game} • ${t.year}` : `${t.game} player • ${t.year}`, href: `/esports/tournaments/${t.game}/${t.id}`, score });
    const rosterTeam = creators.find((c) => c.kind === 'team' && c.games.includes(t.game) && matchesSearch(c.name, t.winner));
    if (rosterTeam) {
      results.push({ id: `team-${rosterTeam.id}`, category: 'team', title: ar ? rosterTeam.nameAr || rosterTeam.name : rosterTeam.name, subtitle: ar ? `فريق • ${rosterTeam.handle}` : `Esports Team • ${rosterTeam.handle}`, href: `/esports/teams/${t.game}/profile/${encodeURIComponent(rosterTeam.id)}`, image: rosterTeam.avatarUrl, score: Math.max(score - 10, 1) });
    }
    if (seenPlayers.size >= limitPerGroup) break;
  }

  // 8. Tournaments
  const tourneyMatches = byScoreDesc(
    TOURNAMENTS_DATA.filter((t) => !requestedYear || t.year.includes(requestedYear))
      .map((t) => ({
        t,
        score: Math.max(
          bestScore([t.nameAr, t.nameEn], core),
          Math.min(bestScore([t.winner, t.location, ...(t.participatingTeams || [])], core), 55)
        ),
      }))
      .filter(({ score }) => score > 0)
  ).slice(0, limitPerGroup);
  for (const { t, score } of tourneyMatches) {
    results.push({
      id: `tourney-${t.id}`,
      category: 'tournament',
      title: ar ? t.nameAr : t.nameEn,
      subtitle: ar ? `بطولة ${t.year} • البطل: ${t.winner}` : `${t.year} Tournament • Winner: ${t.winner}`,
      href: `/esports/tournaments/${t.game}/${t.id}`,
      score,
    });
  }

  // De-duplicate by destination so the same Wild Rift item or page never shows
  // up twice when two data sources share a name, then rank exact matches
  // above fuzzy neighbours for the suggestion lists.
  const seenHref = new Set<string>();
  return byScoreDesc(
    results
      .map((r) => ({ ...r, score: r.score ?? 0 }))
      .filter((r) => {
        // Maps share the list-page href but are distinct results.
        const key = r.category === 'map' ? r.id : r.href;
        if (seenHref.has(key)) return false;
        seenHref.add(key);
        return true;
      })
  );
}

interface GlobalSearchViewProps {
  query: string;
  lang: Lang;
  allChampions: DDragonChampionSummary[];
  allItems: Record<string, DDragonItemInfo>;
  allAgents: ValorantApiAgent[];
  creators: CreatorProfile[];
  onSearchChange: (q: string) => void;
  onNavigate: (section: NavSection) => void;
}

export const GlobalSearchView: React.FC<GlobalSearchViewProps> = ({
  query,
  lang,
  allChampions,
  allItems,
  allAgents,
  creators,
  onSearchChange,
  onNavigate,
}) => {
  const BackIcon = lang !== 'en' ? ArrowRight : ArrowLeft;
  const results = useMemo(
    () => buildGlobalSearchMatches(query, lang, allChampions, allItems, allAgents, creators, 24),
    [query, lang, allChampions, allItems, allAgents, creators]
  );

  const grouped = useMemo(() => {
    return {
      champions: results.filter((r) => r.category === 'champion'),
      stories: results.filter((r) => r.category === 'story'),
      regions: results.filter((r) => r.category === 'region'),
      pages: results.filter((r) => r.category === 'page'),
      agents: results.filter((r) => r.category === 'agent'),
      weapons: results.filter((r) => r.category === 'weapon'),
      maps: results.filter((r) => r.category === 'map'),
      items: results.filter((r) => r.category === 'item'),
      glossary: results.filter((r) => r.category === 'glossary'),
      players: results.filter((r) => r.category === 'player'),
      teams: results.filter((r) => r.category === 'team'),
      creators: results.filter((r) => r.category === 'creator'),
      tournaments: results.filter((r) => r.category === 'tournament'),
    };
  }, [results]);

  const groups: {
    key: keyof typeof grouped;
    labelAr: string;
    labelEn: string;
    icon: React.ReactNode;
  }[] = [
    { key: 'champions', labelAr: 'الأبطال', labelEn: 'Champions', icon: <Shield className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'stories', labelAr: 'القصص', labelEn: 'Stories', icon: <BookOpen className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'regions', labelAr: 'مناطق رونتيرا', labelEn: 'Runeterra Regions', icon: <MapPin className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'pages', labelAr: 'الصفحات', labelEn: 'Pages', icon: <Search className="w-4 h-4 text-[var(--amber-text)]" /> },
    { key: 'agents', labelAr: 'عملاء فالورانت', labelEn: 'VALORANT Agents', icon: <Crosshair className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'weapons', labelAr: 'أسلحة فالورانت', labelEn: 'VALORANT Weapons', icon: <Crosshair className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'maps', labelAr: 'خرائط فالورانت', labelEn: 'VALORANT Maps', icon: <MapIcon className="w-4 h-4 text-[var(--game-val-text)]" /> },
    { key: 'items', labelAr: 'الأدوات', labelEn: 'Items', icon: <Package className="w-4 h-4 text-amber-400" /> },
    { key: 'glossary', labelAr: 'المصطلحات', labelEn: 'Glossary', icon: <BookOpen className="w-4 h-4 text-amber-400" /> },
    { key: 'players', labelAr: 'اللاعبون', labelEn: 'Players', icon: <Users className="w-4 h-4 text-sky-400" /> },
    { key: 'teams', labelAr: 'الفرق', labelEn: 'Teams', icon: <Users className="w-4 h-4 text-violet-400" /> },
    { key: 'creators', labelAr: 'صناع المحتوى', labelEn: 'Content Creators', icon: <Tv className="w-4 h-4 text-emerald-400" /> },
    { key: 'tournaments', labelAr: 'البطولات', labelEn: 'Tournaments', icon: <Trophy className="w-4 h-4 text-amber-400" /> },
  ];

  // The group holding the closest match comes first (exact agent above a
  // fuzzy champion, story above champion when a story was asked for);
  // equal groups keep the order above.
  const orderedGroups = groups
    .filter((grp) => grouped[grp.key].length > 0)
    .sort(
      (a, b) =>
        Math.max(...grouped[b.key].map((r) => r.score ?? 0)) -
        Math.max(...grouped[a.key].map((r) => r.score ?? 0))
    );

  return (
    <div className="page-wrap py-8 sm:py-10 page-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full text-sm font-bold"
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
        >
          <BackIcon className="w-4 h-4" />
          <span>{lang !== 'en' ? 'العودة للرئيسية' : 'Back to Home'}</span>
        </a>
        <div className="text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
          {query.trim()
            ? lang !== 'en'
              ? `${results.length} نتيجة مطابقة`
              : `${results.length} matching results`
            : lang !== 'en'
              ? 'اكتب للبحث'
              : 'Type to search'}
        </div>
      </div>

      <div className="riot-panel p-4 sm:p-5 space-y-4">
        <h1 className="text-xl sm:text-2xl font-black flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[var(--amber-text)]" />
          <span>{lang !== 'en' ? 'نتائج البحث الشامل' : 'Global Search Results'}</span>
        </h1>
        <div className="relative">
          <Search
            className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              onSearchChange(next);
              window.history.replaceState(null, '', next.trim() ? `/search/${encodeURIComponent(next.trim())}` : '/search');
            }}
            aria-label={lang !== 'en' ? 'بحث شامل في الموقع' : 'Search the whole site'}
            placeholder={lang !== 'en' ? 'ابحث عن بطل، قصة، عميل، سلاح، أداة، أو بطولة...' : 'Search champion, story, agent, weapon, item, or tournament...'}
            className="w-full py-3 ps-11 pe-4 rounded-xl text-sm outline-none border"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {!query.trim() ? (
        <div className="riot-panel p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-base font-black">
              {lang !== 'en' ? 'ابحث في كل حاجة' : 'Search everything'}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {lang !== 'en'
                ? 'أبطال، قصص، مناطق، عملاء، أسلحة، أدوات، فرق، صنّاع محتوى، بطولات...'
                : 'Champions, stories, regions, agents, weapons, items, teams, creators, tournaments...'}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { q: 'Ahri', label: 'آهري' },
              { q: 'Yasuo', label: 'ياسو' },
              { q: 'Lux', label: 'لوكس' },
              { q: 'Jinx', label: 'جينكس' },
              { q: 'Lee Sin', label: 'لي سين' },
            ].map((s) => (
              <button
                key={s.q}
                type="button"
                onClick={() => {
                  onSearchChange(s.q);
                  window.history.replaceState(null, '', `/search/${encodeURIComponent(s.q)}`);
                }}
                className="px-3.5 py-2 min-h-9 rounded-full text-xs font-bold border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)', color: 'var(--text-primary)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'lol-pc' as NavSection, label: lang !== 'en' ? 'أبطال لول PC' : 'LoL PC champions' },
              { id: 'wild-rift' as NavSection, label: 'وايلد ريفت' },
              { id: 'valorant' as NavSection, label: 'فالورانت' },
              { id: 'items' as NavSection, label: lang !== 'en' ? 'الأدوات' : 'Items' },
              { id: 'esports' as NavSection, label: lang !== 'en' ? 'البطولات' : 'Esports' },
              { id: 'streamers' as NavSection, label: lang !== 'en' ? 'صنّاع المحتوى' : 'Creators' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onNavigate(s.id)}
                className="px-3 py-2.5 min-h-10 rounded-xl text-xs font-extrabold border cursor-pointer hover:opacity-80 text-center"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="riot-panel p-10 text-center space-y-2">
          <div className="text-base font-black">
            {lang !== 'en' ? `مفيش نتائج مطابقة لـ «${query}»` : `No results found for "${query}"`}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {lang !== 'en' ? 'جرّب البحث باسم بطل (مثل آهري أو Ahri) أو قصة أو عميل أو سلاح أو أداة أو صانع محتوى.' : 'Try searching for a champion (like Ahri), a story, an agent, a weapon, an item, or a creator.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {orderedGroups.map((grp) => {
            const list = grouped[grp.key];
            return (
              <section key={grp.key} className="space-y-3">
                <h2 className="text-base font-black flex items-center gap-2">
                  {grp.icon}
                  <span>{lang !== 'en' ? `${grp.labelAr} (${list.length})` : `${grp.labelEn} (${list.length})`}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {list.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="riot-card p-3.5 min-h-[56px] flex items-center gap-3 text-start hover:border-[var(--amber-text)]/50 transition-colors"
                    >
                      {item.image ? (
                        <img src={item.image} alt={item.title} className="w-10 h-10 rounded-lg object-cover shrink-0" loading="lazy" />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: 'var(--bg-muted)' }}
                        >
                          {grp.icon}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-sm break-words">{item.title}</div>
                        <div className="text-xs break-words" style={{ color: 'var(--text-secondary)' }}>
                          {item.subtitle}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
