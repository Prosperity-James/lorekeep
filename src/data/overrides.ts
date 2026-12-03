import { characters } from './characters'
import { classifiedFields, type ClassifiedField, type EntityType } from './classifiable'
import { universes } from './universes'

// ─────────────────────────────────────────────────────────────
//  Author-mode overrides, merged over the static data.
//
//  CLASSIFIED is computed once, from the source data as shipped —
//  before any override is applied — so it always lists the fields
//  that are `null` in src/data. Overrides can only ever fill those;
//  a value typed into src/data always wins.
// ─────────────────────────────────────────────────────────────

export const CLASSIFIED: ClassifiedField[] = classifiedFields(characters, universes)

export interface Override {
  entityType: EntityType
  entityId: string
  field: string
  value: unknown
  updatedAt: string
}

const key = (t: string, id: string, f: string) => `${t}:${id}:${f}`
const SPEC = new Map(CLASSIFIED.map((f) => [key(f.entityType, f.entityId, f.field), f]))

export const findClassified = (t: string, id: string, f: string) => SPEC.get(key(t, id, f))

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''
const isList = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(isStr)

/** Shape-check a value for its field kind; returns null if it doesn't fit. */
function shaped(spec: ClassifiedField, v: unknown): unknown {
  switch (spec.kind) {
    case 'text':
      return isStr(v) ? v : null
    case 'list':
      return isList(v) ? v : null
    case 'firstAppearance': {
      const o = v as { label?: unknown } | null
      return o && isStr(o.label) ? { label: o.label } : null
    }
    case 'sequence': {
      const o = v as { title?: unknown; steps?: unknown } | null
      return o && isStr(o.title) && isList(o.steps) ? { title: o.title, steps: o.steps } : null
    }
    default:
      return null
  }
}

function target(t: EntityType, id: string): Record<string, unknown> | undefined {
  const found = t === 'character' ? characters.find((c) => c.id === id) : universes.find((u) => u.id === id)
  return found as unknown as Record<string, unknown> | undefined
}

/**
 * Re-applies the full set of overrides: every classified field is reset to
 * `null`, then valid overrides are written in. Mutates the shared data objects
 * so every view (meters, search, cards) sees the released values.
 */
export function applyOverrides(list: Override[]): void {
  for (const f of CLASSIFIED) {
    const obj = target(f.entityType, f.entityId)
    if (obj) obj[f.field] = null
  }
  for (const o of list) {
    const spec = findClassified(o.entityType, o.entityId, o.field)
    if (!spec || spec.kind === 'fixed') continue
    const value = shaped(spec, o.value)
    const obj = target(o.entityType, o.entityId)
    if (obj && value !== null) obj[o.field] = value
  }
}

/** Plain-text rendering of an override value, for logs and previews. */
export function describeValue(v: unknown): string {
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.join(' · ')
  if (v && typeof v === 'object') {
    const o = v as { label?: string; title?: string; steps?: string[] }
    if (o.label) return o.label
    if (o.title) return `${o.title}: ${(o.steps ?? []).join(' → ')}`
  }
  return ''
}
