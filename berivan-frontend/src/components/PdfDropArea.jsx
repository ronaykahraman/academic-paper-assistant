import { useEffect, useState } from 'react'

const hasFiles = (event) => event.dataTransfer.types.includes('Files')

/** Accepts dropped files anywhere inside it, except while disabled. */
export default function PdfDropArea({ onFiles, isDisabled, isEmpty, children }) {
  const [isOver, setIsOver] = useState(false)

  // Without this, a file dropped beside the area replaces the whole app.
  useEffect(() => {
    const keepPage = (event) => event.preventDefault()
    window.addEventListener('dragover', keepPage)
    window.addEventListener('drop', keepPage)
    return () => {
      window.removeEventListener('dragover', keepPage)
      window.removeEventListener('drop', keepPage)
    }
  }, [])

  function handleDragOver(event) {
    if (hasFiles(event) && !isDisabled) setIsOver(true)
  }

  function handleDragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOver(false)
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsOver(false)
    if (!isDisabled) onFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div
      className={`drop-area${isEmpty ? ' drop-area--empty' : ''}${isOver ? ' drop-area--over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
    </div>
  )
}
