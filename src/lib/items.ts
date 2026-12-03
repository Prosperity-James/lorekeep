import { characters, getCharacter, getStory, getUniverse, stories, universes, type UniverseId } from '../data'
import type { ItemType } from './account'

export interface ItemInfo {
  type: ItemType
  id: string
  title: string
  fileNo: string
  href: string
  kind: string
}

/** Resolves a saved / read reference against the real data. Unknown ids → undefined. */
export function itemInfo(type: ItemType, id: string): ItemInfo | undefined {
  if (type === 'character') {
    const c = getCharacter(id)
    return c && { type, id, title: c.name, fileNo: c.fileNo, href: `#/character/${c.id}`, kind: 'Character file' }
  }
  if (type === 'universe') {
    const u = universes.find((x) => x.id === id)
    return u && { type, id, title: u.title, fileNo: u.code, href: `#/universe/${u.id}`, kind: 'Universe file' }
  }
  const s = getStory(id)
  return s && { type, id, title: `${s.title}`, fileNo: `${getUniverse(s.universe).code} ${s.label}`, href: `#/story/${s.id}`, kind: 'Story entry' }
}

/** Totals counted from the data, never typed in. */
export const TOTALS: Record<ItemType, number> = {
  character: characters.length,
  universe: universes.length,
  story: stories.length,
}

/** Routes that count as "reading the archive" — remembered for "continue where you left off". */
export function archiveRoute(path: string): { item?: { type: ItemType; id: string }; remember: boolean } {
  const [a, b, ...rest] = path.split('/').filter(Boolean)
  if (rest.length) return { remember: false }
  if ((a === 'characters' || a === 'universes' || a === 'abilities' || a === 'declassified') && !b) return { remember: true }
  if (a === 'character' && b && getCharacter(b)) return { remember: true, item: { type: 'character', id: b } }
  if (a === 'universe' && b && universes.some((u) => u.id === (b as UniverseId))) return { remember: true, item: { type: 'universe', id: b } }
  if (a === 'story' && b && getStory(b)) return { remember: true, item: { type: 'story', id: b } }
  return { remember: false }
}

/** Human label for a remembered route. */
export function routeLabel(path: string): { title: string; fileNo: string } | null {
  const { item, remember } = archiveRoute(path)
  if (!remember) return null
  if (item) {
    const info = itemInfo(item.type, item.id)
    return info ? { title: info.title, fileNo: info.fileNo } : null
  }
  const [a] = path.split('/').filter(Boolean)
  const names: Record<string, { title: string; fileNo: string }> = {
    characters: { title: 'Character files', fileNo: 'Index 001' },
    universes: { title: 'Universes', fileNo: 'Index 002' },
    abilities: { title: 'Ability classification', fileNo: 'Index 003' },
    declassified: { title: 'Recently declassified', fileNo: 'Log' },
  }
  return names[a] ?? null
}

export function formatDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}
