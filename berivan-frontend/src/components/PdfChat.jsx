import { useEffect, useRef } from 'react'
import { isDemoService } from '../services/chatService.js'
import ChatComposer from './ChatComposer.jsx'
import ChatTurn from './ChatTurn.jsx'
import Icon from './Icon.jsx'

const EXAMPLES = [
  'What is the main objective of this paper?',
  'What methodology was used?',
  'What are the key findings?',
  'What are the limitations of this study?',
]

function lockedMessage(file, isModeMismatch) {
  if (isModeMismatch) {
    return 'Chat is locked. The PDF service and the chat service are not in the same mode (demo or real), so answers could be misleading.'
  }
  return file
    ? 'Chat opens after this PDF has been processed.'
    : 'No PDF selected. Choose and process a PDF to open the chat.'
}

/** `chat` comes from usePdfChat in App, so it survives navigation. */
export default function PdfChat({ file, chat, onSourceClick }) {
  const { turns, canChat, isModeMismatch, isWaiting, isFull } = chat
  const inputRef = useRef(null)
  const panelRef = useRef(null)
  const logRef = useRef(null)
  const lastTurnRef = useRef(null)
  const isAtEndRef = useRef(true)
  const lastTurn = turns.at(-1)
  const waitingId = turns.find((turn) => turn.status === 'waiting')?.id

  // Show a question that was just sent. Where the conversation has its own
  // scroll area, bring the whole panel into view, with the question field.
  // An arriving answer never moves the page.
  useEffect(() => {
    if (!waitingId || !logRef.current) return
    const hasScrollArea = getComputedStyle(logRef.current).overflowY === 'auto'
    const target = hasScrollArea ? panelRef.current : lastTurnRef.current
    target?.scrollIntoView({ block: 'nearest' })
  }, [waitingId])

  // Inside the conversation, start at the latest question, unless the reader
  // has scrolled up to something older.
  useEffect(() => {
    const log = logRef.current
    const turn = lastTurnRef.current
    if (!log || !turn || !(isAtEndRef.current || waitingId)) return
    log.scrollTop += turn.getBoundingClientRect().top - log.getBoundingClientRect().top
  }, [lastTurn?.id, lastTurn?.status, waitingId])

  function handleScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
    isAtEndRef.current = scrollHeight - scrollTop - clientHeight < 80
  }

  // The pressed button disappears, so focus goes back to the question field.
  const focusInput = () => inputRef.current?.focus({ preventScroll: true })

  function handleExample(question) {
    chat.ask(question)
    focusInput()
  }

  function handleRetry(turn) {
    chat.retry(turn)
    focusInput()
  }

  function handleClear() {
    chat.clear()
    focusInput()
  }

  return (
    <section ref={panelRef} className="chat" aria-labelledby="chat-title">
      <div className="chat__header">
        <div>
          <h2 id="chat-title" className="chat__title">
            PDF Chat
          </h2>
          {canChat && (
            <p className="chat__document">
              Document: <strong>{file.name}</strong>
            </p>
          )}
          {isDemoService && (
            <p className="chat__note">
              Demo mode. The RAG service is not connected yet.
            </p>
          )}
        </div>
        {canChat && turns.length > 0 && (
          <button
            type="button"
            className="button button--secondary"
            onClick={handleClear}
          >
            Clear chat
          </button>
        )}
      </div>

      {canChat ? (
        <>
          {turns.length === 0 && (
            <div className="chat__empty">
              <p>No questions yet. Write your own or send an example:</p>
              <ul className="chat__examples">
                {EXAMPLES.map((question) => (
                  <li key={question}>
                    <button type="button" onClick={() => handleExample(question)}>
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            ref={logRef}
            className="chat__log"
            role="log"
            aria-label="Conversation"
            tabIndex={turns.length > 0 ? 0 : undefined}
            onScroll={handleScroll}
          >
            {turns.length > 0 && (
              <ol className="chat__turns">
                {turns.map((turn, index) => (
                  <li
                    key={turn.id}
                    ref={index === turns.length - 1 ? lastTurnRef : undefined}
                  >
                    <ChatTurn
                      turn={turn}
                      isBusy={isWaiting}
                      onRetry={handleRetry}
                      onSourceClick={onSourceClick}
                    />
                  </li>
                ))}
              </ol>
            )}
          </div>

          <ChatComposer
            inputRef={inputRef}
            isWaiting={isWaiting}
            isFull={isFull}
            onSend={chat.ask}
            onCancel={chat.cancel}
          />
        </>
      ) : (
        <div className="chat__locked">
          <Icon name="lock" />
          <p>{lockedMessage(file, isModeMismatch)}</p>
        </div>
      )}
    </section>
  )
}
