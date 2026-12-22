import ChatSources from './ChatSources.jsx'
import CopyButton from './CopyButton.jsx'

export default function ChatAnswer({ response, onSourceClick }) {
  const { status, answer, sources, isDemo, model } = response

  if (status === 'insufficient_evidence') {
    return (
      <div className="chat__no-evidence">
        <p>
          <strong>Not enough evidence.</strong>{' '}
          {isDemo
            ? 'Demo response. This tests the display only. The PDF was not searched.'
            : 'This PDF does not seem to contain enough information to answer the question. Try asking it in another way.'}
        </p>
      </div>
    )
  }

  return (
    <>
      {isDemo && (
        <p className="chat__demo">
          <strong>Demo response.</strong> This is placeholder text, not an answer
          extracted from the PDF.
        </p>
      )}
      <p className="chat__text">{answer}</p>
      {!isDemo && (
        <>
          <ChatSources sources={sources} onSourceClick={onSourceClick} />
          <div className="summary__meta">
            {model && <p>Model: {model}</p>}
            <p>AI-generated. It can contain mistakes, so check it against the PDF.</p>
          </div>
        </>
      )}
      <div className="summary__actions">
        <CopyButton text={answer} label="Copy answer" />
      </div>
    </>
  )
}
