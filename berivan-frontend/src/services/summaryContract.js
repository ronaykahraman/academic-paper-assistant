/**
 * PROPOSED summary service contract, to be confirmed with the AI module owner.
 *
 *   summarizePaper(request, { signal }) => Promise<SummaryResult>
 *   isDemoService                       boolean, false for the real service
 *
 * - When signal aborts, stop the model request too (pass signal to fetch), so a
 *   cancelled summary does not keep using the computer.
 * - On failure, reject with an Error whose message can be shown to users.
 * - Return plain text. The UI does not render HTML or Markdown.
 *
 * @typedef {'abstract' | 'fullText'} SummarySource
 *
 * @typedef {Object} SummaryRequest
 * @property {string} paperId
 * @property {string} title
 * @property {string} text            Text to summarize, trimmed and never empty.
 * @property {SummarySource} basedOn  What `text` is.
 *
 * @typedef {Object} SummaryResult
 * @property {string} summary
 * @property {SummarySource} basedOn  The text the model really received.
 * @property {string | null} model    Name reported by the model service, or null.
 * @property {boolean} isDemo         Required, true or false. true means placeholder
 *   text. A missing value or any other type is treated as a failed result.
 */

export {}
