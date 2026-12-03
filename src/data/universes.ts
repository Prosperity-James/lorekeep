import type { Universe } from './types'

// Text below is the creator's own write-up of each property.
// `null` fields render as CLASSIFIED until they are filled in.

export const universes: Universe[] = [
  {
    id: 'chronelius',
    credit: null,
    code: 'LK-CHR',
    title: 'Chronelius',
    subtitle: '“Chrono”',
    kind: 'Original character design',
    genre: 'Character development / animation concept',
    logline:
      'An original time-travelling character built around the intersection of futuristic technology, youthful personality and distinctive visual design.',
    overview: [
      'A Black male character with a nerdy-but-cool presence, Chrono combines contemporary streetwear with futuristic elements. His signature appearance features oversized white futuristic clothing, baggy trousers, yellow detailing and a distinctive collection of four to five thick, block-like curly dreadlocks.',
      'His chest carries an hourglass insignia, representing his association with time, while his wrist-mounted time device serves as a defining technological element of his design.',
      'Chrono’s visual identity is intentionally playful without losing its futuristic character. His proportions, expressive silhouette and exaggerated perspective give him the appearance of a character belonging to a fully developed animated universe.',
    ],
    lists: [
      {
        label: 'Signature design elements',
        items: [
          'Four to five thick, block-like curly dreadlocks',
          'White futuristic streetwear',
          'Baggy trousers with yellow accents',
          'Hourglass chest insignia',
          'Wrist-mounted time-travelling device',
          'Distinctive nerdy-but-cool visual personality',
        ],
      },
    ],
    notes: [
      { label: 'Project type', text: 'Original character design' },
      { label: 'Category', text: 'Character development / animation concept' },
      { label: 'Name', text: 'Chronelius, commonly known as Chrono' },
    ],
    sequence: null,
    direction:
      'Chrono is designed as an original character with strong visual recognition potential, suitable for animation, comics, character merchandise and an expandable fictional universe.',
    logo: null,
    cover: {
      src: 'art/chrono-character-sheet.webp',
      srcSm: 'art/chrono-character-sheet-sm.webp',
      alt: 'Chronelius (Chrono) character sheet: full-body pose, close-up, front and back turnaround',
      position: '30% 18%',
      ground: 'paper',
    },
    gallery: [
      {
        src: 'art/chrono-character-sheet.webp',
        srcSm: 'art/chrono-character-sheet-sm.webp',
        alt: 'Chronelius (Chrono) character sheet: full-body pose, close-up, front and back turnaround',
        caption: 'Character sheet',
        ground: 'paper',
      },
      {
        src: 'art/chrono-cover.webp',
        alt: 'Chrono standing with his hands in his pockets, hourglass insignia on his chest',
        caption: 'Full-body pose',
        ground: 'paper',
      },
    ],
    storyIds: [],
  },
  {
    id: 'haven',
    credit: {
      role: 'Story by',
      name: 'Altered Archives',
      logo: { src: 'art/altered-archives-mask.png', width: 469, height: 400 },
      links: [
        { platform: 'TikTok', handle: '@altered.archives1', url: 'https://www.tiktok.com/@altered.archives1' },
        { platform: 'X', handle: '@alteredarchivez', url: 'https://x.com/alteredarchivez' },
      ],
    },
    code: 'LK-HVN',
    title: 'HAVEN',
    subtitle: 'The Social Reality Universe',
    kind: 'Original intellectual property',
    genre: 'Comic / science fiction / psychological thriller',
    logline:
      'An original science-fiction comic universe exploring the increasingly blurred boundaries between digital life and physical reality.',
    overview: [
      'At its centre is a mysterious technology company developing an immersive Social Reality experience that promises something beyond conventional social media. Through experimental virtual and augmented reality technology, users can enter environments where digital experiences become extraordinarily convincing.',
      'But beneath the promise of technological advancement lies a more unsettling question: what happens when the boundary between reality and simulation begins to disappear?',
    ],
    lists: [
      {
        label: 'Core themes',
        items: [
          'Technology and human experience',
          'Digital identity and social reality',
          'Financial vulnerability and opportunity',
          'The consequences of technological experimentation',
          'The increasingly complicated relationship between virtual and physical worlds',
        ],
      },
    ],
    notes: [
      { label: 'Project type', text: 'Original intellectual property' },
      { label: 'Category', text: 'Comic / science fiction / psychological thriller' },
      { label: 'First issue', text: '#1 — Sure Odds. Alternative title: The Social Media Reality' },
    ],
    sequence: null,
    direction:
      'HAVEN is conceived as an expandable comic property with room for character development, technological world-building, suspense and larger interconnected narratives. It is not simply a story about futuristic technology. It is about the people who encounter it and what happens when its promises become difficult to separate from its consequences.',
    logo: { src: 'art/haven-logo.webp', alt: 'HAVEN' },
    cover: {
      src: 'art/comic-page-night-office.webp',
      srcSm: 'art/comic-page-night-office-sm.webp',
      alt: 'HAVEN #1, Sure Odds: Madz in his hostel room at night as his football bet ends 0–0',
      position: '50% 4%',
      ground: 'dark',
    },
    gallery: [
      {
        src: 'art/haven-character-sheet.webp',
        srcSm: 'art/haven-character-sheet-sm.webp',
        alt: 'Madz character sheet for HAVEN: head views, expressions, full-body views and silhouettes',
        caption: 'Madz — character sheet',
        ground: 'paper',
      },
      {
        src: 'art/comic-page-night-office.webp',
        srcSm: 'art/comic-page-night-office-sm.webp',
        alt: 'HAVEN #1, Sure Odds: Madz in his hostel room at night as his football bet ends 0–0',
        caption: 'HAVEN #1 — the bet',
        ground: 'dark',
      },
      {
        src: 'art/comic-page-in-progress.webp',
        srcSm: 'art/comic-page-in-progress-sm.webp',
        alt: 'HAVEN #1, Sure Odds: a page in progress set at a cybercafe',
        caption: 'HAVEN #1 — page in progress, the cybercafe',
        ground: 'dark',
      },
    ],
    storyIds: ['sure-odds'],
  },
  {
    id: 'flamebound',
    credit: null,
    code: 'LK-FLB',
    title: 'Flamebound',
    subtitle: null,
    kind: 'Original story',
    genre: 'Fantasy adventure',
    logline: 'Three brothers. Three flames. One encounter that changes everything.',
    overview: [
      'Flamebound follows three brothers — Max Anderson, Matt Anderson and Mark Anderson — who attend the same school.',
      'During a school field trip to the Museum of Natural History, the brothers encounter a mysterious statue of Oros, the sun god Horus. Curious about the statue, they approach and touch it. This awakens an extraordinary power: the flame of the sun god enters their bodies, granting each brother a different flame.',
      'The three brothers are now bound to powers far beyond their ordinary lives. Their encounter with the statue marks the beginning of their journey as Flamebound.',
      'The statue holds Oros, the Sun God — once radiant, imprisoned beneath the earth by jealous gods, and corrupted by centuries of isolation, decay and dark flame. His corrupted voice now haunts Mark Anderson.',
    ],
    lists: [
      {
        label: 'The three flames',
        items: ['Max Anderson — Soul Flame', 'Matt Anderson — Earth Flame', 'Mark Anderson — Hell Flame'],
      },
    ],
    notes: [
      { label: 'Project type', text: 'Original story' },
      { label: 'Genre', text: 'Fantasy adventure' },
      { label: 'The spark', text: 'A school field trip to the Museum of Natural History' },
    ],
    sequence: {
      title: 'The encounter',
      steps: [
        'Jealous of his beauty and radiance, the gods trap Oros, the Sun God, beneath the earth inside a statue.',
        'Centuries pass. Humans excavate the statue and move it to a museum, unaware of what it holds.',
        'Three brothers who attend the same school go on a field trip to the Museum of Natural History.',
        'They encounter a mysterious statue of Oros, the sun god Horus.',
        'Curious, they approach and touch it.',
        'The flame of the sun god enters their bodies. Each brother receives a different flame.',
      ],
    },
    direction:
      'Core concept for Oros: a fallen Sun God, once admired for his beauty and radiance, imprisoned by jealous gods and transformed by centuries of isolation and dark flame into a terrifying, corrupted being.',
    logo: null,
    cover: {
      src: 'art/flame-and-blade.webp',
      srcSm: 'art/flame-and-blade-sm.webp',
      alt: 'Soul King: Soul Flame and King seen from behind, one with a flaming head and one carrying a giant sword',
      position: '50% 22%',
      ground: 'dark',
    },
    gallery: [
      {
        src: 'art/oros-character-sheet.webp',
        alt: 'Oros character sheet: portrait, side profile and full body, with the author’s notes on his corruption and flame-heart',
        caption: 'Oros — the fallen Sun God',
        ground: 'paper',
      },
      {
        src: 'art/burning-gaze.webp',
        srcSm: 'art/burning-gaze-sm.webp',
        alt: 'Soul Flame: a figure with a head of fire and blank white eyes',
        position: '50% 80%',
        caption: 'Soul Flame',
        ground: 'dark',
      },
      {
        src: 'art/flame-and-blade.webp',
        srcSm: 'art/flame-and-blade-sm.webp',
        alt: 'Soul King: Soul Flame and King seen from behind, one with a flaming head and one carrying a giant sword',
        caption: '“Soul King” — Soul Flame and King',
        ground: 'dark',
      },
    ],
    storyIds: [],
  },
]
