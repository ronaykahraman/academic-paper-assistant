import { useCallback, useEffect, useReducer, useRef } from 'react'
import { MAX_TURNS } from '../config/chatLimits.js'
import { askPdf, isDemoService } from '../services/chatService.js'
import { buildHistory, findQuestionProblem, readChatResponse } from '../utils/chat.js'

/**
 * A turn is one question and what became of it:
 * { id, question, status, response?, errorMessage?, leftPage? }
 * status: 'waiting' | 'answered' | 'insufficient_evidence' | 'error' | 'cancelled'
 */
function reducer(turns, action) {
  switch (action.type) {
    case 'asked':
      // A retried question moves to the end instead of appearing twice.
      return [
        ...turns.filter((turn) => turn.id !== action.retriedId),
        { id: action.id, question: action.question, status: 'waiting' },
      ]
    case 'finished':
      return turns.map((turn) =>
        turn.id === action.id ? { ...turn, ...action.outcome } : turn,
      )
    case 'cleared':
      return turns.length === 0 ? turns : []
    default:
      return turns
  }
}

/**
 * The conversation about one processed PDF, kept in memory only.
 * `pdf` is the checked result of processPdf, or null when there is none.
 */
export function usePdfChat(pdf) {
  const documentId = pdf?.documentId ?? null
  const isModeMismatch = pdf !== null && pdf.isDemo !== isDemoService
  const canChat = documentId !== null && !isModeMismatch

  const [turns, dispatch] = useReducer(reducer, [])
  // A ref, so a second click in the same frame already sees the first request.
  const activeRef = useRef(null)
  const nextIdRef = useRef(1)

  const ask = useCallback(
    async (text, retriedId = null) => {
      if (activeRef.current || !canChat || findQuestionProblem(text)) return
      if (retriedId === null && turns.length >= MAX_TURNS) return

      const id = nextIdRef.current++
      const question = text.trim()
      const controller = new AbortController()
      activeRef.current = { id, controller }
      dispatch({ type: 'asked', id, question, retriedId })

      let outcome
      try {
        const response = readChatResponse(
          await askPdf(
            { documentId, question, history: buildHistory(turns) },
            { signal: controller.signal },
          ),
          { documentId, isDemoService },
        )
        outcome = { status: response.status, response }
      } catch (error) {
        outcome = { status: 'error', errorMessage: error.message }
      }

      // A late answer, even from a service that ignored the signal, is dropped.
      if (controller.signal.aborted) return
      activeRef.current = null
      dispatch({ type: 'finished', id, outcome })
    },
    [canChat, documentId, turns],
  )

  const retry = useCallback((turn) => ask(turn.question, turn.id), [ask])

  const stop = useCallback((leftPage) => {
    const active = activeRef.current
    if (!active) return
    active.controller.abort()
    activeRef.current = null
    dispatch({
      type: 'finished',
      id: active.id,
      outcome: { status: 'cancelled', leftPage },
    })
  }, [])

  const cancel = useCallback(() => stop(false), [stop])
  const leavePage = useCallback(() => stop(true), [stop])

  const clear = useCallback(() => {
    activeRef.current?.controller.abort()
    activeRef.current = null
    dispatch({ type: 'cleared' })
  }, [])

  // A removed or replaced document takes its conversation with it.
  useEffect(() => clear, [clear, documentId])

  return {
    turns,
    canChat,
    isModeMismatch,
    isWaiting: turns.some((turn) => turn.status === 'waiting'),
    isFull: turns.length >= MAX_TURNS,
    ask,
    retry,
    cancel,
    leavePage,
    clear,
  }
}
