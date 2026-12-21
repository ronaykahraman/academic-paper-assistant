import { useState } from 'react'
import { MAX_QUESTION_LENGTH, MAX_TURNS } from '../config/chatLimits.js'
import { findQuestionProblem } from '../utils/chat.js'
import CancelButton from './CancelButton.jsx'
import Icon from './Icon.jsx'

/** True while an input method (Japanese, Chinese, ...) is building a word. */
function isComposing(event) {
  // Safari reports the confirming Enter only through key code 229.
  return event.nativeEvent.isComposing || event.keyCode === 229
}

export default function ChatComposer({
  inputRef,
  isWaiting,
  isFull,
  onSend,
  onCancel,
}) {
  const [text, setText] = useState('')
  const [problem, setProblem] = useState('')
  const { length } = text.trim()

  function send() {
    if (isWaiting || isFull) return
    const found = findQuestionProblem(text)
    setProblem(found)
    if (!found) {
      onSend(text)
      setText('')
    }
    inputRef.current?.focus()
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter' || event.shiftKey || isComposing(event)) return
    event.preventDefault()
    if (!event.repeat) send()
  }

  function handleSubmit(event) {
    event.preventDefault()
    send()
  }

  function handleChange(event) {
    setText(event.target.value)
    if (problem) setProblem('')
  }

  return (
    <form className="chat__composer" onSubmit={handleSubmit} noValidate>
      <label className="visually-hidden" htmlFor="chat-question">
        Your question
      </label>
      {problem && (
        <p id="chat-problem" className="chat__problem" role="alert">
          {problem}
        </p>
      )}
      {isFull && (
        <p className="chat__note">
          This chat has reached {MAX_TURNS} questions. Clear it to ask more.
        </p>
      )}
      <div className="chat__box">
        <textarea
          ref={inputRef}
          id="chat-question"
          className="chat__input"
          rows={2}
          placeholder="Ask a question about this PDF..."
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? 'chat-problem chat-help' : 'chat-help'}
        />
        <div className="chat__tools">
          <div id="chat-help" className="chat__help">
            <span>Enter to send, Shift + Enter for a new line</span>
            <span
              className={length > MAX_QUESTION_LENGTH ? 'chat__over' : undefined}
            >
              {length.toLocaleString('en-US')} /{' '}
              {MAX_QUESTION_LENGTH.toLocaleString('en-US')} characters
            </span>
          </div>
          {/* Cancel appears left of Send, where a double click cannot reach it. */}
          <div className="chat__buttons">
            {isWaiting && (
              <CancelButton onCancel={onCancel} returnFocusRef={inputRef} />
            )}
            <button
              type="submit"
              className="button"
              aria-disabled={isWaiting || isFull}
            >
              Send
              <Icon name="send" />
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
