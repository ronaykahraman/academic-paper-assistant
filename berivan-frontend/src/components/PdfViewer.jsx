import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions, TextLayer } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

import { getHighlightRects } from '../utils/pdfHighlight.js'

GlobalWorkerOptions.workerSrc = workerUrl

export default function PdfViewer({ file, page, excerpts, onPageChange }) {
  const canvasRef = useRef(null)
  const [highlightResult, setHighlightResult] = useState(null)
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
    let textLayer
    let container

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
        if (!active) return

        let rectangles = []

        if (excerpts?.length) {
          try {
            const content = await pdfPage.getTextContent()
            if (!active) return

            container = document.createElement('div')
            container.className = 'pdf-viewer__text-layer'
            container.setAttribute('aria-hidden', 'true')
            container.style.setProperty('--total-scale-factor', viewport.scale)
            container.style.setProperty('--scale-round-x', '1px')
            container.style.setProperty('--scale-round-y', '1px')
            document.body.appendChild(container)

            textLayer = new TextLayer({
              textContentSource: content,
              container,
              viewport,
            })

            await textLayer.render()
            if (!active) return

            rectangles = getHighlightRects(
              textLayer, container, excerpts
            )
          } catch {
            rectangles = []
          } finally {
            container?.remove()
          }
        }

        if (active) {
          setHighlightResult({ page, zoom, excerpts, rectangles })
        }
      } catch {
        if (active) setError('Could not display this page.')
      }
    }

    render()

    return () => {
      active = false
      renderTask?.cancel()
      textLayer?.cancel()
      container?.remove()
    }
  }, [pdf, page, zoom, excerpts])

  const rectangles =
    highlightResult?.page === page &&
    highlightResult?.zoom === zoom &&
    highlightResult?.excerpts === excerpts
      ? highlightResult.rectangles
      : []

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
        <div
          className="pdf-viewer__page"
          style={{ width: `${zoom * 100}%` }}
        >
          <canvas
            ref={canvasRef}
            aria-label={`PDF page ${page}`}
          />
          <div className="pdf-viewer__highlights" aria-hidden="true">
            {rectangles.map((rect, index) => (
              <div
                key={index}
                className="pdf-viewer__highlight"
                style={{
                  left: `${rect.left}%`,
                  top: `${rect.top}%`,
                  width: `${rect.width}%`,
                  height: `${rect.height}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
