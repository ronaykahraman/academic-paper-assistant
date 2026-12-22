import { searchMockPapers } from './mockSearchProvider.js'

/**
 * The only search entry point the UI uses.
 *
 * In STEP 2.8, replace the mock provider here with the real one. It must keep
 * the same shape, so no component has to change:
 *
 *   searchPapers(query, { signal }) => Promise<SearchResult>
 *
 * On failure it must reject with an Error whose message can be shown to users.
 * The SearchResult and Paper shapes are documented in src/services/paperContract.js.
 */
export function searchPapers(query, { signal } = {}) {
  return searchMockPapers(query, { signal })
}
