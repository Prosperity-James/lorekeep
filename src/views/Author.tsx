import { ArrowUpRight, Check, Lock, PenLine, RotateCcw, Unlock } from 'lucide-react'
import { useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { ClearanceDenied, FieldError, OfflineNotice, SignInRequired } from '../components/Account'
import { Shell, Stamp } from '../components/Bits'
import { Classified } from '../components/Redaction'
import { MaskLines, Reveal } from '../components/Reveal'
import type { ClassifiedField } from '../data/classifiable'
import { CLASSIFIED, describeValue, type Override } from '../data/overrides'
import { api, ApiError, OfflineError } from '../lib/api'
import { useAccount } from '../lib/account'
import { formatDate } from '../lib/items'
import { usePageMeta } from '../hooks/usePageMeta'

const KIND_LABEL = {
  text: 'Text',
  list: 'List · one per line',
  firstAppearance: 'Text · where first seen',
  sequence: 'Title + steps',
  fixed: 'Artwork / credit',
} as const

const textArea =
  'typed w-full border border-cream/30 bg-void px-3 py-2.5 text-base leading-relaxed text-cream placeholder:text-dust focus:border-ember focus:outline-none focus-visible:outline-2 aria-[invalid=true]:border-ember'

/** Turns the editor's text into the value shape the API expects. */
function toValue(spec: ClassifiedField, text: string, title: string): unknown {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  switch (spec.kind) {
    case 'text':
      return text.trim()
    case 'list':
      return lines
    case 'firstAppearance':
      return { label: text.trim() }
    case 'sequence':
      return { title: title.trim(), steps: lines }
    default:
      return null
  }
}

function fromValue(spec: ClassifiedField, v: unknown): { text: string; title: string } {
  if (v === undefined || v === null) return { text: '', title: '' }
  if (spec.kind === 'list' && Array.isArray(v)) return { text: v.join('\n'), title: '' }
  if (spec.kind === 'firstAppearance') return { text: (v as { label?: string }).label ?? '', title: '' }
  if (spec.kind === 'sequence') {
    const o = v as { title?: string; steps?: string[] }
    return { text: (o.steps ?? []).join('\n'), title: o.title ?? '' }
  }
  return { text: typeof v === 'string' ? v : '', title: '' }
}

function FieldRow({ spec, override, onDone }: { spec: ClassifiedField; override?: Override; onDone: (msg: string) => void }) {
  const { setOverrides } = useAccount()
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const id = useId()
  const editBtn = useRef<HTMLButtonElement>(null)
  const firstInput = useRef<HTMLInputElement & HTMLTextAreaElement>(null)
  const fixed = spec.kind === 'fixed'

  const open = () => {
    const v = fromValue(spec, override?.value)
    setText(v.text)
    setTitle(v.title)
    setError('')
    setEditing(true)
    requestAnimationFrame(() => firstInput.current?.focus())
  }
  const close = () => {
    setEditing(false)
    requestAnimationFrame(() => editBtn.current?.focus())
  }

  const send = async (body: Record<string, unknown>, success: string) => {
    setBusy(true)
    setError('')
    try {
      const r = await api<{ overrides: Override[] }>('overrides.php', {
        method: 'POST',
        body: { entityType: spec.entityType, entityId: spec.entityId, field: spec.field, ...body },
      })
      setOverrides(r.overrides)
      setEditing(false)
      setConfirming(false)
      onDone(success)
      requestAnimationFrame(() => editBtn.current?.focus())
    } catch (e) {
      setError(e instanceof OfflineError ? 'The archive server can’t be reached.' : e instanceof ApiError ? e.message : 'Save failed.')
    } finally {
      setBusy(false)
    }
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    const value = toValue(spec, text, title)
    const empty =
      (spec.kind === 'sequence' && (!title.trim() || !(value as { steps: string[] }).steps.length)) ||
      (spec.kind === 'list' && !(value as string[]).length) ||
      ((spec.kind === 'text' || spec.kind === 'firstAppearance') && !text.trim())
    if (empty) {
      setError(spec.kind === 'sequence' ? 'Give the record a title and at least one step.' : 'Enter a value, or cancel to leave it classified.')
      firstInput.current?.focus()
      return
    }
    void send({ action: 'set', value }, `${spec.entityName} · ${spec.label} ${override ? 'amended' : 'declassified'}.`)
  }

  return (
    <li className="grid gap-3 border-b border-cream/12 px-4 py-4 last:border-b-0 sm:px-5 md:grid-cols-[12rem_1fr_auto] md:items-start md:gap-6">
      <div>
        <p className="typed text-lg text-cream">{spec.label}</p>
        <p className="label mt-0.5 text-[0.5625rem] text-dust">{KIND_LABEL[spec.kind]}</p>
      </div>

      <div className="min-w-0">
        {editing ? (
          <form onSubmit={save} noValidate className="space-y-3" aria-label={`Declassify ${spec.entityName} — ${spec.label}`}>
            {spec.kind === 'sequence' && (
              <div>
                <label htmlFor={`${id}-title`} className="label mb-1.5 block text-[0.625rem] text-bone">
                  Record title
                </label>
                <input id={`${id}-title`} ref={firstInput} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className={`${textArea} h-11`} />
              </div>
            )}
            <div>
              <label htmlFor={`${id}-value`} className="label mb-1.5 block text-[0.625rem] text-bone">
                {spec.kind === 'list' ? 'One item per line' : spec.kind === 'sequence' ? 'Steps — one per line' : 'Value'}
              </label>
              {spec.kind === 'firstAppearance' ? (
                <input
                  id={`${id}-value`}
                  ref={firstInput}
                  value={text}
                  maxLength={200}
                  onChange={(e) => setText(e.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-err` : undefined}
                  className={`${textArea} h-11`}
                />
              ) : (
                <textarea
                  id={`${id}-value`}
                  ref={spec.kind === 'sequence' ? undefined : firstInput}
                  value={text}
                  rows={spec.kind === 'text' ? 3 : 6}
                  maxLength={spec.kind === 'text' ? 2000 : 40000}
                  onChange={(e) => setText(e.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${id}-err` : undefined}
                  className={textArea}
                />
              )}
              {spec.field === 'profile' && <p className="mt-1.5 text-sm text-dust">Wrap a phrase in [[double brackets]] to cover it with a reveal bar.</p>}
            </div>
            <FieldError id={`${id}-err`}>{error}</FieldError>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={busy} className="btn btn-solid min-h-10 py-2">
                <Unlock aria-hidden="true" size={15} /> {busy ? 'Saving…' : override ? 'Save changes' : 'Declassify'}
              </button>
              <button type="button" onClick={close} className="btn btn-line min-h-10 py-2">
                Cancel
              </button>
            </div>
          </form>
        ) : override ? (
          <div>
            <p className="text-[0.95rem] leading-snug break-words text-cream">{describeValue(override.value)}</p>
            <p className="label mt-1.5 flex items-center gap-1.5 text-[0.5625rem] text-ember">
              <Check aria-hidden="true" size={11} strokeWidth={3} /> Declassified {formatDate(override.updatedAt, true)}
            </p>
          </div>
        ) : fixed ? (
          <p className="flex flex-wrap items-center gap-3 text-sm text-bone">
            <Classified note="Artwork and credits are released in the source data" />
            <span>Released by adding the file to <code className="typed text-cream">src/data</code>.</span>
          </p>
        ) : (
          <Classified />
        )}
        {!editing && error && <FieldError id={`${id}-err2`}>{error}</FieldError>}
      </div>

      {!fixed && !editing && (
        <div className="flex flex-wrap gap-2 md:justify-end">
          <button ref={editBtn} type="button" onClick={open} className="chip">
            {override ? <PenLine aria-hidden="true" size={13} /> : <Unlock aria-hidden="true" size={13} />}
            {override ? 'Edit' : 'Declassify'}
            <span className="sr-only">
              {' '}
              {spec.entityName} — {spec.label}
            </span>
          </button>
          {override &&
            (confirming ? (
              <>
                <button type="button" disabled={busy} onClick={() => void send({ action: 'clear' }, `${spec.entityName} · ${spec.label} re-classified.`)} className="chip border-ember text-ember">
                  <Lock aria-hidden="true" size={13} /> Confirm re-classify
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="chip">
                  Keep
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="chip">
                <RotateCcw aria-hidden="true" size={13} /> Re-classify
                <span className="sr-only">
                  {' '}
                  {spec.entityName} — {spec.label}
                </span>
              </button>
            ))}
        </div>
      )}
    </li>
  )
}

type Filter = 'all' | 'sealed' | 'released'

export function Author() {
  usePageMeta('Author mode')
  const { status, user, overrides } = useAccount()
  const [filter, setFilter] = useState<Filter>('all')
  const [msg, setMsg] = useState('')

  const byKey = useMemo(() => new Map(overrides.map((o) => [`${o.entityType}:${o.entityId}:${o.field}`, o])), [overrides])
  const ov = (f: ClassifiedField) => byKey.get(`${f.entityType}:${f.entityId}:${f.field}`)

  const groups = useMemo(() => {
    const m = new Map<string, ClassifiedField[]>()
    for (const f of CLASSIFIED) {
      const k = `${f.entityType}:${f.entityId}`
      m.set(k, [...(m.get(k) ?? []), f])
    }
    return [...m.values()]
  }, [])

  if (status === 'offline') return <OfflineNotice what="Author tools" />
  if (status === 'loading') {
    return (
      <Shell className="pt-28 pb-40">
        <p className="typed text-lg text-bone" role="status">
          Checking clearance…
        </p>
      </Shell>
    )
  }
  if (!user) return <SignInRequired next="/author" title={['Author', 'mode']} text="Author mode is where sealed fields are released. Sign in with the Archivist account." />
  if (user.role !== 'author') return <ClearanceDenied user={user} />

  const editable = CLASSIFIED.filter((f) => f.kind !== 'fixed')
  const released = editable.filter((f) => ov(f)).length
  const show = (f: ClassifiedField) => (filter === 'all' ? true : filter === 'released' ? Boolean(ov(f)) : !ov(f))

  return (
    <div className="pt-14 sm:pt-16">
      <section className="relative overflow-hidden border-b border-cream/15" aria-labelledby="author-title">
        <div aria-hidden="true" className="blob-b absolute -top-40 right-[-8rem] h-[26rem] w-[26rem] animate-drift bg-blood" />
        <Shell className="relative pt-8 pb-10 sm:pt-12">
          <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">Level 5</span>
            <span className="label text-bone">Archivist · {user.agentName}</span>
          </Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h1 id="author-title" className="display mt-4 text-[clamp(3.6rem,12vw,8.5rem)] text-cream">
              <MaskLines delay={0.35} lines={['Author mode']} />
            </h1>
            <Stamp delay={1} rotate={-6} className="mb-3 bg-void/80 text-lg text-ember sm:text-xl">
              Eyes only
            </Stamp>
          </div>
          <Reveal immediate delay={0.7} className="mt-5 max-w-2xl">
            <p className="text-lg leading-snug text-cream">
              Every field below is sealed in the archive’s source data. Release one and it appears for every visitor at once; re-classify it
              and it goes dark again. Nothing here is invented — only what you type.
            </p>
          </Reveal>
          <Reveal immediate delay={0.8} className="mt-7 grid max-w-3xl grid-cols-3 border-t border-cream/20">
            {[
              { n: editable.length - released, l: 'Still classified' },
              { n: released, l: 'Declassified here' },
              { n: CLASSIFIED.length - editable.length, l: 'Artwork / credits' },
            ].map((s) => (
              <div key={s.l} className="border-r border-cream/20 pt-3 pr-2 pl-3 first:pl-0 last:border-r-0">
                <p className="display text-4xl text-cream sm:text-5xl">{String(s.n).padStart(2, '0')}</p>
                <p className="label mt-1.5 text-[0.5625rem] text-bone sm:text-[0.625rem]">{s.l}</p>
              </div>
            ))}
          </Reveal>
          <Reveal immediate delay={0.9} className="mt-7 flex flex-wrap items-center gap-2">
            <span className="label mr-2 text-dust" id="filter-label">
              Show
            </span>
            <div role="group" aria-labelledby="filter-label" className="flex flex-wrap gap-2">
              {(
                [
                  ['all', 'All fields'],
                  ['sealed', 'Still classified'],
                  ['released', 'Declassified'],
                ] as const
              ).map(([k, l]) => (
                <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                  {l}
                </button>
              ))}
            </div>
            <a href="#/declassified" className="label ml-auto inline-flex items-center gap-2 text-cream hover:text-ember">
              Declassification log <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          </Reveal>
        </Shell>
      </section>

      <p className="sr-only" role="status" aria-live="polite">
        {msg}
      </p>

      <Shell className="pt-10">
        <div className="space-y-8">
          {groups.map((fields) => {
            const visible = fields.filter(show)
            if (!visible.length) return null
            const head = fields[0]
            const href = head.entityType === 'character' ? `#/character/${head.entityId}` : `#/universe/${head.entityId}`
            return (
              <section key={`${head.entityType}:${head.entityId}`} aria-labelledby={`g-${head.entityId}`} className="border border-cream/15 bg-ink">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-blood px-4 py-3 sm:px-5">
                  <h2 id={`g-${head.entityId}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="label text-cream/85">{head.fileNo}</span>
                    <span className="display text-2xl text-cream sm:text-3xl">{head.entityName}</span>
                    <span className="label text-[0.625rem] text-cream/85">{head.entityType === 'character' ? 'Character file' : 'Universe file'}</span>
                  </h2>
                  <a href={href} className="label inline-flex items-center gap-2 text-cream hover:underline">
                    Open file <ArrowUpRight aria-hidden="true" size={14} />
                  </a>
                </div>
                <ul>
                  {visible.map((f) => (
                    <FieldRow key={f.field} spec={f} override={ov(f)} onDone={setMsg} />
                  ))}
                </ul>
              </section>
            )
          })}
          {groups.every((g) => !g.some(show)) && (
            <p className="typed text-lg text-bone">{filter === 'released' ? 'Nothing has been declassified from author mode yet.' : 'Every field is declassified.'}</p>
          )}
        </div>
      </Shell>
    </div>
  )
}
