import { useRef } from 'react'
import { formatFileSize } from '../utils/pdfFile.js'
import CancelButton from './CancelButton.jsx'
import Icon from './Icon.jsx'

const MAIN_LABELS = {
  selected: 'Process PDF',
  processing: 'Processing…',
  error: 'Retry',
  cancelled: 'Retry',
}

/** The chosen file and its controls. While processing, only Cancel is offered. */
export default function PdfDocument({
  state,
  isDemoService,
  onProcess,
  onCancel,
  onReplace,
  onRemove,
  children,
}) {
  const mainButtonRef = useRef(null)
  const { status, file } = state
  const isProcessing = status === 'processing'
  const mainLabel =
    isProcessing && isDemoService ? 'Running demo…' : MAIN_LABELS[status]

  return (
    <>
      <div className="pdf__file">
        <Icon name="file" />
        <div>
          <h2 className="pdf__name">{file.name}</h2>
          <p className="pdf__size">{formatFileSize(file.size)}</p>
        </div>
      </div>
      {children}
      <div className="summary__actions">
        {mainLabel && (
          <button
            ref={mainButtonRef}
            type="button"
            className="button"
            aria-disabled={isProcessing}
            onClick={onProcess}
          >
            {mainLabel}
          </button>
        )}
        {isProcessing ? (
          <CancelButton onCancel={onCancel} returnFocusRef={mainButtonRef} />
        ) : (
          <>
            <button
              type="button"
              className="button button--secondary"
              onClick={onReplace}
            >
              Replace
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={onRemove}
            >
              Remove
            </button>
          </>
        )}
      </div>
    </>
  )
}
