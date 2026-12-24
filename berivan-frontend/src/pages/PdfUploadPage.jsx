import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Icon from '../components/Icon.jsx'
import Masthead from '../components/Masthead.jsx'
import PdfChat from '../components/PdfChat.jsx'

import PdfDocument from '../components/PdfDocument.jsx'
import PdfDropArea from '../components/PdfDropArea.jsx'
import PdfStatus from '../components/PdfStatus.jsx'
import { MAX_PDF_MB } from '../config/pdfLimits.js'
import { isDemoService } from '../services/pdfService.js'

/**
 * `upload` and `chat` come from hooks in App, so the file and the conversation
 * survive navigation.
 */
const PdfViewer = lazy(() => import('../components/PdfViewer.jsx'))

export default function PdfUploadPage({ upload, chat }) {
  const { state, select, process, cancel, leavePage, remove } = upload
  const { status, file, rejection } = state
  const { leavePage: leaveChat } = chat
  const [preview, setPreview] = useState(null)
  const page = preview?.file === file ? preview.page : 1
  const excerpts =
    preview?.file === file &&
    chat.turns.some(turn =>
      turn.id === preview.turnId &&
      turn.status === 'answered'
    )
      ? preview.excerpts
      : undefined
  const inputRef = useRef(null)
  const panelRef = useRef(null)

  // Work never continues out of sight on a slow computer.
  useEffect(() => leavePage, [leavePage])
  useEffect(() => leaveChat, [leaveChat])

  // When the focused button disappears, keep keyboard users in this panel.
  useEffect(() => {
    if (document.activeElement === document.body && status !== 'idle') {
      panelRef.current?.focus({ preventScroll: true })
    }
  }, [status])

  function handleInputChange(event) {
    const files = Array.from(event.target.files)
    event.target.value = '' // lets the same file be chosen again
    select(files)
  }

  function handleRemove() {
    remove()
    panelRef.current?.focus({ preventScroll: true })
  }

  const openFilePicker = () => inputRef.current?.click()

  return (
    <>
      <Masthead title="Upload a PDF" />
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        aria-label="PDF file"
        hidden
        onChange={handleInputChange}
      />

      <div className="container pdf">
        {isDemoService && (
          <p className="pdf__demo">
            <strong>Demo mode.</strong> The PDF service is not connected yet. You
            can test this page, but no PDF will be processed.
          </p>
        )}
        <div className="pdf__document">
          <section
            ref={panelRef}
            className="pdf__panel"
            aria-label="PDF document"
            tabIndex={-1}
          >
            <PdfDropArea
              onFiles={select}
              isDisabled={status === 'processing'}
              isEmpty={!file}
            >
              {file ? (
                <PdfDocument
                  state={state}
                  isDemoService={isDemoService}
                  onProcess={process}
                  onCancel={cancel}
                  onReplace={openFilePicker}
                  onRemove={handleRemove}
                >
                  <div className="pdf__status" role="status">
                    <PdfStatus state={state} isDemoService={isDemoService} />
                  </div>
                </PdfDocument>
              ) : (
                <>
                  <Icon name="upload" className="pdf__icon" />
                  <p className="pdf__prompt">Drag a PDF here</p>
                  <p className="pdf__size">One file, up to {MAX_PDF_MB} MB</p>
                  <div className="pdf__status" role="status">
                    <PdfStatus state={state} isDemoService={isDemoService} />
                  </div>
                  <button type="button" className="button" onClick={openFilePicker}>
                    Browse files
                  </button>
                </>
              )}
              {rejection && (
                <p className="summary__error pdf__rejection" role="alert">
                  {rejection}
                  {file && ' The current PDF was kept.'}
                </p>
              )}
            </PdfDropArea>
          </section>
          {file && status === 'ready' && (
            <Suspense fallback={<p role="status">Loading PDF viewer...</p>}>
<PdfViewer
              key={state.result.documentId}
              file={file}
              page={page}
              excerpts={excerpts}
              onPageChange={(page) => setPreview({ file, page })}
            />
</Suspense>
          )}
          <p className="pdf__privacy">
            The file is not sent to any external service.
          </p>
        </div>

        <PdfChat
          file={file}
          chat={chat}
          onSourceClick={(page, excerpts = [], turnId) => {
            if (!file || status !== 'ready') return
            if (!Number.isInteger(page) || page < 1) return
            if (state.result.pageCount && page > state.result.pageCount) return
            setPreview({ file, page, excerpts, turnId })
            document.querySelector('.pdf-viewer')
              ?.scrollIntoView({ block: 'nearest' })
          }}
        />
      </div>
    </>
  )
}
