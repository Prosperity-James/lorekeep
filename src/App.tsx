import { MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Curtain } from './components/Curtain'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { getCharacter, getStory, universes } from './data'
import { useHashRoute, type Route } from './hooks/useHashRoute'
import { AccountProvider, useAccount } from './lib/account'
import { archiveRoute } from './lib/items'
import { Abilities } from './views/Abilities'
import { Agent } from './views/Agent'
import { Author } from './views/Author'
import { CharacterDetail } from './views/CharacterDetail'
import { Characters } from './views/Characters'
import { Declassified } from './views/Declassified'
import { Home } from './views/Home'
import { Login } from './views/Login'
import { NotFound } from './views/NotFound'
import { Signup } from './views/Signup'
import { Story } from './views/Story'
import { UniverseDetail, Universes } from './views/Universes'

function resolve(route: Route, setQuery: (q: Record<string, string>) => void): { view: ReactNode; label: string } {
  const [a, b, ...rest] = route.segments
  if (rest.length === 0) {
    if (!a) return { view: <Home />, label: 'Lorekeep' }
    if (a === 'characters' && !b) return { view: <Characters route={route} setQuery={setQuery} />, label: 'Character files' }
    if (a === 'universes' && !b) return { view: <Universes />, label: 'Universes' }
    if (a === 'abilities' && !b) return { view: <Abilities route={route} setQuery={setQuery} />, label: 'Classification' }
    if (a === 'login' && !b) return { view: <Login route={route} />, label: 'Access request' }
    if (a === 'signup' && !b) return { view: <Signup route={route} />, label: 'New agent' }
    if (a === 'agent' && !b) return { view: <Agent />, label: 'Agent file' }
    if (a === 'author' && !b) return { view: <Author />, label: 'Author mode' }
    if (a === 'declassified' && !b) return { view: <Declassified />, label: 'Declassified' }
    if (a === 'character' && b) {
      const c = getCharacter(b)
      return c
        ? { view: <CharacterDetail c={c} />, label: c.fileNo }
        : { view: <NotFound path={route.path} kind="character" />, label: 'No record' }
    }
    if (a === 'universe' && b) {
      const u = universes.find((x) => x.id === b)
      return u
        ? { view: <UniverseDetail u={u} />, label: u.code }
        : { view: <NotFound path={route.path} kind="universe" />, label: 'No record' }
    }
    if (a === 'story' && b) {
      const s = getStory(b)
      return s ? { view: <Story s={s} />, label: s.label } : { view: <NotFound path={route.path} kind="story" />, label: 'No record' }
    }
  }
  return { view: <NotFound path={route.path} />, label: 'No record' }
}

function Archive() {
  const { route, setQuery } = useHashRoute()
  const { view, label } = resolve(route, setQuery)
  const { user, dataVersion, markRead, saveProgress } = useAccount()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  // New view: back to the top, and move focus to the content for keyboard / screen-reader users
  useEffect(() => {
    window.scrollTo(0, 0)
    if (first.current) {
      first.current = false
      return
    }
    main.current?.focus({ preventScroll: true })
  }, [route.path])

  // Signed in: log the file as read and remember where the reader is.
  useEffect(() => {
    if (!user) return
    const { item, remember } = archiveRoute(route.path)
    if (item) markRead(item.type, item.id)
    if (remember) saveProgress(route.path)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.path, user?.agentCode])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          main.current?.focus()
        }}
        className="label fixed top-2 left-2 z-[90] -translate-y-20 bg-ember px-4 py-3 text-void focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header section={route.segments[0] ?? ''} path={route.path} />
      <Curtain key={`curtain:${route.path}`} label={label} />
      <motion.main
        // Re-mounts when author overrides change the data, so every view re-reads it
        // (author mode reads the overrides itself and keeps its state while editing)
        key={route.path === '/author' ? route.path : `${route.path}#${dataVersion}`}
        ref={main}
        id="main"
        tabIndex={-1}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, delay: 0.22 }}
      >
        {view}
      </motion.main>
      <Footer />
      <div aria-hidden="true" className="grain" />
    </MotionConfig>
  )
}

export default function App() {
  return (
    <AccountProvider>
      <Archive />
    </AccountProvider>
  )
}
