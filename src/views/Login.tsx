import { ArrowRight, LogIn } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AccessLayout, FormAlert, OfflineNotice, PasswordField, TextField } from '../components/Account'
import { ApiError, OfflineError } from '../lib/api'
import { useAccount } from '../lib/account'
import type { Route } from '../hooks/useHashRoute'
import { usePageMeta } from '../hooks/usePageMeta'

/** Only same-app hash paths are allowed as a post-login destination. */
export function safeNext(raw: string | null, fallback = '/agent'): string {
  if (!raw) return fallback
  return /^\/[A-Za-z0-9/_\-?=&%.]*$/.test(raw) && !raw.startsWith('//') && !/^\/(login|signup)\b/.test(raw) ? raw : fallback
}

function minutes(sec: number) {
  const m = Math.ceil(sec / 60)
  return m <= 1 ? 'about a minute' : `${m} minutes`
}

export function Login({ route }: { route: Route }) {
  usePageMeta('Sign in')
  const { status, user, expired, login } = useAccount()
  const next = safeNext(route.query.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [alert, setAlert] = useState('')
  const [busy, setBusy] = useState(false)
  const alertRef = useRef<HTMLDivElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  // Already signed in? Go where they were headed.
  useEffect(() => {
    if (status === 'online' && user && !busy) window.location.hash = '#' + next
  }, [status, user, next, busy])

  if (status === 'offline') return <OfflineNotice />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof errors = {}
    if (!email.trim()) errs.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'That doesn’t look like an email address.'
    if (!password) errs.password = 'Enter your password.'
    setErrors(errs)
    setAlert('')
    if (Object.keys(errs).length) {
      const form = emailRef.current?.form
      requestAnimationFrame(() => form?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setBusy(true)
    try {
      await login(email.trim(), password)
      window.location.hash = '#' + next
    } catch (err) {
      setPassword('')
      if (err instanceof OfflineError) setAlert('The archive server can’t be reached right now. Try again in a moment.')
      else if (err instanceof ApiError && err.code === 'throttled') {
        const wait = Number(err.data.retryAfter) || 900
        setAlert(`Too many failed attempts. Sign-in is locked for this email for ${minutes(wait)}.`)
      } else if (err instanceof ApiError && err.code === 'bad_credentials') {
        const left = Number(err.data.attemptsLeft)
        setAlert(`Email or password is incorrect.${left >= 0 && left <= 2 ? ` ${left === 0 ? 'The next failure locks sign-in for 15 minutes.' : `${left} attempt${left === 1 ? '' : 's'} left before a 15-minute lock.`}` : ''}`)
      } else setAlert(err instanceof Error ? err.message : 'Sign-in failed.')
      setBusy(false)
      requestAnimationFrame(() => alertRef.current?.focus())
    }
  }

  return (
    <AccessLayout
      index="Access 01"
      kicker="Agent sign-in"
      title={['Sign', 'in']}
      formNo="Form LK-ACC-01"
      formTitle="Access request"
      intro={
        <p>
          Show your credentials to open your agent file — saved files, read marks and the place you left off.
        </p>
      }
      aside={
        <div className="border-l-2 border-ember pl-4">
          <p className="label text-dust">New to the archive?</p>
          <a href={`#/signup${next !== '/agent' ? `?next=${encodeURIComponent(next)}` : ''}`} className="link-u display mt-2 inline-block text-3xl text-cream">
            Open an agent file
          </a>
        </div>
      }
    >
      {status === 'loading' ? (
        <p className="typed text-bone" role="status">
          Contacting the archive…
        </p>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-6">
          <div ref={alertRef} tabIndex={-1} className={alert || expired ? 'outline-none' : 'mb-0! outline-none'}>
            {expired && !alert && <FormAlert tone="info">Your session idled out, so you were signed out. Sign in again to carry on.</FormAlert>}
            <FormAlert>{alert}</FormAlert>
          </div>
          <TextField
            ref={emailRef}
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            inputMode="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            required
          />
          <PasswordField
            label="Password"
            name="password"
            autoComplete="current-password"
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            required
          />
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button type="submit" className="btn btn-solid" disabled={busy}>
              <LogIn aria-hidden="true" size={16} />
              {busy ? 'Checking credentials…' : 'Sign in'}
            </button>
            <a href={`#/signup${next !== '/agent' ? `?next=${encodeURIComponent(next)}` : ''}`} className="label inline-flex items-center gap-2 text-cream hover:text-ember">
              Create an account <ArrowRight aria-hidden="true" size={14} />
            </a>
          </div>
          <p className="typed border-t border-dashed border-cream/20 pt-5 text-sm leading-relaxed text-bone">
            Forgot your password? There is no email reset in this archive — contact the archivist and they will reissue your
            access by hand.
          </p>
        </form>
      )}
    </AccessLayout>
  )
}
