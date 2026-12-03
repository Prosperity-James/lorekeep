import { ArrowUpRight } from 'lucide-react'
import { characters, universes } from '../data'
import { Logo } from './Header'

export function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-cream/15 bg-ink">
      <div
        aria-hidden="true"
        className="blob-b pointer-events-none absolute -right-24 -bottom-40 h-96 w-96 bg-blood-deep/70"
      />
      <div className="relative mx-auto grid max-w-[1500px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr] lg:px-10">
        <div>
          <a href="#/" className="inline-flex items-center gap-3" aria-label="LOREKEEP — archive home">
            <Logo className="h-9 w-9" />
            <span className="display pt-1 text-4xl text-cream">
              Lore<span className="text-ember">keep</span>
            </span>
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone">
            An archive of original characters, stories and worlds. Every entry is the author’s own; anything not yet
            released stays sealed until it is.
          </p>
        </div>

        <nav aria-label="Universes">
          <h2 className="label text-dust">Universes on file</h2>
          <ul className="mt-4 space-y-2">
            {universes.map((u) => (
              <li key={u.id}>
                <a href={`#/universe/${u.id}`} className="link-u display text-2xl text-cream">
                  {u.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Archive">
          <h2 className="label text-dust">Reading room</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-cream">
            <li>
              <a href="#/characters" className="link-u">
                All {characters.length} character files
              </a>
            </li>
            <li>
              <a href="#/abilities" className="link-u">
                Ability classification
              </a>
            </li>
            <li>
              <a href="#/story/sure-odds" className="link-u">
                HAVEN #1 — Sure Odds
              </a>
            </li>
            <li>
              <a href="#/universes" className="link-u">
                Universe index
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-cream/15">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p className="label text-bone">Designed &amp; built by Phantom Artz</p>
          <a href="../../index.html" className="label inline-flex items-center gap-2 text-cream hover:text-ember">
            Back to portfolio
            <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </div>
      </div>
    </footer>
  )
}
