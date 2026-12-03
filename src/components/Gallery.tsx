import { Maximize2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Art } from '../data'
import { Reveal } from './Reveal'

/**
 * Evidence plates. Each opens in a native <dialog> lightbox
 * (focus is trapped and Esc closes it for free).
 */
export function Gallery({ items, columns = 'sm:grid-cols-2' }: { items: Art[]; columns?: string }) {
  const [active, setActive] = useState<Art | null>(null)
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (active && !d.open) d.showModal()
    if (!active && d.open) d.close()
  }, [active])

  if (items.length === 0) return null

  return (
    <>
      <ul className={`grid gap-5 ${columns}`}>
        {items.map((art, i) => (
          <li key={art.src}>
            <Reveal delay={i * 0.08}>
              <figure>
                <button
                  type="button"
                  onClick={() => setActive(art)}
                  className={`group relative block w-full overflow-hidden border border-cream/15 ${
                    art.ground === 'paper' ? 'bg-paper' : 'bg-coal'
                  }`}
                  aria-label={`Enlarge: ${art.alt}`}
                >
                  <img
                    src={art.srcSm ?? art.src}
                    alt={art.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: art.position ?? 'top' }}
                    className={`aspect-[4/3] w-full object-cover transition-transform duration-[900ms] ease-expo group-hover:scale-105 ${
                      art.ground === 'paper' ? 'mix-blend-multiply' : ''
                    }`}
                  />
                  <span className="label absolute top-0 left-0 bg-void px-2.5 py-1.5 text-[0.625rem] text-cream">
                    Exhibit {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="absolute right-0 bottom-0 flex h-10 w-10 items-center justify-center bg-ember text-void transition-transform duration-300 ease-expo group-hover:scale-110">
                    <Maximize2 aria-hidden="true" size={16} />
                  </span>
                </button>
                {art.caption && <figcaption className="typed mt-2.5 text-sm text-bone">{art.caption}</figcaption>}
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>

      <dialog
        ref={ref}
        onClose={() => setActive(null)}
        onClick={(e) => e.target === ref.current && setActive(null)}
        aria-label={active?.alt ?? 'Artwork'}
        className="m-0 h-dvh w-screen bg-void/95 p-0 text-cream backdrop:bg-void"
      >
        {active && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-cream/15 pl-4">
              <p className="typed truncate text-sm text-bone">{active.caption ?? active.alt}</p>
              <button
                type="button"
                autoFocus
                onClick={() => setActive(null)}
                className="label flex h-14 shrink-0 items-center gap-2 bg-ember px-5 text-void"
              >
                Close <X aria-hidden="true" size={16} />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center p-3 sm:p-6" onClick={() => setActive(null)}>
              <img src={active.src} alt={active.alt} className="max-h-full max-w-full object-contain" />
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
