import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { OfflineNotice } from '../components/Account'
import { Shell, Stamp } from '../components/Bits'
import { MaskLines, Reveal } from '../components/Reveal'
import { describeValue, findClassified } from '../data/overrides'
import { api, OfflineError } from '../lib/api'
import { useAccount } from '../lib/account'
import { formatDate } from '../lib/items'
import { usePageMeta } from '../hooks/usePageMeta'

interface Entry {
  id: number
  entityType: 'character' | 'universe'
  entityId: string
  field: string
  action: 'declassified' | 'amended' | 'reclassified'
  value: unknown
  at: string
}

const tone = { declassified: 'text-ember', amended: 'text-cream', reclassified: 'text-bone' } as const
const word = { declassified: 'Declassified', amended: 'Amended', reclassified: 'Re-classified' } as const

export function Declassified() {
  usePageMeta('Recently declassified')
  const { dataVersion } = useAccount()
  const [state, setState] = useState<'loading' | 'offline' | 'error' | 'ready'>('loading')
  const [log, setLog] = useState<Entry[]>([])

  useEffect(() => {
    let live = true
    api<{ log: Entry[] }>('declassified.php')
      .then((r) => {
        if (!live) return
        setLog(Array.isArray(r.log) ? r.log : [])
        setState('ready')
      })
      .catch((e) => live && setState(e instanceof OfflineError ? 'offline' : 'error'))
    return () => {
      live = false
    }
  }, [dataVersion])

  if (state === 'offline') return <OfflineNotice what="Archive logs" />

  const entries = log.map((e) => ({ e, spec: findClassified(e.entityType, e.entityId, e.field) })).filter((x) => x.spec)

  return (
    <div className="pt-14 sm:pt-16">
      <section className="relative overflow-hidden border-b border-cream/15" aria-labelledby="log-title">
        <div aria-hidden="true" className="blob-c absolute -top-32 right-[-8rem] h-[26rem] w-[26rem] animate-drift bg-blood" />
        <Shell className="relative pt-8 pb-10 sm:pt-12">
          <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">Log 004</span>
            <span className="label text-bone">Released by the author</span>
          </Reveal>
          <h1 id="log-title" className="display mt-4 text-[clamp(3.4rem,11vw,8.5rem)] text-cream">
            <MaskLines delay={0.35} lines={['Recently', 'declassified']} />
          </h1>
          <Reveal immediate delay={0.7} className="mt-5 max-w-2xl">
            <p className="text-lg leading-snug text-cream">
              Every field the author has released since the archive opened — newest first. When a line is re-classified, the log says so.
            </p>
          </Reveal>
        </Shell>
      </section>

      <Shell className="pt-8">
        <div role="status" aria-live="polite">
          {state === 'loading' && <p className="typed text-lg text-bone">Reading the log…</p>}
          {state === 'error' && <p className="typed text-lg text-ember">The log could not be read. Try again shortly.</p>}
        </div>
        {state === 'ready' &&
          (entries.length ? (
            <ol className="border-t border-cream/15">
              {entries.map(({ e, spec }, i) => {
                const href = e.entityType === 'character' ? `#/character/${e.entityId}` : `#/universe/${e.entityId}`
                return (
                  <li key={e.id} className="border-b border-cream/15">
                    <Reveal delay={Math.min(i, 6) * 0.05}>
                      <a href={href} className="group grid gap-3 py-6 transition-colors duration-300 hover:bg-ink sm:px-4 md:grid-cols-[11rem_1fr_auto] md:items-center md:gap-8">
                        <span>
                          <span className={`typed block text-xl ${tone[e.action]}`}>{word[e.action]}</span>
                          <span className="label mt-1 block text-[0.625rem] text-dust">{formatDate(e.at, true)}</span>
                        </span>
                        <span className="min-w-0">
                          <span className="label block text-[0.625rem] text-dust">
                            {spec!.fileNo} · {spec!.label}
                          </span>
                          <span className="display mt-1 block text-3xl text-cream group-hover:text-ember sm:text-4xl">{spec!.entityName}</span>
                          {e.action === 'reclassified' ? (
                            <span className="typed mt-2 block text-bone">[REDACTED] — sealed again by the author</span>
                          ) : (
                            <span className="mt-2 line-clamp-2 block text-[0.95rem] leading-snug text-bone">{describeValue(e.value).replace(/\[\[|\]\]/g, '')}</span>
                          )}
                        </span>
                        <ArrowRight aria-hidden="true" size={20} className="hidden text-ember transition-transform duration-300 ease-expo group-hover:translate-x-1 md:block" />
                      </a>
                    </Reveal>
                  </li>
                )
              })}
            </ol>
          ) : (
            <div className="relative overflow-hidden border border-cream/15 bg-ink px-5 py-14 sm:px-10">
              <div aria-hidden="true" className="hatch absolute inset-0" />
              <div className="relative max-w-2xl">
                <Stamp delay={0.15} rotate={-5} className="text-lg text-ember">
                  Nothing released
                </Stamp>
                <h2 className="display mt-6 text-5xl text-cream sm:text-6xl">The log is empty</h2>
                <p className="mt-4 text-lg leading-relaxed text-bone">
                  The author hasn’t released a sealed field from the archive yet. Everything still classified stays that way until they do.
                </p>
              </div>
            </div>
          ))}
      </Shell>
    </div>
  )
}
