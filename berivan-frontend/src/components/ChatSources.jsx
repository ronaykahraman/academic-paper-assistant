export default function ChatSources({ sources, onSourceClick }) {
  if (sources.length === 0) {
    return (
      <p className="chat__note">
        The service reported no sources for this answer.
      </p>
    )
  }

  const citedPages = new Map()
  const retrievedPages = new Set()

  for (const source of sources) {
    const { pageNumber, excerpt, cited } = source

    if (!Number.isInteger(pageNumber) || pageNumber < 1) continue

    retrievedPages.add(pageNumber)

    if (cited && excerpt) {
      if (!citedPages.has(pageNumber)) {
        citedPages.set(pageNumber, new Set())
      }

      citedPages.get(pageNumber).add(excerpt)
    }
  }

  const otherPages = [...retrievedPages].filter(
    page => !citedPages.has(page)
  )

  return (
    <div className="chat__sources">
      {citedPages.size > 0 && (
        <>
          <h3 className="chat__sources-title">Cited Passages</h3>
          <p className="chat__note chat__sources-description">
            Passages cited by the AI. Check them against the PDF.
          </p>
          <ol>
            {[...citedPages].map(([page, excerpts]) => (
              <li key={page}>
                <button
                  type="button"
                  className="chat__source-link chat__source-link--cited"
                  onClick={() => onSourceClick(page, [...excerpts])}
                >
                  Page {page}
                </button>
              </li>
            ))}
          </ol>
        </>
      )}

      {otherPages.length > 0 && (
        <>
          <h3 className="chat__sources-title">
            {citedPages.size > 0
              ? 'Other Retrieved Pages'
              : 'Retrieved Pages'}
          </h3>
          <p className="chat__note chat__sources-description">
            Relevant pages retrieved from the PDF. Click to inspect.
          </p>
          <ol>
            {otherPages.map(page => (
              <li key={page}>
                <button
                  type="button"
                  className="chat__source-link"
                  onClick={() => onSourceClick(page, [])}
                >
                  Page {page}
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
