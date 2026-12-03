import type { Ability, AbilityClass } from './types'

// Classification is categorical and derived only from what the
// author has stated. There are deliberately no numeric ratings.

export const abilityClasses: AbilityClass[] = [
  {
    id: 'temporal',
    code: 'CLS-T',
    name: 'Temporal',
    summary: 'Abilities that act on time.',
    criteria: 'Filed here when the subject is stated to travel through time. The one entry on file is device-based.',
  },
  {
    id: 'flame',
    code: 'CLS-F',
    name: 'Flame-bearer',
    summary: 'The Sun God’s flame, and those who carry it.',
    criteria:
      'Filed here when the subject is Oros himself, whose flame-heart is his core essence, or received a flame from his statue. Three flames have been passed on.',
  },
  {
    id: 'technology',
    code: 'CLS-X',
    name: 'Technology',
    summary: 'No powers. The extraordinary element is a technology.',
    criteria:
      'HAVEN is a universe of technology rather than superpowers. Its subjects are filed here; a specific link to the Social Reality technology is only recorded where the author has stated one.',
  },
  {
    id: 'unclassified',
    code: 'CLS-U',
    name: 'Unclassified',
    summary: 'Not enough on file to classify.',
    criteria: 'Held here until the author releases more. Known equipment is recorded, but equipment is not an ability.',
  },
]

export const abilities: Ability[] = [
  {
    id: 'time-travel',
    name: 'Time travel',
    classId: 'temporal',
    universe: 'chronelius',
    description: 'Travel through time. Chronelius is an original time-travelling character.',
    source: 'Device-based — a wrist-mounted time-travelling device.',
    limits: null,
    holders: [{ id: 'chrono', note: 'Wears the wrist-mounted time device' }],
  },
  {
    id: 'flame-heart',
    name: 'Flame-heart',
    classId: 'flame',
    universe: 'flamebound',
    description:
      'A floating green-yellow flame above his head — bright, soft and fluid, almost like animate divine energy. It is not decoration: it is his core essence, his literal flame-heart, and the remaining visible trace of his divinity.',
    source: 'His own divine essence as the Sun God.',
    limits: null,
    holders: [{ id: 'oros', note: 'His core essence' }],
  },
  {
    id: 'soul-flame',
    name: 'Soul Flame',
    classId: 'flame',
    universe: 'flamebound',
    description: null,
    source: 'The flame of the sun god, received on touching the statue of Oros, the sun god Horus.',
    limits: null,
    holders: [{ id: 'max-anderson', note: 'Bearer' }],
  },
  {
    id: 'earth-flame',
    name: 'Earth Flame',
    classId: 'flame',
    universe: 'flamebound',
    description: null,
    source: 'The flame of the sun god, received on touching the statue of Oros, the sun god Horus.',
    limits: null,
    holders: [{ id: 'matt-anderson', note: 'Bearer' }],
  },
  {
    id: 'hell-flame',
    name: 'Hell Flame',
    classId: 'flame',
    universe: 'flamebound',
    description: null,
    source: 'The flame of the sun god, received on touching the statue of Oros, the sun god Horus.',
    limits: null,
    holders: [{ id: 'mark-anderson', note: 'Bearer' }],
  },
  {
    id: 'social-reality',
    name: 'Social Reality',
    classId: 'technology',
    universe: 'haven',
    description:
      'An immersive experience that promises something beyond conventional social media. Users can enter environments where digital experiences become extraordinarily convincing.',
    source: 'Experimental virtual and augmented reality technology, in development by HAVEN.',
    limits: null,
    holders: [
      { id: 'elijah-benson', note: 'CEO of HAVEN, the company developing it' },
      { id: 'madz', note: 'Participant in the first experimental testing sequence' },
    ],
  },
  {
    id: 'giant-sword',
    name: 'Giant sword',
    classId: 'unclassified',
    universe: 'flamebound',
    description: 'Equipment on file, not an ability: King carries a giant sword.',
    source: null,
    limits: null,
    holders: [{ id: 'king', note: 'Carries it' }],
  },
]

/** Named pairings / joint designations the author has established. */
export const designations = [
  {
    id: 'soul-king',
    name: 'Soul King',
    text: 'Soul Flame and King together are known as “Soul King”.',
    members: ['max-anderson', 'king'],
  },
]
