import { useId, useRef, useState } from 'react'
import { isDemoService } from '../services/summaryService.js'
import { buildSummaryRequest } from '../utils/summary.js'
import CancelButton from './CancelButton.jsx'
import CopyButton from './CopyButton.jsx'
import Icon from './Icon.jsx'
import SummaryResult from './SummaryResult.jsx'

// With the demo service, no message may suggest that an AI model is working.
const MESSAGES = isDemoService
  ? {
      working: 'Running demo…',
      waiting: 'Demo run. Waiting for placeholder text. No AI model is running.',
      cancelled: 'Demo run cancelled.',
      failed: 'The demo run failed.',
      ready: 'Demo summary ready.',
      blocked: 'Another demo run is in progress.',
    }
  : {
      working: 'Generating…',
      waiting: 'Generating the summary. A local model can take a few minutes.',
      cancelled: 'Summary cancelled.',
      failed: 'The summary could not be generated.',
      ready: 'Summary ready.',
      blocked: 'Another summary is being generated.',
    }

function mainLabel(status, isVisible) {
  switch (status) {
    case 'loading':
      return MESSAGES.working
    case 'success':
      return isVisible ? 'Hide summary' : 'Show summary'
    case 'error':
    case 'cancelled':
      return 'Retry'
    default:
      return 'Generate AI Summary'
  }
}

/**
 * `summary` is this paper's entry from usePaperSummary. `isBlocked` is true
 * while another paper's summary is being generated.
 */
export default function PaperSummary({
  paper,
  paperTitle,
  summary,
  isBlocked,
  onGenerate,
  onCancel,
}) {
  const [isVisible, setIsVisible] = useState(true)
  const mainButtonRef = useRef(null)
  const resultId = useId()

  const { status, result, errorMessage } = summary
  const isLoading = status === 'loading'
  const isDone = status === 'success'
  const isUnavailable = isLoading || (isBlocked && !isDone)

  function handleMainClick() {
    if (isUnavailable) return
    if (isDone) {
      setIsVisible(!isVisible)
    } else {
      onGenerate(paper)
    }
  }

  if (!buildSummaryRequest(paper)) {
    return (
      <section className="summary" aria-label={`AI summary of ${paperTitle}`}>
        <h4 className="summary__title">
          <Icon name="summary" />
          AI Summary
        </h4>
        <p className="paper__missing">
          Not available, because this paper has no abstract to summarize.
        </p>
      </section>
    )
  }

  return (
    <section className="summary" aria-label={`AI summary of ${paperTitle}`}>
      <div className="summary__bar">
        <h4 className="summary__title">
          <Icon name="summary" />
          AI Summary
        </h4>
        <div className="summary__actions">
          {/* One button for every state, so it keeps its place and its focus.
              Cancel stays beside it, where a double click cannot reach it. */}
          <button
            ref={mainButtonRef}
            type="button"
            className="button button--secondary"
            aria-disabled={isUnavailable}
            aria-expanded={isDone ? isVisible : undefined}
            aria-controls={isDone && isVisible ? resultId : undefined}
            onClick={handleMainClick}
          >
            {mainLabel(status, isVisible)}
            <span className="visually-hidden"> for {paperTitle}</span>
          </button>
          {isLoading && (
            <CancelButton onCancel={onCancel} returnFocusRef={mainButtonRef} />
          )}
          {isDone && isVisible && (
            <CopyButton text={result.summary} label="Copy summary" />
          )}
          {isBlocked && !isDone && (
            <span className="summary__feedback">{MESSAGES.blocked}</span>
          )}
        </div>
      </div>

      <div role="status">
        {isLoading && (
          <p className="summary__waiting">
            <span className="summary__spinner" aria-hidden="true" />
            {MESSAGES.waiting}
          </p>
        )}
        {status === 'cancelled' && <p className="summary__line">{MESSAGES.cancelled}</p>}
        {isDone && <span className="visually-hidden">{MESSAGES.ready}</span>}
      </div>

      {status === 'error' && (
        <p className="summary__error" role="alert">
          {MESSAGES.failed} {errorMessage}
        </p>
      )}

      {isDone && isVisible && <SummaryResult id={resultId} result={result} />}
    </section>
  )
}
