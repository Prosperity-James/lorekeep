import type { Story } from './types'

export const stories: Story[] = [
  {
    id: 'sure-odds',
    universe: 'haven',
    label: 'Issue #1',
    title: 'Sure Odds',
    altTitle: 'The Social Media Reality',
    status: 'First issue',
    synopsis: [
      'The story follows Madz after a football betting loss leaves him financially frustrated. An unexpected recruitment opportunity introduces him to HAVEN’s experimental Social Reality programme.',
      'At HAVEN’s Maitama facility, he encounters a new technological environment, its personnel and a testing process that takes an unexpected turn.',
      'What begins as an opportunity to earn money becomes an encounter with something considerably more complicated.',
    ],
    ledger: [
      { label: 'Stake placed', value: '₦200,000' },
      { label: 'Possible return', value: '₦500,000' },
      { label: 'Result at full time', value: 'No goal' },
      { label: 'HAVEN offer', value: '₦200,000 per session' },
      { label: 'Condition', value: 'Non-disclosure agreement' },
      { label: 'Test site', value: 'HAVEN’s Maitama facility' },
      { label: 'What the test becomes', value: null },
    ],
    cast: [
      { id: 'madz', note: 'Lead — the story follows him' },
      { id: 'remi', note: 'With Jola, how the offer reaches Madz' },
      { id: 'jola', note: 'With Remi, how the offer reaches Madz' },
    ],
    pages: [
      {
        src: 'art/comic-page-night-office.webp',
        srcSm: 'art/comic-page-night-office-sm.webp',
        alt: 'HAVEN #1, Sure Odds: Madz in his hostel room at night as his football bet ends 0–0',
        caption: 'The bet. Stake 200,000 — return 500,000 — full time, 0–0.',
        ground: 'dark',
      },
      {
        src: 'art/comic-page-in-progress.webp',
        srcSm: 'art/comic-page-in-progress-sm.webp',
        alt: 'HAVEN #1, Sure Odds: a page in progress set at a cybercafe',
        caption: 'Page in progress — the cybercafe.',
        ground: 'dark',
      },
    ],
  },
]
