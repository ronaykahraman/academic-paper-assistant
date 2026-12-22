import { useCallback, useEffect, useReducer, useRef } from 'react'
import { summarizePaper } from '../services/summaryService.js'
import { buildSummaryRequest, readSummaryResult } from '../utils/summary.js'

const IDLE = { status: 'idle' }

/** entries: paper id -> { status: 'loading' | 'success' | 'error' | 'cancelled' } */
const initialState = { activeId: null, entries: {} }

function reducer(state, { paperId, entry }) {
  return {
    activeId: entry.status === 'loading' ? paperId : null,
    entries: { ...state.entries, [paperId]: entry },
  }
}

/**
 * Summaries for one list of results. Nothing starts without a user action and
 * only one request runs at a time. Unmounting the list cancels it.
 */
export function usePaperSummary() {
  const [state, dispatch] = useReducer(reducer, initialState)
  // A ref, so a second click in the same frame already sees the first request.
  const activeRef = useRef(null)

  const generate = useCallback(async (paper) => {
    if (activeRef.current) return
    const request = buildSummaryRequest(paper)
    if (!request) return

    const { paperId } = request
    const controller = new AbortController()
    activeRef.current = { paperId, controller }
    dispatch({ paperId, entry: { status: 'loading' } })

    let entry
    try {
      const result = await summarizePaper(request, { signal: controller.signal })
      entry = { status: 'success', result: readSummaryResult(result) }
    } catch (error) {
      entry = { status: 'error', errorMessage: error.message }
    }

    // A late answer, even from a service that ignored the signal, is dropped.
    if (controller.signal.aborted) return
    activeRef.current = null
    dispatch({ paperId, entry })
  }, [])

  const cancel = useCallback(() => {
    const active = activeRef.current
    if (!active) return
    active.controller.abort()
    activeRef.current = null
    dispatch({ paperId: active.paperId, entry: { status: 'cancelled' } })
  }, [])

  useEffect(
    () => () => {
      activeRef.current?.controller.abort()
      activeRef.current = null
    },
    [],
  )

  const getSummary = (paperId) => state.entries[paperId] ?? IDLE

  return { activeId: state.activeId, getSummary, generate, cancel }
}
