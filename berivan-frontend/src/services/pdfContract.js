/**
 * PROPOSED PDF service contract, to be confirmed with the PDF module owner.
 *
 *   processPdf({ file }, { signal }) => Promise<PdfResult>
 *   releasePdf(documentId)           => Promise<void>
 *   isDemoService                    boolean, false for the real service
 *
 * processPdf
 * - `file` is a browser File that passed basic checks only (name, type, size,
 *   PDF signature). It can still be damaged, encrypted or a scan without text.
 * - Resolve only when the document can really be used for questions.
 * - On failure, reject with an Error whose message can be shown to users, and
 *   remove anything already stored for the document.
 * - When `signal` aborts, stop all work, including requests to Ollama, remove
 *   partial data and reject.
 * - Keep the file on this computer. Do not send it to an external service.
 *
 * releasePdf
 * - Deletes everything stored for the document: text, chunks and vectors.
 * - Called when a processed PDF is removed or replaced, and when a result
 *   arrives after a cancel. An unknown id must be ignored, not an error.
 * - Not called when the tab is closed. If data is kept in IndexedDB, old
 *   documents must be cleaned up by the PDF module at the next start.
 *
 * @typedef {Object} PdfResult
 * @property {string} documentId  Identifies the document in STEP 2.7 questions.
 * @property {string} fileName
 * @property {boolean} isDemo     Required, true or false. true means no PDF was really
 *   processed. A missing value or any other type is treated as a failed result.
 * @property {PdfMetadata} [metadata]
 *
 * Shown only when the real service reports it. Never estimated.
 * @typedef {Object} PdfMetadata
 * @property {number} [pageCount]
 */

export {}
