export interface BilingualVideoGuide {
  ar?: { videoId: string; titleAr: string; titleEn: string };
  en?: { videoId: string; titleAr: string; titleEn: string };
}

export const CHAMPION_VIDEOS: Record<string, BilingualVideoGuide> = {
  Ahri: {
    ar: { videoId: 'lLoZ-158clk', titleAr: 'شرح Ahri كامل بالعربي (كومبوهات ونصايح)', titleEn: 'Ahri Arabic Full Guide' },
    en: { videoId: 'hlalkAUkwqE', titleAr: 'فيديو Spotlight الرسمي لـ Ahri', titleEn: 'Ahri Official Champion Spotlight' },
  },
  Ambessa: {
    ar: { videoId: 'WpGbTstr910', titleAr: 'شرح Ambessa كامل بالعربي', titleEn: 'Ambessa Arabic Guide' },
    en: { videoId: '6C2r5_f3piM', titleAr: 'فيديو Spotlight الرسمي لـ Ambessa', titleEn: 'Ambessa Official Champion Spotlight' },
  },
  LeeSin: {
    ar: { videoId: 'BoeXPGxccu8', titleAr: 'شرح Lee Sin كامل بالعربي', titleEn: 'Lee Sin Arabic Guide' },
    en: { videoId: 'e6SleHuJjLo', titleAr: 'فيديو Spotlight الرسمي لـ Lee Sin', titleEn: 'Lee Sin Official Champion Spotlight' },
  },
  Yasuo: {
    ar: { videoId: '2UH3fLUViOk', titleAr: 'شرح Yasuo وميكانيكس بالعربي', titleEn: 'Yasuo Arabic Mechanics Guide' },
    en: { videoId: 'fkM20LgOdKQ', titleAr: 'فيديو Spotlight الرسمي لـ Yasuo', titleEn: 'Yasuo Official Champion Spotlight' },
  },
  Lux: {
    ar: { videoId: 'rRg7JleKM1s', titleAr: 'شرح Lux كامل بالعربي', titleEn: 'Lux Arabic Guide' },
    en: { videoId: '_De0uYORQ7Y', titleAr: 'فيديو Wild Rift Spotlight لـ Lux', titleEn: 'Lux Wild Rift Spotlight' },
  },
  Jinx: {
    en: { videoId: 'KN3OYwP8nHE', titleAr: 'فيديو Spotlight الرسمي لـ Jinx', titleEn: 'Jinx Official Champion Spotlight' },
  },
  Zed: {
    ar: { videoId: 'LZWCmKFH_YQ', titleAr: 'شرح Zed وكومبوهات الظلال بالعربي', titleEn: 'Zed Arabic Shadow Combos Guide' },
    en: { videoId: '2DFtlNGzMIA', titleAr: 'فيديو Spotlight الرسمي لـ Zed', titleEn: 'Zed Official Champion Spotlight' },
  },
  Darius: {
    ar: { videoId: 'Hl5cuEuFhS0', titleAr: 'شرح Darius كامل بالعربي', titleEn: 'Darius Arabic Top Lane Guide' },
    en: { videoId: '0M15wr-5O18', titleAr: 'فيديو Spotlight الرسمي لـ Darius', titleEn: 'Darius Official Champion Spotlight' },
  },
  Kaisa: {
    ar: { videoId: 'lDegU4qGqjw', titleAr: 'شرح Kai\'Sa كامل بالعربي', titleEn: 'Kai\'Sa Arabic Guide' },
    en: { videoId: 'yLNMZt3FvFo', titleAr: 'فيديو Spotlight الرسمي لـ Kai\'Sa', titleEn: 'Kai\'Sa Official Champion Spotlight' },
  },
};

export interface LoreVideoLink {
  videoId: string;
  labelAr: string;
  labelEn: string;
  url: string;
  channel: string;
  lang: 'ar' | 'en';
}

export const CHAMPION_LORE_VIDEOS: Record<string, LoreVideoLink[]> = {
  Yasuo: [
    { videoId: 'mZeJnzUu5iE', labelAr: 'قصة Yasuo كاملة بالعربي (YazanSolo)', labelEn: 'Yasuo Arabic Lore (YazanSolo)', url: 'https://www.youtube.com/watch?v=mZeJnzUu5iE', channel: 'YazanSolo', lang: 'ar' },
    { videoId: '3hXKw2vqL8k', labelAr: 'قصة Yasuo الكاملة (إنجليزي — Necrit)', labelEn: 'Yasuo Full Lore (Necrit)', url: 'https://www.youtube.com/watch?v=3hXKw2vqL8k', channel: 'Necrit', lang: 'en' },
  ],
  Zed: [
    { videoId: 'mc_RoQI3jho', labelAr: 'قصة Zed كاملة بالعربي (Dragunnitum)', labelEn: 'Zed Arabic Lore (Dragunnitum)', url: 'https://www.youtube.com/watch?v=mc_RoQI3jho', channel: 'Dragunnitum', lang: 'ar' },
    { videoId: 'SZ877vI8Yns', labelAr: 'قصة Zed الكاملة (Necrit)', labelEn: 'Zed Full Lore (Necrit)', url: 'https://www.youtube.com/watch?v=SZ877vI8Yns', channel: 'Necrit', lang: 'en' },
  ],
  Viego: [
    { videoId: 'QoEtC_RgxP4', labelAr: 'قصة Viego والدمار الكامل (Necrit)', labelEn: 'Viego & The Ruination Lore (Necrit)', url: 'https://www.youtube.com/watch?v=QoEtC_RgxP4', channel: 'Necrit', lang: 'en' },
  ],
  Jinx: [
    { videoId: 'mCL-lzBQVGw', labelAr: 'قصة Jinx الكاملة (إنجليزي — Necrit)', labelEn: 'Jinx Full Lore (Necrit)', url: 'https://www.youtube.com/watch?v=mCL-lzBQVGw', channel: 'Necrit', lang: 'en' },
  ],
  Aatrox: [
    { videoId: 'BnS3439LZws', labelAr: 'قصة Aatrox والـ Darkin (Necrit)', labelEn: 'Aatrox & Darkin Lore (Necrit)', url: 'https://www.youtube.com/watch?v=BnS3439LZws', channel: 'Necrit', lang: 'en' },
  ],
  Ahri: [
    { videoId: 'R41B7uciTg8', labelAr: 'قصة Ahri الكاملة (Necrit)', labelEn: 'Ahri Full Lore (Necrit)', url: 'https://www.youtube.com/watch?v=R41B7uciTg8', channel: 'Necrit', lang: 'en' },
  ],
  Ambessa: [
    { videoId: 'zXKKmye8GeA', labelAr: 'قصة Ambessa Medarda (Necrit)', labelEn: 'Ambessa Medarda Lore (Necrit)', url: 'https://www.youtube.com/watch?v=zXKKmye8GeA', channel: 'Necrit', lang: 'en' },
  ],
  Mordekaiser: [
    { videoId: 'fMWS53n4EOI', labelAr: 'قصة Mordekaiser الكاملة (Necrit)', labelEn: 'Story of Mordekaiser (Necrit)', url: 'https://www.youtube.com/watch?v=fMWS53n4EOI', channel: 'Necrit', lang: 'en' },
  ],
  Jhin: [
    { videoId: 'tapjgJPbEfc', labelAr: 'قصة Jhin الكاملة (Necrit)', labelEn: 'Jhin Lore Explained (Necrit)', url: 'https://www.youtube.com/watch?v=tapjgJPbEfc', channel: 'Necrit', lang: 'en' },
  ],
  Yone: [
    { videoId: 'nxfA9kGf3sA', labelAr: 'قصة Yone الكاملة (Necrit)', labelEn: 'Yone Lore Explained (Necrit)', url: 'https://www.youtube.com/watch?v=nxfA9kGf3sA', channel: 'Necrit', lang: 'en' },
  ],
  Ekko: [
    { videoId: 'apw8Hvzf7CQ', labelAr: 'قصة Ekko الكاملة (Necrit)', labelEn: 'Chronobreak Ekko Lore (Necrit)', url: 'https://www.youtube.com/watch?v=apw8Hvzf7CQ', channel: 'Necrit', lang: 'en' },
  ],
  Viktor: [
    { videoId: 'iDNp4mcKMns', labelAr: 'قصة Viktor الكاملة (Necrit)', labelEn: 'Glorious Evolution Viktor Lore (Necrit)', url: 'https://www.youtube.com/watch?v=iDNp4mcKMns', channel: 'Necrit', lang: 'en' },
  ],
  Darius: [
    { videoId: 'vgilU0WzwWY', labelAr: 'قصة Darius كاملة بالعربي (Dragunnitum Gaming)', labelEn: 'Darius Arabic Lore (Dragunnitum Gaming)', url: 'https://www.youtube.com/watch?v=vgilU0WzwWY', channel: 'Dragunnitum Gaming', lang: 'ar' },
    { videoId: '-aOPm-VEuDo', labelAr: 'قصة Darius و Draven (Necrit)', labelEn: 'Brothers in Arms: Darius & Draven Lore (Necrit)', url: 'https://www.youtube.com/watch?v=-aOPm-VEuDo', channel: 'Necrit', lang: 'en' },
  ],
  Lux: [
    { videoId: 'VzJ2rl70TXY', labelAr: 'قصة Lux الكاملة (Necrit)', labelEn: 'Last Light: Lux Lore (Necrit)', url: 'https://www.youtube.com/watch?v=VzJ2rl70TXY', channel: 'Necrit', lang: 'en' },
  ],
  LeeSin: [
    { videoId: 'RayngqT8IG0', labelAr: 'قصة Lee Sin الكاملة (Necrit)', labelEn: 'The Blind Monk: Lee Sin Lore (Necrit)', url: 'https://www.youtube.com/watch?v=RayngqT8IG0', channel: 'Necrit', lang: 'en' },
  ],
  Sylas: [
    { videoId: 'bglxfX4CsyM', labelAr: 'قصة Sylas الكاملة (Necrit)', labelEn: 'Who is Sylas? Lore (Necrit)', url: 'https://www.youtube.com/watch?v=bglxfX4CsyM', channel: 'Necrit', lang: 'en' },
  ],
  Thresh: [
    { videoId: 'S9eFKr_yUVY', labelAr: 'قصة Thresh الكاملة (Necrit)', labelEn: 'The Collection: Thresh Lore (Necrit)', url: 'https://www.youtube.com/watch?v=S9eFKr_yUVY', channel: 'Necrit', lang: 'en' },
  ],
};

export const VALORANT_VIDEOS: Record<string, BilingualVideoGuide> = {
  Jett: {
    ar: { videoId: 'HgAc_T-aLnE', titleAr: 'شرح Jett كامل بالعربي', titleEn: 'Jett Arabic Guide' },
    en: { videoId: 'qfO_0w0MLdk', titleAr: 'دليل احتراف Jett بالإنجليزي', titleEn: 'Jett Pro Valorant Guide' },
  },
  Sova: {
    ar: { videoId: '8CUM9C2aXcY', titleAr: 'شرح Sova ولاين أبس بالعربي', titleEn: 'Sova Arabic Lineups Guide' },
    en: { videoId: 'KizfBW-L1Qk', titleAr: 'دليل احتراف Sova بالإنجليزي', titleEn: 'Sova Pro Lineups Guide' },
  },
  Viper: {
    en: { videoId: 'k1cj39KWIRs', titleAr: 'دليل احتراف Viper بالإنجليزي', titleEn: 'Viper Pro Controller Guide' },
  },
  Omen: {
    ar: { videoId: 's1B32d3QP-I', titleAr: 'شرح Omen وتيليبورت بالعربي', titleEn: 'Omen Arabic Guide' },
    en: { videoId: '136LPiJPYY0', titleAr: 'دليل احتراف Omen بالإنجليزي', titleEn: 'Omen Pro Controller Guide' },
  },
};
