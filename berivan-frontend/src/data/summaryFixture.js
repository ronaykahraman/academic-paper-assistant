/**
 * TEST FIXTURE for the AI summary interface. Not research data, not AI output.
 * Reachable only from the mock providers, by searching exactly "summary test".
 */
const COMMAND = 'summary test'

const CASES = [
  { name: 'summary works' },
  { name: 'fails first, Retry works', failsFirst: true },
  {
    name: 'long summary',
    summary: Array.from(
      { length: 4 },
      (_, paragraph) =>
        `Demo placeholder, paragraph ${paragraph + 1}. ` +
        'This sentence is repeated to check how a long summary is displayed. '.repeat(5),
    ).join('\n\n'),
  },
  { name: 'empty summary returned', summary: '   ' },
  { name: 'no abstract', abstract: null },
  { name: 'slow, for testing Cancel', delayMs: 30000 },
]

const caseId = (index) => `summary-test-${index + 1}`

/** Mock behavior by paper id. Papers that are not listed use the defaults. */
export const SUMMARY_TESTS = Object.fromEntries(
  CASES.map((testCase, index) => [caseId(index), testCase]),
)

/** The fixture for the exact test command, or null for every other search. */
export function getSummaryFixture(normalizedQuery) {
  if (normalizedQuery !== COMMAND) return null

  return {
    isDemo: true,
    papers: CASES.map(({ name, abstract }, index) => ({
      id: caseId(index),
      title: `Summary test paper ${index + 1}: ${name}`,
      authors: ['Test Author'],
      year: null,
      citations: null,
      abstract:
        abstract === undefined
          ? 'Placeholder text for checking the summary interface.'
          : abstract,
      publicationType: null,
      source: 'Test fixture',
      doi: null,
      url: null,
      score: null,
      scoreBreakdown: null,
    })),
  }
}
