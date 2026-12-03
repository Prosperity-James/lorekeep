// ─────────────────────────────────────────────────────────────
//  LOREKEEP — data model
//
//  The golden rule of this archive: NOTHING IS INVENTED.
//  Any field typed `Field<T>` may be `null`. `null` means
//  "the author has not released this yet" and the interface
//  renders it as a CLASSIFIED / REDACTED element automatically.
//  To declassify a field, replace `null` with the real value.
// ─────────────────────────────────────────────────────────────

/** A value that may still be classified. `null` = not on file yet. */
export type Field<T> = T | null

export type UniverseId = 'chronelius' | 'haven' | 'flamebound'
export type RoleId = 'lead' | 'key' | 'executive' | 'unassigned'
export type ClassId = 'temporal' | 'flame' | 'technology' | 'unclassified'

/** A piece of the creator's artwork. Paths are relative to /public. */
export interface Art {
  src: string
  /** Optional smaller rendition used in cards */
  srcSm?: string
  alt: string
  /** CSS object-position used when the image is cropped into a plate */
  position?: string
  /** Optional zoom for tight crops, e.g. 1.8 */
  zoom?: number
  /** transform-origin for the zoom, e.g. '80% 30%' */
  origin?: string
  /** 'paper' art has a white/cream ground and is printed onto a cream plate */
  ground?: 'paper' | 'dark'
  caption?: string
}

export interface Character {
  /** URL slug: #/character/<id> */
  id: string
  /** Archive shelf mark. Purely a filing label, not lore. */
  fileNo: string
  /** Name shown in headlines */
  name: string
  alias: Field<string>
  legalName: Field<string>
  universe: UniverseId
  role: RoleId
  classId: ClassId
  /** ids from data/abilities.ts */
  abilityIds: string[]
  /** One line describing who this is */
  designation: Field<string>
  occupation: Field<string>
  affiliation: Field<string>
  location: Field<string>
  firstAppearance: Field<{ label: string; href?: string }>
  appearance: Field<string[]>
  equipment: Field<string[]>
  /**
   * Long-form profile paragraphs. Wrap a phrase in [[double brackets]]
   * to cover it with a hover-to-reveal redaction bar.
   */
  profile: Field<string[]>
  /** Short statements the archive can confirm. Always at least one. */
  confirmed: string[]
  /** ids of other characters this file is linked to, with the stated link */
  links: { id: string; note: string }[]
  portrait: Field<Art>
  gallery: Art[]
}

/** A studio or person credited on a property, e.g. who writes the story. */
export interface Credit {
  /** e.g. "Story by" */
  role: string
  name: string
  /** White-on-transparent mask image, tinted to the theme. Path relative to /public. */
  logo?: { src: string; width: number; height: number }
  links: { platform: string; handle: string; url: string }[]
}

export interface Universe {
  id: UniverseId
  /** Who is credited on this property. `null` = no credit on file. */
  credit: Field<Credit>
  code: string
  title: string
  subtitle: Field<string>
  kind: string
  genre: string
  logline: string
  overview: string[]
  /** Themes / signature elements */
  lists: { label: string; items: string[] }[]
  notes: { label: string; text: string }[]
  /** An ordered sequence of established events, if any */
  sequence: Field<{ title: string; steps: string[] }>
  direction: Field<string>
  logo: Field<Art>
  cover: Art
  gallery: Art[]
  storyIds: string[]
}

export interface AbilityClass {
  id: ClassId
  code: string
  name: string
  summary: string
  /** How the archive decides something belongs in this class */
  criteria: string
}

export interface Ability {
  id: string
  name: string
  classId: ClassId
  universe: UniverseId
  description: Field<string>
  /** Where the ability comes from / how it is delivered */
  source: Field<string>
  limits: Field<string>
  holders: { id: string; note: string }[]
}

export interface Story {
  id: string
  universe: UniverseId
  label: string
  title: string
  altTitle: Field<string>
  status: string
  synopsis: string[]
  /** Hard facts established by the issue */
  ledger: { label: string; value: Field<string> }[]
  /** Character ids with the stated part they play */
  cast: { id: string; note: string }[]
  pages: Art[]
}
