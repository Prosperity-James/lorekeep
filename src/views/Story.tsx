import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { BookmarkButton } from '../components/Account'
import { BackLink, SectionHead, Shell, Stamp } from '../components/Bits'
import { Credit } from '../components/Credit'
import { Gallery } from '../components/Gallery'
import { Portrait } from '../components/Portrait'
import { Classified, ClassifiedBlock } from '../components/Redaction'
import { CUT, EASE, MaskLines, Reveal } from '../components/Reveal'
import { getCharacter, getUniverse, type Story as StoryData } from '../data'
import { usePageMeta } from '../hooks/usePageMeta'

export function Story({ s }: { s: StoryData }) {
  const u = getUniverse(s.universe)
  usePageMeta(`${s.title} — ${u.title} ${s.label}`)
  const lead = s.pages[0]

  return (
    <article className="pt-14 sm:pt-16" aria-labelledby="story-title">
      <header className="relative overflow-hidden border-b border-cream/15">
        <div aria-hidden="true" className="blob-a absolute top-[-10rem] left-[-10rem] h-[30rem] w-[30rem] animate-drift bg-blood-deep" />
        <Shell className="relative grid gap-8 pt-5 pb-10 lg:min-h-[clamp(40rem,calc(100dvh-4rem),54rem)] lg:grid-cols-12 lg:gap-10 lg:pb-12">
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BackLink href={`#/universe/${u.id}`}>{u.title}</BackLink>
              <BookmarkButton type="story" id={s.id} path={`/story/${s.id}`} />
            </div>
            <div className="flex flex-1 flex-col justify-center pt-8">
              <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
                <span className="label bg-ember px-2 py-1 text-void">{s.label}</span>
                <span className="label text-bone">
                  {u.title} — {u.subtitle}
                </span>
              </Reveal>
              <h1 id="story-title" className="display mt-4 text-[clamp(5rem,22vw,11rem)] text-cream lg:text-[clamp(8rem,13.5vw,15rem)]">
                <MaskLines delay={0.4} lines={s.title.split(' ').map((w, i) => (i === 1 ? <span className="text-ember">{w}</span> : w))} />
              </h1>
              <Reveal immediate delay={0.8}>
                <p className="typed mt-3 text-lg text-bone sm:text-xl">
                  Alternative title — {s.altTitle ? `“${s.altTitle}”` : <Classified />}
                </p>
              </Reveal>
              <Reveal immediate delay={0.9}>
                <p className="mt-6 max-w-xl text-xl leading-snug text-cream sm:text-2xl">{s.synopsis[0]}</p>
              </Reveal>
            </div>
          </div>

          {/* Lead page */}
          <div className="relative lg:col-span-5">
            <motion.div
              className="cut-a relative h-[26rem] overflow-hidden bg-coal lg:absolute lg:inset-0 lg:h-auto"
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              transition={{ duration: 1.15, delay: 0.45, ease: CUT }}
            >
              <motion.img
                src={lead.src}
                alt={lead.alt}
                className="h-full w-full object-cover object-top"
                initial={{ scale: 1.25 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.8, delay: 0.45, ease: EASE }}
              />
            </motion.div>
            <div className="absolute -left-2 bottom-8 lg:-left-8">
              <Stamp delay={1.5} rotate={-8} className="bg-void text-xl text-ember sm:text-2xl">
                0 — 0 · Full time
              </Stamp>
            </div>
          </div>
        </Shell>
      </header>

      {/* Three beats */}
      <section className="pt-16 sm:pt-24" aria-labelledby="synopsis">
        <Shell>
          <SectionHead no="A" kicker="Synopsis" title={<span id="synopsis">The entry</span>} />
          <ol className="grid gap-px bg-cream/15 lg:grid-cols-3">
            {s.synopsis.map((p, i) => (
              <li key={i} className="bg-void">
                <Reveal delay={i * 0.1} className="h-full py-6 lg:px-8 lg:py-8 lg:first:pl-0">
                  <span className="display text-7xl text-blood">{String(i + 1).padStart(2, '0')}</span>
                  <p className="mt-4 text-lg leading-relaxed text-cream">{p}</p>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <Reveal className="max-w-2xl lg:col-span-7">
              <p className="label mb-4 text-dust">Beyond this point</p>
              <ClassifiedBlock lines={3} note="The rest is in the issue" />
            </Reveal>
            {u.credit && (
              <Reveal delay={0.1} className="lg:col-span-5">
                <Credit credit={u.credit} />
              </Reveal>
            )}
          </div>
        </Shell>
      </section>

      {/* Ledger */}
      <section className="pt-16 sm:pt-24" aria-labelledby="ledger">
        <Shell>
          <Reveal>
            <div className="paper on-paper cut-notch relative grid gap-8 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="label text-blood">Exhibit · the numbers</p>
                <h2 id="ledger" className="display mt-3 text-6xl sm:text-7xl">
                  The ledger
                </h2>
                <p className="mt-4 max-w-sm leading-relaxed">
                  Every figure below is stated in the author’s own notes on the issue. One line is still sealed.
                </p>
              </div>
              <dl className="lg:col-span-8">
                {s.ledger.map((row, i) => (
                  <motion.div
                    key={row.label}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-dashed border-void/40 py-3"
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.1 + i * 0.07, ease: EASE }}
                  >
                    <dt className="label">{row.label}</dt>
                    <dd className="typed text-2xl sm:text-3xl">{row.value ?? <Classified note="Held back by the author — read the issue" />}</dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </Reveal>
        </Shell>
      </section>

      {/* Cast */}
      <section className="pt-16 sm:pt-24" aria-labelledby="story-cast">
        <Shell>
          <SectionHead no="B" kicker="Named in this entry" title={<span id="story-cast">People</span>} />
          <ul className="grid gap-4 md:grid-cols-3">
            {s.cast.map((m, i) => {
              const c = getCharacter(m.id)
              if (!c) return null
              return (
                <li key={m.id}>
                  <Reveal delay={i * 0.08} className="h-full">
                    <a
                      href={`#/character/${c.id}`}
                      className="group flex h-full items-center gap-4 border border-cream/15 bg-ink p-3 transition-colors duration-300 hover:border-ember"
                    >
                      <Portrait art={c.portrait} small className="h-28 w-24 shrink-0 [&_p]:hidden" />
                      <span className="min-w-0 flex-1">
                        <span className="label block text-[0.625rem] text-dust">{c.fileNo}</span>
                        <span className="display mt-0.5 block text-4xl text-cream transition-colors group-hover:text-ember">{c.name}</span>
                        <span className="mt-1 block text-sm leading-snug text-bone">{m.note}</span>
                      </span>
                      <ArrowRight aria-hidden="true" size={18} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1" />
                    </a>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </Shell>
      </section>

      {/* Pages */}
      <section className="pt-16 sm:pt-24" aria-labelledby="pages">
        <Shell>
          <SectionHead
            no="C"
            kicker="Pages on file"
            title={<span id="pages">From the issue</span>}
            aside="Two pages are in the archive. Select one to view it at full size."
          />
          <Gallery items={s.pages} />
          <Reveal className="mt-12">
            <a href={`#/universe/${u.id}`} className="btn btn-solid">
              Back to the {u.title} universe file <ArrowRight aria-hidden="true" size={16} className="nudge" />
            </a>
          </Reveal>
        </Shell>
      </section>
    </article>
  )
}
