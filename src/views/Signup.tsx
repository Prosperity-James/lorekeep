import { ArrowRight, UserPlus } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AccessLayout, AgentCard, FormAlert, OfflineNotice, PasswordField, StrengthMeter, TextField } from '../components/Account'
import { Shell } from '../components/Bits'
import { MaskLines, Reveal } from '../components/Reveal'
import { ApiError, OfflineError } from '../lib/api'
import { useAccount, type User } from '../lib/account'
import type { Route } from '../hooks/useHashRoute'
import { usePageMeta } from '../hooks/usePageMeta'
import { safeNext } from './Login'

type Key = 'agentName' | 'email' | 'password' | 'confirm' | 'authorKey'
type Values = Record<Key, string>

function validate(v: Values, needKey: boolean): Partial<Record<Key, string>> {
  const e: Partial<Record<Key, string>> = {}
  const name = v.agentName.trim()
  if (name.length < 2 || name.length > 40) e.agentName = 'Agent name must be 2–40 characters.'
  else if (!/^[\p{L}\p{N}][\p{L}\p{N} .'_-]*$/u.test(name)) e.agentName = 'Use letters, numbers, spaces, dots, hyphens, apostrophes or underscores.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()) || v.email.trim().length > 254) e.email = 'Enter a valid email address.'
  if (v.password.length < 10) e.password = 'At least 10 characters.'
  else if (new TextEncoder().encode(v.password).length > 72) e.password = 'At most 72 characters.'
  if (!v.confirm) e.confirm = 'Type the password again.'
  else if (v.confirm !== v.password) e.confirm = 'The two passwords don’t match.'
  if (needKey && !v.authorKey.trim()) e.authorKey = 'Archivist key required for this email.'
  return e
}

const REDIRECT_SECONDS = 8

/** Shown after sign-up: the new agent card, then on to where they were going. */
function Issued({ user, next }: { user: User; next: string }) {
  const [left, setLeft] = useState(REDIRECT_SECONDS)
  const [held, setHeld] = useState(false)
  const head = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    head.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    if (held) return
    if (left <= 0) {
      window.location.hash = '#' + next
      return
    }
    const t = window.setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => window.clearTimeout(t)
  }, [left, held, next])

  return (
    <section className="relative overflow-hidden pt-14 sm:pt-16" aria-labelledby="issued-title">
      <div aria-hidden="true" className="rule-dots absolute inset-0 opacity-30" />
      <div aria-hidden="true" className="blob-c absolute -top-20 -right-40 h-[32rem] w-[32rem] animate-drift bg-blood-deep" />
      <Shell className="relative grid gap-10 pt-8 pb-16 sm:pt-12 lg:grid-cols-12 lg:items-center lg:pb-24">
        <div className="min-w-0 lg:col-span-5">
          <Reveal immediate delay={0.2} from="left" className="flex flex-wrap items-center gap-4">
            <span className="label bg-ember px-2 py-1 text-void">File opened</span>
            <span className="label text-bone">{user.agentCode}</span>
          </Reveal>
          <h1 id="issued-title" ref={head} tabIndex={-1} className="display mt-4 text-[clamp(3.6rem,12vw,8rem)] text-cream outline-none">
            <MaskLines delay={0.25} lines={['Welcome,', 'agent']} />
          </h1>
          <Reveal immediate delay={0.6} className="mt-5 max-w-md space-y-3 text-lg leading-snug text-cream">
            <p>Your agent file is open and you are signed in. Keep your credentials safe — there is no email reset.</p>
            <p className="text-bone" role="status" aria-live="polite" aria-atomic="true">
              {held ? 'Redirect paused.' : `Taking you on in ${left} second${left === 1 ? '' : 's'}…`}
            </p>
          </Reveal>
          <Reveal immediate delay={0.75} className="mt-7 flex flex-wrap gap-3">
            <a href={'#' + next} className="btn btn-solid">
              Continue <ArrowRight aria-hidden="true" size={16} className="nudge" />
            </a>
            {!held && (
              <button type="button" onClick={() => setHeld(true)} className="btn btn-line">
                Stay on this card
              </button>
            )}
          </Reveal>
        </div>
        <Reveal immediate delay={0.35} className="min-w-0 lg:col-span-7">
          <AgentCard user={user} stampDelay={1.1} />
        </Reveal>
      </Shell>
    </section>
  )
}

export function Signup({ route }: { route: Route }) {
  usePageMeta('Open an agent file')
  const { status, user, register } = useAccount()
  const next = safeNext(route.query.get('next'), '/agent')
  const [values, setValues] = useState<Values>({ agentName: '', email: '', password: '', confirm: '', authorKey: '' })
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({})
  const [server, setServer] = useState<Partial<Record<Key, string>>>({})
  const [needKey, setNeedKey] = useState(false)
  const [alert, setAlert] = useState('')
  const [busy, setBusy] = useState(false)
  const [issued, setIssued] = useState<User | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const alertRef = useRef<HTMLDivElement>(null)

  const local = validate(values, needKey)
  const errorFor = (k: Key) => server[k] ?? (touched[k] ? local[k] : undefined)

  // Signed-in visitors don't need this page (unless we just issued their card).
  useEffect(() => {
    if (status === 'online' && user && !issued && !busy) window.location.hash = '#/agent'
  }, [status, user, issued, busy])

  if (issued) return <Issued user={issued} next={next} />
  if (status === 'offline') return <OfflineNotice />

  const set = (k: Key) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (server[k]) setServer((s) => ({ ...s, [k]: undefined }))
  }
  const blur = (k: Key) => () => setTouched((t) => ({ ...t, [k]: true }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ agentName: true, email: true, password: true, confirm: true, authorKey: true })
    setAlert('')
    if (Object.keys(local).length) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setBusy(true)
    try {
      const u = await register({
        agentName: values.agentName.trim(),
        email: values.email.trim(),
        password: values.password,
        ...(needKey ? { authorKey: values.authorKey.trim() } : {}),
      })
      setIssued(u)
    } catch (err) {
      setBusy(false)
      if (err instanceof OfflineError) setAlert('The archive server can’t be reached right now. Try again in a moment.')
      else if (err instanceof ApiError) {
        if (err.code === 'archivist_key_required') setNeedKey(true)
        setServer(err.fields as Partial<Record<Key, string>>)
        setAlert(err.message)
      } else setAlert('Sign-up failed. Try again.')
      requestAnimationFrame(() => {
        const bad = formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
        if (bad) bad.focus()
        else alertRef.current?.focus()
      })
    }
  }

  return (
    <AccessLayout
      index="Access 02"
      kicker="New agent"
      title={['Open an', 'agent file']}
      formNo="Form LK-ACC-02"
      formTitle="Agent registration"
      intro={<p>Register to save files, mark what you’ve read and pick up where you left off. Your agent code is issued on the spot.</p>}
      aside={
        <div className="border-l-2 border-ember pl-4">
          <p className="label text-dust">Already an agent?</p>
          <a href={`#/login${next !== '/agent' ? `?next=${encodeURIComponent(next)}` : ''}`} className="link-u display mt-2 inline-block text-3xl text-cream">
            Sign in instead
          </a>
        </div>
      }
    >
      {status === 'loading' ? (
        <p className="typed text-bone" role="status">
          Contacting the archive…
        </p>
      ) : (
        <form ref={formRef} noValidate onSubmit={submit} className="space-y-6">
          <div ref={alertRef} tabIndex={-1} className={alert ? 'outline-none' : 'mb-0! outline-none'}>
            <FormAlert>{alert}</FormAlert>
          </div>
          <TextField
            label="Agent name"
            name="agentName"
            autoComplete="nickname"
            maxLength={40}
            value={values.agentName}
            onChange={set('agentName')}
            onBlur={blur('agentName')}
            error={errorFor('agentName')}
            hint="Shown on your agent card. 2–40 characters."
            required
          />
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            value={values.email}
            onChange={set('email')}
            onBlur={blur('email')}
            error={errorFor('email')}
            required
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <PasswordField
                label="Password"
                name="new-password"
                autoComplete="new-password"
                maxLength={72}
                value={values.password}
                onChange={set('password')}
                onBlur={blur('password')}
                error={errorFor('password')}
                required
              />
              <StrengthMeter password={values.password} />
            </div>
            <PasswordField
              label="Confirm password"
              name="confirm-password"
              autoComplete="new-password"
              maxLength={72}
              value={values.confirm}
              onChange={set('confirm')}
              onBlur={blur('confirm')}
              error={errorFor('confirm')}
              required
            />
          </div>
          {needKey && (
            <PasswordField
              label="Archivist key"
              name="authorKey"
              autoComplete="off"
              maxLength={200}
              value={values.authorKey}
              onChange={set('authorKey')}
              onBlur={blur('authorKey')}
              error={errorFor('authorKey')}
              hint="This email is reserved for the archive’s author. Enter the key from the server’s configuration."
              required
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button type="submit" className="btn btn-solid" disabled={busy}>
              <UserPlus aria-hidden="true" size={16} />
              {busy ? 'Issuing your card…' : 'Open my agent file'}
            </button>
            <a href={`#/login${next !== '/agent' ? `?next=${encodeURIComponent(next)}` : ''}`} className="label inline-flex items-center gap-2 text-cream hover:text-ember">
              I have an account <ArrowRight aria-hidden="true" size={14} />
            </a>
          </div>
          <p className="typed border-t border-dashed border-cream/20 pt-5 text-sm leading-relaxed text-bone">
            Passwords are stored only as a one-way hash. The archive sends no email and shares nothing.
          </p>
        </form>
      )}
    </AccessLayout>
  )
}
