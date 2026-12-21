import { mockPapers } from '../data/mockPapers.js'
import { getRankingFixture } from '../data/rankingFixture.js'
import { getSummaryFixture } from '../data/summaryFixture.js'
import { abortableDelay } from '../utils/abortableDelay.js'

const DELAY_MS = 900

/** Searching for this exact text triggers the error state, for UI testing. */
const ERROR_TRIGGER = 'demo error'

function matches(paper, words) {
  const text = `${paper.title} ${paper.abstract ?? ''}`.toLowerCase()
  return words.every((word) => text.includes(word))
}

/** Simple keyword filter over demo records. This is not the ranking algorithm. */
export async function searchMockPapers(query, { signal } = {}) {
  await abortableDelay(DELAY_MS, signal)

  const normalized = query.trim().toLowerCase()
  if (normalized === ERROR_TRIGGER) {
    throw new Error('The paper source did not respond. Try again in a moment.')
  }

  const fixture = getRankingFixture(normalized) ?? getSummaryFixture(normalized)
  if (fixture) return fixture

  const words = normalized.split(/\s+/)
  return {
    papers: mockPapers.filter((paper) => matches(paper, words)),
    isDemo: true,
  }
}
