/**
 * Forgiving search used for champion lookups.
 *
 * Why: the Arabic UI shows Arabic names ("ووكونغ") while visitors type their own
 * spelling ("وكونج") or the English name ("Wukong", "Monkey King"). Exact
 * substring matching missed all of those. This normalizes Arabic letter
 * variants, squeezes repeated letters and allows one or two typos for words
 * longer than two characters.
 */

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/ڤ/g, 'ف')
    .replace(/غ/g, 'ج')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

// "ووكونغ" -> "وكونغ": doubled letters are a common spelling difference.
const squeeze = (value: string) => value.replace(/(.)\1+/gu, '$1');

const editDistance = (a: string, b: string): number => {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(
        prev[j] + 1,
        row[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = row;
  }
  return prev[b.length];
};

export const matchesSearch = (haystack: string, rawQuery: string): boolean => {
  const query = normalize(rawQuery);
  if (!query) return true;
  const hay = normalize(haystack);
  if (!hay) return false;
  if (hay.includes(query)) return true;
  // Space-insensitive containment helps multi-word handles ("Mr Zar3a" vs
  // "MrZar3a"), but on 3-letter queries it glues separate words together
  // ("جي" + "تو" matching "جيت").
  if (query.replace(/ /g, '').length >= 4 &&
    squeeze(hay).replace(/ /g, '').includes(squeeze(query).replace(/ /g, ''))) return true;

  // Very short queries must match exactly: "vi" should not return "Yi".
  const compact = query.replace(/ /g, '');
  if (compact.length <= 2) return false;
  const tolerance = compact.length <= 6 ? 1 : 2;
  const hayWords = hay.split(' ');
  return query
    .split(' ')
    .every((queryWord) =>
      hayWords.some((hayWord) => {
        const a = squeeze(hayWord);
        const b = squeeze(queryWord);
        // Ignore 1-2 letter fragments ("K" from "K'Sante") so they do not
        // match every query that contains that letter.
        if (a.length < 3 || b.length < 3) return false;
        // Only the haystack word may contain the query word; the reverse lets a
        // short word inside the haystack match a longer query ("نوب" in "انوبيس").
        if (a.includes(b)) return true;
        if (a[0] !== b[0]) return false;
        // Three-letter names (آري -> اري) only match when the shorter word is a
        // subsequence, i.e. the user added a letter ("اهري"). A substitution is
        // not forgiven here: "جيت" must not pull in "جين".
        if (a.length === 3 || b.length === 3) {
          const short = a.length <= b.length ? a : b;
          const long = a.length <= b.length ? b : a;
          // One extra letter at most: "اهري" -> "اري" yes, "انوبيس" -> "اني" no.
          if (short.length === long.length || long.length - short.length > 1) return false;
          let i = 0;
          for (const ch of long) if (ch === short[i]) i++;
          return i === short.length;
        }
        // Longer words get one or two typos, still starting with the same letter.
        if (Math.abs(a.length - b.length) > tolerance) return false;
        return editDistance(a, b) <= tolerance;
      })
    );
};
