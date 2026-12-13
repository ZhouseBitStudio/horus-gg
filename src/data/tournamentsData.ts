export interface RosterMember {
  ign: string;
  realName?: string;
  role: string;
  country?: string;
  mvp?: boolean;
}

export interface TournamentMatchRecord {
  id: string;
  stageAr: string;
  stageEn: string;
  date: string; // YYYY-MM-DD
  timeCairo?: string;
  team1: string;
  team2: string;
  score1?: number;
  score2?: number;
  winnerIndex?: 1 | 2;
}

export interface TournamentRecord {
  id: string;
  editionKey?: string;
  /** Stable competition id shared by all years of one event series. */
  seriesKey?: string;
  game: 'lol-pc' | 'valorant' | 'wild-rift';
  scope: 'global' | 'mena' | 'regional';
  nameAr: string;
  nameEn: string;
  year: string;
  windowStart?: string;
  windowEnd?: string;
  /** Date of the grand final when the full event window is not curated. */
  finalDate?: string;
  location: string;
  prizePool?: string;
  teamsCount?: number;
  winner: string;
  /** Number of distinct official split titles represented by this season row. */
  titleCount?: number;
  /** Per-team counts for season rows that combine multiple editions or winners. */
  championTitleCounts?: { team: string; count: number; labelAr?: string; labelEn?: string }[];
  /** Years represented by a curated historical title summary. */
  titleYears?: string[];
  winnerLogo?: string;
  runnerUp?: string;
  score?: string;
  status?: 'complete' | 'partial' | 'unavailable';
  lastVerified?: string;
  notesAr: string;
  notesEn: string;
  roster: RosterMember[];
  coach?: string;
  participatingTeams: string[];
  matches?: TournamentMatchRecord[];
  officialSourceUrl?: string;
  sourceLabel?: string;
  broadcastChannels?: { label: string; url: string }[];
}

const historicalWorlds = (
  year: string,
  winner: string,
  runnerUp: string,
  score1: number,
  score2: number,
  finalDate: string,
  winnerLogo?: string,
): TournamentRecord => ({
  id: `lol-worlds-${year}`,
  editionKey: `lol-pc/${year}/worlds`,
  game: 'lol-pc',
  scope: 'global',
  nameAr: `بطولة العالم ليج أوف ليجيندز (Worlds ${year})`,
  nameEn: `League of Legends World Championship ${year}`,
  year,
  finalDate,
  location: 'Global Finals',
  winner,
  runnerUp,
  score: `${score1} - ${score2}`,
  winnerLogo,
  status: 'complete',
  notesAr: `فاز ${winner} بنهائي Worlds ${year} بنتيجة ${score1}-${score2} أمام ${runnerUp}.`,
  notesEn: `${winner} won the Worlds ${year} final ${score1}-${score2} against ${runnerUp}.`,
  roster: [],
  participatingTeams: [winner, runnerUp],
  matches: [{
    id: `worlds-${year}-final`,
    stageAr: 'النهائي',
    stageEn: 'Grand Final',
    date: finalDate,
    team1: winner,
    team2: runnerUp,
    score1,
    score2,
    winnerIndex: 1,
  }],
  officialSourceUrl: `https://liquipedia.net/leagueoflegends/World_Championship/${year}`,
  sourceLabel: 'Liquipedia',
});

const historicalValorantEvent = (year: string, event: string, winner: string): TournamentRecord => ({
  id: `val-${year}-${event.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  seriesKey: event.startsWith('Masters') ? 'val-masters' : undefined,
  game: 'valorant',
  scope: 'global',
  nameAr: `بطولة فالورانت ${year} (${event})`,
  nameEn: `VCT ${event} ${year}`,
  year,
  location: 'Global event',
  winner,
  notesAr: `بطل البطولة الدولية الرسمية VCT ${event} لعام ${year}.`,
  notesEn: `Official VCT international champion: ${event} ${year}.`,
  roster: [],
  participatingTeams: [winner],
  officialSourceUrl: 'https://en.wikipedia.org/wiki/Valorant_Champions_Tour',
  sourceLabel: 'VCT results history',
});

const HISTORICAL_VALORANT_EVENTS: TournamentRecord[] = [
  historicalValorantEvent('2021', 'Masters Reykjavík', 'Sentinels'),
  historicalValorantEvent('2021', 'Masters Berlin', 'Gambit Esports'),
  historicalValorantEvent('2021', 'Champions', 'Acend'),
  historicalValorantEvent('2022', 'Masters Reykjavík', 'OpTic Gaming'),
  historicalValorantEvent('2022', 'Masters Copenhagen', 'FunPlus Phoenix'),
  historicalValorantEvent('2022', 'Champions', 'LOUD'),
  historicalValorantEvent('2023', 'LOCK//IN', 'Fnatic'),
  historicalValorantEvent('2023', 'Masters Tokyo', 'Fnatic'),
  historicalValorantEvent('2023', 'Champions', 'Evil Geniuses'),
  historicalValorantEvent('2024', 'Masters Madrid', 'Sentinels'),
  historicalValorantEvent('2024', 'Masters Shanghai', 'Gen.G Esports'),
  historicalValorantEvent('2025', 'Masters Bangkok', 'T1'),
  historicalValorantEvent('2025', 'Masters Toronto', 'Paper Rex'),
  historicalValorantEvent('2026', 'Masters Santiago', 'Nongshim RedForce'),
  historicalValorantEvent('2026', 'Masters London', 'Leviatán'),
];

export const TOURNAMENTS_DATA: TournamentRecord[] = [
  ...HISTORICAL_VALORANT_EVENTS,
  {
    id: 'lol-lec-g2-history-through-2025',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'ألقاب G2 التاريخية في EU LCS / LEC (حتى 2025)',
    nameEn: 'G2 Esports EU LCS / LEC titles through 2025',
    year: '2016–2025',
    location: 'Europe / EMEA',
    winner: 'G2 Esports',
    titleCount: 17,
    titleYears: ['2016 Spring', '2016 Summer', '2017 Spring', '2017 Summer', '2019 Spring', '2019 Summer', '2020 Spring', '2020 Summer', '2022 Spring', '2023 Winter', '2023 Summer', '2023 Season Finals', '2024 Winter', '2024 Spring', '2024 Summer', '2024 Season Finals', '2025 Summer'],
    notesAr: 'سجل تاريخي مجمّع للألقاب الأوروبية قبل ألقاب موسم 2026 المسجلة منفصلة.',
    notesEn: 'Historical summary of G2’s EU LCS / LEC split titles before the separately recorded 2026 season.',
    roster: [],
    participatingTeams: ['G2 Esports'],
    officialSourceUrl: 'https://www.talkesport.com/wiki/lists/lec-winners/',
    sourceLabel: 'LEC title history',
  },
  {
    id: 'lol-lec-fnatic-history',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'ألقاب Fnatic الأوروبية التاريخية',
    nameEn: 'Fnatic EU LCS / LEC title history',
    year: '2013–2018',
    location: 'Europe / EMEA',
    winner: 'Fnatic',
    titleCount: 7,
    titleYears: ['2013 Spring', '2013 Summer', '2014 Spring', '2015 Spring', '2015 Summer', '2018 Spring', '2018 Summer'],
    notesAr: 'سبعة ألقاب دوري أوروبي، بحسب سجل أبطال الدوري.',
    notesEn: 'Seven European league titles, listed by split in the league winners history.',
    roster: [],
    participatingTeams: ['Fnatic'],
    officialSourceUrl: 'https://www.talkesport.com/wiki/lists/lec-winners/',
    sourceLabel: 'LEC title history',
  },
  {
    id: 'lol-lck-t1-history-through-2022',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'ألقاب T1 التاريخية في LCK حتى 2022',
    nameEn: 'T1 LCK title history through 2022',
    year: '2013–2022',
    location: 'South Korea',
    winner: 'T1',
    titleCount: 10,
    titleYears: ['2013 Summer', '2013–14 Winter', '2015 Spring', '2015 Summer', '2016 Spring', '2017 Spring', '2019 Spring', '2019 Summer', '2020 Spring', '2022 Spring'],
    notesAr: 'الألقاب العشرة مسجلة حسب سجل الفائزين بالدوري؛ الاسم التاريخي للفريق كان SK Telecom T1.',
    notesEn: 'Ten league titles listed by split; the team competed under the SK Telecom T1 name for earlier wins.',
    roster: [],
    participatingTeams: ['T1'],
    officialSourceUrl: 'https://en.wikipedia.org/wiki/League_of_Legends_Champions_Korea',
    sourceLabel: 'LCK title history',
  },
  {
    id: 'lol-lck-geng-history-through-2025',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'ألقاب Gen.G في LCK حتى 2025',
    nameEn: 'Gen.G LCK title history through 2025',
    year: '2022–2025',
    location: 'South Korea',
    winner: 'Gen.G Esports',
    titleCount: 5,
    titleYears: ['2022 Summer', '2023 Spring', '2023 Summer', '2024 Spring', '2025 Season'],
    notesAr: 'خمسة ألقاب دوري قبل لقب موسم 2026 المسجل منفصلًا.',
    notesEn: 'Five league titles before the separately recorded 2026 season title.',
    roster: [],
    participatingTeams: ['Gen.G Esports'],
    officialSourceUrl: 'https://www.talkesport.com/wiki/lists/lck-winners/',
    sourceLabel: 'LCK title history',
  },
  {
    id: 'lol-iac-anubis-2020',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'كأس Intel Arabian Cup 2020',
    nameEn: 'Intel Arabian Cup 2020',
    year: '2020',
    location: 'MENA',
    winner: 'Anubis Gaming',
    notesAr: 'فاز Anubis Gaming بالنسخة الافتتاحية من كأس العرب للعبة League of Legends.',
    notesEn: 'Anubis Gaming won the inaugural Intel Arabian Cup for League of Legends.',
    roster: [],
    participatingTeams: ['Anubis Gaming'],
    officialSourceUrl: 'https://gulfbusiness.com/en/2020/uncategorized/egypts-anubis-gaming-wins-inaugural-riot-games-intel-arabian-cup/',
    sourceLabel: 'Gulf Business',
  },
  {
    id: 'lol-iac-geekay-2021-2022',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'نهائيات Intel Arabian Cup 2021 و2022',
    nameEn: 'Intel Arabian Cup Grand Finals 2021–2022',
    year: '2021–2022',
    location: 'MENA',
    winner: 'Geekay Esports',
    titleCount: 2,
    titleYears: ['2021', '2022'],
    notesAr: 'فاز Geekay بنهائيات IAC لعامين متتاليين، وأكدت المنظمة ذلك في إعلانها.',
    notesEn: 'Geekay won the IAC Grand Finals in consecutive years; the organization confirmed both titles.',
    roster: [],
    participatingTeams: ['Geekay Esports'],
    officialSourceUrl: 'https://kw.linkedin.com/posts/geekay-games_geekay-esports-league-of-legends-team-returned-activity-7005812889961787392-4cB5',
    sourceLabel: 'Geekay Esports',
  },
  {
    id: 'wildrift-icons-nova-2022',
    game: 'wild-rift',
    scope: 'global',
    nameAr: 'بطولة Icons العالمية 2022',
    nameEn: 'Wild Rift Icons Global Championship 2022',
    year: '2022',
    finalDate: '2022-07-09',
    location: 'Singapore',
    winner: 'Nova Esports',
    runnerUp: 'J Team',
    score: '4 - 0',
    notesAr: 'تُوّج Nova Esports بأول لقب عالمي في تاريخ Wild Rift بعد الفوز على J Team.',
    notesEn: 'Nova Esports won the inaugural Wild Rift world championship, defeating J Team 4–0.',
    roster: [],
    participatingTeams: ['Nova Esports', 'J Team'],
    officialSourceUrl: 'https://wildrift.leagueoflegends.com/en-us/news/esports/nova-esports-have-been-crowned-the-first-wild-rift-world-champions/',
    sourceLabel: 'Riot Games',
  },
  // ================= LOL PC: WORLDS =================
  {
    id: 'lol-worlds-2026',
    editionKey: 'lol-pc/2026/worlds',
    game: 'lol-pc',
    scope: 'global',
    nameAr: 'بطولة العالم ليج أوف ليجيندز (Worlds 2026)',
    nameEn: 'League of Legends World Championship 2026',
    year: '2026',
    windowStart: '2026-10-15',
    windowEnd: '2026-11-15',
    location: 'Global Finals',
    prizePool: 'US$5,000,000',
    teamsCount: 19,
    winner: 'Bilibili Gaming (BLG)',
    runnerUp: 'Gen.G',
    score: '3 - 1',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: 'توج فريق BLG الصيني بلقب العالم 2026 بنتيجة 3-1 أمام Gen.G، وحصل Knight على جائزة أفضل لاعب في النهائي (Finals MVP).',
    notesEn: 'Bilibili Gaming claimed the 2026 Worlds title (3-1 vs Gen.G) with Knight earning Finals MVP.',
    coach: 'Daeny / Ben',
    roster: [
      { ign: 'Bin', realName: 'Chen Ze-Bin', role: 'Top', country: '🇨🇳' },
      { ign: 'Xun', realName: 'Peng Li-Xun', role: 'Jungle', country: '🇨🇳' },
      { ign: 'Knight', realName: 'Zhuo Ding', role: 'Mid', country: '🇨🇳', mvp: true },
      { ign: 'Viper', realName: 'Park Do-hyeon', role: 'Bot', country: '🇰🇷' },
      { ign: 'ON', realName: 'Luo Wenjun', role: 'Support', country: '🇨🇳' },
    ],
    participatingTeams: [
      'Bilibili Gaming (BLG)',
      'Gen.G',
      'T1',
      'Hanwha Life',
      'G2 Esports',
      'TES',
      "Anyone's Legend",
      'Invictus Gaming',
      'Karmine Corp',
      'Movistar KOI',
      'CTBC Flying Oyster',
      'MVK',
      'LØS',
      'FURIA',
      'Cloud9 KIA',
      'Team Liquid Alienware',
      'Team Secret Whales',
      'LYON',
      'Dplus KIA',
    ],
    matches: [
      { id: 'w26-final', stageAr: 'النهائي', stageEn: 'Grand Final', date: '2026-11-14', team1: 'Bilibili Gaming (BLG)', team2: 'Gen.G', score1: 3, score2: 1, winnerIndex: 1 },
      { id: 'w26-sw-1', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'Team Liquid Alienware', team2: 'CTBC Flying Oyster', score1: 0, score2: 1, winnerIndex: 2 },
      { id: 'w26-sw-2', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'LØS', team2: 'T1', score1: 0, score2: 1, winnerIndex: 2 },
      { id: 'w26-sw-3', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'LYON', team2: 'Team Secret Whales', score1: 1, score2: 0, winnerIndex: 1 },
      { id: 'w26-sw-4', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'TES', team2: "Anyone's Legend", score1: 1, score2: 0, winnerIndex: 1 },
      { id: 'w26-sw-5', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'Movistar KOI', team2: 'CTBC Flying Oyster', score1: 1, score2: 0, winnerIndex: 1 },
      { id: 'w26-sw-6', stageAr: 'المرحلة السويسرية', stageEn: 'Swiss Stage', date: '2026-10-24', timeCairo: '01:00', team1: 'LØS', team2: 'G2 Esports', score1: 0, score2: 1, winnerIndex: 2 },
    ],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/World_Championship/2026',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@lolesports)', url: 'https://www.youtube.com/@lolesports' },
      { label: 'Twitch (riotgames)', url: 'https://www.twitch.tv/riotgames' },
    ],
  },
  {
    id: 'lol-worlds-2025',
    editionKey: 'lol-pc/2025/worlds',
    game: 'lol-pc',
    scope: 'global',
    nameAr: 'بطولة العالم ليج أوف ليجيندز (Worlds 2025)',
    nameEn: 'League of Legends World Championship 2025',
    year: '2025',
    windowStart: '2025-10-14',
    windowEnd: '2025-11-09',
    finalDate: '2025-11-09',
    location: 'Global Finals',
    prizePool: 'US$5,000,000',
    teamsCount: 17,
    winner: 'T1',
    winnerLogo: '/avatars/t1.webp',
    runnerUp: 'KT Rolster',
    score: '3 - 2',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: 'فاز T1 على KT Rolster بنتيجة 3-2 في النهائي يوم 9 نوفمبر، وحصل Gumayusi على جائزة Finals MVP.',
    notesEn: 'T1 defeated KT Rolster 3-2 in the final on November 9; Gumayusi won Finals MVP.',
    coach: 'kkOma (Kim Jeong-gyun)',
    roster: [
      { ign: 'Doran', realName: 'Choi Hyeon-joon', role: 'Top', country: '🇰🇷' },
      { ign: 'Oner', realName: 'Moon Hyeon-jun', role: 'Jungle', country: '🇰🇷' },
      { ign: 'Faker', realName: 'Lee Sang-hyeok', role: 'Mid', country: '🇰🇷' },
      { ign: 'Gumayusi', realName: 'Lee Min-hyeong', role: 'Bot', country: '🇰🇷', mvp: true },
      { ign: 'Keria', realName: 'Ryu Min-seok', role: 'Support', country: '🇰🇷' },
    ],
    participatingTeams: ['T1', 'KT Rolster', 'BLG', 'Gen.G', 'LNG', 'G2 Esports', 'Team Liquid'],
    matches: [{ id: 'w25-final', stageAr: 'النهائي', stageEn: 'Grand Final', date: '2025-11-09', team1: 'T1', team2: 'KT Rolster', score1: 3, score2: 2, winnerIndex: 1 }],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/World_Championship/2025',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@lolesports)', url: 'https://www.youtube.com/@lolesports' },
      { label: 'Twitch (riotgames)', url: 'https://www.twitch.tv/riotgames' },
    ],
  },
  {
    id: 'lol-worlds-2024',
    editionKey: 'lol-pc/2024/worlds',
    game: 'lol-pc',
    scope: 'global',
    nameAr: 'بطولة العالم ليج أوف ليجيندز (Worlds 2024)',
    nameEn: 'League of Legends World Championship 2024',
    year: '2024',
    windowStart: '2024-09-25',
    windowEnd: '2024-11-02',
    location: 'London, UK',
    prizePool: '$2,225,000',
    teamsCount: 20,
    winner: 'T1',
    winnerLogo: '/avatars/t1.webp',
    runnerUp: 'Bilibili Gaming (BLG)',
    score: '3 - 2',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: 'فاز T1 باللقب الخامس في تاريخه في لندن بنتيجة 3-2 أمام BLG وحصل Faker على Finals MVP.',
    notesEn: 'T1 won their 5th Worlds trophy in London (3-2 vs BLG); Faker won Finals MVP.',
    coach: 'kkOma (Kim Jeong-gyun)',
    roster: [
      { ign: 'Zeus', realName: 'Choi Woo-je', role: 'Top', country: '🇰🇷' },
      { ign: 'Oner', realName: 'Moon Hyeon-jun', role: 'Jungle', country: '🇰🇷' },
      { ign: 'Faker', realName: 'Lee Sang-hyeok', role: 'Mid', country: '🇰🇷', mvp: true },
      { ign: 'Gumayusi', realName: 'Lee Min-hyeong', role: 'Bot', country: '🇰🇷' },
      { ign: 'Keria', realName: 'Ryu Min-seok', role: 'Support', country: '🇰🇷' },
    ],
    participatingTeams: ['T1', 'Bilibili Gaming (BLG)', 'Gen.G', 'Weibo Gaming', 'Top Esports', 'FlyQuest', 'G2 Esports'],
    matches: [
      { id: 'w24-final', stageAr: 'النهائي', stageEn: 'Grand Final', date: '2024-11-02', team1: 'T1', team2: 'Bilibili Gaming (BLG)', score1: 3, score2: 2, winnerIndex: 1 },
    ],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/World_Championship/2024',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@lolesports)', url: 'https://www.youtube.com/@lolesports' },
      { label: 'Twitch (riotgames)', url: 'https://www.twitch.tv/riotgames' },
    ],
  },
  // Full League of Legends World Championship winner history.
  historicalWorlds('2023', 'T1', 'Weibo Gaming', 3, 0, '2023-11-19', '/avatars/t1.webp'),
  historicalWorlds('2022', 'DRX', 'T1', 3, 2, '2022-11-05', '/avatars/drx.webp'),
  historicalWorlds('2021', 'EDward Gaming', 'DWG KIA', 3, 2, '2021-11-06'),
  historicalWorlds('2020', 'DAMWON Gaming', 'Suning', 3, 1, '2020-10-31'),
  historicalWorlds('2019', 'FunPlus Phoenix', 'G2 Esports', 3, 0, '2019-11-10'),
  historicalWorlds('2018', 'Invictus Gaming', 'Fnatic', 3, 0, '2018-11-03'),
  historicalWorlds('2017', 'Samsung Galaxy', 'SK Telecom T1', 3, 0, '2017-11-04', '/avatars/kr-geng.webp'),
  historicalWorlds('2016', 'SK Telecom T1', 'Samsung Galaxy', 3, 2, '2016-10-29', '/avatars/t1.webp'),
  historicalWorlds('2015', 'SK Telecom T1', 'KOO Tigers', 3, 1, '2015-10-31', '/avatars/t1.webp'),
  historicalWorlds('2014', 'Samsung White', 'Royal Club', 3, 1, '2014-10-19', '/avatars/kr-geng.webp'),
  historicalWorlds('2013', 'SK Telecom T1', 'Royal Club', 3, 0, '2013-10-04', '/avatars/t1.webp'),
  historicalWorlds('2012', 'Taipei Assassins', 'Azubu Frost', 3, 1, '2012-10-13'),
  historicalWorlds('2011', 'Fnatic', 'Against All Authority', 2, 1, '2011-06-20'),

  // ================= LOL PC: MENA ARABIAN LEAGUE =================
  {
    id: 'lol-al-2026',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي لول (Arabian League 2026 Spring & Summer)',
    nameEn: 'Arabian League 2026 (MENA)',
    year: '2026',
    location: 'MENA Region',
    winner: 'Anubis Gaming & FN Esports',
    titleCount: 3,
    championTitleCounts: [
      { team: 'Anubis Gaming', count: 2 },
      { team: 'FN Esports', count: 1, labelAr: 'الدوري العربي الشتوي', labelEn: 'Arabian League Winter' },
    ],
    winnerLogo: '/avatars/anubis.webp',
    notesAr: 'سيطر فريق Anubis Gaming المصري على بطولتي Spring و Summer 2026، بينما فاز FN Esports ببطولة Winter 2026.',
    notesEn: 'Anubis Gaming won both Spring & Summer 2026 splits; FN Esports won Winter 2026.',
    coach: 'DivineOne (Jason Annel Quibin)',
    roster: [
      { ign: 'Maged', realName: 'Maged Marwan', role: 'Top', country: '🇪🇬' },
      { ign: 'Theocacs', realName: 'Theo Sauda', role: 'Jungle', country: '🌍' },
      { ign: 'Giyuu', realName: 'Ahmad Charif', role: 'Mid', country: '🇱🇧' },
      { ign: 'Shy Carry', realName: 'Đorđe Stišović', role: 'Bot', country: '🇷🇸' },
      { ign: 'Bloody Butcher', realName: 'B Butcher', role: 'Support', country: '🌍' },
    ],
    participatingTeams: ['Anubis Gaming', 'FN Esports', 'Geekay Esports', 'Nigma Galaxy', 'Twisted Minds', 'RA\'AD'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2026/Summer',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (LoL Arabia)', url: 'https://www.youtube.com/@leagueoflegendsarabia' },
      { label: 'Twitch (lolesports_ar)', url: 'https://www.twitch.tv/lolesports_ar' },
    ],
  },
  {
    id: 'lol-al-2025',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي لول (Arabian League 2025)',
    nameEn: 'Arabian League 2025 (Winter, Spring & Summer)',
    year: '2025',
    location: 'MENA Region',
    winner: 'Geekay Esports',
    titleCount: 3,
    winnerLogo: '/avatars/geekay.webp',
    notesAr: 'هيمن فريق Geekay Esports على جميع بطولات الدوري العربي في 2025 (Winter, Spring, Summer) و2024 Summer.',
    notesEn: 'Geekay Esports swept all three 2025 Arabian League splits (Winter, Spring, Summer).',
    roster: [
      { ign: 'Thun', realName: 'Emirhan Yılmaz', role: 'Top', country: '🇹🇷' },
      { ign: 'Mojito', realName: 'Berk Metal', role: 'Jungle', country: '🇹🇷' },
      { ign: 'Serin', realName: 'İbrahim Ergüzer', role: 'Mid', country: '🇹🇷' },
      { ign: 'HolyPhoenix', realName: 'Anıl İbrahim Işık', role: 'Bot', country: '🇹🇷' },
      { ign: 'Sparxz', realName: 'Berkant Küçükaydın', role: 'Support', country: '🇹🇷' },
    ],
    participatingTeams: ['Geekay Esports', 'Nigma Galaxy MENA', 'Anubis Gaming', 'RA\'AD', 'Twisted Minds'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2025/Summer',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (LoL Arabia)', url: 'https://www.youtube.com/@leagueoflegendsarabia' },
      { label: 'Twitch (lolesports_ar)', url: 'https://www.twitch.tv/lolesports_ar' },
    ],
  },
  {
    id: 'lol-al-2024-summer',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي (Arabian League 2024 Summer)',
    nameEn: 'Arabian League 2024 Summer (MENA)',
    year: '2024',
    location: 'MENA Region',
    winner: 'Geekay Esports',
    winnerLogo: '/avatars/geekay.webp',
    notesAr: 'تُسجل البطولة كنسخة مستقلة من الدوري العربي.',
    notesEn: 'Recorded as a separate Arabian League split title.',
    roster: [],
    participatingTeams: ['Geekay Esports', 'Nigma Galaxy MENA', 'Anubis Gaming'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2024/Summer',
    sourceLabel: 'Liquipedia',
  },
  {
    id: 'lol-al-2023-summer',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي (Arabian League 2023 Summer)',
    nameEn: 'Arabian League 2023 Summer (MENA)',
    year: '2023',
    location: 'MENA Region',
    winner: 'Anubis Gaming',
    winnerLogo: '/avatars/anubis.webp',
    notesAr: 'أول لقب صيفي مسجل لأنوبيس في الدوري العربي.',
    notesEn: 'Anubis Gaming won the 2023 Summer Arabian League.',
    roster: [],
    participatingTeams: ['Anubis Gaming', 'Geekay Esports', 'Nigma Galaxy'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2023/Summer',
    sourceLabel: 'Liquipedia',
  },
  {
    id: 'lol-al-2023-spring',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي (Arabian League 2023 Spring)',
    nameEn: 'Arabian League 2023 Spring (MENA)',
    year: '2023',
    location: 'MENA Region',
    winner: 'Geekay Esports',
    winnerLogo: '/avatars/geekay.webp',
    notesAr: 'سُجل Geekay Esports بطلًا لأول نسخة ربيعية من الدوري العربي.',
    notesEn: 'Geekay Esports won the inaugural Spring split of the Arabian League.',
    roster: [],
    participatingTeams: ['Geekay Esports', 'Anubis Gaming', 'Nigma Galaxy'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2023/Spring',
    sourceLabel: 'Liquipedia',
  },
  {
    id: 'lol-al-2024-spring',
    game: 'lol-pc',
    scope: 'mena',
    nameAr: 'الدوري العربي لول (Arabian League 2024 Spring)',
    nameEn: 'Arabian League 2024 Spring (MENA)',
    year: '2024',
    location: 'MENA Region',
    winner: 'Nigma Galaxy MENA',
    winnerLogo: '/avatars/nigma.webp',
    notesAr: 'فاز فريق Nigma Galaxy ببطولة الربيع 2024 قبل انتقال السيطرة إلى Geekay في الصيف.',
    notesEn: 'Nigma Galaxy MENA captured the 2024 Spring title.',
    roster: [
      { ign: 'Ragner', realName: 'İbrahim Aslan', role: 'Top', country: '🇹🇷' },
      { ign: 'Gilius', role: 'Jungle', country: '🇩🇪' },
      { ign: 'Toucouille', realName: 'Magomed Gasanov', role: 'Mid', country: '🇫🇷' },
      { ign: 'Smiley', realName: 'Linas Šimkus', role: 'Bot', country: '🇱🇹' },
      { ign: 'AbaDed', realName: 'Eren Çöktü', role: 'Support', country: '🇹🇷' },
    ],
    participatingTeams: ['Nigma Galaxy MENA', 'Geekay Esports', 'Anubis Gaming', 'Team RA\'AD', 'Fox Gaming'],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/Arabian_League/2024/Spring',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (LoL Arabia)', url: 'https://www.youtube.com/@leagueoflegendsarabia' },
      { label: 'Twitch (lolesports_ar)', url: 'https://www.twitch.tv/lolesports_ar' },
    ],
  },

  // ================= VALORANT: CHAMPIONS (WORLDS) =================
  {
    id: 'val-champions-2026',
    game: 'valorant',
    scope: 'global',
    nameAr: 'بطولة العالم فالورانت (VALORANT Champions 2026)',
    nameEn: 'VALORANT Champions 2026 (Shanghai)',
    year: '2026',
    windowStart: '2026-09-24',
    windowEnd: '2026-10-18',
    location: 'Shanghai, China',
    prizePool: 'US$2,250,000',
    winner: 'LOUD',
    winnerLogo: '/avatars/loud.webp',
    notesAr: 'توج فريق LOUD البرازيلي ببطولة العالم في شنغهاي 2026 بتشكيلة شابة جديدة.',
    notesEn: 'LOUD won VALORANT Champions 2026 in Shanghai with their refreshed Americas roster.',
    roster: [
      { ign: 'DaviH', realName: 'David Cruz', role: 'Player', country: '🇵🇹' },
      { ign: 'erde', realName: 'Roberto Lobos', role: 'Player', country: '🇨🇱' },
      { ign: 'Darker', realName: 'Sebastián Castro', role: 'Player', country: '🇦🇷' },
      { ign: 'lukxo', realName: 'Lucca Travaioli', role: 'Player', country: '🇧🇷' },
      { ign: 'tkzin', realName: 'Enzo Zimiani', role: 'Player', country: '🇧🇷' },
    ],
    participatingTeams: ['LOUD', 'NRG', 'EDward Gaming', 'Fnatic', 'Paper Rex', 'Team Heretics'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2026/Champions',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@ValorantEsports)', url: 'https://www.youtube.com/@ValorantEsports' },
      { label: 'Twitch (valorant)', url: 'https://www.twitch.tv/valorant' },
    ],
  },
  {
    id: 'val-champions-2025',
    game: 'valorant',
    scope: 'global',
    nameAr: 'بطولة العالم فالورانت (VALORANT Champions 2025)',
    nameEn: 'VALORANT Champions 2025 (Paris)',
    year: '2025',
    location: 'Paris, France',
    winner: 'NRG',
    winnerLogo: '/avatars/nrg.webp',
    notesAr: 'فاز فريق NRG الأمريكي ببطولة العالم 2025 في باريس بقيادة FNS و Ethan.',
    notesEn: 'NRG lifted the VALORANT Champions 2025 trophy in Paris.',
    roster: [
      { ign: 'Ethan', realName: 'Ethan Arnold', role: 'Initiator / Flex', country: '🇺🇸' },
      { ign: 'FNS', realName: 'Pujan Mehta', role: 'IGL / Sentinel', country: '🇨🇦' },
      { ign: 's0m', realName: 'Sam Oh', role: 'Controller', country: '🇺🇸' },
      { ign: 'mada', realName: 'Alan Reynoso', role: 'Duelist', country: '🇲🇽' },
      { ign: 'Verno / brawk', role: 'Initiator', country: '🇺🇸' },
    ],
    participatingTeams: ['NRG', 'Fnatic', 'EDward Gaming', 'Team Heretics', 'DRX', 'Sentinels'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2025/Champions',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@ValorantEsports)', url: 'https://www.youtube.com/@ValorantEsports' },
      { label: 'Twitch (valorant)', url: 'https://www.twitch.tv/valorant' },
    ],
  },
  {
    id: 'val-champions-2024',
    game: 'valorant',
    scope: 'global',
    nameAr: 'بطولة العالم فالورانت (VALORANT Champions 2024)',
    nameEn: 'VALORANT Champions 2024 (Seoul)',
    year: '2024',
    location: 'Seoul, South Korea',
    winner: 'EDward Gaming',
    runnerUp: 'Team Heretics',
    score: '3 - 2',
    notesAr: 'أول فريق صيني يحقق لقب Champions في التاريخ بقيادة ZmjjKK.',
    notesEn: 'EDward Gaming became China\'s first VALORANT World Champions in Seoul.',
    coach: 'Muggle (Tang Shijun)',
    roster: [
      { ign: 'ZmjjKK', realName: 'Zheng Yongkang', role: 'Duelist', country: '🇨🇳', mvp: true },
      { ign: 'CHICHOO', realName: 'Wan Shunzhi', role: 'Controller / Sentinel', country: '🇨🇳' },
      { ign: 'Smoggy', realName: 'Zhang Zhao', role: 'Controller', country: '🇨🇳' },
      { ign: 'nobody', realName: 'Wang Senxu', role: 'Initiator', country: '🇨🇳' },
      { ign: 'S1Mon', realName: 'Hsieh Meng-hsun', role: 'Initiator', country: '🇹🇼' },
    ],
    participatingTeams: ['EDward Gaming', 'Team Heretics', 'Leviatán', 'Sentinels', 'DRX', 'Fnatic'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2024/Champions',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@ValorantEsports)', url: 'https://www.youtube.com/@ValorantEsports' },
      { label: 'Twitch (valorant)', url: 'https://www.twitch.tv/valorant' },
    ],
  },

  // ================= VALORANT: MENA CHALLENGERS =================
  {
    id: 'val-mena-2025',
    game: 'valorant',
    scope: 'mena',
    nameAr: 'بطولة المينا فالورانت (VCL MENA: Resilience 2025)',
    nameEn: 'VALORANT Challengers 2025 MENA: Resilience Finals',
    year: '2025',
    location: 'MENA LAN Finals',
    winner: 'Twisted Minds',
    winnerLogo: '/avatars/twisted.webp',
    notesAr: 'فاز فريق Twisted Minds بلقب Stage 2 وبطولة Resilience LAN Finals في 2025، ونافس بقوة في Saudi eLeague.',
    notesEn: 'Twisted Minds won Stage 2 and the 2025 MENA Resilience LAN Finals.',
    roster: [
      { ign: 'iFly', role: 'Duelist / Flex', country: '🇸🇦' },
      { ign: 'kAzoo', role: 'Initiator / Flex', country: '🇸🇾' },
      { ign: 'Fr4nky', role: 'Controller', country: '🇸🇦' },
      { ign: 'sickrey', role: 'Player', country: '🇷🇺' },
      { ign: 'Jesse', role: 'Player', country: '🇬🇧' },
    ],
    participatingTeams: ['Twisted Minds', 'Team Falcons', 'R8 Esports', 'AlQadsiah Esports', 'Geekay Esports'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCL/2025/MENA/Resilience',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (VALORANT Arabia)', url: 'https://www.youtube.com/@VALORANTArabia' },
      { label: 'Twitch (valorantesports_ar)', url: 'https://www.twitch.tv/valorantesports_ar' },
    ],
  },
  {
    id: 'val-mena-2024',
    game: 'valorant',
    scope: 'mena',
    nameAr: 'بطولة المينا فالورانت (VCL MENA: Resilience 2024)',
    nameEn: 'VALORANT Challengers 2024 MENA: Resilience LAN Finals',
    year: '2024',
    location: 'MENA LAN Finals (July 2024)',
    winner: 'Team Falcons',
    winnerLogo: '/avatars/falcons.webp',
    runnerUp: 'R8 Esports',
    score: '3 - 2',
    notesAr: 'حسم Team Falcons نهائي المينا 3-2 أمام R8 Esports في واحدة من أقوى النهائيات العربية.',
    notesEn: 'Team Falcons defeated R8 Esports 3-2 in the 2024 MENA LAN Grand Finals.',
    roster: [
      { ign: 'SpYzera', realName: 'Ammar Hani', role: 'Player', country: '🇸🇦' },
      { ign: 'Sand', realName: 'Abdulrahman Al-Mufarrij', role: 'Player', country: '🇸🇦' },
      { ign: 'KHaaLiD', realName: 'Khalid Al-Ghamdi', role: 'Player', country: '🇸🇦' },
      { ign: 'Moh', role: 'Player', country: '🇸🇦' },
      { ign: 'Akai', realName: 'Saif Feras', role: 'Player', country: '🇦🇪' },
    ],
    participatingTeams: ['Team Falcons', 'R8 Esports', 'Twisted Minds', 'Team RA\'AD', 'Nasr Esports'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCL/2024/MENA/Resilience',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (VALORANT Arabia)', url: 'https://www.youtube.com/@VALORANTArabia' },
      { label: 'Twitch (valorantesports_ar)', url: 'https://www.twitch.tv/valorantesports_ar' },
    ],
  },

  // ================= WILD RIFT: GLOBAL & SUPER LEAGUE =================
  {
    id: 'wr-super-2026',
    game: 'wild-rift',
    scope: 'regional',
    nameAr: 'دوري وايلد ريفت السوبر (Wild Rift Super League 2025–2026)',
    nameEn: 'Wild Rift Super League (WRL) 2025–2026',
    year: '2025–2026',
    location: 'China (Tier-1 Pro League)',
    winner: 'ThunderTalk Gaming & J Team',
    championTitleCounts: [
      { team: 'ThunderTalk Gaming', count: 3 },
      { team: 'J Team', count: 2 },
    ],
    notesAr: 'أقوى دوري احترافي عالمي حالياً لوايلد ريفت؛ فاز TT ببطولتي Stage 2 & 3 و2026 Summer، بينما فاز J Team بنهائيات 2025 Season Finals.',
    notesEn: 'TT won 2025 Stage 2 & 3 + 2026 Summer; J Team won 2025 Stage 1 & Season Finals (Feb 2026).',
    roster: [
      { ign: 'ThunderTalk Gaming', role: '2026 Summer Champion', country: '🇨🇳' },
      { ign: 'J Team', role: '2025 Season Finals Champion', country: '🇨🇳' },
      { ign: 'Nova Esports', role: 'Top Contender', country: '🇨🇳' },
    ],
    participatingTeams: ['ThunderTalk Gaming', 'J Team', 'Nova Esports', 'KeepBest Gaming', 'EDward Gaming'],
    officialSourceUrl: 'https://liquipedia.net/wildrift/Wild_Rift_Super_League',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@wildriftesports)', url: 'https://www.youtube.com/@wildriftesports' },
      { label: 'Twitch (wildrift)', url: 'https://www.twitch.tv/wildrift' },
    ],
  },
  {
    id: 'wr-icons-2022',
    game: 'wild-rift',
    scope: 'global',
    nameAr: 'بطولة العالم وايلد ريفت (Icons Global Championship & Horizon Cup)',
    nameEn: 'Wild Rift Icons Global Championship & Horizon Cup',
    year: '2021–2022',
    location: 'Singapore',
    prizePool: '$2,000,000',
    teamsCount: 24,
    winner: 'Nova Esports',
    runnerUp: 'J Team',
    score: '4 - 0',
    notesAr: 'أول بطولتين عالميتين رسميتين لوايلد ريفت في سنغافورة؛ توج Nova Esports ببطولة Icons 2022 بنتيجة 4-0 أمام J Team، وحصلت التشكيلة على سكنات Nova الخاصة.',
    notesEn: 'Nova Esports won Icons 2022 (4-0 vs J Team) in Singapore; Da Kun Gaming won Horizon Cup 2021.',
    roster: [
      { ign: 'Y1ze', realName: 'Zhou Yang', role: 'Baron (Top)', country: '🇨🇳' },
      { ign: 'Long', realName: 'An Xulong', role: 'Jungle', country: '🇨🇳' },
      { ign: 'Nian', realName: 'Zeng Ronggui', role: 'Mid', country: '🇨🇳' },
      { ign: 'Remaker', realName: 'Ma Zhengyue', role: 'Dragon (Bot)', country: '🇨🇳', mvp: true },
      { ign: 'Yami', realName: 'Zeng Qing', role: 'Support', country: '🇨🇳' },
    ],
    participatingTeams: ['Nova Esports', 'J Team', 'FPX', 'KT Rolster', 'Team Queso', 'Flash Wolves'],
    officialSourceUrl: 'https://liquipedia.net/wildrift/Icons_Global_Championship/2022',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@wildriftesports)', url: 'https://www.youtube.com/@wildriftesports' },
      { label: 'Twitch (wildrift)', url: 'https://www.twitch.tv/wildrift' },
    ],
  },

  // ================= LOL PC: MAJOR REGIONAL LEAGUES =================
  {
    id: 'lol-lck-2026',
    editionKey: 'lol-pc/2026/lck',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'الدوري الكوري لول (LCK 2026)',
    nameEn: 'LCK Korea (2026 Season)',
    year: '2026',
    windowStart: '2026-01-14',
    windowEnd: '2026-09-20',
    location: 'Seoul, South Korea',
    prizePool: '$300,000+',
    teamsCount: 10,
    winner: 'Gen.G Esports',
    runnerUp: 'Hanwha Life Esports',
    score: '3 - 1',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: 'دوري LCK الكوري هو أقوى دوري إقليمي في العالم؛ توج Gen.G Esports بلقب موسم 2026 بنتيجة 3-1 أمام Hanwha Life Esports.',
    notesEn: 'Gen.G Esports claimed the 2026 LCK season title (3-1 vs Hanwha Life Esports).',
    coach: 'KIM (Kim Jeong-soo)',
    roster: [
      { ign: 'Kiin', realName: 'Kim Gi-in', role: 'Top', country: '🇰🇷' },
      { ign: 'Canyon', realName: 'Kim Geon-bu', role: 'Jungle', country: '🇰🇷' },
      { ign: 'Chovy', realName: 'Jeong Ji-hoon', role: 'Mid', country: '🇰🇷', mvp: true },
      { ign: 'Ruler', realName: 'Park Jae-hyuk', role: 'Bot', country: '🇰🇷' },
      { ign: 'Duro', realName: 'Joo Min-kyu', role: 'Support', country: '🇰🇷' },
    ],
    participatingTeams: ['Gen.G Esports', 'Hanwha Life Esports', 'T1', 'Dplus KIA', 'KT Rolster', 'DRX'],
    matches: [
      { id: 'lck26-final', stageAr: 'نهائي الموسم', stageEn: 'Season Final', date: '2026-09-13', team1: 'Gen.G Esports', team2: 'Hanwha Life Esports', score1: 3, score2: 1, winnerIndex: 1 },
    ],
    officialSourceUrl: 'https://en.wikipedia.org/wiki/2026_LCK_season',
    sourceLabel: 'Wikipedia / LCK',
    broadcastChannels: [
      { label: 'YouTube (@LCK)', url: 'https://www.youtube.com/@LCK' },
      { label: 'Twitch (lck)', url: 'https://www.twitch.tv/lck' },
    ],
  },
  {
    id: 'lol-lpl-2026',
    editionKey: 'lol-pc/2026/lpl-split-3',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'الدوري الصيني لول (LPL 2026)',
    nameEn: 'LPL China (2026 Season)',
    year: '2026',
    windowStart: '2026-01-12',
    windowEnd: '2026-09-20',
    location: 'China (Offline Venues)',
    prizePool: '$600,000+',
    teamsCount: 12,
    winner: "Anyone's Legend & Bilibili Gaming (BLG)",
    titleCount: 3,
    championTitleCounts: [
      { team: 'Bilibili Gaming (BLG)', count: 2, labelAr: 'لقبا LPL Split 1 و2', labelEn: 'LPL Split 1 & 2' },
      { team: "Anyone's Legend", count: 1, labelAr: 'لقب LPL Split 3', labelEn: 'LPL Split 3' },
    ],
    runnerUp: 'Bilibili Gaming (BLG)',
    score: '3 - 1',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: "فاز Anyone's Legend ببطولة LPL Split 3 (بطولة الموسم) أمام BLG، بينما فاز BLG بلقبي Split 1 (أمام JD Gaming) و Split 2 (أمام Top Esports). (14 فريق في Split 1-2 و12 في Split 3).",
    notesEn: "Anyone's Legend won LPL Split 3 (Season Finals) over BLG; BLG won Split 1 (vs JD Gaming) and Split 2 (vs Top Esports).",
    roster: [
      { ign: 'Bin', realName: 'Chen Zebin', role: 'Top (BLG)', country: '🇨🇳' },
      { ign: 'Xun', realName: 'Peng Lixun', role: 'Jungle (BLG)', country: '🇨🇳' },
      { ign: 'Knight', realName: 'Zhuo Ding', role: 'Mid (BLG)', country: '🇨🇳', mvp: true },
      { ign: 'Viper', realName: 'Park Do-hyeon', role: 'Bot (BLG 2026)', country: '🇰🇷' },
      { ign: 'ON', realName: 'Luo Wenjun', role: 'Support (BLG)', country: '🇨🇳' },
    ],
    participatingTeams: ["Anyone's Legend", 'Bilibili Gaming (BLG)', 'Top Esports', 'JD Gaming', 'LNG Esports', 'Weibo Gaming', 'IG'],
    matches: [
      { id: 'lpl26-s3-final', stageAr: 'نهائي Split 3', stageEn: 'Split 3 Final', date: '2026-09-13', team1: "Anyone's Legend", team2: 'Bilibili Gaming (BLG)', score1: 3, score2: 1, winnerIndex: 1 },
    ],
    officialSourceUrl: 'https://en.wikipedia.org/wiki/2026_LPL_season',
    sourceLabel: 'Wikipedia',
    broadcastChannels: [
      { label: 'YouTube (@LPLOfficial)', url: 'https://www.youtube.com/@LPLOfficial' },
      { label: 'Twitch (lpl)', url: 'https://www.twitch.tv/lpl' },
    ],
  },
  {
    id: 'lol-lec-2026',
    editionKey: 'lol-pc/2026/lec',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'الدوري الأوروبي لول (LEC 2026)',
    nameEn: 'LEC EMEA (2026 Season)',
    year: '2026',
    windowStart: '2026-01-17',
    windowEnd: '2026-09-20',
    location: 'Nice, France (Summer Finals) / Berlin',
    prizePool: '€80,000 / Split',
    teamsCount: 10,
    winner: 'G2 Esports',
    titleCount: 3,
    status: 'partial',
    lastVerified: '2026-12-11',
    notesAr: 'فاز G2 Esports ببطولات LEC Versus وSpring وSummer في 2026، وأُقيم نهائي الصيف في نيس. في 2025 فاز Karmine Corp بـ Winter وMovistar KOI بـ Spring وG2 بـ Summer.',
    notesEn: 'G2 Esports won LEC Versus, Spring, and Summer in 2026, with Summer Finals in Nice. In 2025, Karmine Corp won Winter, Movistar KOI won Spring, and G2 won Summer.',
    coach: 'Dylan Falco',
    roster: [
      { ign: 'BrokenBlade', realName: 'Sergen Çelik', role: 'Top', country: '🇩🇪' },
      { ign: 'SkewMond', realName: 'Théo Criquillon', role: 'Jungle', country: '🇫🇷' },
      { ign: 'Caps', realName: 'Rasmus Winther', role: 'Mid', country: '🇩🇰', mvp: true },
      { ign: 'Hans Sama', realName: 'Steven Liv', role: 'Bot', country: '🇫🇷' },
      { ign: 'Labrov', realName: 'Labros Papoutsakis', role: 'Support', country: '🇬🇷' },
    ],
    participatingTeams: ['G2 Esports', 'Movistar KOI', 'Fnatic', 'Karmine Corp', 'Team BDS', 'Team Heretics'],
    officialSourceUrl: 'https://en.wikipedia.org/wiki/2026_LEC_season',
    sourceLabel: 'Wikipedia / Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@LEC)', url: 'https://www.youtube.com/@LEC' },
      { label: 'Twitch (lec)', url: 'https://www.twitch.tv/lec' },
    ],
  },
  {
    id: 'lol-emea-masters-2025',
    editionKey: 'lol-pc/2025/emea-masters',
    game: 'lol-pc',
    scope: 'regional',
    nameAr: 'بطولة إيميا ماسترز و NLC 2025 (Los Ratones)',
    nameEn: 'EMEA Masters & NLC 2025 (Los Ratones)',
    year: '2025',
    windowStart: '2025-01-15',
    windowEnd: '2025-06-30',
    location: 'Europe (EMEA Masters)',
    prizePool: '€40,000+',
    teamsCount: 16,
    winner: 'Los Ratones',
    winnerLogo: '/avatars/losratones.webp',
    runnerUp: 'Ici Japon Corp',
    score: '3 - 0',
    status: 'complete',
    lastVerified: '2026-12-11',
    notesAr: 'حقق فريق Los Ratones (الذي أسسه ويدربه Caedrel ويضم Thebausffs و Nemesis و Rekkles) إنجازاً تاريخياً بالفوز ببطولات NLC الثلاث و EMEA Masters Winter و Spring 2025 (3-0 أمام Ici Japon Corp في النهائي).',
    notesEn: 'Los Ratones (coached by Caedrel) swept all 3 NLC splits plus EMEA Masters Winter & Spring 2025 (3-0 vs Ici Japon Corp).',
    coach: 'Caedrel (Marc Lamont)',
    roster: [
      { ign: 'Thebausffs', realName: 'Simon Hofverberg', role: 'Top', country: '🇸🇪', mvp: true },
      { ign: 'Velja', realName: 'Veljko Čamdžić', role: 'Jungle', country: '🇷🇸' },
      { ign: 'Nemesis', realName: 'Tim Lipovšek', role: 'Mid', country: '🇸🇮' },
      { ign: 'Crownie', realName: 'Juš Marušič', role: 'Bot', country: '🇸🇮' },
      { ign: 'Rekkles', realName: 'Martin Larsson', role: 'Support', country: '🇸🇪' },
    ],
    participatingTeams: ['Los Ratones', 'Ici Japon Corp', 'NORD Esports', 'Karmine Corp Blue', 'Barça eSports', 'Geekay Esports'],
    matches: [
      { id: 'emea25-final', stageAr: 'النهائي', stageEn: 'Grand Final', date: '2025-03-23', team1: 'Los Ratones', team2: 'Ici Japon Corp', score1: 3, score2: 0, winnerIndex: 1 },
    ],
    officialSourceUrl: 'https://liquipedia.net/leagueoflegends/EMEA_Masters/2025/Winter',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'Twitch (caedrel)', url: 'https://www.twitch.tv/caedrel' },
      { label: 'Twitch (thebausffs)', url: 'https://www.twitch.tv/thebausffs' },
    ],
  },

  // ================= VALORANT: MAJOR INTERNATIONAL LEAGUES =================
  {
    id: 'val-emea-2025',
    game: 'valorant',
    scope: 'regional',
    nameAr: 'دوري فالورانت EMEA (VCT EMEA 2025–2026)',
    nameEn: 'VCT EMEA League (2025–2026)',
    year: '2025–2026',
    location: 'Berlin, Germany',
    prizePool: '$250,000',
    teamsCount: 12,
    winner: 'Fnatic / Team Liquid / Karmine Corp',
    runnerUp: 'Team Heretics',
    notesAr: 'فاز Fnatic بـ Stage 1 و Team Liquid بـ Stage 2 في 2025، بينما توج Karmine Corp بـ Stage 2 في 2026.',
    notesEn: 'Fnatic won Stage 1 & Team Liquid won Stage 2 (2025); Karmine Corp won Stage 2 (2026).',
    roster: [
      { ign: 'Boaster', realName: 'Jake Howlett', role: 'IGL / Controller', country: '🇬🇧' },
      { ign: 'Alfajer', realName: 'Emir Ali Beder', role: 'Sentinel', country: '🇹🇷', mvp: true },
      { ign: 'Chronicle', realName: 'Timofey Khromov', role: 'Flex / Initiator', country: '🇷🇺' },
      { ign: 'kaajak', realName: 'Kajetan Haremski', role: 'Duelist', country: '🇵🇱' },
      { ign: 'crashies', realName: 'Austin Roberts', role: 'Initiator', country: '🇺🇸' },
    ],
    participatingTeams: ['Fnatic', 'Team Liquid', 'Karmine Corp', 'Team Heretics', 'FUT Esports', 'BBL Esports', 'NAVI'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2025/EMEA_League/Stage_1',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@valorantemea)', url: 'https://www.youtube.com/@valorantemea' },
      { label: 'Twitch (valorant_emea)', url: 'https://www.twitch.tv/valorant_emea' },
    ],
  },
  {
    id: 'val-americas-2025',
    game: 'valorant',
    scope: 'regional',
    nameAr: 'دوري فالورانت الأمريكتين (VCT Americas 2025–2026)',
    nameEn: 'VCT Americas League (2025–2026)',
    year: '2025–2026',
    location: 'Los Angeles, USA',
    prizePool: '$250,000',
    teamsCount: 12,
    winner: 'G2 Esports',
    notesAr: 'سيطر G2 Esports على VCT Americas 2025، وفاز 100 Thieves ببطولة Stage 2 في 2026.',
    notesEn: 'G2 Esports dominated VCT Americas 2025; 100 Thieves won Stage 2 in 2026.',
    roster: [
      { ign: 'valyn', realName: 'Jacob Batio', role: 'IGL / Controller', country: '🇺🇸' },
      { ign: 'leaf', realName: 'Nathan Orf', role: 'Sentinel', country: '🇺🇸' },
      { ign: 'jawgemo', realName: 'Alexander Mor', role: 'Duelist', country: '🇰🇭' },
      { ign: 'JonahP', realName: 'Jonah Pulice', role: 'Flex', country: '🇨🇦' },
      { ign: 'trent', realName: 'Trent Cairns', role: 'Initiator', country: '🇺🇸', mvp: true },
    ],
    participatingTeams: ['G2 Esports', '100 Thieves', 'Sentinels', 'NRG', 'LOUD', 'Leviatán', 'Cloud9'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2025/Americas_League/Stage_2',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@ValorantEsports)', url: 'https://www.youtube.com/@ValorantEsports' },
      { label: 'Twitch (valorant_americas)', url: 'https://www.twitch.tv/valorant_americas' },
    ],
  },
  {
    id: 'val-pacific-2025',
    game: 'valorant',
    scope: 'regional',
    nameAr: 'دوري فالورانت آسيا (VCT Pacific 2025–2026)',
    nameEn: 'VCT Pacific League (2025–2026)',
    year: '2025–2026',
    location: 'Seoul, South Korea',
    prizePool: '$250,000',
    teamsCount: 12,
    winner: 'Paper Rex',
    notesAr: 'منافسة شرسة بين Paper Rex و Gen.G و DRX و T1 على صدارة إقليم Pacific.',
    notesEn: 'Fierce regional rivalry between Paper Rex, Gen.G, DRX, and T1 in VCT Pacific.',
    roster: [
      { ign: 'f0rsakeN', realName: 'Jason Susanto', role: 'Flex / IGL', country: '🇮🇩', mvp: true },
      { ign: 'Jinggg', realName: 'Wang Jing Jie', role: 'Duelist', country: '🇸🇬' },
      { ign: 'something', realName: 'Ilya Petrov', role: 'Duelist', country: '🇷🇺' },
      { ign: 'd4v41', realName: 'Khalish Rusyaidee', role: 'Initiator / Sentinel', country: '🇲🇾' },
      { ign: 'PatMen', realName: 'Patrick Mendoza', role: 'Initiator', country: '🇵🇭' },
    ],
    participatingTeams: ['Paper Rex', 'Gen.G', 'DRX', 'T1', 'Rex Regum Qeon', 'Team Secret'],
    officialSourceUrl: 'https://liquipedia.net/valorant/VCT/2025/Pacific_League',
    sourceLabel: 'Liquipedia',
    broadcastChannels: [
      { label: 'YouTube (@VCTPacific)', url: 'https://www.youtube.com/@VCTPacific' },
      { label: 'Twitch (valorant_pacific)', url: 'https://www.twitch.tv/valorant_pacific' },
    ],
  },
];

export function validateTournamentsData(records: TournamentRecord[] = TOURNAMENTS_DATA): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const t of records) {
    if (ids.has(t.id)) errors.push(`${t.id}: duplicate tournament id`);
    ids.add(t.id);
    if (t.windowStart && t.windowEnd && t.windowStart > t.windowEnd) {
      errors.push(`${t.id}: windowStart is after windowEnd`);
    }
    if (t.runnerUp && t.runnerUp.includes('/')) {
      errors.push(`${t.id}: runnerUp contains "/" placeholder (${t.runnerUp})`);
    }
    const normalizeTeam = (name: string) => name.toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const participants = new Set(t.participatingTeams.map(normalizeTeam));
    const winners = t.winner.split(/\s*(?:\/|&|\+|;|\band\b)\s*/i).map(normalizeTeam).filter(Boolean);
    for (const winner of winners) {
      if (!participants.has(winner)) errors.push(`${t.id}: winner "${winner}" is not in participatingTeams`);
    }
    if (t.championTitleCounts) {
      const championTeams = new Set<string>();
      for (const entry of t.championTitleCounts) {
        const team = normalizeTeam(entry.team);
        if (!participants.has(team)) errors.push(`${t.id}: championTitleCounts team "${entry.team}" is not in participatingTeams`);
        if (championTeams.has(team)) errors.push(`${t.id}: duplicate championTitleCounts team "${entry.team}"`);
        championTeams.add(team);
        if (!Number.isInteger(entry.count) || entry.count < 1) errors.push(`${t.id}: invalid title count for "${entry.team}"`);
        if (!winners.includes(team)) errors.push(`${t.id}: title count team "${entry.team}" is not listed as a winner`);
      }
      if (winners.some((winner) => !championTeams.has(winner))) errors.push(`${t.id}: championTitleCounts does not cover every winner`);
    }
    if (t.matches && t.matches.length > 0) {
      for (const m of t.matches) {
        if (!participants.has(normalizeTeam(m.team1))) {
          errors.push(`${t.id}/${m.id}: team1 "${m.team1}" is not in participatingTeams`);
        }
        if (!participants.has(normalizeTeam(m.team2))) {
          errors.push(`${t.id}/${m.id}: team2 "${m.team2}" is not in participatingTeams`);
        }
        if (m.team1 === m.team2) errors.push(`${t.id}/${m.id}: a team cannot play itself`);
        if (m.score1 !== undefined && m.score1 < 0 || m.score2 !== undefined && m.score2 < 0) {
          errors.push(`${t.id}/${m.id}: score cannot be negative`);
        }
        if (m.winnerIndex && m.score1 !== undefined && m.score2 !== undefined &&
            (m.score1 === m.score2 || m.winnerIndex !== (m.score1 > m.score2 ? 1 : 2))) {
          errors.push(`${t.id}/${m.id}: winnerIndex does not match the score`);
        }
        if (m.date && !/^\d{4}-\d{2}-\d{2}$/.test(m.date)) errors.push(`${t.id}/${m.id}: invalid date format`);
        if (t.windowStart && m.date < t.windowStart) {
          errors.push(`${t.id}/${m.id}: date ${m.date} is before windowStart ${t.windowStart}`);
        }
        if (t.windowEnd && m.date > t.windowEnd) {
          errors.push(`${t.id}/${m.id}: date ${m.date} is after windowEnd ${t.windowEnd}`);
        }
      }
    }
  }
  return errors;
}
