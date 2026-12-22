import { useRef, useState } from 'react'
import Icon from './Icon.jsx'

const ERROR_ID = 'search-error'

/**
 * Owns only the text being typed, so typing never re-renders the results.
 * Calls onSearch(topic) with a trimmed, non-empty topic.
 */
export default function SearchForm({ onSearch, isLoading }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  function handleChange(event) {
    setValue(event.target.value)
    if (error) setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    const topic = value.trim()
    if (!topic) {
      setError('Enter a research topic to search.')
      inputRef.current?.focus()
      return
    }
    onSearch(topic)
  }

  return (
    <form className="search-form" role="search" onSubmit={handleSubmit} noValidate>
      <label className="search-form__label" htmlFor="topic">
        Research topic
      </label>
      <div className="search-form__row">
        <Icon name="search" className="search-form__icon" />
        <input
          ref={inputRef}
          id="topic"
          name="topic"
          type="search"
          className="search-form__input"
          placeholder="e.g. depression"
          autoComplete="off"
          maxLength={200}
          value={value}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? ERROR_ID : undefined}
        />
        {/* aria-disabled (not disabled) keeps keyboard focus on the button. */}
        <button type="submit" className="button" aria-disabled={isLoading}>
          {isLoading ? 'Searching…' : 'Search'}
        </button>
      </div>
      {error && (
        <p id={ERROR_ID} className="search-form__error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
