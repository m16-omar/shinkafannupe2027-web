/* Content from "Niger Renaissance 2027" (v2.0, November 2026), the campaign's manifesto. Keep figures in step with the PDF. */

export const MANIFESTO = {
  title: 'Niger Renaissance 2027',
  subtitle: 'The Niger State Renaissance, Economic Transformation and Prosperity Manifesto 2027–2031',
  tagline: 'From untapped potential to productive prosperity',
  lines: ['A new direction.', 'A new governance philosophy.', 'A new prosperity agenda.'],
  pdf: '/downloads/niger-renaissance-2027-manifesto.pdf',
  pdfSize: '4.9 MB',
  pages: 37,
  disclaimer:
    'The ₦1.2 trillion envelope is an indicative development investment and resource mobilisation target, not a government appropriation or secured funding commitment.',
}

export const PREAMBLE = [
  'Niger State is endowed with enormous agricultural potential, abundant mineral resources, extensive waterways, considerable energy resources and a population blessed with remarkable human capabilities. Yet natural wealth does not automatically translate into prosperity.',
  'The true measure of development is not the money allocated, the projects announced or the structures erected. It is how far public resources improve the living conditions of ordinary citizens.',
]

export const BELIEFS = [
  'Political authority is a public trust.',
  'Public office is a responsibility, not an entitlement.',
  'Government must be judged by the quality of lives it transforms.',
  'Every citizen deserves fairness, dignity and access to opportunities.',
]

/** The five foundational governance values. */
export const GOVERNANCE_VALUES = [
  { title: 'Meritocracy', body: 'Appointments, promotions and opportunities based on competence, integrity, experience and demonstrable capacity.', icon: 'award' },
  { title: 'Pragmatism', body: 'Practical solutions, economic viability, affordability and measurable outcomes.', icon: 'trending' },
  { title: 'Honesty', body: 'Honest communication about resources, objectives, implementation challenges and performance.', icon: 'eye' },
  { title: 'Equity', body: 'Development opportunities shared fairly across Niger North, Niger East and Niger South.', icon: 'users' },
  { title: 'Accountability', body: 'Every institution working to clear performance expectations and transparent financial management.', icon: 'landmark' },
]

/** The values on the campaign posters. */
export const POSTER_VALUES = [
  { title: 'Unity', sub: 'in diversity', icon: 'users' },
  { title: 'Service', sub: 'for the people', icon: 'heart' },
  { title: 'Integrity', sub: 'for leadership', icon: 'shield' },
  { title: 'Development', sub: 'for all', icon: 'trending' },
]

export const ACROSTIC: { word: string; letters: [string, string][] }[] = [
  {
    word: 'NIGER',
    letters: [
      ['N', 'New direction'], ['I', 'Integrity'], ['G', 'Good governance'], ['E', 'Equity'], ['R', 'Renewal'],
    ],
  },
  {
    word: 'RENAISSANCE',
    letters: [
      ['R', 'Responsible leadership'], ['E', 'Education for all'], ['N', 'New economic opportunities'], ['A', 'Agricultural revolution'],
      ['I', 'Inclusive development'], ['S', 'Security and stability'], ['S', 'Sustainable infrastructure'], ['A', 'Accountability'],
      ['N', 'Nurturing human capital'], ['C', 'Community development'], ['E', 'Economic prosperity'],
    ],
  },
]

export interface Pillar {
  n: number
  slug: string
  title: string
  commitment: string
  icon: string
  envelope: string
  summary: string
  areas: { name: string; amount: string }[]
  highlights: string[]
}

export const PILLARS: Pillar[] = [
  {
    n: 1,
    slug: 'security',
    title: 'Security and Social Stability',
    commitment: 'Security before prosperity',
    icon: 'shield',
    envelope: '₦100bn',
    summary:
      'No development can happen where people cannot safely farm, trade, travel or sleep in their homes. Security is the foundation of the whole plan.',
    areas: [{ name: 'The Safe Niger Initiative', amount: '₦100bn' }],
    highlights: [
      'Community intelligence and early warning, working with traditional institutions',
      'A central security coordination and intelligence centre',
      'Forest and border security along vulnerable interstate corridors',
      'Youth jobs, livelihood restoration and reconciliation alongside lawful operations',
      'Security assessments across all 25 LGAs, with published performance reports',
    ],
  },
  {
    n: 2,
    slug: 'human-capacity',
    title: 'Human Capacity Development',
    commitment: 'People before projects',
    icon: 'graduation',
    envelope: '₦325bn',
    summary:
      'Infrastructure without productive people cannot transform a society. We invest first in learning, health, skills and dignity.',
    areas: [
      { name: 'Education revolution', amount: '₦150bn' },
      { name: 'Healthcare transformation', amount: '₦110bn' },
      { name: 'Youth, women and social protection', amount: '₦65bn' },
    ],
    highlights: [
      'Quality education, technical skills and lifelong learning',
      'Affordable, accessible primary and secondary healthcare',
      'Youth employment and enterprise programmes',
      "Women's economic empowerment",
      'Social protection for vulnerable households',
    ],
  },
  {
    n: 3,
    slug: 'economy',
    title: 'Economic Growth and Infrastructure',
    commitment: 'From natural wealth to shared prosperity',
    icon: 'sprout',
    envelope: '₦660bn',
    summary:
      'Turning farms, rivers, minerals and energy into jobs, processing, markets and household income across the state.',
    areas: [
      { name: 'Agricultural revolution', amount: '₦180bn' },
      { name: 'Roads and transport', amount: '₦220bn' },
      { name: 'Energy and water', amount: '₦110bn' },
      { name: 'Industrialisation and investment', amount: '₦100bn' },
      { name: 'Environment and disaster management', amount: '₦35bn' },
      { name: 'Tourism, culture and creative economy', amount: '₦15bn' },
    ],
    highlights: [
      'The Niger Agricultural Prosperity Programme: processing, storage, finance and markets',
      'Private investment and industrial development',
      'Reliable electricity and clean water',
      'Functional roads that connect farms to markets',
    ],
  },
]

export const ENVELOPE = [
  { name: 'Economic growth and infrastructure', amount: 660 },
  { name: 'Human capacity development', amount: 325 },
  { name: 'Security and social stability', amount: 100 },
  { name: 'Risk and contingency', amount: 85 },
  { name: 'Governance and institutional reforms', amount: 30 },
]

export const YEARS = [
  { year: 'Year one', theme: 'Foundation and restoration', amount: '₦250bn' },
  { year: 'Year two', theme: 'Expansion and productivity', amount: '₦290bn' },
  { year: 'Year three', theme: 'Industrialisation and consolidation', amount: '₦330bn' },
  { year: 'Year four', theme: 'Consolidation and sustainability', amount: '₦330bn' },
]

export const WARD_PROJECTS = [
  'Primary healthcare facilities', 'Solar community electricity', 'Water supply', 'Agricultural processing', 'Rural access roads',
  'Vocational training centres', 'Community markets', 'Digital learning centres', 'Irrigation', 'Sanitation and drainage',
]

export const SEVEN_COMMITMENTS = [
  { title: 'Security', body: 'Protecting lives, property, communities and livelihoods.' },
  { title: 'Education', body: 'Expanding access to quality education and skills development.' },
  { title: 'Agriculture', body: 'Transforming agricultural potential into commercial prosperity.' },
  { title: 'Industrialisation', body: 'Creating employment through investment and productive enterprise.' },
  { title: 'Healthcare', body: 'Improving access to affordable and quality healthcare.' },
  { title: 'Infrastructure', body: 'Developing functional infrastructure that supports economic growth.' },
  { title: 'Accountability', body: 'Ensuring transparent, responsible and people-centred governance.' },
]

export const COVENANTS = [
  { title: 'The people first', body: 'The welfare, dignity and security of citizens remain the primary purpose of government.' },
  { title: 'Integrity in public service', body: 'Public office is not a personal entitlement or an instrument of private enrichment.' },
  { title: 'Merit and competence', body: 'Appointments and opportunities guided by merit, competence and integrity.' },
  { title: 'Equitable development', body: 'Every senatorial district, local government and ward gets a fair opportunity to benefit.' },
  { title: 'Human capital development', body: 'Education, healthcare, skills and productivity stay central to our priorities.' },
  { title: 'Zero tolerance for systemic failure', body: 'Institutional discipline, transparent finances and responsible leadership.' },
  { title: 'Accountability to the people', body: 'Regular accounts of stewardship, with measurable evidence of performance.' },
]
