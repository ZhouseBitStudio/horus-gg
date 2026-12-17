import type { Lang } from '../types';

/** Pick between Arabic (`ar`) and English (`en`). */
export function t3<T>(lang: Lang, ar: T, _eg: T, en: T): T {
  return lang === 'ar' ? ar : en;
}

export function isRtlLang(lang: Lang): boolean {
  return lang === 'ar';
}

const ARABIC_MONTHS: Record<string, string> = {
  'يناير': 'January',
  'فبراير': 'February',
  'مارس': 'March',
  'أبريل': 'April',
  'ابريل': 'April',
  'مايو': 'May',
  'يونيو': 'June',
  'يوليو': 'July',
  'أغسطس': 'August',
  'اغسطس': 'August',
  'سبتمبر': 'September',
  'أكتوبر': 'October',
  'اكتوبر': 'October',
  'نوفمبر': 'November',
  'ديسمبر': 'December',
};

const ENGLISH_MONTHS: Record<string, string> = {
  jan: 'يناير', january: 'يناير',
  feb: 'فبراير', february: 'فبراير',
  mar: 'مارس', march: 'مارس',
  apr: 'أبريل', april: 'أبريل',
  may: 'مايو',
  jun: 'يونيو', june: 'يونيو',
  jul: 'يوليو', july: 'يوليو',
  aug: 'أغسطس', august: 'أغسطس',
  sep: 'سبتمبر', sept: 'سبتمبر', september: 'سبتمبر',
  oct: 'أكتوبر', october: 'أكتوبر',
  nov: 'نوفمبر', november: 'نوفمبر',
  dec: 'ديسمبر', december: 'ديسمبر',
};

const MONTH_RE =
  /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\b/gi;

/** Version badges are stored either as "26.24" or "Patch 14.23"; always show just the number. */
export function patchLabel(patch: string): string {
  return (patch || '').replace(/^Patch\s+/i, '').trim();
}

/** Patch dates are stored in either Arabic or English; show them in the active language. */
export function patchDateLabel(date: string, lang: Lang): string {
  if (lang === 'en') {
    return date.replace(/[\u0600-\u06FF]+/g, (word) => ARABIC_MONTHS[word] || word);
  }
  return date
    // "Dec 9, 2026" -> "9 ديسمبر 2026"
    .replace(
      /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2}),?\s+(\d{4})\b/gi,
      (_, month: string, day: string, year: string) =>
        `${day} ${ENGLISH_MONTHS[month.toLowerCase().replace(/\./g, '')] || month} ${year}`
    )
    .replace(MONTH_RE, (month) => ENGLISH_MONTHS[month.toLowerCase().replace(/\./g, '')] || month);
}
