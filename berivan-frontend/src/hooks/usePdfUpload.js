import { useCallback, useEffect, useReducer, useRef } from 'react'
import { processPdf, releasePdf } from '../services/pdfService.js'
import { findPdfProblem } from '../utils/pdfFile.js'
import { readPdfResult } from '../utils/pdfResult.js'

const initialState = {
  // 'idle' | 'validating' | 'selected' | 'processing' | 'ready' | 'error' | 'cancelled'
  status: 'idle',
  file: null,
  result: null,
  errorMessage: '',
  rejection: '', // why the last chosen file was refused
  leftPage: false,
  statusBeforeValidation: 'idle',
}

function reducer(state, action) {
  switch (action.type) {
    case 'validating':
      return {
        ...state,
        status: 'validating',
        rejection: '',
        statusBeforeValidation:
          state.status === 'validating'
            ? state.statusBeforeValidation
            : state.status,
      }
    case 'rejected':
      // A refused replacement leaves the current document as it was.
      return {
        ...state,
        status: state.file ? state.statusBeforeValidation : 'error',
        rejection: action.message,
      }
    case 'selected':
      return { ...initialState, status: 'selected', file: action.file }
    case 'processing':
      return { ...initialState, status: 'processing', file: state.file }
    case 'ready':
      return { ...state, status: 'ready', result: action.result }
    case 'failed':
      return { ...state, status: 'error', errorMessage: action.message }
    case 'cancelled':
      return { ...state, status: 'cancelled', leftPage: action.leftPage }
    case 'removed':
      return initialState
    default:
      return state
  }
}

/** Frees service data. The user is done with the document, so errors are moot. */
function release(documentId) {
  if (!documentId) return
  Promise.resolve(releasePdf(documentId)).catch(() => {})
}

/**
 * One PDF at a time, kept in memory only. Processing starts only from
 * process(), and every answer is tied to the request that asked for it.
 */
export function usePdfUpload() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // Refs, so a second click in the same frame already sees the first one.
  const fileRef = useRef(null)
  const documentIdRef = useRef(null)
  const controllerRef = useRef(null)
  const validationRef = useRef(null)

  const releaseCurrent = useCallback(() => {
    release(documentIdRef.current)
    documentIdRef.current = null
  }, [])

  const select = useCallback(
    async (files) => {
      if (controllerRef.current || files.length === 0) return
      const validation = {}
      validationRef.current = validation
      dispatch({ type: 'validating' })

      const problem = await findPdfProblem(files)
      if (validationRef.current !== validation) return
      validationRef.current = null

      if (problem) {
        dispatch({ type: 'rejected', message: problem })
        return
      }
      releaseCurrent()
      fileRef.current = files[0]
      dispatch({ type: 'selected', file: files[0] })
    },
    [releaseCurrent],
  )

  const process = useCallback(async () => {
    const isBusy = controllerRef.current || validationRef.current
    if (isBusy || !fileRef.current || documentIdRef.current) return

    const controller = new AbortController()
    controllerRef.current = controller
    dispatch({ type: 'processing' })

    let action
    let response
    try {
      response = await processPdf(
        { file: fileRef.current },
        { signal: controller.signal },
      )
      const result = readPdfResult(response)
      if (controller.signal.aborted) {
        // The service finished anyway. Nobody will use this document.
        release(result.documentId)
        return
      }
      documentIdRef.current = result.documentId
      action = { type: 'ready', result }
    } catch (error) {
      // An invalid result can still have stored a document.
      release(response?.documentId)
      if (controller.signal.aborted) return
      action = { type: 'failed', message: error.message }
    }
    controllerRef.current = null
    dispatch(action)
  }, [])

  const stop = useCallback((leftPage) => {
    if (!controllerRef.current) return
    controllerRef.current.abort()
    controllerRef.current = null
    dispatch({ type: 'cancelled', leftPage })
  }, [])

  const cancel = useCallback(() => stop(false), [stop])
  const leavePage = useCallback(() => stop(true), [stop])

  const remove = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    validationRef.current = null
    releaseCurrent()
    fileRef.current = null
    dispatch({ type: 'removed' })
  }, [releaseCurrent])

  useEffect(
    () => () => {
      controllerRef.current?.abort()
      controllerRef.current = null
    },
    [],
  )

  return { state, select, process, cancel, leavePage, remove }
}
