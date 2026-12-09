/*
 * Built-in content. Pages load live content from the API (edited in the secretariat)
 * and fall back to these copies when the API can't be reached, so nothing renders empty.
 */

export interface AgendaPillar {
  order: number
  title: string
  slug: string
  icon: string
  summary: string
  fullContent: string
  keyTargets: string[]
}

export interface NewsItem {
  id: number
  title: string
  slug: string
  category: string
  excerpt: string
  /** Paragraphs separated by blank lines. Empty on list views from the API. */
  content: string
  date: string
  author: string
  image: string
  readTime: string
  isFeatured: boolean
}

export type AttendanceResponse = 'yes' | 'no' | 'maybe'

export interface TourStop {
  id: number
  title: string
  zone: string
  lga: string
  venue: string
  date: string
  time: string
  status: string
  description: string
  audience: string
  myResponse?: AttendanceResponse | null
}

export interface GalleryItem {
  id: number
  title: string
  category: string
  lga: string
  image: string
  caption: string
  date: string
  isHighlight: boolean
}

export interface Endorsement {
  id: number
  name: string
  role: string
  organization: string
  quote: string
  photo: string
}

export interface Zone {
  code: 'Zone A' | 'Zone B' | 'Zone C'
  name: string
  lgas: string[]
}

export const ZONES: Zone[] = [
  { code: 'Zone A', name: 'Niger South', lgas: ['Agaie', 'Bida', 'Edati', 'Gbako', 'Katcha', 'Lapai', 'Lavun', 'Mokwa'] },
  { code: 'Zone B', name: 'Niger East', lgas: ['Bosso', 'Chanchaga', 'Gurara', 'Munya', 'Paikoro', 'Rafi', 'Shiroro', 'Suleja', 'Tafa'] },
  { code: 'Zone C', name: 'Niger North', lgas: ['Agwara', 'Borgu', 'Kontagora', 'Magama', 'Mariga', 'Mashegu', 'Rijau', 'Wushishi'] },
]

export const LGAS = ZONES.flatMap((z) => z.lgas).sort()
export const OUTSIDE_NIGER = 'Outside Niger State'
export const zoneOf = (lga: string) => ZONES.find((z) => z.lgas.includes(lga))

/** The four commitments on the campaign poster. */
export const VALUES = [
  { title: 'People First', body: 'Every decision measured by what it does for ordinary families in our towns and villages.', icon: 'users' },
  { title: 'Proven Experience', body: 'Leadership that has done the work, knows the terrain and is ready from day one.', icon: 'award' },
  { title: 'Transparency', body: 'Open budgets, public accountability and a government that tells the people the truth.', icon: 'eye' },
  { title: 'Development', body: 'Roads, schools, clinics, water and jobs — progress you can see and touch in every LGA.', icon: 'trending' },
]

export const NEWS: NewsItem[] = [
  {
    id: -1, slug: 'official-campaign-website-launches', category: 'Press Release', isFeatured: true,
    title: 'Shinkafan Nupe 2027 launches its official campaign website',
    excerpt: 'The official website of Alhaji Idris Usman Makanta (Shinkafan Nupe), ADP governorship candidate for Niger State, is now live — with supporter registration, the campaign agenda and news.',
    content: "The Shinkafan Nupe 2027 campaign has launched its official website, shinkafannupe2027.ng.\n\nSupporters across the 25 local government areas of Niger State can now register, download a personal supporter card to share on WhatsApp, volunteer in their ward, and follow the campaign as it moves across the state.\n\nThe website is the official home of the campaign's agenda, tour schedule, news and pictures. Information shared anywhere else should be checked against it.\n\nLeadership · Service · Progress.",
    date: '2026-12-18T09:00:00+01:00', author: 'Shinkafan Nupe 2027 Media Office', image: '', readTime: '1 min read',
  },
  {
    id: -2, slug: 'how-to-get-your-supporter-card', category: 'Campaign Trail', isFeatured: false,
    title: 'Join the movement: how to get your Shinkafan Nupe supporter card',
    excerpt: 'Register in under two minutes, add your photo and download a card sized for your WhatsApp status.',
    content: "Getting your supporter card takes less than two minutes.\n\n1. Open the Join page and enter your name, phone number and local government area.\n\n2. Add a clear passport photo.\n\n3. Choose a password, so you can come back to your dashboard at any time.\n\nYour card is ready immediately. Download it, share it on your WhatsApp status and invite your family and friends to join. Every card carries a membership number that anyone can check on the website's Verify page.",
    date: '2026-12-18T12:00:00+01:00', author: 'Shinkafan Nupe 2027 Media Office', image: '', readTime: '1 min read',
  },
]

export const VOLUNTEER_AREAS: [string, string][] = [
  ['mobilisation', 'Ward mobilisation'],
  ['polling', 'Polling unit agent'],
  ['media', 'Media & social media'],
  ['events', 'Events & logistics'],
  ['youth', 'Youth outreach'],
  ['women', 'Women outreach'],
  ['professional', 'Professional skills'],
]

export const CONTACT_TOPICS: [string, string][] = [
  ['general', 'General enquiry'],
  ['media', 'Media & press'],
  ['partnership', 'Partnership / support group'],
  ['event', 'Invite the candidate'],
  ['feedback', 'Ideas & feedback'],
]
