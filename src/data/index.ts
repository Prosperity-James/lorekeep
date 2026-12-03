import { abilities, abilityClasses, designations } from './abilities'
import { characters } from './characters'
import { stories } from './stories'
import type { Character, ClassId, RoleId, UniverseId } from './types'
import { universes } from './universes'

export { abilities, abilityClasses, characters, designations, stories, universes }
export type * from './types'

export const roles: { id: RoleId; name: string }[] = [
  { id: 'lead', name: 'Lead' },
  { id: 'key', name: 'Key character' },
  { id: 'executive', name: 'Executive' },
  { id: 'unassigned', name: 'Role unassigned' },
]

export const getUniverse = (id: UniverseId) => universes.find((u) => u.id === id)!
export const getClass = (id: ClassId) => abilityClasses.find((c) => c.id === id)!
export const getRole = (id: RoleId) => roles.find((r) => r.id === id)!
export const getCharacter = (id: string) => characters.find((c) => c.id === id)
export const getAbility = (id: string) => abilities.find((a) => a.id === id)
export const getStory = (id: string) => stories.find((s) => s.id === id)
export const charactersIn = (id: UniverseId) => characters.filter((c) => c.universe === id)

/** Fields that count towards how complete a file is. */
const tracked: (keyof Character)[] = [
  'alias',
  'legalName',
  'designation',
  'occupation',
  'affiliation',
  'location',
  'firstAppearance',
  'appearance',
  'equipment',
  'profile',
  'portrait',
]

export type Clearance = 'open' | 'partial' | 'sealed'

/** Counted from the data — never typed in by hand. */
export function fileStatus(c: Character): { onFile: number; total: number; clearance: Clearance; label: string } {
  const onFile = tracked.filter((k) => c[k] !== null).length
  const total = tracked.length
  const ratio = onFile / total
  const clearance: Clearance = ratio >= 0.6 ? 'open' : ratio >= 0.3 ? 'partial' : 'sealed'
  const label = clearance === 'open' ? 'Declassified' : clearance === 'partial' ? 'Partially released' : 'Sealed'
  return { onFile, total, clearance, label }
}

/** Everything searchable about a character, lower-cased. */
export function haystack(c: Character): string {
  const parts = [
    c.name,
    c.alias,
    c.legalName,
    c.fileNo,
    c.designation,
    c.occupation,
    c.affiliation,
    c.location,
    getUniverse(c.universe).title,
    getUniverse(c.universe).subtitle,
    getClass(c.classId).name,
    getRole(c.role).name,
    ...c.abilityIds.map((id) => getAbility(id)?.name),
    ...c.confirmed,
    ...(c.appearance ?? []),
    ...(c.equipment ?? []),
  ]
  return parts.filter(Boolean).join(' · ').toLowerCase()
}
