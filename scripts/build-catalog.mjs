// Writes server/api/catalog.json from src/data — the API's whitelist of
// real item ids (for bookmarks / reads) and of classified fields the author
// may declassify (for overrides). Runs before every build (see package.json).
// Needs Node 23.6+ (loads the TypeScript data files with built-in type stripping).

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { characters } from '../src/data/characters.ts'
import { classifiedFields } from '../src/data/classifiable.ts'
import { stories } from '../src/data/stories.ts'
import { universes } from '../src/data/universes.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'server/api/catalog.json')

const fields = { character: {}, universe: {} }
for (const f of classifiedFields(characters, universes)) {
  if (f.kind === 'fixed') continue
  ;(fields[f.entityType][f.entityId] ??= {})[f.field] = f.kind
}

const catalog = {
  generated: 'by scripts/build-catalog.mjs from src/data — do not edit by hand',
  items: {
    character: characters.map((c) => c.id),
    universe: universes.map((u) => u.id),
    story: stories.map((s) => s.id),
  },
  fields,
}

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(catalog, null, 2) + '\n')
const n = Object.values(fields).reduce((a, byId) => a + Object.values(byId).reduce((b, f) => b + Object.keys(f).length, 0), 0)
console.log(`catalog.json: ${catalog.items.character.length} characters, ${catalog.items.universe.length} universes, ${catalog.items.story.length} stories, ${n} declassifiable fields`)
