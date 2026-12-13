// One place decides how a match's score reads, so the home strip and the
// matches page can never disagree about the same fixture.

export type ScoredMatch = {
  status?: string;
  score1?: number | string;
  score2?: number | string;
};

export type SeriesScore = { a: string; b: string };

/**
 * The series score to show, or null when there is no result to show yet.
 *
 * Live matches without a score are displayed as 0-0 by the caller. If either
 * score is missing, keep null so completed matches can show their empty state.
 */
export function seriesScore(m: ScoredMatch): SeriesScore | null {
  if (m.score1 === undefined || m.score1 === null || m.score1 === '') return null;
  if (m.score2 === undefined || m.score2 === null || m.score2 === '') return null;
  const a = String(m.score1);
  const b = String(m.score2);
  return { a, b };
}
