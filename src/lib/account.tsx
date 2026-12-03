import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { applyOverrides, type Override } from '../data/overrides'
import { api, ApiError, OfflineError, setCsrf } from './api'

// ─────────────────────────────────────────────────────────────
//  Account state for the whole app: who is signed in, their saved
//  files, read marks and last route, plus the public overrides.
//  status 'offline' = there is no accounts API here; the archive
//  then behaves exactly as it did before accounts existed.
// ─────────────────────────────────────────────────────────────

export type ItemType = 'character' | 'universe' | 'story'
export type Role = 'reader' | 'author'

export interface User {
  agentName: string
  agentCode: string
  email: string
  role: Role
  clearance: { level: number; title: string; label: string }
  memberSince: string
  lastLoginAt: string | null
}
export interface Bookmark {
  itemType: ItemType
  itemId: string
  savedAt: string
}
export interface ReadMark {
  itemType: ItemType
  itemId: string
  firstReadAt: string
  lastReadAt: string
}
export interface Progress {
  route: string
  updatedAt: string
}

interface SessionResponse {
  csrf: string
  user: User | null
  expired: boolean
  bookmarks: Bookmark[]
  reads: ReadMark[]
  progress: Progress | null
}

export type Status = 'loading' | 'online' | 'offline'

interface AccountValue {
  status: Status
  user: User | null
  /** The last sign-in idled out on the server */
  expired: boolean
  bookmarks: Bookmark[]
  reads: ReadMark[]
  progress: Progress | null
  overrides: Override[]
  /** Bumped whenever overrides change the shared data */
  dataVersion: number
  refresh: () => Promise<void>
  login: (email: string, password: string) => Promise<User>
  register: (input: { agentName: string; email: string; password: string; authorKey?: string }) => Promise<User>
  logout: () => Promise<void>
  isSaved: (t: ItemType, id: string) => boolean
  toggleSaved: (t: ItemType, id: string) => Promise<boolean>
  hasRead: (t: ItemType, id: string) => boolean
  markRead: (t: ItemType, id: string) => void
  saveProgress: (route: string) => void
  setOverrides: (list: Override[]) => void
}

const Ctx = createContext<AccountValue | null>(null)

export function useAccount(): AccountValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAccount outside <AccountProvider>')
  return v
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [expired, setExpired] = useState(false)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [reads, setReads] = useState<ReadMark[]>([])
  const [progress, setProgress] = useState<Progress | null>(null)
  const [overrides, setOverridesState] = useState<Override[]>([])
  const [dataVersion, setDataVersion] = useState(0)
  const lastProgress = useRef('')

  const take = useCallback((s: SessionResponse) => {
    setCsrf(s.csrf)
    setUser(s.user)
    setExpired(Boolean(s.expired))
    setBookmarks(s.user ? s.bookmarks : [])
    setReads(s.user ? s.reads : [])
    setProgress(s.user ? s.progress : null)
    lastProgress.current = s.progress?.route ?? ''
    setStatus('online')
  }, [])

  const refresh = useCallback(async () => {
    try {
      take(await api<SessionResponse>('session.php'))
    } catch (e) {
      if (e instanceof OfflineError) setStatus('offline')
      else setStatus('online')
    }
  }, [take])

  const setOverrides = useCallback((list: Override[]) => {
    applyOverrides(list)
    setOverridesState(list)
    setDataVersion((v) => v + 1)
  }, [])

  // First load: session + public overrides, in parallel
  useEffect(() => {
    void refresh()
    api<{ overrides: Override[] }>('overrides.php')
      .then((r) => {
        if (Array.isArray(r.overrides) && r.overrides.length > 0) setOverrides(r.overrides)
      })
      .catch(() => {
        /* offline or failed: the static data stands */
      })
  }, [refresh, setOverrides])

  // A 401 from any call means the session ended on the server: resync.
  const guard = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) void refresh()
      if (e instanceof OfflineError) setStatus('offline')
    },
    [refresh],
  )

  const login = useCallback(
    async (email: string, password: string) => {
      await api('login.php', { method: 'POST', body: { email, password } })
      const s = await api<SessionResponse>('session.php')
      take(s)
      return s.user!
    },
    [take],
  )

  const register = useCallback(
    async (input: { agentName: string; email: string; password: string; authorKey?: string }) => {
      await api('register.php', { method: 'POST', body: input })
      const s = await api<SessionResponse>('session.php')
      take(s)
      return s.user!
    },
    [take],
  )

  const logout = useCallback(async () => {
    try {
      await api('logout.php', { method: 'POST', body: {} })
    } finally {
      setUser(null)
      setBookmarks([])
      setReads([])
      setProgress(null)
      await refresh()
    }
  }, [refresh])

  const savedSet = useMemo(() => new Set(bookmarks.map((b) => `${b.itemType}:${b.itemId}`)), [bookmarks])
  const readSet = useMemo(() => new Set(reads.map((r) => `${r.itemType}:${r.itemId}`)), [reads])

  const isSaved = useCallback((t: ItemType, id: string) => savedSet.has(`${t}:${id}`), [savedSet])
  const hasRead = useCallback((t: ItemType, id: string) => readSet.has(`${t}:${id}`), [readSet])

  const toggleSaved = useCallback(
    async (t: ItemType, id: string) => {
      const saved = !savedSet.has(`${t}:${id}`)
      try {
        const r = await api<{ bookmarks: Bookmark[] }>('bookmarks.php', { method: 'POST', body: { itemType: t, itemId: id, saved } })
        setBookmarks(r.bookmarks)
        return saved
      } catch (e) {
        guard(e)
        throw e
      }
    },
    [savedSet, guard],
  )

  const markRead = useCallback(
    (t: ItemType, id: string) => {
      if (!user) return
      const now = new Date().toISOString()
      setReads((prev) => {
        const rest = prev.filter((r) => !(r.itemType === t && r.itemId === id))
        const old = prev.find((r) => r.itemType === t && r.itemId === id)
        return [{ itemType: t, itemId: id, firstReadAt: old?.firstReadAt ?? now, lastReadAt: now }, ...rest]
      })
      api('reads.php', { method: 'POST', body: { itemType: t, itemId: id } }).catch(guard)
    },
    [user, guard],
  )

  const saveProgress = useCallback(
    (route: string) => {
      if (!user || lastProgress.current === route) return
      lastProgress.current = route
      setProgress({ route, updatedAt: new Date().toISOString() })
      api('progress.php', { method: 'POST', body: { route } }).catch(guard)
    },
    [user, guard],
  )

  const value: AccountValue = {
    status,
    user,
    expired,
    bookmarks,
    reads,
    progress,
    overrides,
    dataVersion,
    refresh,
    login,
    register,
    logout,
    isSaved,
    toggleSaved,
    hasRead,
    markRead,
    saveProgress,
    setOverrides,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
