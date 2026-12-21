/**
 * PROPOSED chat service contract. It is a starting point for the RAG module
 * owner, not a final decision.
 *
 *   askPdf({ documentId, question, history }, { signal }) => Promise<ChatResponse>
 *   isDemoService   boolean, false for the real service
 *
 * Request
 * - documentId comes from processPdf (see pdfContract.js).
 * - question is trimmed, never empty and limited by config/chatLimits.js.
 * - history holds earlier answered pairs about the same document, oldest first.
 *   It never contains the current question or failed, cancelled or
 *   insufficient-evidence answers.
 *
 * Behavior
 * - Answer only from the document. Without enough evidence, resolve with
 *   status 'insufficient_evidence' and answer null. That is not an error.
 * - On failure, reject with an Error whose message can be shown to users.
 * - When `signal` aborts, stop the Ollama request too and reject.
 * - Keep all data on this computer. Return plain text, not HTML or Markdown.
 *
 * Document life cycle
 *   1. processPdf resolves       -> the chat opens for that documentId.
 *   2. askPdf(documentId)        -> one request at a time.
 *   3. PDF removed or replaced   -> the running askPdf is aborted, the chat is
 *      cleared and releasePdf(documentId) is called. The release can arrive
 *      just before the abort, so it must be safe while a question is running.
 *   4. After releasePdf, the UI never uses that documentId again.
 *   Leaving the page aborts a running question but keeps the document.
 *
 * Model coordination (needed before the real services are connected)
 *   The UI allows one summary, one PDF and one question at a time, but these
 *   three do not know about each other. On an 8 GB computer they must not use
 *   the model together. The services need one shared queue that runs a single
 *   Ollama task at a time and drops a waiting task when its signal aborts.
 *
 * @typedef {Object} ChatRequest
 * @property {string} documentId
 * @property {string} question
 * @property {{ question: string, answer: string }[]} history
 *
 * @typedef {Object} ChatResponse
 * @property {string} documentId      Must equal the requested documentId.
 * @property {'answered' | 'insufficient_evidence'} status
 * @property {string | null} answer   Required text when status is 'answered'.
 * @property {ChatSource[]} sources   [] when there are none.
 * @property {boolean} isDemo         Required. Must equal isDemoService.
 * @property {string | null} model    Name reported by the model service, or null.
 *
 * Every field is optional. Leave out what is not known, never estimate it.
 * @typedef {Object} ChatSource
 * @property {string} [documentId]    If present, must equal the requested one.
 * @property {number} [pageNumber]    Real page of the PDF, starting at 1.
 * @property {string} [excerpt]       Exact text from the PDF.
 * @property {string} [chunkId]
 */

export {}
