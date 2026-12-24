import { isDemoService } from '../services/chatService.js'
import BrandMark from './BrandMark.jsx'
import ChatAnswer from './ChatAnswer.jsx'

// With the demo service, no message may suggest that an AI model is working.
const MESSAGES = isDemoService
  ? {
      waiting: 'Demo run. Waiting for a test response. No AI model is running.',
      cancelled: 'Demo run cancelled.',
      left: 'Demo run cancelled because you left this page.',
      failed: 'The demo run failed.',
    }
  : {
      waiting: 'Looking for an answer in the PDF. A local model can take a few minutes.',
      cancelled: 'Question cancelled.',
      left: 'Question cancelled because you left this page.',
      failed: 'The question could not be answered.',
    }

function Outcome({ turn, onSourceClick }) {
  switch (turn.status) {
    case 'waiting':
      return (
        <p className="summary__waiting">
          <span className="summary__spinner" aria-hidden="true" />
          {MESSAGES.waiting}
        </p>
      )
    case 'cancelled':
      return <p>{turn.leftPage ? MESSAGES.left : MESSAGES.cancelled}</p>
    case 'error':
      return (
        <p className="summary__error">
          {MESSAGES.failed} {turn.errorMessage}
        </p>
      )
    default:
      return <ChatAnswer response={turn.response} onSourceClick={(page, excerpts) =>
        onSourceClick(page, excerpts, turn.id)
      } />
  }
}

/** One question and its outcome. All text is rendered as text, never as HTML. */
export default function ChatTurn({ turn, isBusy, onRetry, onSourceClick }) {
  const canRetry = turn.status === 'error' || turn.status === 'cancelled'

  return (
    <>
      <div className="chat__question">
        <p className="chat__author">You</p>
        <p className="chat__text">{turn.question}</p>
      </div>
      <div className="chat__answer">
        <p className="chat__author">
          <BrandMark className="chat__mark" />
          Assistant
        </p>
        <Outcome turn={turn} onSourceClick={onSourceClick} />
        {canRetry && !isBusy && (
          <div className="summary__actions">
            <button
              type="button"
              className="button button--secondary"
              onClick={() => onRetry(turn)}
            >
              Retry
              <span className="visually-hidden">: {turn.question}</span>
            </button>
          </div>
        )}
      </div>
    </>
  )
}
