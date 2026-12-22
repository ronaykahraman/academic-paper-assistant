import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

export default function PdfViewer({ file, page, onPageChange }) {
  const canvasRef = useRef(null)
  const [pdf, setPdf] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let task

    async function load() {
      try {
        const data = await file.arrayBuffer()
        if (!active) return

        task = getDocument({ data })
        const document = await task.promise

        if (active) setPdf(document)
      } catch {
        if (active) setError('Could not open this PDF.')
      }
    }

    load()

    return () => {
      active = false
      task?.destroy().catch(() => {})
    }
  }, [file])

  useEffect(() => {
    if (!pdf) return

    let active = true
    let renderTask

    async function render() {
      try {
        const pdfPage = await pdf.getPage(page)
        if (!active) return

        const canvas = canvasRef.current
        const viewport = pdfPage.getViewport({ scale: zoom * 1.4 })

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)

        renderTask = pdfPage.render({
          canvas,
          viewport,
        })

        await renderTask.promise
      } catch {
        if (active) setError('Could not display this page.')
      }
    }

    render()

    return () => {
      active = false
      renderTask?.cancel()
    }
  }, [pdf, page, zoom])

  if (error) return <p role="alert">{error}</p>

  return (
    <section className="pdf-viewer" aria-label="PDF preview">
      <h2>PDF Preview</h2>

      {!pdf && <p role="status">Opening PDF...</p>}

      {pdf && (
        <div className="pdf-viewer__toolbar">
          <button
            type="button"
            className="button button--secondary"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>

          <span>Page {page} / {pdf.numPages}</span>

          <button
            type="button"
            className="button button--secondary"
            disabled={page >= pdf.numPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>

          <button
            type="button"
            className="button button--secondary"
            aria-label="Zoom out"
            disabled={zoom <= 0.75}
            onClick={() => setZoom(z => Math.max(0.75, z - 0.25))}
          >
            −
          </button>

          <span>{Math.round(zoom * 100)}%</span>

          <button
            type="button"
            className="button button--secondary"
            aria-label="Zoom in"
            disabled={zoom >= 2}
            onClick={() => setZoom(z => Math.min(2, z + 0.25))}
          >
            +
          </button>
        </div>
      )}

      <div className="pdf-viewer__content">
        <canvas
          ref={canvasRef}
          aria-label={`PDF page ${page}`}
          style={{ width: `${zoom * 100}%`, height: 'auto' }}
        />
      </div>
    </section>
  )
}
