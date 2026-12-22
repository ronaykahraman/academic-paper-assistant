/** Evidence reported by the service. Only the details it sent are shown. */
export default function ChatSources({ sources, onSourceClick }) {
  if (sources.length === 0) {
    return (
      <p className="chat__note">
        The service reported no sources for this answer.
      </p>
    )
  }

  return (
    <div className="chat__sources">
      <h3 className="chat__sources-title">Retrieved Pages</h3>
      <p className="chat__note chat__sources-description">
        Relevant pages retrieved from the PDF. Click to inspect.
      </p>
      <ol>
        {/* Sources have no reliable id, and their order never changes. */}
        {sources.map(({ pageNumber, excerpt, chunkId }, index) => (
          <li key={index}>
            {pageNumber !== null && (
              <button
                type="button"
                className="chat__source-link"
                onClick={() => onSourceClick(pageNumber)}
              >
                Page {pageNumber}
              </button>
            )}
            {excerpt !== null && <blockquote>{excerpt}</blockquote>}
            {chunkId !== null && (
              <p className="chat__note">Passage ID: {chunkId}</p>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
