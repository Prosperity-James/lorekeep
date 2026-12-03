import { ArrowLeft } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { EASE, Reveal } from './Reveal'

/** Rubber stamp. Thuds into place once, then sits still. */
export function Stamp({
  children,
  className = '',
  delay = 0.5,
  rotate = -8,
}: {
  children: ReactNode
  className?: string
  delay?: number
  rotate?: number
}) {
  return (
    <motion.span
      className={`stamp ${className}`}
      initial={{ opacity: 0, scale: 1.9, rotate: rotate - 10 }}
      animate={{ opacity: 1, scale: 1, rotate }}
      transition={{ duration: 0.38, delay, ease: [0.2, 1.4, 0.4, 1] }}
    >
      {children}
    </motion.span>
  )
}

/** Section opener: index number, hairline, big title. */
export function SectionHead({
  no,
  kicker,
  title,
  aside,
  as: Tag = 'h2',
}: {
  no: string
  kicker: string
  title: ReactNode
  aside?: ReactNode
  as?: 'h1' | 'h2'
}) {
  return (
    <Reveal className="mb-8 sm:mb-12">
      <div className="flex items-center gap-4">
        <span className="label bg-ember px-2 py-1 text-void">{no}</span>
        <span className="label text-bone">{kicker}</span>
        <motion.span
          aria-hidden="true"
          className="h-px flex-1 origin-left bg-cream/25"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
        />
      </div>
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <Tag className="display text-[clamp(2.75rem,8.5vw,7rem)] text-cream">{title}</Tag>
        {aside && <div className="max-w-md text-[0.95rem] leading-relaxed text-bone lg:pb-2 lg:text-right">{aside}</div>}
      </div>
    </Reveal>
  )
}

/** One row of a dossier's data sheet. */
export function Datum({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 border-b border-cream/12 py-3 sm:grid-cols-[9.5rem_1fr]">
      <dt className="label text-[0.625rem] text-dust">{label}</dt>
      <dd className="min-w-0 text-[0.95rem] leading-snug text-cream">{children}</dd>
    </div>
  )
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="label group inline-flex items-center gap-2 text-bone transition-colors hover:text-ember">
      <ArrowLeft aria-hidden="true" size={14} className="transition-transform duration-300 group-hover:-translate-x-1" />
      {children}
    </a>
  )
}

/** Endless strip of shelf marks. Decorative; hidden from assistive tech. */
export function Ticker({ items, className = '' }: { items: string[]; className?: string }) {
  const row = [...items, ...items]
  return (
    <div aria-hidden="true" className={`overflow-hidden border-y border-cream/15 bg-ink ${className}`}>
      <div className="flex w-max animate-ticker">
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0">
            {row.map((t, i) => (
              <li key={i} className="label flex items-center gap-6 py-2.5 pr-6 text-[0.625rem] whitespace-nowrap text-bone">
                <span>{t}</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-blood" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

/** Page shell with the standard gutters. */
export function Shell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10 ${className}`}>{children}</div>
}
