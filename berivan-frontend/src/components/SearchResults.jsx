import { memo } from 'react'
import LoadingResults from './LoadingResults.jsx'
import PaperResults from './PaperResults.jsx'
import StatusMessage from './StatusMessage.jsx'

function countLabel(count) {
  return `${count} ${count === 1 ? 'paper' : 'papers'}`
}

/** Text for the always-mounted live region that screen readers follow. */
function announcement({ status, query, papers }) {
  if (status === 'loading') return `Searching for ${query}`
  if (status === 'success') return `${countLabel(papers.length)} found for ${query}`
  return ''
}

function ResultsBody({ search, onRetry }) {
  const { searchId, status, query, papers, isDemo, ranking, errorMessage } = search

  switch (status) {
    case 'loading':
      return <LoadingResults />

    case 'error':
      return (
        <StatusMessage
          title="The search could not be completed"
          tone="error"
          action={
            <button type="button" className="button" onClick={onRetry}>
              Try again
            </button>
          }
        >
          {errorMessage}
        </StatusMessage>
      )

    case 'success':
      if (papers.length === 0) {
        return (
          <StatusMessage title={`No papers found for “${query}”`}>
            Check the spelling, or try a broader topic.
          </StatusMessage>
        )
      }
      return (
        <>
          <h2 className="results__title">
            {countLabel(papers.length)} for “{query}”
          </h2>
          {isDemo && (
            <p className="results__notice">
              These are placeholder records for testing the interface, not real
              publications.
            </p>
          )}
          <PaperResults
            key={searchId}
            papers={papers}
            ranking={ranking}
            isDemo={isDemo}
          />
        </>
      )

    default:
      return (
        <StatusMessage title="No search yet">
          Papers matching your topic will be listed here.
        </StatusMessage>
      )
  }
}

function SearchResults({ search, onRetry }) {
  return (
    <section
      className="results container"
      aria-label="Search results"
      aria-busy={search.status === 'loading'}
    >
      <p className="visually-hidden" role="status">
        {announcement(search)}
      </p>
      <ResultsBody search={search} onRetry={onRetry} />
    </section>
  )
}

export default memo(SearchResults)
