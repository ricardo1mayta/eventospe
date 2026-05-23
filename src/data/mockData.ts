import type { Artist, Event, Organizer } from '../types/event'

const image = (palette: string, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${palette.split('|')[0]}"/>
          <stop offset="50%" stop-color="${palette.split('|')[1]}"/>
          <stop offset="100%" stop-color="${palette.split('|')[2]}"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <circle cx="180" cy="120" r="150" fill="rgba(255,255,255,0.12)"/>
      <circle cx="1000" cy="180" r="180" fill="rgba(255,255,255,0.08)"/>
      <circle cx="880" cy="620" r="230" fill="rgba(255,255,255,0.1)"/>
      <text x="72" y="670" fill="white" font-size="84" font-family="Arial, sans-serif" font-weight="700">${label}</text>
    </svg>
  `)}`

export const organizers: Organizer[] = [
  {
    id: 'org-1',
    name: 'Nova Live',
    type: 'Productora',
    imageUrl: image('#9333ea|#3b82f6|#0f172a', 'Nova Live'),
  },
  {
    id: 'org-2',
    name: 'Pulse Conference',
    type: 'Organizador',
    imageUrl: image('#8b5cf6|#2563eb|#111827', 'Pulse'),
  },
  {
    id: 'org-3',
    name: 'Andes Sessions',
    type: 'Promotor',
    imageUrl: image('#06b6d4|#2563eb|#020617', 'Andes'),
  },
  {
    id: 'org-4',
    name: 'Lima Food Week',
    type: 'Aliado',
    imageUrl: image('#f59e0b|#ec4899|#111827', 'Food Week'),
  },
]

export const artists: Artist[] = [
  {
    id: 'artist-1',
    name: 'Valeria Sky',
    genre: 'Pop electrónico',
    city: 'Lima',
    bio: 'Show inmersivo con visuales en vivo y un set de himnos synth-pop.',
    instagram: '@valeriasky',
    imageUrl: image('#a855f7|#ec4899|#172554', 'Valeria Sky'),
  },
  {
    id: 'artist-2',
    name: 'Distrito Solar',
    genre: 'Indie latino',
    city: 'Arequipa',
    bio: 'Banda de atmósferas cálidas, guitarras brillantes y letras urbanas.',
    instagram: '@distritosolar',
    imageUrl: image('#0ea5e9|#8b5cf6|#111827', 'Distrito Solar'),
  },
  {
    id: 'artist-3',
    name: 'Luna Morales',
    genre: 'Tech house',
    city: 'Cusco',
    bio: 'DJ peruana con sets nocturnos de groove profundo y energía festival.',
    instagram: '@lunamorales.dj',
    imageUrl: image('#2563eb|#7c3aed|#020617', 'Luna Morales'),
  },
]

export const events: Event[] = [
  {
    id: 'evt-1',
    name: 'Neon Nights Festival',
    category: 'Festival',
    date: '2026-07-18',
    venue: 'Costa Arena',
    department: 'Lima',
    city: 'Lima',
    description: 'Una noche de electrónica, visuales inmersivos y food trucks frente al mar.',
    imageUrl: image('#7c3aed|#2563eb|#030712', 'Neon Nights'),
    organizerId: 'org-1',
    artistIds: ['artist-1', 'artist-3'],
    ticketTypes: [
      { id: 't-1', name: 'General', price: 149, currency: 'PEN', available: 120 },
      { id: 't-2', name: 'VIP', price: 320, currency: 'PEN', available: 24 },
    ],
  },
  {
    id: 'evt-2',
    name: 'Future of Product Summit',
    category: 'Conferencia',
    date: '2026-06-12',
    venue: 'Centro de Convenciones',
    department: 'Lima',
    city: 'San Borja',
    description: 'Charlas sobre producto, IA, growth y liderazgo con speakers regionales.',
    imageUrl: image('#1d4ed8|#0ea5e9|#111827', 'Product Summit'),
    organizerId: 'org-2',
    artistIds: [],
    ticketTypes: [
      { id: 't-3', name: 'Early Bird', price: 89, currency: 'PEN', available: 80 },
      { id: 't-4', name: 'Full Pass', price: 179, currency: 'PEN', available: 45 },
    ],
  },
  {
    id: 'evt-3',
    name: 'Andes Indie Sessions',
    category: 'Concierto',
    date: '2026-08-02',
    venue: 'Teatro Municipal',
    department: 'Arequipa',
    city: 'Arequipa',
    description: 'Cartel íntimo con nuevas voces del indie peruano y experiencias acústicas.',
    imageUrl: image('#ec4899|#8b5cf6|#111827', 'Indie Sessions'),
    organizerId: 'org-3',
    artistIds: ['artist-2'],
    ticketTypes: [
      { id: 't-5', name: 'Platea', price: 110, currency: 'PEN', available: 62 },
    ],
  },
  {
    id: 'evt-4',
    name: 'Sabores del Pacífico',
    category: 'Experiencia',
    date: '2026-09-05',
    venue: 'Explanada Costa Verde',
    department: 'Lima',
    city: 'Miraflores',
    description: 'Festival gastronómico con chefs invitados, catas y música en vivo.',
    imageUrl: image('#f97316|#db2777|#111827', 'Sabores'),
    organizerId: 'org-4',
    artistIds: ['artist-1'],
    ticketTypes: [
      { id: 't-6', name: 'Acceso día', price: 59, currency: 'PEN', available: 200 },
      { id: 't-7', name: 'Experiencia premium', price: 129, currency: 'PEN', available: 30 },
    ],
  },
  {
    id: 'evt-5',
    name: 'Cusco After Dark',
    category: 'Festival',
    date: '2026-10-10',
    venue: 'Valle Club',
    department: 'Cusco',
    city: 'Cusco',
    description: 'Encuentro nocturno con DJs, mapping, barras temáticas y zona lounge.',
    imageUrl: image('#0f172a|#7c3aed|#0ea5e9', 'After Dark'),
    organizerId: 'org-1',
    artistIds: ['artist-3'],
    ticketTypes: [
      { id: 't-8', name: 'General', price: 95, currency: 'PEN', available: 0 },
    ],
  },
  {
    id: 'evt-6',
    name: 'Creator Economy Lab',
    category: 'Conferencia',
    date: '2026-06-28',
    venue: 'Hub Barranco',
    department: 'Lima',
    city: 'Barranco',
    description: 'Workshops sobre monetización, comunidad y contenidos para creadores.',
    imageUrl: image('#4338ca|#06b6d4|#020617', 'Creator Lab'),
    organizerId: 'org-2',
    artistIds: [],
    ticketTypes: [
      { id: 't-9', name: 'Acceso general', price: 75, currency: 'PEN', available: 58 },
    ],
  },
]
