import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { motion } from 'motion/react'
import { BookmarkButton } from '../components/Account'
import { BackLink, Datum, Shell, Stamp } from '../components/Bits'
import { Gallery } from '../components/Gallery'
import { Portrait } from '../components/Portrait'
import { Classified, ClassifiedBlock, RedactedText } from '../components/Redaction'
import { CUT, EASE, MaskLines, Reveal } from '../components/Reveal'
import {
  characters,
  designations,
  fileStatus,
  getAbility,
  getCharacter,
  getClass,
  getRole,
  getUniverse,
  type Character,
} from '../data'
import { usePageMeta } from '../hooks/usePageMeta'

const stampTone = { open: 'text-cream', partial: 'text-ember', sealed: 'text-ember' } as const

function SubHead({ no, children }: { no: string; children: string }) {
  return (
    <h2 className="mb-5 flex items-center gap-3">
      <span className="label text-ember">{no}</span>
      <span className="display text-3xl text-cream sm:text-4xl">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-cream/20" />
    </h2>
  )
}

function Neighbour({ c, dir }: { c: Character; dir: 'prev' | 'next' }) {
  const next = dir === 'next'
  return (
    <a
      href={`#/character/${c.id}`}
      rel={dir}
      className={`group relative flex items-center gap-4 overflow-hidden p-5 transition-colors duration-300 hover:bg-blood sm:p-8 ${
        next ? 'justify-end text-right' : ''
      }`}
    >
      {!next && <ArrowLeft aria-hidden="true" size={28} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:-translate-x-1.5 group-hover:text-cream" />}
      <span className="min-w-0">
        <span className="label block text-bone group-hover:text-cream">
          {next ? 'Next file' : 'Previous file'} · {c.fileNo}
        </span>
        <span className="display mt-1 block truncate text-3xl text-cream sm:text-5xl">{c.name}</span>
      </span>
      {next && <ArrowRight aria-hidden="true" size={28} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1.5 group-hover:text-cream" />}
    </a>
  )
}

export function CharacterDetail({ c }: { c: Character }) {
  usePageMeta(`${c.name} — ${c.fileNo}`)
  const universe = getUniverse(c.universe)
  const cls = getClass(c.classId)
  const status = fileStatus(c)
  const i = characters.findIndex((x) => x.id === c.id)
  const prev = characters[(i - 1 + characters.length) % characters.length]
  const next = characters[(i + 1) % characters.length]
  const held = c.abilityIds.map((id) => getAbility(id)).filter((a) => a !== undefined)
  const joint = designations.filter((d) => d.members.includes(c.id))
  const showAlias = c.alias && c.alias !== c.name

  return (
    <article className="relative overflow-x-clip pt-14 sm:pt-16"aria-labelledby="file-title">
      <div aria-hidden="true" className="pointer-events-none absolute top-24 -left-48 h-[34rem] w-[34rem] overflow-hidden">
        <div className="blob-b h-full w-full animate-drift bg-blood-deep/80" />
      </div>

      <Shell className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <BackLink href="#/characters">All files</BackLink>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <BookmarkButton type="character" id={c.id} path={`/character/${c.id}`} />
            <p className="label text-dust">
              File {String(i + 1).padStart(2, '0')} / {String(characters.length).padStart(2, '0')}
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* ── Plate ── */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-20">
              <div className="flex items-end">
                <motion.span
                  className="label cut-tab bg-ember py-2 pr-7 pl-3 text-void"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
                >
                  {c.fileNo}
                </motion.span>
                <span className="label ml-auto pb-2 text-dust">{universe.code} shelf</span>
              </div>

              <div className="relative">
                <div className="relative border border-cream/20 bg-ink">
                  <Portrait
                    art={c.portrait}
                    fileNo={c.fileNo}
                    eager
                    className="aspect-[4/5] w-full lg:aspect-auto lg:h-[min(calc(100dvh-13.5rem),44rem)] lg:min-h-[26rem]"
                  />
                  <div className="absolute right-3 bottom-3 sm:right-5 sm:bottom-5">
                    <Stamp delay={1.5} rotate={-7} className={`bg-void/85 text-base sm:text-xl ${stampTone[status.clearance]}`}>
                      {status.label}
                    </Stamp>
                  </div>
                </div>

                {/* Dossier cover — swings open on arrival */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 [perspective:1600px]">
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 flex origin-left flex-col justify-between bg-blood p-5 sm:p-7"
                  initial={{ rotateY: 0, opacity: 1 }}
                  animate={{ rotateY: -96, opacity: 0 }}
                  transition={{
                    rotateY: { duration: 1.05, delay: 0.55, ease: CUT },
                    opacity: { duration: 0.2, delay: 1.4 },
                  }}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="hatch-dark absolute inset-0" />
                  <p className="label relative text-cream">Lorekeep · restricted</p>
                  <p className="display relative text-7xl text-cream sm:text-8xl">{c.fileNo.split('-').slice(1).join(' ')}</p>
                  <p className="typed relative text-cream">Opening file…</p>
                </motion.div>
                </div>
              </div>

              {/* Completeness — counted from the data, not typed in */}
              <Reveal immediate delay={1.1} className="mt-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="label text-bone">
                    <span className="text-cream">{status.onFile}</span> of {status.total} fields released
                  </p>
                  <p className="label text-dust">{status.total - status.onFile} sealed</p>
                </div>
                <div aria-hidden="true" className="mt-2 flex gap-1">
                  {Array.from({ length: status.total }, (_, k) => (
                    <motion.span
                      key={k}
                      className={`h-2 flex-1 origin-left ${k < status.onFile ? 'bg-ember' : 'hatch bg-ash'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.4, delay: 1.2 + k * 0.04, ease: EASE }}
                    />
                  ))}
                </div>
              </Reveal>
            </div>
          </div>

          {/* ── Sheet ── */}
          <div className="min-w-0 lg:col-span-7">
            <Reveal immediate delay={0.35} from="left">
              <a href={`#/universe/${universe.id}`} className="label link-u text-ember">
                {universe.title}
                {universe.subtitle ? ` — ${universe.subtitle}` : ''}
              </a>
            </Reveal>
            <h1 id="file-title" className="display mt-3 text-[clamp(3.8rem,15vw,9rem)] text-cream lg:text-[clamp(5rem,8.6vw,10.5rem)]">
              <MaskLines delay={0.45} lines={c.name.split(' ')} />
            </h1>
            <Reveal immediate delay={0.8} className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {showAlias ? (
                <p className="typed text-2xl text-ember sm:text-3xl">“{c.alias}”</p>
              ) : c.alias === null ? (
                <p className="flex items-center gap-2">
                  <span className="label text-dust">Alias</span> <Classified />
                </p>
              ) : null}
              <span className="label border border-cream/30 px-2 py-1 text-cream">{cls.code} · {cls.name}</span>
              <span className="label border border-cream/30 px-2 py-1 text-cream">{getRole(c.role).name}</span>
            </Reveal>

            <Reveal immediate delay={0.9} className="mt-5 max-w-2xl">
              {c.designation ? (
                <p className="text-xl leading-snug text-cream sm:text-2xl">{c.designation}.</p>
              ) : (
                <p className="typed text-lg leading-snug text-bone">
                  Designation withheld. This file holds a name and {c.confirmed.length === 1 ? 'one confirmed line' : `${c.confirmed.length} confirmed lines`} — the rest is sealed until the author releases it.
                </p>
              )}
            </Reveal>

            {/* Data sheet */}
            <Reveal immediate delay={1} className="mt-8">
              <dl className="border-t border-cream/12">
                <Datum label="Legal name">{c.legalName ?? <Classified />}</Datum>
                <Datum label="Universe">
                  <a href={`#/universe/${universe.id}`} className="link-u">
                    {universe.title}
                  </a>
                </Datum>
                <Datum label="Occupation">{c.occupation ?? <Classified />}</Datum>
                <Datum label="Affiliation">{c.affiliation ?? <Classified />}</Datum>
                <Datum label="Location">{c.location ?? <Classified />}</Datum>
                <Datum label="First appears">
                  {c.firstAppearance ? (
                    c.firstAppearance.href ? (
                      <a href={c.firstAppearance.href} className="link-u text-ember">
                        {c.firstAppearance.label}
                      </a>
                    ) : (
                      c.firstAppearance.label
                    )
                  ) : (
                    <Classified />
                  )}
                </Datum>
              </dl>
            </Reveal>

            {/* 01 Confirmed */}
            <Reveal className="mt-14">
              <SubHead no="A">On the record</SubHead>
              <ul className="grid gap-3 sm:grid-cols-2">
                {c.confirmed.map((line) => (
                  <li key={line} className="flex gap-3 border border-cream/15 bg-ink p-4 text-[0.95rem] leading-snug text-cream">
                    <Check aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-ember" />
                    {line}
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* Profile */}
            <Reveal className="mt-14">
              <SubHead no="B">Profile</SubHead>
              {c.profile ? (
                <div className="max-w-2xl space-y-5 text-[1.05rem] leading-[1.75] text-cream/95">
                  {c.profile.map((p, k) => (
                    <p key={k} className={k === 0 ? 'text-xl leading-relaxed text-cream' : ''}>
                      <RedactedText text={p} />
                    </p>
                  ))}
                  <p className="label pt-1 text-dust">Hover, focus or tap a bar to lift it</p>
                </div>
              ) : (
                <div className="max-w-2xl">
                  <ClassifiedBlock lines={5} />
                </div>
              )}
            </Reveal>

            {/* Appearance + equipment */}
            <Reveal className="mt-14 grid gap-10 sm:grid-cols-2">
              <div>
                <SubHead no="C">Appearance</SubHead>
                {c.appearance ? (
                  <ul className="space-y-2.5">
                    {c.appearance.map((a) => (
                      <li key={a} className="flex gap-3 text-[0.95rem] leading-snug text-cream">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-ember" />
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ClassifiedBlock lines={3} note={c.portrait ? 'No written description released — see the plate' : 'File incomplete — awaiting author'} />
                )}
              </div>
              <div>
                <SubHead no="D">Equipment</SubHead>
                {c.equipment ? (
                  <ul className="space-y-2.5">
                    {c.equipment.map((a) => (
                      <li key={a} className="flex gap-3 text-[0.95rem] leading-snug text-cream">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-ember" />
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ClassifiedBlock lines={3} />
                )}
              </div>
            </Reveal>

            {/* Abilities */}
            <Reveal className="mt-14">
              <SubHead no="E">Classification</SubHead>
              <div className="border border-cream/15 bg-ink">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-blood px-4 py-3 sm:px-5">
                  <p className="display text-2xl text-cream sm:text-3xl">{cls.name}</p>
                  <a href={`#/abilities?class=${cls.id}`} className="label inline-flex items-center gap-2 text-cream hover:underline">
                    {cls.code} — see the class <ArrowRight aria-hidden="true" size={14} />
                  </a>
                </div>
                <p className="border-b border-cream/15 px-4 py-4 text-[0.95rem] leading-relaxed text-bone sm:px-5">{cls.criteria}</p>
                {held.length > 0 ? (
                  <ul>
                    {held.map((a) => (
                      <li key={a.id} className="border-b border-cream/15 px-4 py-5 last:border-b-0 sm:px-5">
                        <h3 className="typed text-xl text-ember">{a.name}</h3>
                        <dl className="mt-3 space-y-2.5 text-[0.95rem] leading-snug">
                          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
                            <dt className="label pt-0.5 text-[0.625rem] text-dust">What it is</dt>
                            <dd className="text-cream">{a.description ?? <Classified />}</dd>
                          </div>
                          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
                            <dt className="label pt-0.5 text-[0.625rem] text-dust">Source</dt>
                            <dd className="text-cream">{a.source ?? <Classified />}</dd>
                          </div>
                          <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
                            <dt className="label pt-0.5 text-[0.625rem] text-dust">Limits</dt>
                            <dd className="text-cream">{a.limits ?? <Classified />}</dd>
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="flex flex-wrap items-center gap-3 px-4 py-5 text-[0.95rem] text-bone sm:px-5">
                    No ability or technology link is recorded for this subject. <Classified />
                  </p>
                )}
                {joint.map((d) => (
                  <p key={d.id} className="border-t border-cream/15 px-4 py-4 text-[0.95rem] text-cream sm:px-5">
                    <span className="label mr-3 bg-ember px-2 py-1 text-[0.625rem] text-void">Joint designation</span>
                    {d.text}
                  </p>
                ))}
              </div>
            </Reveal>

            {/* Links */}
            <Reveal className="mt-14">
              <SubHead no="F">Linked files</SubHead>
              {c.links.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {c.links.map((l) => {
                    const other = getCharacter(l.id)
                    if (!other) return null
                    return (
                      <li key={l.id}>
                        <a
                          href={`#/character/${other.id}`}
                          className="group flex h-full items-center gap-4 border border-cream/15 bg-ink p-3 transition-colors duration-300 hover:border-ember"
                        >
                          <Portrait art={other.portrait} small className="h-20 w-16 shrink-0 [&_p]:hidden" />
                          <span className="min-w-0 flex-1">
                            <span className="label block text-[0.625rem] text-dust">{other.fileNo}</span>
                            <span className="display mt-0.5 block text-2xl text-cream transition-colors group-hover:text-ember">{other.name}</span>
                            <span className="mt-1 block text-sm leading-snug text-bone">{l.note}</span>
                          </span>
                          <ArrowRight aria-hidden="true" size={18} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1" />
                        </a>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="flex flex-wrap items-center gap-3 text-[0.95rem] text-bone">
                  No connections to other files have been released. <Classified />
                </p>
              )}
            </Reveal>

            {/* Gallery */}
            {c.gallery.length > 0 && (
              <div className="mt-14">
                <Reveal>
                  <SubHead no="G">Exhibits</SubHead>
                </Reveal>
                <Gallery items={c.gallery} />
              </div>
            )}
          </div>
        </div>
      </Shell>

      {/* Previous / next */}
      <nav aria-label="Neighbouring files" className="mt-20 grid border-y border-cream/15 sm:grid-cols-2 sm:divide-x sm:divide-cream/15">
        <Neighbour c={prev} dir="prev" />
        <div className="border-t border-cream/15 sm:border-t-0">
          <Neighbour c={next} dir="next" />
        </div>
      </nav>
    </article>
  )
}
