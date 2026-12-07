/*
 * Built-in content. Pages load live content from the API (edited in the secretariat)
 * and fall back to these copies when the API can't be reached, so nothing renders empty.
 * The agenda below is the same starter draft as the API's `seed_content`.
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

export const AGENDA: AgendaPillar[] = [
  {
    order: 1, icon: 'sprout', title: 'Agriculture & Food Security', slug: 'agriculture-food-security',
    summary: 'Make Niger State the food basket it was always meant to be — from the rice fields of the Nupe heartland to every farming community in the state.',
    fullContent: 'Farming feeds most households in Niger State. We will put farmers first: inputs that arrive on time, extension workers in every ward, storage and processing close to the farm, and better roads to the market so more of the value stays with the people who grow our food.',
    keyTargets: ['Timely, transparent distribution of fertiliser and improved seed', 'Support for local rice milling and processing clusters', 'Irrigation that works in the dry season, not just the rains', 'Fair access to credit for smallholder and women farmers'],
  },
  {
    order: 2, icon: 'shield', title: 'Security of Lives & Property', slug: 'security-of-lives-property',
    summary: 'No community left behind. Farmers back on their land, travellers safe on our roads, and families able to sleep at night.',
    fullContent: 'Security is the first duty of government. We will work with federal agencies, traditional rulers and community structures, invest in intelligence and early warning, and support the families and communities that have been hardest hit.',
    keyTargets: ['Community-based early-warning and response networks', 'Better equipment and welfare for security personnel', 'Support and resettlement for displaced families', 'Close cooperation with traditional and religious leaders'],
  },
  {
    order: 3, icon: 'graduation', title: 'Education & Skills', slug: 'education-skills',
    summary: 'Every child in school and learning, and every young person with a skill that pays.',
    fullContent: 'We will restore public confidence in our schools: classrooms fit for learning, teachers who are trained, paid and respected, and technical and vocational training that leads to real jobs.',
    keyTargets: ['Rehabilitate and equip primary and secondary schools', 'Teacher recruitment, training and prompt salaries', 'Technical, vocational and digital skills for young people', 'Scholarships that reward merit and need'],
  },
  {
    order: 4, icon: 'heart', title: 'Health for All', slug: 'health-for-all',
    summary: 'Quality primary health care within reach of every ward, and hospitals people can trust.',
    fullContent: 'Good health is the foundation of a productive state. We will strengthen primary health centres, look after mothers and children, and make sure our general hospitals have the staff, drugs and equipment they need.',
    keyTargets: ['A functional primary health centre in every ward', 'Maternal and child health programmes', 'Steady supply of essential drugs', 'Health insurance coverage for vulnerable families'],
  },
  {
    order: 5, icon: 'road', title: 'Infrastructure & Rural Development', slug: 'infrastructure-rural-development',
    summary: 'Roads, water and power that connect our communities to opportunity.',
    fullContent: 'Niger is one of the largest states in the federation, and our communities deserve to be connected. We will prioritise rural roads, clean water and power, and finish projects before starting new ones.',
    keyTargets: ['Rural and feeder roads linking farms to markets', 'Clean water supply for towns and villages', 'Renewable power for rural communities', 'Complete abandoned projects before starting new ones'],
  },
  {
    order: 6, icon: 'users', title: 'Youth, Women & Enterprise', slug: 'youth-women-enterprise',
    summary: 'Opportunity for the young people and women who are the strength of Niger State.',
    fullContent: 'We will back the hard work of our young people and women with access to finance, markets and mentorship, and build a government that is open, transparent and accountable to the people.',
    keyTargets: ['Start-up support and soft loans for small businesses', 'Women in leadership and decision-making', 'Youth employment and sports development', 'Open budgets and regular public accountability'],
  },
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
