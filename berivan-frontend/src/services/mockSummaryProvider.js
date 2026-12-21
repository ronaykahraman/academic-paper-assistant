import { SUMMARY_TESTS } from '../data/summaryFixture.js'
import { abortableDelay } from '../utils/abortableDelay.js'

const DEFAULT_DELAY_MS = 2500

const PLACEHOLDER =
  'Demo placeholder. The summary of this paper will appear here once the AI service is connected.'

const attempts = new Map()

/** Returns placeholder text only. No model is called and none is named. */
export async function summarizeMockPaper(request, { signal } = {}) {
  const test = SUMMARY_TESTS[request.paperId] ?? {}
  const attempt = (attempts.get(request.paperId) ?? 0) + 1
  attempts.set(request.paperId, attempt)

  await abortableDelay(test.delayMs ?? DEFAULT_DELAY_MS, signal)

  // Fails on every odd attempt, so Retry can be seen working.
  if (test.failsFirst && attempt % 2 === 1) {
    throw new Error('Test error: the summary service did not respond.')
  }

  return {
    summary: test.summary ?? PLACEHOLDER,
    basedOn: request.basedOn,
    model: null,
    isDemo: true,
  }
}
