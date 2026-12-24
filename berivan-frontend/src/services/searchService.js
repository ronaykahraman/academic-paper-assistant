const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

function readText(value) {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : null
}

function readNumber(value) {
  return Number.isFinite(value) && value >= 0
    ? value
    : null
}

function normalizePaper(paper, index) {
  const source = readText(paper.source)
  const pmid = readText(paper.pmid)
  const doi = readText(paper.doi)?.replace(
    /^https?:\/\/(?:dx\.)?doi\.org\//i,
    ''
  ) || null

  return {
    id: readText(paper.id)
      || (pmid ? `pubmed:${pmid}` : null)
      || doi
      || `paper-${index}`,

    title: readText(paper.title) || 'Title unavailable',

    authors: Array.isArray(paper.authors)
      ? paper.authors.map(readText).filter(Boolean)
      : [],

    year: Number.isInteger(paper.year) && paper.year > 0
      ? paper.year
      : null,

    citations: readNumber(paper.citations),
    abstract: readText(paper.abstract),

    publicationType:
      readText(paper.publicationType) || readText(paper.type),

    source,
    doi,
    url: readText(paper.url),
    score: readNumber(paper.finalScore),

    scoreBreakdown: {
      semanticSimilarity: readNumber(paper.similarity),
      citationImpact: readNumber(paper.citationScore),
      recency: readNumber(paper.recencyScore),
      publicationType: readNumber(paper.publicationTypeScore),
    },
  }
}

export async function searchPapers(query, { signal } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: query.trim() }),
      signal,
    })
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') {
      throw error
    }

    throw new Error(
      'Unable to connect to the search service. Please check your connection and try again.',
      { cause: error }
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.error || 'Could not search for papers.')
  }

  if (data?.success !== true || !Array.isArray(data.papers)) {
    throw new Error('Invalid search response.')
  }

  return {
    papers: data.papers.map(normalizePaper),
    isDemo: false,
    ranking: {
      scoreMax: 1,
    },
  }
}
