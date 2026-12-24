const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

export const isDemoService = false

export async function askPdf({ documentId, question }, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/chat-pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      docId: documentId,
      question,
    }),
    signal,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || 'Could not get an answer.')
  }

  const answer =
    typeof data?.answer === 'string' ? data.answer.trim() : ''

  if (!answer) {
    throw new Error('The answer came back empty.')
  }

  const insufficientEvidence =
    /^I could not find this in the document\.?$/i.test(answer)

  const sources = Array.isArray(data.sources)
    ? data.sources
        .filter(source =>
          Number.isInteger(source?.page) && source.page > 0
        )
        .map(source => ({
          pageNumber: source.page,
          excerpt: typeof source.excerpt === 'string'
            ? source.excerpt.trim()
            : null,
          cited: source.cited === true,
          score: Number.isFinite(source.score)
            ? source.score
            : null,
        }))
    : []

  return {
    documentId,
    status: insufficientEvidence
      ? 'insufficient_evidence'
      : 'answered',
    answer: insufficientEvidence ? null : answer,
    sources: insufficientEvidence
      ? []
      : sources,
    isDemo: false,
    model: null,
  }
}
