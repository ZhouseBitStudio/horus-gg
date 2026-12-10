export interface LeakItem {
  id: string;
  game: 'lol-pc' | 'wild-rift' | 'valorant';
  status: 'CONFIRMED' | 'DATAMINED' | 'RUMOR';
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
    status: 'CONFIRMED',
    etaAr: 'يناير 2027 (New Dawn)',
    etaEn: 'January 2027 (New Dawn)',
    titleAr: 'تحديث "League Next / New Dawn" — أكبر تغيير في تاريخ لول بي سي',
    titleEn: 'League Next / New Dawn — Massive 2027 Overhaul',
    summaryAr:
      'تحديث جذري للعبة (وليس League 2) يشمل إعادة بناء الـ Client بالكامل، تحديث بصري لخريطة Summoner\'s Rift، نظام رتب Ranked Rush، وتجديد نظام الرونز والأيتمز.',
    summaryEn:
      'Foundational overhaul featuring a rebuilt client, Summoner\'s Rift visual update, Ranked Rush reset, and reworked runes & items.',
    highlightsAr: [
      'عودة رونز Kleptomancy الأسطورية + Keystone جديد باسم Titanborn',
      'تحديث شامل لشكل خريطة Summoner\'s Rift وأنظمة ما قبل الجيم',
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
    status: 'CONFIRMED',
    etaAr: '6 يناير 2027 — Patch 8.0',
    etaEn: 'Jan 6, 2027 — Patch 8.0',
    titleAr: 'وصول Aphelios و Renata Glasc لوايلد ريفت + ثيم Shurima في Patch 8.0',
    titleEn: 'Aphelios & Renata Glasc Join Wild Rift + Patch 8.0 Shurima',
    summaryAr:
      'أعلنت Riot رسمياً عن قدوم البطلين Aphelios (Marksman) و Renata Glasc (Support) في 2027، مع تحويل خريطة وايلد ريفت لثيم Shurima بالكامل في باتش 8.0.',
    summaryEn:
      'Riot confirmed Aphelios & Renata Glasc for Wild Rift 2027 alongside a full Shurima map visual overhaul in Patch 8.0.',
    highlightsAr: [
      'جدول الباتشات المعلن: 8.0 (6 يناير) • 8.1 (7 أبريل) • 8.2 (7 يوليو) • 8.3 (21 سبتمبر)',
      'تغيير وتيرة الأبطال: بطلين كل ربع سنة + Rework كامل لبطل واحد كل سيزون',
      'إضافة مهام الأدوار (Position Quests) وتحديث الأبراج والمينيونز لثيم Shurima',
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
    status: 'DATAMINED',
    etaAr: 'موسم 2027 (بعد Hush)',
    etaEn: '2027 Season (Post-Hush)',
    titleAr: 'القادم في فالورانت 2027: 3 إيجنتس جدد وتغييرات المابات',
    titleEn: 'VALORANT 2027 Roadmap: 3 New Agents & Map Rotations',
    summaryAr:
      'بعد نزول الإيجنت رقم 31 (Hush — الدويليست الصينية في أكتوبر 2026)، تسريبات ملفات اللعبة بتأكد استمرار إضافة 3 إيجنتس جدد في 2027 مع مابات مستوحاة من قصص الإيجنتس.',
    summaryEn:
      'Following Agent 31 (Hush, Oct 2026), datamines point to 3 new agents in 2027 and lore-tied hometown maps.',
    highlightsAr: [
      'تشويقات عبر Player Cards وفيديوهات VCT لمواقع مابات جديدة في آسيا',
      'تدوير مستمر للمابات التنافسية (Breeze, Abyss, Sunset, Icebox)',
      'تعديلات قادمة على أسلحة الـ Eco والـ Controllers',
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
    status: 'CONFIRMED',
    etaAr: 'متاح / آخر السيزون',
    etaEn: 'Late 2026',
    titleAr: 'البطل Locke (The Ashen Exorcist) وتوقف الأبطال المؤقت لأجل League Next',
    titleEn: 'Locke (Ashen Exorcist) & Champion Pipeline Shift',
    summaryAr:
      'كان Locke هو البطل الجديد الوحيد في 2026 (Patch 26.13) بعد تحويل معظم فرق التطوير للعمل على تحديث League Next الضخم في 2027.',
    summaryEn:
      'Locke was 2026\'s sole new LoL PC champion as Riot shifted engineering teams onto League Next.',
    highlightsAr: [
      'تركيز Riot في 2027 على جودة المحرك والـ Client قبل إطلاق موجة أبطال جديدة',
      'احتمال تأجيل بعض الـ VGUs التقليدية لما بعد إطلاق New Dawn',
    ],
    highlightsEn: [
      'Engineering priority shifted to engine & client modernization',
      'Traditional VGUs paced around New Dawn launch',
    ],
  },
];
