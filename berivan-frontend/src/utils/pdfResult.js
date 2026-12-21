/**
 * Checks a service result and throws when a required field is missing or
 * invalid. Optional details the service did not report stay null.
 */
export function readPdfResult(result) {
  const documentId =
    typeof result?.documentId === 'string' ? result.documentId.trim() : ''
  if (!documentId) {
    throw new Error('The PDF service returned an incomplete result.')
  }

  const { isDemo } = result
  if (typeof isDemo !== 'boolean') {
    throw new Error(
      'The PDF service did not report whether this is a demo result.',
    )
  }

  const pageCount = result.metadata?.pageCount
  const hasPageCount = !isDemo && Number.isInteger(pageCount) && pageCount > 0
  return { documentId, isDemo, pageCount: hasPageCount ? pageCount : null }
}
