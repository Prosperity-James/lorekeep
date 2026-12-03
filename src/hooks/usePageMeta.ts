import { useEffect } from 'react'

/** Sets the document title for the current view. */
export function usePageMeta(title: string) {
  useEffect(() => {
    document.title = title ? `${title} — LOREKEEP` : 'LOREKEEP — Fictional Universe Archive'
  }, [title])
}
