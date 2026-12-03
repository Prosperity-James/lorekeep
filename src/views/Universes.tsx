import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { BookmarkButton } from '../components/Account'
import { BackLink, SectionHead, Shell, Stamp } from '../components/Bits'
import { CharacterCard } from '../components/CharacterCard'
import { Credit } from '../components/Credit'
import { Gallery } from '../components/Gallery'
import { Classified, ClassifiedBlock } from '../components/Redaction'
import { CUT, EASE, MaskLines, Reveal } from '../components/Reveal'
import { abilities, charactersIn, getClass, getStory, universes, type Universe } from '../data'
import { usePageMeta } from '../hooks/usePageMeta'

/* ───────────────────────── Index ───────────────────────── */

export function Universes() {
  usePageMeta('Universes')
  return (
    <div className="pt-14 sm:pt-16">
      <Shell className="pt-8 sm:pt-12">
        <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
          <span className="label bg-ember px-2 py-1 text-void">Index 002</span>
          <span className="label text-bone">Worlds &amp; properties</span>
        </Reveal>
        <h1 className="display mt-4 text-[clamp(3.6rem,13vw,10.5rem)] text-cream">
          <MaskLines delay={0.35} lines={['Universes']} />
        </h1>
      </Shell>

      <ol className="mt-6 grid gap-px bg-cream/15 lg:mt-8 lg:grid-cols-3">
        {universes.map((u, i) => {
          const cast = charactersIn(u.id)
          return (
            <motion.li
              key={u.id}
              className="bg-void"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.55 + i * 0.12, ease: EASE }}
            >
              <a
                href={`#/universe/${u.id}`}
                className="group relative flex h-full min-h-[25rem] flex-col justify-end overflow-hidden p-5 sm:p-8 lg:min-h-[clamp(27rem,calc(100dvh-21rem),40rem)]"
              >
                <div className={`absolute inset-0 ${u.cover.ground === 'paper' ? 'bg-paper' : 'bg-coal'}`}>
                  <img
                    src={u.cover.src}
                    alt=""
                    className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-expo group-hover:scale-110 ${u.cover.ground === 'paper' ? 'mix-blend-multiply' : ''}`}
                    style={{ objectPosition: u.cover.position }}
                  />
                </div>
                <div aria-hidden="true" className="absolute inset-0 bg-blood opacity-60 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[85%] bg-linear-to-t from-void from-25% via-void/90 via-60% to-transparent" />

                <span className="label absolute top-0 left-0 bg-void px-3 py-2 text-cream">{u.code}</span>
                <span className="display outline-type absolute top-3 right-4 text-8xl sm:text-9xl">
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div className="relative">
                  <p className="label text-ember">{u.genre}</p>
                  <h2 className="display mt-2 text-[clamp(3.2rem,5.6vw,5.75rem)] text-cream">{u.title}</h2>
                  {u.subtitle && <p className="typed mt-1 text-lg text-cream">{u.subtitle}</p>}
                  {u.credit && (
                    <p className="label mt-2 text-bone">
                      {u.credit.role} {u.credit.name}
                    </p>
                  )}
                  <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-cream/90">{u.logline}</p>
                  <p className="label mt-5 flex items-center justify-between border-t border-cream/30 pt-3 text-cream">
                    {String(cast.length).padStart(2, '0')} {cast.length === 1 ? 'file' : 'files'} · {u.storyIds.length} story{' '}
                    {u.storyIds.length === 1 ? 'entry' : 'entries'}
                    <ArrowUpRight
                      aria-hidden="true"
                      size={18}
                      className="text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </p>
                </div>
              </a>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

/* ───────────────────────── Detail ───────────────────────── */

export function UniverseDetail({ u }: { u: Universe }) {
  usePageMeta(`${u.title} — universe file`)
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const cast = charactersIn(u.id)
  const techs = abilities.filter((a) => a.universe === u.id)
  const idx = universes.findIndex((x) => x.id === u.id)
  const next = universes[(idx + 1) % universes.length]
  const paper = u.cover.ground === 'paper'

  return (
    <article className="pt-14 sm:pt-16" aria-labelledby="universe-title">
      {/* ── Opening frame ── */}
      <header ref={ref} className="relative overflow-hidden border-b border-cream/15">
        <motion.div
          className={`absolute inset-y-0 right-0 w-full lg:w-[58%] ${paper ? 'bg-paper' : 'bg-coal'}`}
          initial={{ clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' }}
          animate={{ clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 0% 100%)' }}
          transition={{ duration: 1.2, delay: 0.35, ease: CUT }}
        >
          <motion.img
            src={u.cover.src}
            alt={u.cover.alt}
            style={{ y, objectPosition: u.cover.position }}
            className={`h-[112%] w-full object-cover ${paper ? 'mix-blend-multiply' : ''}`}
          />
          <div aria-hidden="true" className={`absolute inset-0 ${paper ? 'bg-void/55 lg:bg-transparent' : 'bg-void/70 lg:bg-void/15'}`} />
        </motion.div>
        <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-[58%] bg-linear-to-r from-void via-void to-transparent lg:block" />
        <div aria-hidden="true" className="blob-c absolute -bottom-40 -left-32 h-96 w-96 animate-drift bg-blood" />

        <Shell className="relative flex min-h-[32rem] flex-col justify-between py-5 lg:min-h-[clamp(40rem,calc(100dvh-4rem),54rem)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <BackLink href="#/universes">All universes</BackLink>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <BookmarkButton type="universe" id={u.id} path={`/universe/${u.id}`} className="bg-void/70" />
              <Stamp delay={1.3} rotate={4} className="bg-void/80 text-sm text-ember sm:text-base">
                {u.code} · universe file
              </Stamp>
            </div>
          </div>

          <div className="max-w-3xl pt-16 pb-4">
            <Reveal immediate delay={0.35} from="left">
              <p className="label text-ember">{u.kind} · {u.genre}</p>
            </Reveal>
            <h1 id="universe-title" className="display mt-4 text-[clamp(4.2rem,17vw,12rem)] text-cream lg:text-[clamp(6rem,9.6vw,10.5rem)]">
              {u.logo ? (
                <motion.img
                  src={u.logo.src}
                  alt={u.logo.alt}
                  className="-ml-[3%] w-[min(100%,40rem)]"
                  initial={{ opacity: 0, y: 40, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 1, delay: 0.5, ease: EASE }}
                />
              ) : (
                <MaskLines delay={0.45} lines={[u.title]} />
              )}
            </h1>
            {u.subtitle && (
              <Reveal immediate delay={0.75}>
                <p className="typed mt-2 text-xl text-cream sm:text-2xl">{u.subtitle}</p>
              </Reveal>
            )}
            <Reveal immediate delay={0.85}>
              <p className="mt-5 max-w-xl text-xl leading-snug text-cream sm:text-2xl">{u.logline}</p>
            </Reveal>
            <Reveal immediate delay={1} className="mt-7 flex flex-wrap gap-3">
              <button type="button" onClick={() => document.getElementById('cast')?.scrollIntoView({ behavior: 'smooth' })} className="btn btn-solid">
                {cast.length} {cast.length === 1 ? 'file' : 'files'} in this universe
              </button>
              {u.storyIds.map((id) => {
                const s = getStory(id)
                return s ? (
                  <a key={id} href={`#/story/${id}`} className="btn btn-line bg-void/70">
                    Read {s.label} <ArrowRight aria-hidden="true" size={16} className="nudge" />
                  </a>
                ) : null
              })}
            </Reveal>
          </div>
        </Shell>
      </header>

      {/* ── Brief ── */}
      <section className="pt-16 sm:pt-24" aria-labelledby="brief">
        <Shell>
          <SectionHead no="A" kicker="World brief" title={<span id="brief">The premise</span>} />
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="max-w-2xl space-y-5 text-[1.05rem] leading-[1.75] text-cream/95">
                {u.overview.map((p, k) => (
                  <p key={k} className={k === 0 ? 'text-xl leading-relaxed text-cream sm:text-2xl sm:leading-relaxed' : ''}>
                    {p}
                  </p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-5">
              <dl className="paper cut-notch p-6 sm:p-8">
                {u.notes.map((n) => (
                  <div key={n.label} className="border-b border-void/25 py-3 first:pt-0 last:border-b-0 last:pb-0">
                    <dt className="label text-blood">{n.label}</dt>
                    <dd className="typed mt-1 text-lg leading-snug">{n.text}</dd>
                  </div>
                ))}
              </dl>
              {u.credit && <Credit credit={u.credit} className="mt-4" />}
            </Reveal>
          </div>
        </Shell>
      </section>

      {/* ── Sequence (when one is established) ── */}
      {u.sequence && (
        <section className="relative mt-16 overflow-hidden bg-blood py-16 sm:mt-24 sm:py-24" aria-labelledby="sequence">
          <div aria-hidden="true" className="hatch-dark absolute inset-0" />
          <div aria-hidden="true" className="blob-a absolute -right-28 -bottom-40 h-[30rem] w-[30rem] bg-ember/90" />
          <Shell className="relative">
            <Reveal>
              <p className="label text-cream">B — Incident record</p>
              <h2 id="sequence" className="display mt-4 text-[clamp(2.75rem,8.5vw,7rem)] text-cream">
                {u.sequence.title}
              </h2>
            </Reveal>
            <ol className={`mt-10 grid gap-px bg-void/40 md:grid-cols-2 ${u.sequence.steps.length > 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-5'}`}>
              {u.sequence.steps.map((s, k) => (
                <li key={k} className="bg-blood">
                  <Reveal delay={k * 0.1} className="h-full p-5 sm:p-6">
                    <span className="display text-6xl text-void">{String(k + 1).padStart(2, '0')}</span>
                    <p className="mt-4 text-[1.05rem] leading-snug text-cream">{s}</p>
                  </Reveal>
                </li>
              ))}
              <li className={`bg-void ${u.sequence.steps.length % 2 === 0 ? 'md:col-span-2' : ''} ${u.sequence.steps.length > 4 ? 'xl:col-span-2' : 'xl:col-span-1'}`}>
                <Reveal delay={u.sequence.steps.length * 0.1} className="h-full p-5 sm:p-6">
                  <span className="display text-6xl text-ember">{String(u.sequence.steps.length + 1).padStart(2, '0')}</span>
                  <p className="typed mt-4 text-[1.05rem] leading-snug text-cream">What happens next —</p>
                  <p className="mt-3">
                    <Classified />
                  </p>
                </Reveal>
              </li>
            </ol>
          </Shell>
        </section>
      )}

      {/* ── Lists ── */}
      <section className="pt-16 sm:pt-24" aria-labelledby="elements">
        <Shell>
          <div className="grid gap-12 lg:grid-cols-12">
            {u.lists.map((list) => (
              <Reveal key={list.label} className="lg:col-span-7">
                <h2 id="elements" className="display text-4xl text-cream sm:text-5xl">
                  {list.label}
                </h2>
                <ol className="mt-6">
                  {list.items.map((item, k) => (
                    <li key={item} className="group flex items-baseline gap-5 border-t border-cream/15 py-4 last:border-b">
                      <span className="label text-ember">{String(k + 1).padStart(2, '0')}</span>
                      <span className="text-lg leading-snug text-cream transition-transform duration-300 ease-expo group-hover:translate-x-2 sm:text-xl">{item}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            ))}
            <Reveal delay={0.1} className="lg:col-span-5">
              <h2 className="display text-4xl text-cream sm:text-5xl">Abilities &amp; technology</h2>
              <ul className="mt-6 space-y-3">
                {techs.map((a) => (
                  <li key={a.id}>
                    <a
                      href={`#/abilities?class=${a.classId}`}
                      className="group flex items-center justify-between gap-4 border border-cream/15 bg-ink p-4 transition-colors duration-300 hover:border-ember"
                    >
                      <span>
                        <span className="label block text-[0.625rem] text-dust">{getClass(a.classId).code} · {getClass(a.classId).name}</span>
                        <span className="typed mt-1 block text-xl text-cream group-hover:text-ember">{a.name}</span>
                      </span>
                      <ArrowRight aria-hidden="true" size={18} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1" />
                    </a>
                  </li>
                ))}
              </ul>
              <h3 className="label mt-10 text-dust">Direction</h3>
              {u.direction ? (
                <p className="mt-3 leading-relaxed text-bone">{u.direction}</p>
              ) : (
                <div className="mt-3">
                  <ClassifiedBlock lines={3} />
                </div>
              )}
            </Reveal>
          </div>
        </Shell>
      </section>

      {/* ── Cast ── */}
      <section id="cast" className="scroll-mt-20 pt-16 sm:pt-24" aria-labelledby="cast-title">
        <Shell>
          <SectionHead
            no={u.sequence ? 'C' : 'B'}
            kicker="Subjects"
            title={<span id="cast-title">Files in this universe</span>}
            aside={
              <a href={`#/characters?universe=${u.id}`} className="link-u label text-cream">
                Filter the full index by {u.title}
              </a>
            }
          />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
            {cast.map((c, k) => (
              <li key={c.id}>
                <Reveal delay={(k % 4) * 0.07} className="h-full">
                  <CharacterCard c={c} />
                </Reveal>
              </li>
            ))}
          </ul>
        </Shell>
      </section>

      {/* ── Stories ── */}
      <section className="pt-16 sm:pt-24" aria-labelledby="stories-title">
        <Shell>
          <h2 id="stories-title" className="display text-4xl text-cream sm:text-5xl">
            Story entries
          </h2>
          {u.storyIds.length > 0 ? (
            <ul className="mt-6">
              {u.storyIds.map((id) => {
                const s = getStory(id)
                if (!s) return null
                return (
                  <li key={id}>
                    <Reveal>
                      <a href={`#/story/${id}`} className="group flex flex-wrap items-center justify-between gap-4 border-y border-cream/15 py-6 transition-colors duration-300 hover:bg-blood sm:px-4">
                        <span>
                          <span className="label block text-ember group-hover:text-cream">{s.label} · {s.status}</span>
                          <span className="display mt-1 block text-5xl text-cream sm:text-7xl">{s.title}</span>
                        </span>
                        <span className="btn btn-line group-hover:border-cream group-hover:text-cream">
                          Open entry <ArrowRight aria-hidden="true" size={16} className="nudge" />
                        </span>
                      </a>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-5 flex flex-wrap items-center gap-3 text-bone">
              No issue or chapter has been logged for this universe yet. <Classified />
            </p>
          )}
        </Shell>
      </section>

      {/* ── Exhibits ── */}
      <section className="pt-16 sm:pt-24" aria-labelledby="exhibits">
        <Shell>
          <SectionHead no={u.sequence ? 'D' : 'C'} kicker="Artwork on file" title={<span id="exhibits">Exhibits</span>} />
          <Gallery items={u.gallery} columns="sm:grid-cols-2 lg:grid-cols-3" />
        </Shell>
      </section>

      {/* ── Next universe ── */}
      <nav aria-label="Next universe" className="mt-20 border-y border-cream/15">
        <a href={`#/universe/${next.id}`} className="group block transition-colors duration-300 hover:bg-blood">
          <Shell className="flex items-center justify-between gap-6 py-8 sm:py-12">
            <span>
              <span className="label block text-bone group-hover:text-cream">Next universe · {next.code}</span>
              <span className="display mt-2 block text-[clamp(3rem,10vw,8rem)] text-cream">{next.title}</span>
            </span>
            <ArrowRight aria-hidden="true" className="h-10 w-10 shrink-0 text-ember transition-transform duration-500 ease-expo group-hover:translate-x-3 group-hover:text-cream sm:h-16 sm:w-16" />
          </Shell>
        </a>
      </nav>
    </article>
  )
}
