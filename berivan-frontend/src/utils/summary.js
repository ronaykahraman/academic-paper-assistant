const SOURCES = ['abstract', 'fullText']

const cleanText = (value) => (typeof value === 'string' ? value.trim() : '')

/**
 * Builds the service input, or returns null when there is nothing to summarize.
 * Only abstracts exist today. Full text can be added here after PDF support.
 *
 * @returns {import('../services/summaryContract.js').SummaryRequest | null}
 */
export function buildSummaryRequest(paper) {
  const text = cleanText(paper.abstract)
  if (!text) return null
  return {
    paperId: paper.id,
    title: cleanText(paper.title),
    text,
    basedOn: 'abstract',
  }
}

/**
 * Checks a service result and throws when a required field is missing or
 * invalid. Unknown optional details become null instead of a guess.
 */
export function readSummaryResult(result) {
  const summary = cleanText(result?.summary)
  if (!summary) {
    throw new Error('The summary came back empty. Try again.')
  }
  if (typeof result.isDemo !== 'boolean') {
    throw new Error(
      'The summary service did not report whether this is a demo result.',
    )
  }
  return {
    summary,
    basedOn: SOURCES.includes(result.basedOn) ? result.basedOn : null,
    model: cleanText(result.model) || null,
    isDemo: result.isDemo,
  }
}
