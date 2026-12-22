import { abortableDelay } from '../utils/abortableDelay.js'

/**
 * INTERFACE TEST ONLY. Never reads the PDF and never calls a model. These
 * exact questions trigger special behavior, every other one gets PLACEHOLDER.
 */
const TESTS = {
  'test error': { failsFirst: true },
  'test slow': { delayMs: 30000 },
  'test no evidence': { status: 'insufficient_evidence', answer: null },
  'test empty': { answer: '   ' },
  'test wrong document': { documentId: 'another-document' },
}
const DEFAULT_DELAY_MS = 2500

const PLACEHOLDER =
  'The answer to your question will appear here once the RAG service is connected.'

let errorAttempts = 0

export async function askMockPdf({ documentId, question }, { signal } = {}) {
  const test = TESTS[question.toLowerCase()] ?? {}
  if (test.failsFirst) errorAttempts += 1
  // Fails on every odd attempt, so Retry can be seen working.
  const fails = test.failsFirst && errorAttempts % 2 === 1

  await abortableDelay(test.delayMs ?? DEFAULT_DELAY_MS, signal)

  if (fails) {
    throw new Error('Test error: the chat service did not respond.')
  }

  return {
    documentId: test.documentId ?? documentId,
    status: test.status ?? 'answered',
    answer: test.answer === undefined ? PLACEHOLDER : test.answer,
    sources: [],
    isDemo: true,
    model: null,
  }
}
