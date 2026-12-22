/**
 * Draft data contract, to be confirmed with the team before STEP 2.8.
 * Unknown values are null (or an empty array for authors), never guessed.
 *
 * @typedef {Object} Paper
 * @property {string} id
 * @property {string} title
 * @property {string[]} authors
 * @property {number | null} year
 * @property {number | null} citations
 * @property {string | null} abstract
 * @property {string | null} publicationType
 * @property {string | null} source
 * @property {string | null} doi
 * @property {string | null} url
 * @property {number | null} score           Overall score from the ranking module. 0 is a real score, null is unknown.
 * @property {ScoreBreakdown | null} scoreBreakdown
 */

/**
 * PROPOSED keys, to be confirmed with the ranking module owner. Each value is
 * the criterion's own score before weighting, on the same scale as Paper.score.
 *
 * @typedef {Object} ScoreBreakdown
 * @property {number | null} semanticSimilarity
 * @property {number | null} citationImpact
 * @property {number | null} recency
 * @property {number | null} publicationType
 */

/**
 * PROPOSED. Describes how to read the scores of one search. Optional: without
 * scoreMax the UI shows plain numbers and draws no bars.
 *
 * @typedef {Object} RankingInfo
 * @property {number | null} scoreMax     Highest possible score. The lowest is 0.
 * @property {boolean} [isTestFixture]    Set only by src/data/rankingFixture.js.
 */

/**
 * What a search provider resolves with.
 *
 * @typedef {Object} SearchResult
 * @property {Paper[]} papers  Ranked papers come best first. The UI never re-sorts.
 * @property {boolean} isDemo
 * @property {RankingInfo | null} [ranking]
 */

export {}
