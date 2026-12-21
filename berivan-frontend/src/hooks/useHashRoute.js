import { useSyncExternalStore } from 'react'

const ROUTES = { '#/upload': 'upload' }

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getRoute() {
  return ROUTES[window.location.hash] ?? 'search'
}

/** Page name from the address, so Back, Forward and reload work. */
export function useHashRoute() {
  return useSyncExternalStore(subscribe, getRoute)
}
