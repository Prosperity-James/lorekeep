// ─────────────────────────────────────────────────────────────
//  Tiny client for the PHP accounts API (server/api).
//  Calls are relative (`api/…`), so they work under /lorekeep/ on
//  XAMPP, on cPanel, and through the Vite dev proxy.
//  If there is no API (static copy, file server, network down, or
//  a response that isn't our JSON) every call throws OfflineError,
//  and the archive carries on without accounts.
// ─────────────────────────────────────────────────────────────

const BASE = 'api/'
const TIMEOUT_MS = 8000

/** No accounts server here (or it can't be reached). */
export class OfflineError extends Error {
  constructor() {
    super('Accounts are offline here')
    this.name = 'OfflineError'
  }
}

/** The server answered, and said no. */
export class ApiError extends Error {
  status: number
  code: string
  fields: Record<string, string>
  data: Record<string, unknown>
  constructor(status: number, data: Record<string, unknown>) {
    super(typeof data.message === 'string' ? data.message : 'Request failed')
    this.name = 'ApiError'
    this.status = status
    this.code = typeof data.error === 'string' ? data.error : 'error'
    this.fields = (data.fields && typeof data.fields === 'object' ? data.fields : {}) as Record<string, string>
    this.data = data
  }
}

let csrf = ''
export const setCsrf = (token: string) => {
  csrf = token
}

interface Options {
  method?: 'GET' | 'POST'
  body?: unknown
  /** internal: already retried after refreshing the CSRF token */
  retried?: boolean
}

export async function api<T = Record<string, unknown>>(path: string, { method = 'GET', body, retried = false }: Options = {}): Promise<T> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(method !== 'GET' ? { 'X-CSRF-Token': csrf } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new OfflineError()
  } finally {
    window.clearTimeout(timer)
  }

  // Anything that isn't our JSON (an HTML fallback page, a 404 from a static host…) = no API here.
  if (!(res.headers.get('content-type') ?? '').includes('application/json')) throw new OfflineError()
  let data: Record<string, unknown>
  try {
    data = (await res.json()) as Record<string, unknown>
  } catch {
    throw new OfflineError()
  }
  if (!data || typeof data !== 'object' || typeof data.ok !== 'boolean') throw new OfflineError()

  if (typeof data.csrf === 'string') csrf = data.csrf

  if (!res.ok || !data.ok) {
    const err = new ApiError(res.status, data)
    // Token went stale (e.g. the session idled out): fetch a fresh one and try once more.
    if (err.code === 'csrf' && !retried && method !== 'GET') {
      await api('session.php')
      return api<T>(path, { method, body, retried: true })
    }
    throw err
  }
  return data as T
}
