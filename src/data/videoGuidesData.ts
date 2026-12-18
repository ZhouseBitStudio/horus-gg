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
  Fiora: {
    ar: { videoId: 'HECTGTOasC4', titleAr: 'شرح Fiora ملكة الـ 1v1 كامل بالعربي', titleEn: 'Fiora Arabic Full Guide' },
  },
  Thresh: {
    ar: { videoId: 'vOpgRZBLuew', titleAr: 'شرح Thresh الحارس المظلم كامل بالعربي', titleEn: 'Thresh Arabic Full Guide' },
  },
  Orianna: {
    ar: { videoId: 'dXwJ20ih2yY', titleAr: 'شرح Orianna سيدة الآلة كامل بالعربي', titleEn: 'Orianna Arabic Full Guide' },
  },
  Morgana: {
    ar: { videoId: '_X_9TxvtJig', titleAr: 'شرح Morgana الساحرة المظلمة بالعربي', titleEn: 'Morgana Arabic Full Guide' },
  },
  MasterYi: {
    ar: { videoId: 'UDm5ng9srhk', titleAr: 'شرح Master Yi كامل بالعربي', titleEn: 'Master Yi Arabic Full Guide' },
  },
  Akali: {
    ar: { videoId: 'lizE4gVpTXw', titleAr: 'شرح Akali القاتلة الخفية بالعربي', titleEn: 'Akali Arabic Full Guide' },
  },
  Irelia: {
    ar: { videoId: 'Wx7O1R6ZT6o', titleAr: 'شرح Irelia كامل بالعربي', titleEn: 'Irelia Arabic Full Guide' },
  },
  Katarina: {
    ar: { videoId: 'silwKgLFUuY', titleAr: 'شرح Katarina كامل بالعربي', titleEn: 'Katarina Arabic Full Guide' },
  },
  Viego: {
    ar: { videoId: 'ZNMY8RGJTpA', titleAr: 'شرح Viego ملك الخراب بالعربي', titleEn: 'Viego Arabic Full Guide' },
  },
  Yone: {
    ar: { videoId: '-9agGDY3_Co', titleAr: 'شرح Yone مقاتل الرياح بالعربي', titleEn: 'Yone Arabic Full Guide' },
  },
  Samira: {
    ar: { videoId: 'lfa7R4ON5dk', titleAr: 'شرح Samira كامل بالعربي', titleEn: 'Samira Arabic Full Guide' },
  },
  Lissandra: {
    ar: { videoId: 'VIJoBE6PZ98', titleAr: 'شرح Lissandra ملكة الجليد بالعربي', titleEn: 'Lissandra Arabic Full Guide' },
  },
  Aatrox: {
    ar: { videoId: '7oY0qJs3aaM', titleAr: 'شرح Aatrox المحارب الشيطاني بالعربي', titleEn: 'Aatrox Arabic Full Guide' },
  },
  Ezreal: {
    ar: { videoId: 'GCZ8nV6v1hM', titleAr: 'شرح Ezreal الرامي الماهر بالعربي', titleEn: 'Ezreal Arabic Full Guide' },
  },
  Caitlyn: {
    ar: { videoId: 'x5dcOd1rvUE', titleAr: 'شرح Caitlyn كامل بالعربي', titleEn: 'Caitlyn Arabic Full Guide' },
  },
  Sylas: {
    ar: { videoId: 'U1DbAueCfFM', titleAr: 'شرح Sylas سارق القدرات بالعربي', titleEn: 'Sylas Arabic Full Guide' },
  },
  Blitzcrank: {
    ar: { videoId: 'UGM2aFUKtAw', titleAr: 'شرح Blitzcrank كامل بالعربي', titleEn: 'Blitzcrank Arabic Full Guide' },
  },
  Nautilus: {
    ar: { videoId: 'iPd15K24YVM', titleAr: 'شرح Nautilus حاكم الأعماق بالعربي', titleEn: 'Nautilus Arabic Full Guide' },
  },
  Sett: {
    ar: { videoId: 'klCYlesMji4', titleAr: 'شرح Sett زعيم الحلبة بالعربي', titleEn: 'Sett Arabic Full Guide' },
  },
  Gwen: {
    ar: { videoId: 'BvN4bP8Anrg', titleAr: 'شرح Gwen كامل بالعربي', titleEn: 'Gwen Arabic Full Guide' },
  },
  Brand: {
    ar: { videoId: 'D3fiZ-73J7Y', titleAr: 'شرح Brand كامل بالعربي', titleEn: 'Brand Arabic Full Guide' },
  },
};

export interface LoreVideoLink {
  videoId: string;
  labelAr: string;
  labelEn: string;
  url: string;
  channel: string;
  lang: 'ar' | 'en' | 'eg';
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
