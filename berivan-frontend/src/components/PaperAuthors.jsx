import { useState } from 'react'

const VISIBLE_AUTHORS = 6

export default function PaperAuthors({ authors }) {
  const [showAll, setShowAll] = useState(false)
  const names = (authors ?? []).filter((name) => name?.trim())

  if (names.length === 0) {
    return <p className="paper__authors">Authors not available</p>
  }

  // Never hide a single name: the button would take as much room as the name.
  const isLong = names.length > VISIBLE_AUTHORS + 1
  const visible = isLong && !showAll ? names.slice(0, VISIBLE_AUTHORS) : names

  return (
    <p className="paper__authors">
      {visible.join(', ')}
      {isLong && (
        <>
          {' '}
          <button
            type="button"
            className="text-button"
            aria-expanded={showAll}
            onClick={() => setShowAll((current) => !current)}
          >
            {showAll
              ? 'Show fewer authors'
              : `and ${names.length - VISIBLE_AUTHORS} more authors`}
          </button>
        </>
      )}
    </p>
  )
}
