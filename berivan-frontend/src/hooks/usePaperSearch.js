import { useCallback, useEffect, useReducer, useRef } from 'react'
import { searchPapers } from '../services/searchService.js'

const initialState = {
  searchId: 0, // changes with every search, so old results never carry over
  status: 'idle', // 'idle' | 'loading' | 'success' | 'error'
  query: '',
  papers: [],
  isDemo: false,
  ranking: null,
  errorMessage: '',
}

function reducer(state, action) {
  switch (action.type) {
    case 'start':
      return {
        ...initialState,
        searchId: state.searchId + 1,
        status: 'loading',
        query: action.query,
      }
    case 'success':
      return {
        ...state,
        status: 'success',
        papers: action.papers,
        isDemo: action.isDemo,
        ranking: action.ranking ?? null,
      }
    case 'error':
      return { ...state, status: 'error', errorMessage: action.message }
    default:
      return state
  }
}

/** Search state for the page. A new search cancels the one in progress. */
export function usePaperSearch() {
  const [search, dispatch] = useReducer(reducer, initialState)
  const controllerRef = useRef(null)

  const runSearch = useCallback(async (query) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    dispatch({ type: 'start', query })
    try {
      const result = await searchPapers(query, { signal: controller.signal })
      if (controller.signal.aborted) return
      dispatch({ type: 'success', ...result })
    } catch (error) {
      if (controller.signal.aborted) return
      dispatch({ type: 'error', message: error.message })
    }
  }, [])

  useEffect(() => () => controllerRef.current?.abort(), [])

  return { search, runSearch }
}
