import { Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef } from 'react'
import { Shell, Stamp } from '../components/Bits'
import { CharacterCard } from '../components/CharacterCard'
import { EASE, MaskLines, Reveal } from '../components/Reveal'
import { abilityClasses, characters, haystack, roles, universes } from '../data'
import type { Route } from '../hooks/useHashRoute'
import { usePageMeta } from '../hooks/usePageMeta'

interface Props {
  route: Route
  setQuery: (q: Record<string, string>) => void
}

function FilterGroup({
  legend,
  options,
  value,
  onChange,
  counts,
}: {
  legend: string
  options: { id: string; name: string }[]
  value: string
  onChange: (id: string) => void
  counts: Record<string, number>
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="label mb-2.5 text-dust">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip" aria-pressed={value === ''} onClick={() => onChange('')}>
          All
        </button>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="chip"
            aria-pressed={value === o.id}
            onClick={() => onChange(value === o.id ? '' : o.id)}
          >
            {o.name}
            <span className="opacity-70">{counts[o.id] ?? 0}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function Characters({ route, setQuery }: Props) {
  usePageMeta('Character files')
  const inputRef = useRef<HTMLInputElement>(null)

  const q = route.query.get('q') ?? ''
  const universe = route.query.get('universe') ?? ''
  const role = route.query.get('role') ?? ''
  const cls = route.query.get('class') ?? ''
  const wantsFocus = route.query.get('focus') === '1'

  const update = (patch: Partial<{ q: string; universe: string; role: string; class: string }>) =>
    setQuery({ q, universe, role, class: cls, ...patch })

  // "Search" in the header deep-links here with ?focus=1
  useEffect(() => {
    if (!wantsFocus) return
    inputRef.current?.focus()
    setQuery({ q, universe, role, class: cls })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantsFocus])

  const index = useMemo(() => characters.map((c) => ({ c, text: haystack(c) })), [])

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    return index
      .filter(({ c, text }) => {
        if (universe && c.universe !== universe) return false
        if (role && c.role !== role) return false
        if (cls && c.classId !== cls) return false
        return terms.every((t) => text.includes(t))
      })
      .map((x) => x.c)
  }, [index, q, universe, role, cls])

  const count = (key: 'universe' | 'role' | 'classId') =>
    characters.reduce<Record<string, number>>((acc, c) => {
      acc[c[key]] = (acc[c[key]] ?? 0) + 1
      return acc
    }, {})

  const active = Boolean(q || universe || role || cls)
  const clear = () => {
    setQuery({})
    inputRef.current?.focus()
  }

  return (
    <div className="pt-14 sm:pt-16">
      <section className="relative overflow-hidden border-b border-cream/15" aria-labelledby="files-title">
        <div aria-hidden="true" className="blob-a absolute -top-40 right-[-8rem] h-[26rem] w-[26rem] animate-drift bg-blood" />
        <div aria-hidden="true" className="absolute top-10 right-[14%] hidden h-40 w-40 rounded-full border border-ember lg:block" />
        <Shell className="relative pt-8 pb-8 sm:pt-12">
          <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">Index 001</span>
            <span className="label text-bone">Subjects — all universes</span>
          </Reveal>
          <h1 id="files-title" className="display mt-4 text-[clamp(3.4rem,11vw,8.5rem)] text-cream">
            <MaskLines delay={0.35} lines={['Character files']} />
          </h1>

          {/* Search */}
          <Reveal immediate delay={0.6} className="mt-6 lg:mt-8">
            <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-3xl">
              <label htmlFor="file-search" className="sr-only">
                Search the files by name, alias, universe or ability
              </label>
              <Search aria-hidden="true" size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ember" />
              <input
                ref={inputRef}
                id="file-search"
                type="search"
                value={q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Search a name, alias, universe, ability…"
                autoComplete="off"
                spellCheck={false}
                className="typed h-14 w-full border border-cream/30 bg-ink pr-14 pl-13 text-lg text-cream placeholder:text-dust focus:border-ember focus:outline-none focus-visible:outline-2 sm:h-16 sm:text-xl [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => {
                    update({ q: '' })
                    inputRef.current?.focus()
                  }}
                  aria-label="Clear search text"
                  className="absolute top-0 right-0 flex h-full w-14 items-center justify-center text-cream hover:text-ember"
                >
                  <X aria-hidden="true" size={20} />
                </button>
              )}
            </form>
          </Reveal>

          {/* Filters */}
          <Reveal immediate delay={0.72} className="mt-6 grid gap-x-10 gap-y-5 lg:grid-cols-[auto_auto_1fr]">
            <FilterGroup
              legend="Universe"
              value={universe}
              onChange={(v) => update({ universe: v })}
              options={universes.map((u) => ({ id: u.id, name: u.title }))}
              counts={count('universe')}
            />
            <FilterGroup legend="Role" value={role} onChange={(v) => update({ role: v })} options={roles} counts={count('role')} />
            <FilterGroup
              legend="Ability class"
              value={cls}
              onChange={(v) => update({ class: v })}
              options={abilityClasses}
              counts={count('classId')}
            />
          </Reveal>
        </Shell>
      </section>

      <section aria-label="Results" className="pt-6">
        <Shell>
          <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
            <p className="label text-bone" role="status" aria-live="polite">
              <span className="text-cream">{String(results.length).padStart(2, '0')}</span> of{' '}
              {String(characters.length).padStart(2, '0')} files{active ? ' match' : ' on the shelf'}
            </p>
            {active && (
              <button type="button" onClick={clear} className="label inline-flex items-center gap-2 text-ember hover:text-cream">
                <X aria-hidden="true" size={14} /> Reset search &amp; filters
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((c) => (
                  <motion.li
                    key={c.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <CharacterCard c={c} eager />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <NoResults q={q} onReset={clear} />
          )}
        </Shell>
      </section>
    </div>
  )
}

function NoResults({ q, onReset }: { q: string; onReset: () => void }) {
  return (
    <motion.div
      className="relative mt-6 overflow-hidden border border-cream/15 bg-ink px-5 py-14 sm:px-10 sm:py-20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <div aria-hidden="true" className="hatch absolute inset-0" />
      <div aria-hidden="true" className="blob-c absolute -right-20 -bottom-28 h-80 w-80 bg-blood-deep" />
      <div className="relative max-w-2xl">
        <Stamp delay={0.15} rotate={-5} className="text-lg text-ember sm:text-xl">
          No record found
        </Stamp>
        <h2 className="display mt-6 text-5xl text-cream sm:text-7xl">This drawer is empty</h2>
        <p className="mt-4 text-lg leading-relaxed text-bone">
          {q ? (
            <>
              Nothing on the shelf matches <span className="typed text-cream">“{q}”</span> with these filters.
            </>
          ) : (
            'No file carries that combination of universe, role and ability class.'
          )}{' '}
          The archive only holds what the author has written — it won’t invent a file to fill the gap.
        </p>
        <button type="button" onClick={onReset} className="btn btn-solid mt-8">
          Reset and show every file
        </button>
      </div>
    </motion.div>
  )
}
