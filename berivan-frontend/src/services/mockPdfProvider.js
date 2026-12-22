import { abortableDelay } from '../utils/abortableDelay.js'

/**
 * INTERFACE TEST ONLY. Never opens the PDF: no text, pages, chunks or vectors.
 * These file names, from the sample-pdfs folder, trigger special behavior.
 */
const TESTS = {
  'test-error.pdf': { failsFirst: true },
  'test-slow.pdf': { delayMs: 30000 },
}
const DEFAULT_DELAY_MS = 2500

const attempts = new Map()
let nextId = 1

export async function processMockPdf({ file }, { signal } = {}) {
  const test = TESTS[file.name] ?? {}
  const attempt = (attempts.get(file.name) ?? 0) + 1
  attempts.set(file.name, attempt)

  await abortableDelay(test.delayMs ?? DEFAULT_DELAY_MS, signal)

  // Fails on every odd attempt, so Retry can be seen working.
  if (test.failsFirst && attempt % 2 === 1) {
    throw new Error('Test error: the PDF service did not respond.')
  }

  return { documentId: `demo-pdf-${nextId++}`, fileName: file.name, isDemo: true }
}

/** The mock stores nothing, so there is nothing to delete. */
export async function releaseMockPdf() {}
