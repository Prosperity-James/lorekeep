import { AlertTriangle, ArrowRight, Bookmark, BookmarkCheck, Check, Eye, EyeOff, Lock, ServerOff } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { useAccount, type ItemType, type User } from '../lib/account'
import { formatDate } from '../lib/items'
import { Shell, Stamp } from './Bits'
import { EASE, MaskLines, Reveal } from './Reveal'

/* ───────────────────────── Form parts ───────────────────────── */

const inputClass =
  'typed h-12 w-full border border-cream/30 bg-void px-4 text-lg text-cream placeholder:text-dust focus:border-ember focus:outline-none focus-visible:outline-2 aria-[invalid=true]:border-ember sm:h-13'

export function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm leading-snug text-ember">
      <AlertTriangle aria-hidden="true" size={15} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  error?: string
  hint?: ReactNode
  ref?: Ref<HTMLInputElement>
  /** Extra control rendered inside the input's right edge */
  trailing?: ReactNode
}

export function TextField({ label, error, hint, trailing, className = '', ...input }: TextFieldProps) {
  const id = useId()
  const errId = `${id}-err`
  const hintId = `${id}-hint`
  const describedBy = [error ? errId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="label mb-2 block text-bone">
        {label}
      </label>
      <div className="relative">
        <input id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={`${inputClass} ${trailing ? 'pr-14' : ''}`} {...input} />
        {trailing}
      </div>
      {hint && (
        <div id={hintId} className="mt-2 text-sm text-dust">
          {hint}
        </div>
      )}
      <FieldError id={errId}>{error}</FieldError>
    </div>
  )
}

/** Password input with a show / hide toggle. */
export function PasswordField(props: Omit<TextFieldProps, 'type' | 'trailing'>) {
  const [shown, setShown] = useState(false)
  return (
    <TextField
      {...props}
      type={shown ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="off"
      trailing={
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-pressed={shown}
          aria-label={shown ? `Hide ${props.label.toLowerCase()}` : `Show ${props.label.toLowerCase()}`}
          className="absolute top-0 right-0 flex h-full w-12 items-center justify-center text-bone hover:text-ember"
        >
          {shown ? <EyeOff aria-hidden="true" size={19} /> : <Eye aria-hidden="true" size={19} />}
        </button>
      }
    />
  )
}

/** 0–4. Length matters most; variety helps; repeats and obvious words hurt. */
export function passwordScore(pw: string): number {
  if (pw.length < 10) return 0
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length
  let s = 1
  if (pw.length >= 14) s++
  if (kinds >= 3) s++
  if (pw.length >= 18 || (pw.length >= 14 && kinds === 4)) s++
  if (/(.)\1{2,}/.test(pw) || /^(?:password|qwerty|letmein|lorekeep|123456)/i.test(pw)) s = Math.max(1, s - 2)
  return Math.min(4, s)
}

const STRENGTH = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong']

export function StrengthMeter({ password }: { password: string }) {
  const score = passwordScore(password)
  return (
    <div className="mt-3" aria-live="polite">
      <div aria-hidden="true" className="flex gap-1">
        {[1, 2, 3, 4].map((k) => (
          <span key={k} className={`h-1.5 flex-1 transition-colors duration-300 ${k <= score ? (score <= 1 ? 'bg-blood' : 'bg-ember') : 'hatch bg-ash'}`} />
        ))}
      </div>
      <p className="label mt-2 text-[0.625rem] text-dust">
        Strength — <span className={score >= 3 ? 'text-cream' : 'text-ember'}>{password ? STRENGTH[score] : 'not set'}</span>
        <span className="sr-only">. At least 10 characters; longer is stronger.</span>
      </p>
    </div>
  )
}

/** Live region for form-level messages (server errors, success). */
export function FormAlert({ tone = 'error', children }: { tone?: 'error' | 'info'; children?: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} aria-live={tone === 'error' ? 'assertive' : 'polite'}>
      {children && (
        <div className={`flex items-start gap-3 border p-4 text-[0.95rem] leading-snug ${tone === 'error' ? 'border-ember/60 bg-blood-deep/50 text-cream' : 'border-cream/25 bg-ink text-cream'}`}>
          {tone === 'error' ? <AlertTriangle aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-ember" /> : <Check aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-ember" />}
          <div>{children}</div>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Page layouts ───────────────────────── */

/** Two-column layout for the sign-in / sign-up forms. */
export function AccessLayout({
  index,
  kicker,
  title,
  intro,
  formNo,
  formTitle,
  aside,
  children,
}: {
  index: string
  kicker: string
  title: string[]
  intro: ReactNode
  formNo: string
  formTitle: string
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="relative overflow-hidden pt-14 sm:pt-16" aria-labelledby="access-title">
      <div aria-hidden="true" className="rule-dots absolute inset-0 opacity-30" />
      <div aria-hidden="true" className="blob-a absolute top-24 -left-48 h-[30rem] w-[30rem] animate-drift bg-blood-deep/80" />
      <Shell className="relative grid gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-12 lg:gap-12 lg:pb-24">
        <div className="min-w-0 lg:col-span-5">
          <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">{index}</span>
            <span className="label text-bone">{kicker}</span>
          </Reveal>
          <h1 id="access-title" className="display mt-4 text-[clamp(3.6rem,13vw,8rem)] text-cream lg:text-[clamp(4.5rem,7vw,8rem)]">
            <MaskLines delay={0.35} lines={title} />
          </h1>
          <Reveal immediate delay={0.7} className="mt-5 max-w-md text-lg leading-snug text-cream">
            {intro}
          </Reveal>
          {aside && (
            <Reveal immediate delay={0.85} className="mt-8 hidden max-w-md lg:block">
              {aside}
            </Reveal>
          )}
        </div>
        <Reveal immediate delay={0.45} className="min-w-0 lg:col-span-7 xl:col-span-6 xl:col-start-7">
          <div className="border border-cream/15 bg-ink">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-blood px-4 py-3 sm:px-6">
              <p className="display text-2xl text-cream sm:text-3xl">{formTitle}</p>
              <p className="label text-cream/85">{formNo}</p>
            </div>
            <div className="p-4 sm:p-6 lg:p-8">{children}</div>
          </div>
          {aside && <div className="mt-8 lg:hidden">{aside}</div>}
        </Reveal>
      </Shell>
    </section>
  )
}

/** Shown on account pages when there is no accounts server (e.g. the static portfolio copy). */
export function OfflineNotice({ what = 'Accounts' }: { what?: string }) {
  return (
    <section className="relative flex min-h-[clamp(36rem,90dvh,52rem)] items-center overflow-hidden pt-14 sm:pt-16" aria-labelledby="offline-title">
      <div aria-hidden="true" className="hatch absolute inset-0" />
      <div aria-hidden="true" className="blob-c absolute top-[18%] right-[-9rem] h-[28rem] w-[28rem] animate-drift bg-blood-deep" />
      <Shell className="relative py-12">
        <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
          <span className="label flex items-center gap-2 bg-ember px-2 py-1 text-void">
            <ServerOff aria-hidden="true" size={13} /> Status 503
          </span>
          <span className="label text-bone">Reading room — static copy</span>
        </Reveal>
        <h1 id="offline-title" className="display mt-4 text-[clamp(3.4rem,11vw,9rem)] text-cream">
          <MaskLines delay={0.35} lines={[`${what} are`, 'offline here']} />
        </h1>
        <Reveal immediate delay={0.75} className="mt-5 max-w-2xl space-y-4 text-lg leading-snug text-cream sm:text-xl">
          <p>
            This copy of Lorekeep is a static exhibit. Agent accounts, saved files, reading progress and author mode run on
            the archive’s own server — and there isn’t one behind this page.
          </p>
          <p className="text-bone">Every file, universe and classification still opens here exactly as normal. Nothing is lost by reading on.</p>
        </Reveal>
        <Reveal immediate delay={0.9} className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#/characters" className="btn btn-solid">
            Open the files <ArrowRight aria-hidden="true" size={16} className="nudge" />
          </a>
          <a href="#/" className="btn btn-line bg-void/60">
            Back to the index
          </a>
          <span className="ml-2 hidden sm:block">
            <Stamp delay={1.2} rotate={-6} className="bg-void/80 text-lg text-ember">
              Server offline
            </Stamp>
          </span>
        </Reveal>
      </Shell>
    </section>
  )
}

/** A full-page gate: sign in to see this. */
export function SignInRequired({ next, title, text }: { next: string; title: string[]; text: string }) {
  const href = `#/login?next=${encodeURIComponent(next)}`
  return (
    <section className="relative flex min-h-[clamp(36rem,90dvh,52rem)] items-center overflow-hidden pt-14 sm:pt-16" aria-labelledby="gate-title">
      <div aria-hidden="true" className="hatch absolute inset-0" />
      <div aria-hidden="true" className="blob-a absolute top-[14%] right-[-10rem] h-[30rem] w-[30rem] animate-drift bg-blood" />
      <Shell className="relative py-12">
        <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
          <span className="label flex items-center gap-2 bg-ember px-2 py-1 text-void">
            <Lock aria-hidden="true" size={12} /> Restricted
          </span>
          <span className="label text-bone">Agents only</span>
        </Reveal>
        <h1 id="gate-title" className="display mt-4 text-[clamp(3.6rem,12vw,9rem)] text-cream">
          <MaskLines delay={0.35} lines={title} />
        </h1>
        <Reveal immediate delay={0.75} className="mt-5 max-w-xl">
          <p className="text-lg leading-snug text-cream sm:text-xl">{text}</p>
        </Reveal>
        <Reveal immediate delay={0.9} className="mt-8 flex flex-wrap gap-3">
          <a href={href} className="btn btn-solid">
            Sign in <ArrowRight aria-hidden="true" size={16} className="nudge" />
          </a>
          <a href={`#/signup?next=${encodeURIComponent(next)}`} className="btn btn-line bg-void/60">
            Open an agent file
          </a>
        </Reveal>
      </Shell>
    </section>
  )
}

/** Readers who open author mode. The server refuses them too; this is just the designed face of it. */
export function ClearanceDenied({ user }: { user: User }) {
  return (
    <section className="relative flex min-h-[clamp(38rem,95dvh,56rem)] items-center overflow-hidden pt-14 sm:pt-16" aria-labelledby="denied-title">
      <div aria-hidden="true" className="hatch absolute inset-0" />
      <div aria-hidden="true" className="blob-b absolute top-[10%] right-[-8rem] h-[32rem] w-[32rem] animate-drift bg-blood" />
      <p aria-hidden="true" className="display outline-type pointer-events-none absolute right-2 -bottom-6 text-[40vw] leading-none opacity-60 select-none lg:right-10 lg:text-[24rem]">
        403
      </p>
      <Shell className="relative py-12">
        <Reveal immediate delay={0.3} from="left" className="flex flex-wrap items-center gap-4">
          <span className="label bg-ember px-2 py-1 text-void">Error 403</span>
          <span className="label text-bone">Author mode · Level 5 required</span>
        </Reveal>
        <h1 id="denied-title" className="display mt-4 text-[clamp(3.6rem,12vw,10rem)] text-cream">
          <MaskLines delay={0.35} lines={['Clearance', 'insufficient']} />
        </h1>
        <Reveal immediate delay={0.75} className="mt-5 max-w-xl">
          <p className="text-lg leading-snug text-cream sm:text-xl">
            Agent <span className="typed text-ember">{user.agentName}</span> holds {user.clearance.label}. Author mode — where
            sealed fields are released — is kept for the Archivist alone.
          </p>
        </Reveal>
        <Reveal immediate delay={0.9} className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#/agent" className="btn btn-solid">
            Back to your agent file <ArrowRight aria-hidden="true" size={16} className="nudge" />
          </a>
          <a href="#/declassified" className="btn btn-line bg-void/60">
            See what has been declassified
          </a>
          <span className="ml-2 hidden sm:block">
            <Stamp delay={1.3} rotate={-7} className="bg-void/80 text-lg text-ember">
              Access denied
            </Stamp>
          </span>
        </Reveal>
      </Shell>
    </section>
  )
}

/* ───────────────────────── Identity ───────────────────────── */

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => [...w][0]?.toUpperCase() ?? '')
    .join('')

/** Decorative barcode drawn from the agent code. */
function Barcode({ code }: { code: string }) {
  const bars = [...code].flatMap((ch) => {
    const n = ch.charCodeAt(0)
    return [1 + (n % 3), 1 + ((n >> 2) % 2), 1 + ((n >> 3) % 3)]
  })
  return (
    <div aria-hidden="true" className="flex h-8 items-stretch gap-[2px]">
      {bars.map((w, i) => (
        <span key={i} className={i % 2 ? 'bg-transparent' : 'bg-void'} style={{ width: w * 2 }} />
      ))}
    </div>
  )
}

/** The agent's identity card. */
export function AgentCard({ user, stampDelay = 0.9 }: { user: User; stampDelay?: number }) {
  const author = user.role === 'author'
  return (
    <div className="paper on-paper cut-notch relative overflow-hidden" role="group" aria-label={`Agent identification card for ${user.agentName}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-dashed border-void/40 px-5 py-3 sm:px-7">
        <p className="label text-blood">Lorekeep · agent identification</p>
        <p className="label text-void/70">Form LK-ID</p>
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-[9rem_1fr] sm:gap-7 sm:p-7">
        <div className="relative flex aspect-[4/5] w-28 items-center justify-center overflow-hidden bg-blood sm:w-auto">
          <div aria-hidden="true" className="hatch-dark absolute inset-0" />
          <span aria-hidden="true" className="display relative text-6xl text-cream sm:text-7xl">
            {initials(user.agentName) || '?'}
          </span>
          <span className="label absolute inset-x-0 bottom-0 bg-void/80 py-1 text-center text-[0.5625rem] text-cream">
            {author ? 'Archivist' : 'Field reader'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="label text-void/70">Agent name</p>
          <p className="display mt-1 text-[clamp(2.4rem,6vw,3.75rem)] break-words">{user.agentName}</p>
          <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="label text-[0.625rem] text-blood">Agent code</dt>
              <dd className="typed mt-0.5 text-xl">{user.agentCode}</dd>
            </div>
            <div>
              <dt className="label text-[0.625rem] text-blood">Clearance</dt>
              <dd className="typed mt-0.5 text-xl">{user.clearance.label}</dd>
            </div>
            <div>
              <dt className="label text-[0.625rem] text-blood">Issued</dt>
              <dd className="typed mt-0.5 text-lg">{formatDate(user.memberSince)}</dd>
            </div>
            <div>
              <dt className="label text-[0.625rem] text-blood">Registered to</dt>
              <dd className="typed mt-0.5 text-lg break-all">{user.email}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-5 px-5 pb-6 sm:px-7">
        <Barcode code={user.agentCode} />
        <Stamp delay={stampDelay} rotate={-8} className={`text-sm sm:text-xl ${author ? 'text-blood' : 'text-void'}`}>
          {author ? 'Level 5 · Archivist' : 'Cleared · Level 1'}
        </Stamp>
      </div>
    </div>
  )
}

/* ───────────────────────── Reader extras ───────────────────────── */

/** Save / unsave a file. Signed out → a sign-in link. No accounts server → nothing. */
export function BookmarkButton({ type, id, path, className = '' }: { type: ItemType; id: string; path: string; className?: string }) {
  const { status, user, isSaved, toggleSaved } = useAccount()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  if (status !== 'online') return null
  if (!user) {
    return (
      <a href={`#/login?next=${encodeURIComponent(path)}`} className={`label inline-flex items-center gap-2 text-bone transition-colors hover:text-ember ${className}`}>
        <Bookmark aria-hidden="true" size={14} /> Sign in to save this file
      </a>
    )
  }
  const saved = isSaved(type, id)
  return (
    <span className={`inline-flex items-center ${className}`}>
      <button
        type="button"
        aria-pressed={saved}
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            const now = await toggleSaved(type, id)
            setMsg(now ? 'Saved to your agent file.' : 'Removed from your saved files.')
          } catch {
            setMsg('Could not update saved files. Try again.')
          } finally {
            setBusy(false)
          }
        }}
        className={`label inline-flex min-h-9 items-center gap-2 border px-3 py-1.5 transition-colors disabled:opacity-60 ${
          saved ? 'border-ember bg-ember text-void hover:bg-cream hover:border-cream' : 'border-cream/35 text-cream hover:border-ember hover:text-ember'
        }`}
      >
        {saved ? <BookmarkCheck aria-hidden="true" size={15} /> : <Bookmark aria-hidden="true" size={15} />}
        {saved ? 'Saved' : 'Save file'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {msg}
      </span>
    </span>
  )
}

/** Small "read" mark for cards. */
export function ReadMark({ className = '' }: { className?: string }) {
  return (
    <motion.span
      className={`label inline-flex items-center gap-1 bg-void/85 px-2 py-1 text-[0.5625rem] text-cream ${className}`}
      initial={{ opacity: 0, scale: 1.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <Check aria-hidden="true" size={11} strokeWidth={3} className="text-ember" /> Read
    </motion.span>
  )
}

/** "N of M" meter in the archive's segmented style. */
export function CountMeter({ done, total, label }: { done: number; total: number; label: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="label text-bone">
          <span className="text-cream">{done}</span> of {total} {label}
        </p>
        <p className="label text-dust">{total ? Math.round((done / total) * 100) : 0}%</p>
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-1">
        {Array.from({ length: total }, (_, k) => (
          <motion.span
            key={k}
            className={`h-2 flex-1 origin-left ${k < done ? 'bg-ember' : 'hatch bg-ash'}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.4, delay: 0.3 + k * 0.04, ease: EASE }}
          />
        ))}
      </div>
    </div>
  )
}
