import { useCallback, useEffect, useState } from 'react'

export interface Route {
  /** e.g. "/character/madz" */
  path: string
  /** e.g. ["character", "madz"] */
  segments: string[]
  query: URLSearchParams
}

const EVENT = 'lorekeep:route'

function read(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const cut = raw.indexOf('?')
  let path = cut === -1 ? raw : raw.slice(0, cut)
  if (!path.startsWith('/')) path = '/' + path
  if (path.length > 1) path = path.replace(/\/+$/, '')
  const segments = path
    .split('/')
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s)
      } catch {
        return s
      }
    })
  return { path, segments, query: new URLSearchParams(cut === -1 ? '' : raw.slice(cut + 1)) }
}

/** Minimal hash router: `#/path?query`. Works from any sub-folder. */
export function useHashRoute() {
  const [route, setRoute] = useState<Route>(read)

  useEffect(() => {
    const update = () => setRoute(read())
    window.addEventListener('hashchange', update)
    window.addEventListener(EVENT, update)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener(EVENT, update)
    }
  }, [])

  /** Replace the query string without adding a history entry. */
  const setQuery = useCallback((next: Record<string, string>) => {
    const current = read()
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v)
    const s = qs.toString()
    window.history.replaceState(null, '', '#' + current.path + (s ? '?' + s : ''))
    window.dispatchEvent(new Event(EVENT))
  }, [])

  return { route, setQuery }
}
