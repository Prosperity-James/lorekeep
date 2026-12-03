import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useRef, type PointerEvent, type ReactNode } from 'react'
import { SectionHead, Shell, Stamp, Ticker } from '../components/Bits'
import { CharacterCard } from '../components/CharacterCard'
import { Portrait } from '../components/Portrait'
import { Classified, Declassify } from '../components/Redaction'
import { EASE, MaskLines, Reveal } from '../components/Reveal'
import {
  abilities,
  abilityClasses,
  characters,
  charactersIn,
  fileStatus,
  getCharacter,
  getStory,
  universes,
} from '../data'
import { usePageMeta } from '../hooks/usePageMeta'
import { useAccount } from '../lib/account'
import { routeLabel } from '../lib/items'
import { ResumeLink } from './Agent'

function Layer({
  mx,
  my,
  depth,
  className,
  children,
}: {
  mx: MotionValue<number>
  my: MotionValue<number>
  depth: number
  className?: string
  children?: ReactNode
}) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return (
    <motion.div className={className} style={{ x, y }}>
      {children}
    </motion.div>
  )
}

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 })
  const my = useSpring(rawY, { stiffness: 60, damping: 18 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const drop = useTransform(scrollYProgress, [0, 1], [0, 140])
  const lift = useTransform(scrollYProgress, [0, 1], [0, -60])

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2)
  }

  const sealed = characters.reduce((n, c) => n + (fileStatus(c).total - fileStatus(c).onFile), 0)
  const stats = [
    { n: universes.length, label: 'Universes' },
    { n: characters.length, label: 'Character files' },
    { n: abilities.length, label: 'Ability entries' },
    { n: sealed, label: 'Fields still sealed' },
  ]
  const soulKing = universes.find((u) => u.id === 'flamebound')!.cover
  const chrono = getCharacter('chrono')!
  const { user, progress } = useAccount()
  const resume = Boolean(user && progress && routeLabel(progress.route))

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      className="relative overflow-hidden pt-14 sm:pt-16 lg:min-h-[clamp(46rem,100dvh,58rem)]"
      aria-labelledby="hero-title"
    >
      {/* Background geometry */}
      <div aria-hidden="true" className="rule-dots absolute inset-0 opacity-40" />
      <motion.div
        aria-hidden="true"
        style={{ y: drop }}
        className="absolute top-[8%] -left-[14rem] h-[30rem] w-[30rem] opacity-70 lg:top-[38%]"
      >
        <div className="blob-c h-full w-full animate-drift bg-blood-deep" />
      </motion.div>

      <Shell className="relative grid gap-y-8 pb-10 lg:min-h-[calc(clamp(46rem,100dvh,58rem)-4rem)] lg:grid-cols-12 lg:gap-x-6 lg:pb-16">
        {/* ── Copy ── */}
        <motion.div style={{ y: lift }} className="relative z-20 flex flex-col justify-center pt-8 lg:col-span-7 lg:pt-6">
          <Reveal immediate delay={0.35} from="left" className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="label bg-cream px-2 py-1 text-void">Index 000</span>
            <span className="label text-bone">The original worlds of Phantom Artz</span>
          </Reveal>

          <h1 id="hero-title" className="display mt-4 text-[clamp(5.2rem,23.5vw,10rem)] text-cream lg:text-[clamp(8rem,13.8vw,15rem)]">
            <MaskLines
              delay={0.4}
              lines={[
                <>
                  Lore<span className="text-ember">keep</span>
                </>,
              ]}
            />
          </h1>

          <Reveal immediate delay={0.75} className="mt-3 max-w-xl lg:mt-5">
            <p className="text-lg leading-snug text-cream sm:text-xl">
              A fictional universe archive. Three original properties, opened file by file — and where the author
              hasn’t spoken yet, the page stays <Declassify>sealed, not guessed at</Declassify>.
            </p>
          </Reveal>

          <Reveal immediate delay={0.9} className="mt-6 flex flex-wrap gap-3 lg:mt-8">
            <a href="#/characters" className="btn btn-solid">
              Open the files <ArrowRight aria-hidden="true" size={16} className="nudge" />
            </a>
            <a href="#/universes" className="btn btn-line">
              Enter a universe
            </a>
          </Reveal>

          {resume && (
            <Reveal immediate delay={0.95} className="mt-5 max-w-xl">
              <ResumeLink compact />
            </Reveal>
          )}

          <motion.dl
            className="mt-8 grid max-w-xl grid-cols-4 border-t border-cream/20 lg:mt-12"
            initial="hidden"
            animate="shown"
            variants={{ shown: { transition: { staggerChildren: 0.08, delayChildren: 1.05 } } }}
          >
            {stats.map((s) => (
              <motion.div
                key={s.label}
                variants={{ hidden: { opacity: 0, y: 16 }, shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                className="border-r border-cream/20 pt-3 pr-2 pl-3 first:pl-0 last:border-r-0"
              >
                <dd className="display text-4xl text-cream sm:text-5xl">{String(s.n).padStart(2, '0')}</dd>
                <dt className="label mt-1.5 text-[0.5625rem] text-bone sm:text-[0.625rem]">{s.label}</dt>
              </motion.div>
            ))}
          </motion.dl>
        </motion.div>

        {/* ── Layered composition ── */}
        <div className="relative z-10 h-[23rem] sm:h-[30rem] lg:col-span-5 lg:h-auto">
          <Layer mx={mx} my={my} depth={-14} className="absolute top-[2%] right-[-12%] w-[92%] lg:top-[4%]">
            <motion.div
              aria-hidden="true"
              className="blob-a aspect-square w-full bg-blood"
              initial={{ scale: 0.4, opacity: 0, rotate: -40 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ duration: 1.3, delay: 0.3, ease: EASE }}
            />
          </Layer>
          <Layer mx={mx} my={my} depth={-26} className="absolute top-[10%] left-[2%] w-[34%]">
            <motion.div
              aria-hidden="true"
              className="aspect-square w-full rounded-full border border-ember"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, delay: 0.7, ease: EASE }}
            />
          </Layer>

          {/* Main plate — Soul King */}
          <Layer mx={mx} my={my} depth={10} className="absolute top-0 right-[10%] bottom-[4%] w-[56%] lg:top-[3%] lg:bottom-[7%] lg:w-[60%]">
            <motion.a
              href="#/universe/flamebound"
              className="group relative block h-full w-full"
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              animate={{ clipPath: 'inset(0% 0 0 0)' }}
              transition={{ duration: 1.1, delay: 0.45, ease: [0.76, 0, 0.24, 1] }}
              aria-label="Flamebound — open the universe file"
            >
              <div className="cut-a h-full w-full bg-coal">
                <img
                  src={soulKing.src}
                  alt={soulKing.alt}
                  className="h-full w-full object-cover transition-transform duration-[1200ms] ease-expo group-hover:scale-105"
                  style={{ objectPosition: '50% 30%' }}
                />
              </div>
              <span className="label absolute top-[7%] -left-3 bg-void px-2.5 py-1.5 text-[0.625rem] text-cream">
                LK-FLB · “Soul King”
              </span>
            </motion.a>
          </Layer>

          {/* Secondary plate — Chrono */}
          <Layer mx={mx} my={my} depth={24} className="absolute bottom-0 left-0 w-[36%] lg:bottom-[5%] lg:left-[-4%] lg:w-[38%]">
            <motion.a
              href="#/character/chrono"
              className="group block"
              initial={{ opacity: 0, y: 60, rotate: -14 }}
              animate={{ opacity: 1, y: 0, rotate: -5 }}
              transition={{ duration: 1, delay: 0.85, ease: EASE }}
              aria-label="Chronelius — open the character file"
            >
              <span className="label cut-tab inline-block bg-ember py-1 pr-5 pl-2.5 text-[0.5625rem] text-void">
                {chrono.fileNo}
              </span>
              <div className="border-[5px] border-cream bg-cream">
                <Portrait
                  art={chrono.portrait}
                  eager
                  className="aspect-[4/5] w-full transition-transform duration-700 ease-expo group-hover:scale-[1.03]"
                />
                <p className="typed px-1 pt-1.5 text-[0.7rem] leading-tight text-void sm:text-xs">Subject: “Chrono”</p>
              </div>
            </motion.a>
          </Layer>

          <Layer mx={mx} my={my} depth={36} className="absolute right-[2%] bottom-[10%] lg:right-0 lg:bottom-[14%]">
            <Stamp delay={1.5} rotate={-9} className="bg-void/80 text-xl text-ember sm:text-2xl lg:text-3xl">
              Classified
            </Stamp>
          </Layer>
        </div>
      </Shell>
    </section>
  )
}

function UniverseRows() {
  return (
    <ol className="border-t border-cream/15">
      {universes.map((u, i) => {
        const cast = charactersIn(u.id)
        const flip = i % 2 === 1
        return (
          <li key={u.id} className="border-b border-cream/15">
            <Reveal>
              <a
                href={`#/universe/${u.id}`}
                className="group relative grid items-center gap-6 py-8 md:grid-cols-12 md:py-10"
                aria-label={`${u.title} — ${u.genre}. Open the universe file.`}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 -inset-x-4 origin-left scale-x-0 bg-blood transition-transform duration-700 ease-expo group-hover:scale-x-100 sm:-inset-x-6 lg:-inset-x-10"
                />
                <div className={`relative md:col-span-7 ${flip ? 'md:order-2 md:pl-6' : ''}`}>
                  <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-bone transition-colors group-hover:text-cream">
                    <span className="text-ember transition-colors group-hover:text-cream">{u.code}</span>
                    <span>{u.genre}</span>
                  </p>
                  <p className="display mt-3 text-[clamp(3.4rem,11vw,9rem)] text-cream">{u.title}</p>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-bone transition-colors group-hover:text-cream">
                    {u.logline}
                  </p>
                  <p className="label mt-5 inline-flex items-center gap-3 text-cream">
                    {String(cast.length).padStart(2, '0')} {cast.length === 1 ? 'file' : 'files'} on record
                    <ArrowUpRight
                      aria-hidden="true"
                      size={16}
                      className="transition-transform duration-300 ease-expo group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </p>
                </div>
                <div className={`relative md:col-span-5 ${flip ? 'md:order-1' : ''}`}>
                  <div
                    className={`${['cut-b', 'cut-a', 'cut-c'][i % 3]} relative aspect-[16/10] overflow-hidden ${u.cover.ground === 'paper' ? 'bg-paper' : 'bg-coal'}`}
                  >
                    <img
                      src={u.cover.srcSm ?? u.cover.src}
                      alt=""
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-[1100ms] ease-expo group-hover:scale-110 ${u.cover.ground === 'paper' ? 'mix-blend-multiply' : ''}`}
                      style={{ objectPosition: u.cover.position }}
                    />
                  </div>
                  <span className="display absolute -bottom-3 left-3 text-7xl text-ember transition-colors group-hover:text-void sm:text-8xl">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
              </a>
            </Reveal>
          </li>
        )
      })}
    </ol>
  )
}

export function Home() {
  usePageMeta('')
  const featured = ['chrono', 'madz', 'max-anderson', 'king'].map((id) => getCharacter(id)!)
  const story = getStory('sure-odds')!
  const marks = characters.map((c) => `${c.fileNo} — ${c.name}`)

  return (
    <>
      <Hero />
      <Ticker items={marks} />

      {/* 01 — Universes */}
      <section className="pt-20 sm:pt-28" aria-labelledby="home-universes">
        <Shell>
          <SectionHead
            no="01"
            kicker="Worlds"
            title={<span id="home-universes">Three universes on file</span>}
            aside="A time traveller. A company building a Social Reality. Three brothers and a sun god’s flame."
          />
          <UniverseRows />
        </Shell>
      </section>

      {/* 02 — Files */}
      <section className="pt-20 sm:pt-28" aria-labelledby="home-files">
        <Shell>
          <SectionHead
            no="02"
            kicker="Subjects"
            title={<span id="home-files">Files with a face</span>}
            aside={
              <>
                Four subjects have artwork on file. The other {characters.length - featured.length} are named, shelved
                and waiting.
              </>
            }
          />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((c, i) => (
              <li key={c.id} className={i % 2 === 1 ? 'lg:translate-y-10' : ''}>
                <Reveal delay={i * 0.08} className="h-full">
                  <CharacterCard c={c} />
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal className="mt-10 lg:mt-20">
            <a href="#/characters" className="btn btn-line">
              All {characters.length} files <ArrowRight aria-hidden="true" size={16} className="nudge" />
            </a>
          </Reveal>
        </Shell>
      </section>

      {/* 03 — Classes */}
      <section className="relative mt-20 overflow-hidden bg-blood py-16 sm:mt-28 sm:py-24" aria-labelledby="home-classes">
        <div aria-hidden="true" className="hatch-dark absolute inset-0" />
        <div aria-hidden="true" className="blob-a absolute -top-32 -right-24 h-[28rem] w-[28rem] bg-blood-deep" />
        <Shell className="relative">
          <Reveal>
            <p className="label text-cream">03 — Classification</p>
            <h2 id="home-classes" className="display mt-4 max-w-4xl text-[clamp(2.75rem,8.5vw,7rem)] text-cream">
              Sorted by what they carry, never by a score
            </h2>
          </Reveal>
          <ul className="mt-10 grid gap-px bg-void/40 sm:grid-cols-2 lg:grid-cols-4">
            {abilityClasses.map((k, i) => {
              const n = characters.filter((c) => c.classId === k.id).length
              return (
                <li key={k.id} className="bg-blood">
                  <Reveal delay={i * 0.07} className="h-full">
                    <a
                      href={`#/abilities?class=${k.id}`}
                      className="group flex h-full flex-col p-5 transition-colors duration-300 hover:bg-void sm:p-6"
                    >
                      <span className="label text-cream/85">{k.code}</span>
                      <span className="display mt-8 text-4xl text-cream sm:text-5xl">{k.name}</span>
                      <span className="mt-3 flex-1 text-sm leading-relaxed text-cream/90">{k.summary}</span>
                      <span className="label mt-6 flex items-center justify-between border-t border-cream/30 pt-3 text-cream">
                        {String(n).padStart(2, '0')} {n === 1 ? 'subject' : 'subjects'}
                        <ArrowRight
                          aria-hidden="true"
                          size={15}
                          className="transition-transform duration-300 ease-expo group-hover:translate-x-1"
                        />
                      </span>
                    </a>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </Shell>
      </section>

      {/* 04 — Story */}
      <section className="pt-20 sm:pt-28" aria-labelledby="home-story">
        <Shell>
          <SectionHead no="04" kicker="Story entry" title={<span id="home-story">Now reading</span>} />
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            <Reveal from="left" className="lg:col-span-5">
              <a href={`#/story/${story.id}`} className="group relative block" aria-label={`Read the entry for HAVEN ${story.label}, ${story.title}`}>
                <div className="cut-b aspect-[5/4] overflow-hidden bg-coal">
                  <img
                    src={story.pages[0].srcSm ?? story.pages[0].src}
                    alt={story.pages[0].alt}
                    loading="lazy"
                    className="h-full w-full object-cover object-[50%_46%] transition-transform duration-[1100ms] ease-expo group-hover:scale-110"
                  />
                </div>
                <span className="stamp absolute -right-1 bottom-6 -rotate-6 bg-void text-lg text-ember sm:text-xl">
                  {story.label}
                </span>
              </a>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <p className="label text-ember">HAVEN — The Social Reality Universe</p>
              <h3 className="display mt-3 text-[clamp(3.4rem,10vw,8rem)] text-cream">{story.title}</h3>
              <p className="typed mt-2 text-bone">Alternative title — “{story.altTitle}”</p>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream">{story.synopsis[0]}</p>
              <p className="mt-4 flex max-w-2xl flex-wrap items-center gap-2 text-base text-bone">
                What the testing process turns into: <Classified note="Held back by the author — read the issue" />
              </p>
              <a href={`#/story/${story.id}`} className="btn btn-solid mt-8">
                Open the issue file <ArrowRight aria-hidden="true" size={16} className="nudge" />
              </a>
            </Reveal>
          </div>
        </Shell>
      </section>

      {/* 05 — Legend */}
      <section className="pt-20 sm:pt-28" aria-labelledby="home-legend">
        <Shell>
          <Reveal>
            <div className="paper on-paper cut-notch relative grid gap-8 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="label text-blood">Reader’s note</p>
                <h2 id="home-legend" className="display mt-3 text-5xl sm:text-6xl">
                  How to read a file
                </h2>
                <p className="mt-4 max-w-md leading-relaxed">
                  Nothing in LOREKEEP is made up to fill a gap. A bar means the author hasn’t released it. Some bars
                  cover facts that <Declassify>are already public — pull them off</Declassify>.
                </p>
              </div>
              <dl className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
                {[
                  { k: 'Declassified', t: 'Most of the file is released.', c: 'bg-void text-cream' },
                  { k: 'Partially released', t: 'Some fields known, some sealed.', c: 'bg-ember text-void' },
                  { k: 'Sealed', t: 'A name and little else — so far.', c: 'bg-blood text-cream' },
                ].map((x) => (
                  <div key={x.k} className="border-t-2 border-void pt-3">
                    <dt>
                      <span className={`label px-2 py-1 text-[0.625rem] ${x.c}`}>{x.k}</span>
                    </dt>
                    <dd className="mt-3 text-sm leading-relaxed">{x.t}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </Shell>
      </section>
    </>
  )
}
