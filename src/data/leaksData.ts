export interface LeakItem {
  id: string;
  game: 'lol-pc' | 'wild-rift' | 'valorant';
  // Everything on the leaks page is unconfirmed by rule, whatever the
  // original source claimed; there is no official-source link on file.
  status: 'UNCONFIRMED';
  etaAr: string;
  etaEn: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
}

export const LEAKS_DATA: LeakItem[] = [
  {
    id: 'leak-lol-next',
    game: 'lol-pc',
    status: 'UNCONFIRMED',
    etaAr: 'يناير 2027 (New Dawn)',
    etaEn: 'January 2027 (New Dawn)',
    titleAr: 'تسريب: تحديث "League Next / New Dawn" — أكبر تغيير متوقع في تاريخ LoL PC',
    titleEn: 'League Next / New Dawn — Massive 2027 Overhaul',
    summaryAr:
      'تحديث جذري للعبة (وليس League 2) يشمل إعادة بناء العميل بالكامل، تحديث بصري لخريطة Summoner\'s Rift، نظام رتب Ranked Rush، وتجديد نظام التعاويذ والأدوات.',
    summaryEn:
      'Foundational overhaul featuring a rebuilt client, Summoner\'s Rift visual update, Ranked Rush reset, and reworked runes & items.',
    highlightsAr: [
      'عودة التعويذة الأسطورية Kleptomancy + تعويذة أساسية جديدة باسم Titanborn',
      'تحديث شامل لشكل خريطة Summoner\'s Rift وأنظمة ما قبل المباراة',
      'تسريبات وتشويقات عن أبطال من Legends of Runeterra (مثل Xolaani و Jack و Cithria)',
    ],
    highlightsEn: [
      'Return of Kleptomancy + new Titanborn Keystone',
      'Full Summoner\'s Rift visual & client overhaul',
      'Rumored LoR crossover champions (Xolaani, Jack, Cithria)',
    ],
  },
  {
    id: 'leak-wr-patch8',
    game: 'wild-rift',
    status: 'UNCONFIRMED',
    etaAr: '6 يناير 2027 — التحديث 8.0',
    etaEn: 'Jan 6, 2027 — Patch 8.0',
    titleAr: 'تسريب: وصول Aphelios و Renata Glasc لوايلد ريفت + ثيم Shurima في التحديث 8.0',
    titleEn: 'Aphelios & Renata Glasc Join Wild Rift + Patch 8.0 Shurima',
    summaryAr:
      'تسريبات بتقول إن البطلين Aphelios (رامي) و Renata Glasc (داعم) جايين وايلد ريفت في 2027، مع تحويل خريطة وايلد ريفت لثيم Shurima بالكامل في التحديث 8.0. الكلام ده غير مؤكد لحد ما يطلع إعلان رسمي.',
    summaryEn:
      'Leaks point to Aphelios & Renata Glasc joining Wild Rift in 2027 alongside a Shurima map overhaul in Patch 8.0. Unconfirmed until an official announcement.',
    highlightsAr: [
      'جدول التحديثات المتسرب: 8.0 (6 يناير) • 8.1 (7 أبريل) • 8.2 (7 يوليو) • 8.3 (21 سبتمبر)',
      'تغيير وتيرة الأبطال: بطلان كل ربع سنة + إعادة تصميم كاملة لبطل واحد كل موسم',
      'إضافة مهام المراكز وتحديث الأبراج والمينيونز لثيم Shurima',
    ],
    highlightsEn: [
      '2027 Patch Dates: 8.0 (Jan 6) • 8.1 (Apr 7) • 8.2 (Jul 7) • 8.3 (Sep 21)',
      '2 new champions per quarter + 1 full gameplay rework per season',
      'New Position Quests & Shurima-themed turrets/monsters',
    ],
  },
  {
    id: 'leak-val-2027',
    game: 'valorant',
    status: 'UNCONFIRMED',
    etaAr: 'موسم 2027 (بعد Hush)',
    etaEn: '2027 Season (Post-Hush)',
    titleAr: 'تسريب: القادم في فالورانت 2027 — 3 عملاء جدد وتغييرات الخرائط',
    titleEn: 'VALORANT 2027 Roadmap: 3 New Agents & Map Rotations',
    summaryAr:
      'بعد نزول العميل رقم 31 (Hush، المبارز الصيني في أكتوبر 2026)، تسريبات ملفات اللعبة بتقول إن فيه استمرار في إضافة 3 عملاء جدد في 2027 مع خرائط مستوحاة من قصص العملاء.',
    summaryEn:
      'Following Agent 31 (Hush, Oct 2026), datamines point to 3 new agents in 2027 and lore-tied hometown maps.',
    highlightsAr: [
      'تشويقات عبر بطاقات اللاعبين وفيديوهات VCT لمواقع خرائط جديدة في آسيا',
      'تدوير مستمر للخرائط التنافسية (Breeze, Abyss, Sunset, Icebox)',
      'تعديلات قادمة على أسلحة الاقتصاد والمتحكمين',
    ],
    highlightsEn: [
      'VCT & Player Card teasers pointing to new lore-tied map locations',
      'Ongoing Competitive map pool rotations (Abyss, Breeze, Sunset)',
      'Controller & eco weapon balance passes',
    ],
  },
  {
    id: 'leak-lol-locke',
    game: 'lol-pc',
    status: 'UNCONFIRMED',
    etaAr: 'متاح / آخر الموسم',
    etaEn: 'Late 2026',
    titleAr: 'تسريب: البطل Locke (The Ashen Exorcist) ووقف إطلاق الأبطال الجدد مؤقتًا لأجل League Next',
    titleEn: 'Locke (Ashen Exorcist) & Champion Pipeline Shift',
    summaryAr:
      'كان Locke هو البطل الجديد الوحيد في 2026 (التحديث 26.13) بعد تحويل معظم فرق التطوير للعمل على تحديث League Next الضخم في 2027.',
    summaryEn:
      'Locke was 2026\'s sole new LoL PC champion as Riot shifted engineering teams onto League Next.',
    highlightsAr: [
      'تركيز Riot في 2027 على جودة المحرك والعميل قبل إطلاق موجة أبطال جديدة',
      'احتمال تأجيل بعض التحديثات الشاملة للأبطال لما بعد إطلاق New Dawn',
    ],
    highlightsEn: [
      'Engineering priority shifted to engine & client modernization',
      'Traditional VGUs paced around New Dawn launch',
    ],
  },
];
