import { useEffect, useId, useRef, useState } from 'react'

/**
 * Clamps long abstracts with CSS. The button appears only when text is really
 * cut off at the current width, so it is measured instead of counting letters.
 */
export default function PaperAbstract({ text, paperTitle }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isClamped, setIsClamped] = useState(false)
  const textRef = useRef(null)
  const buttonRef = useRef(null)
  const textId = useId()

  useEffect(() => {
    const element = textRef.current
    if (!element || isExpanded) return undefined

    const observer = new ResizeObserver(() => {
      setIsClamped(element.scrollHeight > element.clientHeight + 1)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [isExpanded, text])

  function handleToggle() {
    if (isExpanded) {
      // Collapsing can move the button above the screen. Bring it back.
      requestAnimationFrame(() =>
        buttonRef.current?.scrollIntoView({ block: 'nearest' }),
      )
    }
    setIsExpanded(!isExpanded)
  }

  const abstract = text?.trim()

  return (
    <div className="paper__abstract">
      <h4 className="paper__label">Abstract</h4>
      {abstract ? (
        <p
          ref={textRef}
          id={textId}
          className={isExpanded ? undefined : 'paper__abstract-text--clamped'}
        >
          {abstract}
        </p>
      ) : (
        <p className="paper__missing">Not available</p>
      )}
      {abstract && (isClamped || isExpanded) && (
        <button
          ref={buttonRef}
          type="button"
          className="text-button"
          aria-expanded={isExpanded}
          aria-controls={textId}
          onClick={handleToggle}
        >
          {isExpanded ? 'Show less' : 'Show more'}
          <span className="visually-hidden"> of the abstract for {paperTitle}</span>
        </button>
      )}
    </div>
  )
}
