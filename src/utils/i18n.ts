import type { Lang } from '../types';

/** Pick between Arabic (`ar`) and English (`en`). */
export function t3<T>(lang: Lang, ar: T, _eg: T, en: T): T {
  return lang === 'ar' ? ar : en;
}

export function isRtlLang(lang: Lang): boolean {
  return lang === 'ar';
}
