import { Lock } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'

/**
 * A value the author has not released. Shown as a classified bar;
 * screen readers hear a plain sentence instead of block characters.
 */
export function Classified({ note = 'File incomplete — awaiting author' }: { note?: string }) {
  return (
    <span className="classified" title={note}>
      <Lock aria-hidden="true" size={11} strokeWidth={2.5} className="shrink-0" />
      <span aria-hidden="true">Classified</span>
      <span className="sr-only">Classified. {note}.</span>
    </span>
  )
}

/** A block of blacked-out lines standing in for unreleased long-form text. */
export function ClassifiedBlock({ lines = 4, note = 'File incomplete — awaiting author' }: { lines?: number; note?: string }) {
  const widths = ['96%', '88%', '100%', '72%', '93%', '64%', '84%']
  return (
    <div className="relative">
      <p className="sr-only">This section is classified. {note}.</p>
      <div aria-hidden="true" className="space-y-2.5 text-base">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="classified-bar" style={{ width: widths[i % widths.length] }} />
        ))}
      </div>
      <p aria-hidden="true" className="typed mt-4 text-sm text-dust">
        [REDACTED] — {note}
      </p>
    </div>
  )
}

/**
 * Hover / focus / tap to pull the bar off a real, released fact.
 * The text is always in the DOM, so assistive tech reads it normally.
 */
export function Declassify({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <button
      type="button"
      className="redact"
      aria-pressed={open}
      title={open ? 'Declassified' : 'Redacted — hover or press to reveal'}
      onClick={() => setOpen((v) => !v)}
    >
      {children}
    </button>
  )
}

/** Renders a paragraph, turning [[marked phrases]] into reveal bars. */
export function RedactedText({ text }: { text: string }) {
  const parts = text.split(/(\[\[.+?\]\])/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('[[') ? <Declassify key={i}>{part.slice(2, -2)}</Declassify> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}
