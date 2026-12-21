import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'

const FEEDBACK_MS = 3000

export default function CopyButton({ text, label }) {
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!feedback) return undefined
    const timer = setTimeout(() => setFeedback(''), FEEDBACK_MS)
    return () => clearTimeout(timer)
  }, [feedback])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setFeedback('Copied')
    } catch {
      setFeedback('Could not copy. Select the text and copy it yourself.')
    }
  }

  return (
    <>
      <button type="button" className="button button--secondary" onClick={handleCopy}>
        <Icon name="copy" />
        {label}
      </button>
      <span className="summary__feedback" role="status">
        {feedback}
      </span>
    </>
  )
}
