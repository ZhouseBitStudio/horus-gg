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
 * A live series still at 0-0 has not produced a map winner, so printing 0-0
 * reads as a real scoreline when the truth is "no result yet". In that case
 * the caller shows the pre-match state instead, the same way it does for a
 * fixture that has not started.
 */
export function seriesScore(m: ScoredMatch): SeriesScore | null {
  if (m.score1 === undefined || m.score1 === null || m.score1 === '') return null;
  if (m.score2 === undefined || m.score2 === null || m.score2 === '') return null;
  const a = String(m.score1);
  const b = String(m.score2);
  if (m.status === 'live' && a === '0' && b === '0') return null;
  return { a, b };
}
