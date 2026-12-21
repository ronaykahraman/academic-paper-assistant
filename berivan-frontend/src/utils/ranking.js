/**
 * Reads ranking output for display. It never calculates, weights or re-sorts:
 * the order and every score come from the ranking module.
 */

export const TOP_COUNT = 5

/** Keys expected in paper.scoreBreakdown (proposed, see paperContract.js). */
export const CRITERIA = [
  { key: 'semanticSimilarity', label: 'Semantic Similarity' },
  { key: 'citationImpact', label: 'Citation Impact' },
  { key: 'recency', label: 'Recency' },
  { key: 'publicationType', label: 'Publication Type' },
]

/** Highest possible score, or null while the module does not report one. */
export function getScoreMax(ranking) {
  const max = ranking?.scoreMax
  return Number.isFinite(max) && max > 0 ? max : null
}

/**
 * A usable score, or null when it is missing or invalid. 0 is a real score.
 * Rejects NaN, text, negatives and values above a known maximum. A tiny
 * overshoot such as 1.0000000002 is rounding noise, so it becomes the maximum.
 */
export function readScore(value, scoreMax) {
  if (!Number.isFinite(value) || value < 0) return null
  if (scoreMax === null || value <= scoreMax) return value
  return value <= scoreMax * (1 + 1e-6) ? scoreMax : null
}

export function readCriteria(paper, scoreMax) {
  return CRITERIA.map(({ key, label }) => ({
    key,
    label,
    score: readScore(paper.scoreBreakdown?.[key], scoreMax),
  }))
}

/** Up to two decimals, without letting a small score look like zero. */
export function formatScore(score) {
  if (score > 0 && score < 0.005) return '<0.01'
  return score.toLocaleString('en-US', { maximumFractionDigits: 2 })
}

/**
 * Splits results into the recommended papers and the rest, keeping the order
 * received. Papers without a valid overall score are never recommended.
 */
export function splitByRanking(papers, scoreMax) {
  const top = papers
    .filter((paper) => readScore(paper.score, scoreMax) !== null)
    .slice(0, TOP_COUNT)
  return { top, others: papers.filter((paper) => !top.includes(paper)) }
}
