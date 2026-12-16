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

/** Patch dates are stored as "ديسمبر 2026"; show that in English too. */
export function patchDateLabel(date: string, lang: Lang): string {
  if (lang === 'en') {
    return date.replace(/[\u0600-\u06FF]+/g, (word) => ARABIC_MONTHS[word] || word);
  }
  return date;
}
