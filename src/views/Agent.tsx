import { ArrowRight, BookmarkX, FileText, History, KeyRound, LogOut } from 'lucide-react'
import { useState } from 'react'
import { AgentCard, CountMeter, OfflineNotice, SignInRequired } from '../components/Account'
import { SectionHead, Shell, Stamp } from '../components/Bits'
import { Portrait } from '../components/Portrait'
import { MaskLines, Reveal } from '../components/Reveal'
import { getCharacter } from '../data'
import { useAccount } from '../lib/account'
import { formatDate, itemInfo, routeLabel, TOTALS } from '../lib/items'
import { usePageMeta } from '../hooks/usePageMeta'

/** Big "continue where you left off" link. Used here and on the index page. */
export function ResumeLink({ compact = false }: { compact?: boolean }) {
  const { user, progress } = useAccount()
  if (!user || !progress) return null
  const where = routeLabel(progress.route)
  if (!where) return null
  return (
    <a
      href={'#' + progress.route}
      className={`group relative flex items-center gap-4 overflow-hidden border border-cream/20 bg-ink transition-colors duration-300 hover:border-ember ${compact ? 'p-3 sm:p-4' : 'p-5 sm:p-7'}`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-ember" />
      <History aria-hidden="true" size={compact ? 20 : 26} className="shrink-0 text-ember" />
      <span className="min-w-0 flex-1">
        <span className="label block text-[0.625rem] text-dust">
          Continue where you left off · {where.fileNo} · {formatDate(progress.updatedAt, true)}
        </span>
        <span className={`display mt-1 block truncate text-cream transition-colors group-hover:text-ember ${compact ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl'}`}>
          {where.title}
        </span>
      </span>
      <ArrowRight aria-hidden="true" size={22} className="shrink-0 text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1" />
    </a>
  )
}

export function Agent() {
  usePageMeta('Agent file')
  const { status, user, bookmarks, reads, toggleSaved, logout } = useAccount()
  const [removing, setRemoving] = useState('')
  const [msg, setMsg] = useState('')

  if (status === 'offline') return <OfflineNotice />
  if (status === 'loading') {
    return (
      <Shell className="pt-28 pb-40">
        <p className="typed text-lg text-bone" role="status">
          Pulling your agent file…
        </p>
      </Shell>
    )
  }
  if (!user) {
    return (
      <SignInRequired
        next="/agent"
        title={['Agent file', 'restricted']}
        text="Your agent file holds your clearance, saved files and reading record. Sign in to open it."
      />
    )
  }

  const count = (t: 'character' | 'universe' | 'story') => reads.filter((r) => r.itemType === t && itemInfo(t, r.itemId)).length
  const saved = bookmarks.map((b) => ({ b, info: itemInfo(b.itemType, b.itemId) })).filter((x) => x.info)
  const recent = reads
    .map((r) => ({ r, info: itemInfo(r.itemType, r.itemId) }))
    .filter((x) => x.info)
    .slice(0, 6)

  return (
    <div className="pt-14 sm:pt-16">
      {/* ── Dossier head ── */}
      <section className="relative overflow-hidden border-b border-cream/15" aria-labelledby="agent-title">
        <div aria-hidden="true" className="blob-a absolute -top-40 right-[-8rem] h-[26rem] w-[26rem] animate-drift bg-blood" />
        <Shell className="relative grid gap-10 pt-8 pb-12 sm:pt-12 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
              <span className="label bg-ember px-2 py-1 text-void">{user.agentCode}</span>
              <span className="label text-bone">Personnel dossier</span>
            </Reveal>
            <h1 id="agent-title" className="display mt-4 text-[clamp(3.6rem,12vw,8.5rem)] text-cream">
              <MaskLines delay={0.35} lines={['Agent', 'file']} />
            </h1>
            <Reveal immediate delay={0.7} className="mt-5 max-w-md">
              <p className="text-lg leading-snug text-cream">
                Cleared as <span className="typed text-ember">{user.clearance.label}</span>. Last sign-in{' '}
                {formatDate(user.lastLoginAt, true)}.
              </p>
            </Reveal>
            <Reveal immediate delay={0.85} className="mt-7 flex flex-wrap gap-3">
              {user.role === 'author' && (
                <a href="#/author" className="btn btn-solid">
                  <KeyRound aria-hidden="true" size={16} /> Author mode
                </a>
              )}
              <a href="#/characters" className={`btn ${user.role === 'author' ? 'btn-line' : 'btn-solid'}`}>
                <FileText aria-hidden="true" size={16} /> Browse the files
              </a>
              <button type="button" onClick={() => void logout().then(() => (window.location.hash = '#/'))} className="btn btn-line">
                <LogOut aria-hidden="true" size={16} /> Sign out
              </button>
            </Reveal>
          </div>
          <Reveal immediate delay={0.45} className="min-w-0 lg:col-span-7">
            <AgentCard user={user} />
          </Reveal>
        </Shell>
      </section>

      {/* ── Reading record ── */}
      <section className="pt-14 sm:pt-20" aria-labelledby="record-title">
        <Shell>
          <SectionHead no="A" kicker="Reading record" title={<span id="record-title">Field progress</span>} />
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="min-w-0 space-y-7 lg:col-span-7">
              <CountMeter done={count('character')} total={TOTALS.character} label="character files read" />
              <CountMeter done={count('universe')} total={TOTALS.universe} label="universe files read" />
              <CountMeter done={count('story')} total={TOTALS.story} label={TOTALS.story === 1 ? 'story entry read' : 'story entries read'} />
            </Reveal>
            <Reveal delay={0.1} className="min-w-0 lg:col-span-5">
              <ResumeLink />
              {recent.length > 0 ? (
                <div className="mt-6">
                  <h3 className="label text-dust">Recently opened</h3>
                  <ol className="mt-3">
                    {recent.map(({ r, info }) => (
                      <li key={`${r.itemType}:${r.itemId}`} className="border-b border-cream/12">
                        <a href={info!.href} className="group flex items-baseline justify-between gap-4 py-2.5">
                          <span className="min-w-0 truncate text-cream group-hover:text-ember">
                            <span className="label mr-3 text-[0.625rem] text-dust">{info!.fileNo}</span>
                            {info!.title}
                          </span>
                          <span className="label shrink-0 text-[0.625rem] text-dust">{formatDate(r.lastReadAt)}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <p className="typed mt-2 text-bone">No files opened yet. Every file you open while signed in is logged here.</p>
              )}
            </Reveal>
          </div>
        </Shell>
      </section>

      {/* ── Saved files ── */}
      <section className="pt-14 sm:pt-20" aria-labelledby="saved-title">
        <Shell>
          <SectionHead
            no="B"
            kicker="Bookmarked"
            title={<span id="saved-title">Saved files</span>}
            aside={`${saved.length} ${saved.length === 1 ? 'file' : 'files'} pinned to your dossier.`}
          />
          <p className="sr-only" role="status" aria-live="polite">
            {msg}
          </p>
          {saved.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {saved.map(({ b, info }) => {
                const c = b.itemType === 'character' ? getCharacter(b.itemId) : undefined
                const k = `${b.itemType}:${b.itemId}`
                return (
                  <li key={k} className="flex border border-cream/15 bg-ink transition-colors duration-300 hover:border-ember">
                    <a href={info!.href} className="group flex min-w-0 flex-1 items-center gap-4 p-3">
                      {c ? (
                        <Portrait art={c.portrait} small className="h-20 w-16 shrink-0 [&_p]:hidden" />
                      ) : (
                        <span aria-hidden="true" className="hatch flex h-20 w-16 shrink-0 items-center justify-center bg-blood">
                          <FileText size={22} className="text-cream" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="label block text-[0.625rem] text-dust">
                          {info!.kind} · {info!.fileNo}
                        </span>
                        <span className="display mt-0.5 block truncate text-2xl text-cream transition-colors group-hover:text-ember">{info!.title}</span>
                        <span className="label mt-1 block text-[0.5625rem] text-dust">Saved {formatDate(b.savedAt)}</span>
                      </span>
                    </a>
                    <button
                      type="button"
                      disabled={removing === k}
                      onClick={async () => {
                        setRemoving(k)
                        try {
                          await toggleSaved(b.itemType, b.itemId)
                          setMsg(`${info!.title} removed from saved files.`)
                        } catch {
                          setMsg('Could not remove it. Try again.')
                        } finally {
                          setRemoving('')
                        }
                      }}
                      aria-label={`Remove ${info!.title} from saved files`}
                      className="flex w-12 shrink-0 items-center justify-center border-l border-cream/15 text-bone transition-colors hover:bg-blood hover:text-cream disabled:opacity-50"
                    >
                      <BookmarkX aria-hidden="true" size={18} />
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="relative overflow-hidden border border-cream/15 bg-ink px-5 py-10 sm:px-8">
              <div aria-hidden="true" className="hatch absolute inset-0" />
              <div className="relative flex flex-wrap items-center gap-6">
                <Stamp delay={0.2} rotate={-5} className="text-base text-ember">
                  Nothing pinned
                </Stamp>
                <p className="max-w-lg text-bone">
                  Press <span className="label text-cream">Save file</span> on any character, universe or story page and it lands here.
                </p>
              </div>
            </div>
          )}
        </Shell>
      </section>
    </div>
  )
}
