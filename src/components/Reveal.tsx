import { motion } from 'motion/react'
import type { ReactNode } from 'react'

export const EASE = [0.16, 1, 0.3, 1] as const
export const CUT = [0.76, 0, 0.24, 1] as const

interface Props {
  children: ReactNode
  className?: string
  delay?: number
  /** Direction the content travels in from */
  from?: 'up' | 'left' | 'right' | 'none'
  /** Animate on mount instead of when scrolled into view */
  immediate?: boolean
}

/** Scroll-triggered reveal. Ends fully visible and never re-hides. */
export function Reveal({ children, className, delay = 0, from = 'up', immediate = false }: Props) {
  const hidden = {
    opacity: 0,
    y: from === 'up' ? 34 : 0,
    x: from === 'left' ? -40 : from === 'right' ? 40 : 0,
  }
  const shown = { opacity: 1, y: 0, x: 0 }
  const transition = { duration: 0.8, delay, ease: EASE }
  return immediate ? (
    <motion.div className={className} initial={hidden} animate={shown} transition={transition}>
      {children}
    </motion.div>
  ) : (
    <motion.div
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={transition}
    >
      {children}
    </motion.div>
  )
}

/** A headline that rises out of a mask, line by line. */
export function MaskLines({ lines, className, delay = 0 }: { lines: ReactNode[]; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pt-[0.08em] pb-[0.04em]">
          <motion.span
            className="block"
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.95, delay: delay + i * 0.09, ease: EASE }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  )
}
