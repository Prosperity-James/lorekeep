import { ArrowRight, Cpu, Flame, Hourglass, Lock, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Shell } from '../components/Bits'
import { Classified } from '../components/Redaction'
import { EASE, MaskLines, Reveal } from '../components/Reveal'
import {
  abilities,
  abilityClasses,
  characters,
  designations,
  getCharacter,
  getUniverse,
  type ClassId,
} from '../data'
import type { Route } from '../hooks/useHashRoute'
import { usePageMeta } from '../hooks/usePageMeta'

const icons: Record<ClassId, LucideIcon> = {
  temporal: Hourglass,
  flame: Flame,
  technology: Cpu,
  unclassified: Lock,
}

export function Abilities({ route, setQuery }: { route: Route; setQuery: (q: Record<string, string>) => void }) {
  usePageMeta('Ability classification')
  const requested = route.query.get('class') ?? ''
  const selected = abilityClasses.some((k) => k.id === requested) ? requested : ''
  const shown = abilityClasses.filter((k) => !selected || k.id === selected)

  return (
    <div className="pt-14 sm:pt-16">
      <section className="relative overflow-hidden border-b border-cream/15" aria-labelledby="abilities-title">
        <div aria-hidden="true" className="blob-b absolute -top-24 right-[-6rem] h-[24rem] w-[24rem] animate-drift bg-blood" />
        <div aria-hidden="true" className="absolute top-16 right-[20%] hidden h-28 w-28 rotate-12 border border-ember lg:block" />
        <Shell className="relative pt-8 pb-8 sm:pt-12">
          <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">Index 003</span>
            <span className="label text-bone">Powers, flames &amp; technology</span>
          </Reveal>
          <h1 id="abilities-title" className="display mt-4 text-[clamp(3.4rem,12.5vw,10.5rem)] text-cream">
            <MaskLines delay={0.35} lines={['Classification']} />
          </h1>
          <Reveal immediate delay={0.6} className="mt-4 max-w-2xl">
            <p className="text-lg leading-snug text-bone">
              Four classes, each defined by a stated fact — what a subject carries, wears or was given. There are no
              power levels here: the author hasn’t set any, so the archive doesn’t either.
            </p>
          </Reveal>

          <Reveal immediate delay={0.72} className="mt-6">
            <fieldset>
              <legend className="label mb-2.5 text-dust">Show class</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="chip" aria-pressed={selected === ''} onClick={() => setQuery({})}>
                  All classes
                </button>
                {abilityClasses.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    className="chip"
                    aria-pressed={selected === k.id}
                    onClick={() => setQuery(selected === k.id ? {} : { class: k.id })}
                  >
                    {k.code} · {k.name}
                  </button>
                ))}
              </div>
            </fieldset>
          </Reveal>
        </Shell>
      </section>

      <AnimatePresence mode="popLayout" initial={false}>
        {shown.map((k, n) => {
          const Icon = icons[k.id]
          const entries = abilities.filter((a) => a.classId === k.id)
          const subjects = characters.filter((c) => c.classId === k.id)
          const red = k.id === 'flame'
          return (
            <motion.section
              key={k.id}
              layout="position"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, delay: selected ? 0 : 0.75 + n * 0.08, ease: EASE }}
              aria-labelledby={`class-${k.id}`}
              className={`relative overflow-hidden border-b border-cream/15 ${red ? 'bg-blood' : ''}`}
            >
              {red && <div aria-hidden="true" className="hatch-dark absolute inset-0" />}
              <Icon
                aria-hidden="true"
                strokeWidth={0.6}
                className={`pointer-events-none absolute -right-10 -bottom-16 h-80 w-80 ${red ? 'text-void/35' : 'text-cream/[0.07]'}`}
              />
              <Shell className="relative grid gap-8 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-5">
                  <p className={`label flex items-center gap-3 ${red ? 'text-cream' : 'text-ember'}`}>
                    <Icon aria-hidden="true" size={16} /> {k.code}
                  </p>
                  <h2 id={`class-${k.id}`} className="display mt-3 text-[clamp(3.2rem,9vw,7rem)] text-cream">
                    {k.name}
                  </h2>
                  <p className="mt-3 text-xl leading-snug text-cream">{k.summary}</p>
                  <p className={`mt-3 max-w-md leading-relaxed ${red ? 'text-cream/90' : 'text-bone'}`}>{k.criteria}</p>

                  <h3 className={`label mt-8 ${red ? 'text-cream/85' : 'text-dust'}`}>
                    {String(subjects.length).padStart(2, '0')} {subjects.length === 1 ? 'subject' : 'subjects'} filed here
                  </h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {subjects.map((c) => (
                      <li key={c.id}>
                        <a
                          href={`#/character/${c.id}`}
                          className={`chip ${red ? 'border-cream/60 text-cream hover:bg-void' : ''}`}
                        >
                          {c.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`#/characters?class=${k.id}`}
                    className={`label link-u mt-6 inline-flex items-center gap-2 ${red ? 'text-cream hover:text-void' : 'text-cream'}`}
                  >
                    Open these files in the index <ArrowRight aria-hidden="true" size={14} />
                  </a>
                </div>

                <ul className="space-y-4 lg:col-span-7">
                  {entries.map((a) => (
                    <li key={a.id} className="border border-cream/15 bg-void">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-cream/15 px-4 py-3 sm:px-6">
                        <h3 className="typed text-2xl text-ember sm:text-3xl">{a.name}</h3>
                        <a href={`#/universe/${a.universe}`} className="label link-u text-bone">
                          {getUniverse(a.universe).title}
                        </a>
                      </div>
                      <dl className="space-y-3 px-4 py-4 text-[0.95rem] leading-snug sm:px-6">
                        {(
                          [
                            ['What it is', a.description],
                            ['Source', a.source],
                            ['Limits', a.limits],
                          ] as const
                        ).map(([label, value]) => (
                          <div key={label} className="grid gap-1 sm:grid-cols-[7rem_1fr]">
                            <dt className="label pt-0.5 text-[0.625rem] text-dust">{label}</dt>
                            <dd className="text-cream">{value ?? <Classified />}</dd>
                          </div>
                        ))}
                        <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
                          <dt className="label pt-0.5 text-[0.625rem] text-dust">On file with</dt>
                          <dd>
                            <ul className="space-y-1.5">
                              {a.holders.map((h) => {
                                const c = getCharacter(h.id)
                                return c ? (
                                  <li key={h.id}>
                                    <a href={`#/character/${c.id}`} className="link-u font-semibold text-cream">
                                      {c.name}
                                    </a>
                                    <span className="text-bone"> — {h.note}</span>
                                  </li>
                                ) : null
                              })}
                            </ul>
                          </dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                  {k.id === 'flame' &&
                    designations.map((d) => (
                      <li key={d.id} className="paper cut-notch p-5 sm:p-6">
                        <p className="label text-blood">Joint designation</p>
                        <p className="display mt-2 text-5xl">{d.name}</p>
                        <p className="mt-2 leading-relaxed">{d.text}</p>
                        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                          {d.members.map((id) => {
                            const c = getCharacter(id)
                            return c ? (
                              <a key={id} href={`#/character/${id}`} className="typed underline underline-offset-4 hover:text-blood">
                                {c.alias ?? c.name}
                              </a>
                            ) : null
                          })}
                        </p>
                      </li>
                    ))}
                </ul>
              </Shell>
            </motion.section>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
