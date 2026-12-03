import type { Character, Universe } from './types'

// ─────────────────────────────────────────────────────────────
//  Which classified (`null`) fields the author can release from
//  author mode, and in what shape. Shared by the app and by
//  scripts/build-catalog.mjs, which writes the server's whitelist
//  (server/api/catalog.json) from the same function at build time.
//  Keep this file free of runtime imports so Node can load it.
// ─────────────────────────────────────────────────────────────

/**
 * text            → a string
 * list            → string[] (one per line in the editor)
 * firstAppearance → { label }
 * sequence        → { title, steps[] }
 * fixed           → artwork / credits: only editable in src/data, never via the API
 */
export type FieldKind = 'text' | 'list' | 'firstAppearance' | 'sequence' | 'fixed'
export type EntityType = 'character' | 'universe'

interface FieldSpec {
  field: string
  label: string
  kind: FieldKind
}

export const CHARACTER_FIELDS: FieldSpec[] = [
  { field: 'alias', label: 'Alias', kind: 'text' },
  { field: 'legalName', label: 'Legal name', kind: 'text' },
  { field: 'designation', label: 'Designation', kind: 'text' },
  { field: 'occupation', label: 'Occupation', kind: 'text' },
  { field: 'affiliation', label: 'Affiliation', kind: 'text' },
  { field: 'location', label: 'Location', kind: 'text' },
  { field: 'firstAppearance', label: 'First appears', kind: 'firstAppearance' },
  { field: 'appearance', label: 'Appearance', kind: 'list' },
  { field: 'equipment', label: 'Equipment', kind: 'list' },
  { field: 'profile', label: 'Profile', kind: 'list' },
  { field: 'portrait', label: 'Portrait', kind: 'fixed' },
]

export const UNIVERSE_FIELDS: FieldSpec[] = [
  { field: 'subtitle', label: 'Subtitle', kind: 'text' },
  { field: 'direction', label: 'Direction', kind: 'text' },
  { field: 'sequence', label: 'Incident record', kind: 'sequence' },
  { field: 'credit', label: 'Credit', kind: 'fixed' },
  { field: 'logo', label: 'Logo', kind: 'fixed' },
]

export interface ClassifiedField {
  entityType: EntityType
  entityId: string
  /** Display name of the file, e.g. "Remi" or "HAVEN" */
  entityName: string
  /** Shelf mark, e.g. LK-HVN-002 */
  fileNo: string
  field: string
  label: string
  kind: FieldKind
}

/** Every field that is `null` in the source data, in shelf order. */
export function classifiedFields(characters: Character[], universes: Universe[]): ClassifiedField[] {
  const out: ClassifiedField[] = []
  for (const c of characters) {
    const rec = c as unknown as Record<string, unknown>
    for (const f of CHARACTER_FIELDS) {
      if (rec[f.field] === null) {
        out.push({ entityType: 'character', entityId: c.id, entityName: c.name, fileNo: c.fileNo, ...f })
      }
    }
  }
  for (const u of universes) {
    const rec = u as unknown as Record<string, unknown>
    for (const f of UNIVERSE_FIELDS) {
      if (rec[f.field] === null) {
        out.push({ entityType: 'universe', entityId: u.id, entityName: u.title, fileNo: u.code, ...f })
      }
    }
  }
  return out
}
