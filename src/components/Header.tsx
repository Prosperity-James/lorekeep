import { ChevronDown, FileClock, IdCard, KeyRound, LogIn, LogOut, Menu, Search, ShieldCheck, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { characters } from '../data'
import { useAccount } from '../lib/account'
import { EASE } from './Reveal'

const NAV = [
  { href: '#/characters', label: 'Files', match: ['characters', 'character'], no: '01' },
  { href: '#/universes', label: 'Universes', match: ['universes', 'universe'], no: '02' },
  { href: '#/abilities', label: 'Abilities', match: ['abilities'], no: '03' },
  { href: '#/story/sure-odds', label: 'Issue #1', match: ['story'], no: '04' },
]

export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M3 5l19-3 8 8-2 19-21 1z" fill="#a50e17" />
      <path d="M9 8v16h12v-4h-7V8z" fill="#eadfc8" />
      <path d="M19 9h6v6z" fill="#ff5a1f" />
    </svg>
  )
}

/** Where "Sign in" should bring the reader back to. */
const nextFor = (path: string) => (/^\/(login|signup)\b/.test(path) || path === '/' ? '' : `?next=${encodeURIComponent(path)}`)

/** Header account slot: "Sign in", or the agent badge with its menu. */
function AccountSlot({ path }: { path: string }) {
  const { status, user, logout } = useAccount()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (status === 'loading') return <span aria-hidden="true" className="hidden w-28 border-l border-cream/15 sm:block" />

  if (!user) {
    return (
      <a
        href={`#/login${nextFor(path)}`}
        aria-current={path === '/login' ? 'page' : undefined}
        aria-label="Sign in"
        className="label flex items-center gap-2 border-l border-cream/15 px-4 text-cream transition-colors hover:bg-ember hover:text-void lg:px-6"
      >
        <LogIn aria-hidden="true" size={15} strokeWidth={2.25} />
        <span aria-hidden="true" className="hidden sm:inline md:hidden lg:inline">
          Sign in
        </span>
      </a>
    )
  }

  const author = user.role === 'author'
  return (
    <div ref={wrap} className="relative flex border-l border-cream/15">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="agent-menu"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2.5 px-3 transition-colors sm:px-4 lg:px-5 ${open ? 'bg-cream text-void' : 'text-cream hover:text-ember'}`}
      >
        <ShieldCheck aria-hidden="true" size={17} className={open ? 'text-blood' : 'text-ember'} />
        <span className="hidden max-w-[9rem] truncate text-left sm:block md:hidden lg:block">
          <span className="label block truncate text-[0.625rem] leading-tight">{user.agentName}</span>
          <span className={`label block text-[0.5625rem] leading-tight ${open ? 'text-blood' : 'text-dust'}`}>{user.clearance.title}</span>
        </span>
        <span className={`label px-1.5 py-0.5 text-[0.5625rem] ${author ? 'bg-ember text-void' : open ? 'bg-void text-cream' : 'bg-ash text-cream'}`}>
          L{user.clearance.level}
        </span>
        <span className="sr-only">
          Agent {user.agentName}, {user.clearance.label}. Account menu
        </span>
        <ChevronDown aria-hidden="true" size={14} className={`hidden transition-transform duration-300 lg:block ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="agent-menu"
            className="absolute top-full right-0 w-[min(19rem,calc(100vw-1rem))] border border-cream/20 bg-ink shadow-[0_24px_60px_rgb(0_0_0/0.6)]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: EASE }}
          >
            <div className="border-b border-cream/15 bg-blood px-4 py-3">
              <p className="label text-[0.625rem] text-cream/80">{user.agentCode}</p>
              <p className="display mt-1 truncate text-2xl text-cream">{user.agentName}</p>
              <p className="typed mt-0.5 text-sm text-cream">{user.clearance.label}</p>
            </div>
            <ul className="py-1">
              <li>
                <a href="#/agent" className="label flex items-center gap-3 px-4 py-3 text-cream hover:bg-cream hover:text-void">
                  <IdCard aria-hidden="true" size={16} /> Agent file
                </a>
              </li>
              {author && (
                <li>
                  <a href="#/author" className="label flex items-center gap-3 px-4 py-3 text-cream hover:bg-cream hover:text-void">
                    <KeyRound aria-hidden="true" size={16} /> Author mode
                  </a>
                </li>
              )}
              <li>
                <a href="#/declassified" className="label flex items-center gap-3 px-4 py-3 text-cream hover:bg-cream hover:text-void">
                  <FileClock aria-hidden="true" size={16} /> Declassified log
                </a>
              </li>
              <li className="border-t border-cream/15">
                <button
                  type="button"
                  onClick={async () => {
                    setOpen(false)
                    await logout()
                    if (/^\/(agent|author)$/.test(path)) window.location.hash = '#/'
                  }}
                  className="label flex w-full items-center gap-3 px-4 py-3 text-left text-cream hover:bg-ember hover:text-void"
                >
                  <LogOut aria-hidden="true" size={16} /> Sign out
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Header({ section, path = '/' }: { section: string; path?: string }) {
  const [open, setOpen] = useState(false)
  const { status, user, logout } = useAccount()

  // Close the drawer whenever the view changes
  useEffect(() => setOpen(false), [section])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const accountLinks =
    status !== 'online'
      ? []
      : user
        ? [
            { href: '#/agent', label: 'Agent file' },
            ...(user.role === 'author' ? [{ href: '#/author', label: 'Author mode' }] : []),
          ]
        : [
            { href: `#/login${nextFor(path)}`, label: 'Sign in' },
            { href: '#/signup', label: 'Open an agent file' },
          ]

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="flex h-14 items-stretch border-b border-cream/15 bg-void/92 sm:h-16">
        <a
          href="#/"
          className="group flex items-center gap-3 pr-4 pl-4 sm:pr-5 sm:pl-6 lg:pl-10"
          aria-label="LOREKEEP — archive home"
        >
          <Logo className="h-7 w-7 transition-transform duration-500 ease-expo group-hover:-rotate-12" />
          <span className="display pt-0.5 text-[1.45rem] tracking-[0.04em] text-cream">
            Lore<span className="text-ember">keep</span>
          </span>
        </a>

        <span className="label hidden items-center border-l border-cream/15 px-5 text-dust 2xl:flex">
          Fictional universe archive
        </span>

        <nav aria-label="Primary" className="ml-auto hidden items-stretch md:flex">
          {NAV.map((n) => {
            const active = n.match.includes(section)
            return (
              <a
                key={n.href}
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={`label group relative flex items-center gap-2 border-l border-cream/15 px-4 transition-colors lg:px-6 ${
                  active ? 'bg-cream text-void' : 'text-cream hover:text-ember'
                }`}
              >
                <span className={active ? 'text-blood' : 'text-dust'}>{n.no}</span>
                {n.label}
              </a>
            )
          })}
        </nav>

        <a
          href="#/characters?focus=1"
          className="label ml-auto flex items-center gap-2 border-l border-cream/15 px-4 text-cream transition-colors hover:bg-ember hover:text-void md:ml-0 lg:px-6"
        >
          <Search aria-hidden="true" size={15} strokeWidth={2.25} />
          <span className="hidden xl:inline">Search {characters.length} files</span>
          <span className="sr-only xl:hidden">Search the files</span>
        </a>

        <AccountSlot path={path} />

        <button
          type="button"
          className="flex w-14 items-center justify-center border-l border-cream/15 text-cream md:hidden"
          aria-expanded={open}
          aria-controls="drawer"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="drawer"
            aria-label="Primary, mobile"
            className="fixed inset-x-0 top-14 bottom-0 overflow-y-auto bg-blood md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="hatch-dark flex min-h-full flex-col px-5 pt-8 pb-10">
              <ul className="flex-1">
                {[{ href: '#/', label: 'Index', no: '00', match: [''] }, ...NAV].map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.12 + i * 0.06, ease: EASE }}
                    className="border-b border-cream/25"
                  >
                    <a href={n.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 py-4">
                      <span className="label text-cream/75">{n.no}</span>
                      <span className="display text-5xl text-cream">{n.label}</span>
                    </a>
                  </motion.li>
                ))}
              </ul>
              {accountLinks.length > 0 && (
                <ul className="mt-8 flex flex-wrap gap-2">
                  {accountLinks.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} onClick={() => setOpen(false)} className="label inline-flex min-h-11 items-center border border-cream/50 px-4 text-cream hover:bg-cream hover:text-void">
                        {l.label}
                      </a>
                    </li>
                  ))}
                  {user && (
                    <li>
                      <button
                        type="button"
                        onClick={async () => {
                          setOpen(false)
                          await logout()
                          if (/^\/(agent|author)$/.test(path)) window.location.hash = '#/'
                        }}
                        className="label inline-flex min-h-11 items-center border border-cream/50 px-4 text-cream hover:bg-cream hover:text-void"
                      >
                        Sign out
                      </button>
                    </li>
                  )}
                </ul>
              )}
              <p className="label mt-8 text-cream/80">
                {user ? `Clearance — ${user.clearance.label} · ${user.agentCode}` : 'Clearance — public reading room'}
              </p>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
