import { useLayoutEffect, useRef } from 'react'

/**
 * Disappears when the work ends. If it holds keyboard focus at that moment,
 * focus moves to returnFocusRef instead of being lost.
 */
export default function CancelButton({ onCancel, returnFocusRef }) {
  const buttonRef = useRef(null)

  useLayoutEffect(() => {
    const button = buttonRef.current
    const returnTarget = returnFocusRef.current
    return () => {
      if (document.activeElement === button) returnTarget?.focus()
    }
  }, [returnFocusRef])

  return (
    <button
      ref={buttonRef}
      type="button"
      className="button button--secondary"
      onClick={onCancel}
    >
      Cancel
    </button>
  )
}
