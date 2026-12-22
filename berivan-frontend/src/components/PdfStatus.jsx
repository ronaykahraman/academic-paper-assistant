function pageLabel(count) {
  return `${count} ${count === 1 ? 'page' : 'pages'}`
}

/**
 * Says what has really happened to the file, and nothing more. With the demo
 * service, no message may suggest that a PDF or a model is being worked on.
 */
export default function PdfStatus({ state, isDemoService }) {
  const { status, result, errorMessage, leftPage } = state

  switch (status) {
    case 'validating':
      return <p>Checking the file…</p>
    case 'selected':
      return <p>Not processed yet. Only the file name, type and size were checked.</p>
    case 'processing':
      return (
        <p className="summary__waiting">
          <span className="summary__spinner" aria-hidden="true" />
          {isDemoService
            ? 'Demo run. Waiting for a test response. This PDF is not being processed.'
            : 'Processing the PDF. A local model can take a few minutes.'}
        </p>
      )
    case 'cancelled': {
      const work = isDemoService ? 'Demo run' : 'Processing'
      return (
        <p>
          {leftPage
            ? `${work} cancelled because you left this page.`
            : `${work} cancelled.`}
        </p>
      )
    }
    case 'error':
      return errorMessage ? (
        <p className="summary__error">
          {isDemoService
            ? 'The demo run failed.'
            : 'The PDF could not be processed.'}{' '}
          {errorMessage}
        </p>
      ) : null
    case 'ready':
      return result.isDemo ? (
        <p>
          <strong>Demo result.</strong> This PDF was not processed. No text was
          extracted and no AI model was used.
        </p>
      ) : (
        <p>
          <strong>PDF processed.</strong>
          {result.pageCount !== null && ` ${pageLabel(result.pageCount)}.`}
        </p>
      )
    default:
      return null
  }
}
