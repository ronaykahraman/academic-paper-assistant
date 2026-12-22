/**
 * TEST FIXTURE for the ranking interface. Not research data, not an algorithm.
 *
 * Scores are fixed numbers written by hand. The 0-1 scale is only an example,
 * the team has not chosen one. The fixture is reachable only from the mock
 * provider, by typing one of these exact searches:
 *
 *   ranking test 0 ... ranking test 7   7 papers, that many of them ranked
 *   ranking test edge                   zero, missing and invalid scores
 *   ranking test no scale               scores without a reported maximum
 */
const COMMAND = /^ranking test (?:([0-7])|(edge)|(no scale))$/

/* [overall, semanticSimilarity, citationImpact, recency, publicationType] */
const SCORES = [
  [0.91, 0.95, 0.84, 0.9, 1],
  [0.84, 0.9, 0.71, 0.8, 1],
  [0.77, 0.72, 0.93, 0.6, 0.8],
  [0.69, 0.81, 0.35, 0.95, 0.6],
  [0.58, 0.66, 0.52, 0.4, 0.6],
  [0.43, 0.5, 0.3, 0.45, 0.4],
  [0.31, 0.38, 0.12, 0.5, 0.2],
]

function breakdown([, semanticSimilarity, citationImpact, recency, publicationType]) {
  return { semanticSimilarity, citationImpact, recency, publicationType }
}

function testPaper(number, fields) {
  return {
    id: `ranking-test-${number}`,
    title: `Ranking test paper ${number}`,
    authors: ['Test Author'],
    year: null,
    citations: null,
    abstract: 'Placeholder text for checking the ranking interface.',
    publicationType: null,
    source: 'Test fixture',
    doi: null,
    url: null,
    score: null,
    scoreBreakdown: null,
    ...fields,
  }
}

function rankedPapers(rankedCount) {
  return SCORES.map((row, index) =>
    testPaper(
      index + 1,
      index < rankedCount
        ? { score: row[0], scoreBreakdown: breakdown(row) }
        : {},
    ),
  )
}

function edgePapers() {
  const full = breakdown(SCORES[0])
  const cases = [
    ['some criteria missing', 0.8, { ...full, recency: null, citationImpact: undefined }],
    ['no criteria', 0.7, null],
    ['invalid criteria', 0.6, { ...full, semanticSimilarity: NaN, recency: 4, publicationType: '1' }],
    ['all scores zero', 0, breakdown([0, 0, 0, 0, 0])],
    ['overall score missing', null, full],
    ['overall score NaN', NaN, null],
    ['overall score out of range', 7, null],
  ]
  return cases.map(([name, score, scoreBreakdown], index) =>
    testPaper(index + 1, {
      title: `Ranking test paper ${index + 1}: ${name}`,
      score,
      scoreBreakdown,
    }),
  )
}

/** The fixture for an exact test command, or null for every other search. */
export function getRankingFixture(normalizedQuery) {
  const match = COMMAND.exec(normalizedQuery)
  if (!match) return null

  const [, count, edge, noScale] = match
  return {
    papers: edge ? edgePapers() : rankedPapers(count ? Number(count) : 3),
    isDemo: true,
    ranking: { scoreMax: noScale ? null : 1, isTestFixture: true },
  }
}
