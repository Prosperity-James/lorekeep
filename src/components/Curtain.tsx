import { motion } from 'motion/react'
import { CUT } from './Reveal'

/**
 * The cut between views: three slanted slabs sweep across the screen.
 * Mounted with a new `key` on every route change. Purely decorative.
 */
export function Curtain({ label }: { label: string }) {
  const slab = 'absolute -inset-y-[10%] left-0 w-[135vw] -skew-x-12'
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <motion.div
        className={`${slab} bg-ember`}
        initial={{ x: '-140vw' }}
        animate={{ x: '140vw' }}
        transition={{ duration: 1.05, ease: CUT }}
      />
      <motion.div
        className={`${slab} flex items-center justify-center bg-blood`}
        initial={{ x: '-140vw' }}
        animate={{ x: '140vw' }}
        transition={{ duration: 1.05, delay: 0.07, ease: CUT }}
      >
        <span className="typed skew-x-12 text-xl tracking-[0.3em] text-cream uppercase sm:text-3xl">{label}</span>
      </motion.div>
      <motion.div
        className={`${slab} bg-void`}
        initial={{ x: '-140vw' }}
        animate={{ x: '140vw' }}
        transition={{ duration: 1.05, delay: 0.16, ease: CUT }}
      />
    </div>
  )
}
