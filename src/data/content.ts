// All site copy lives here so it can be edited without touching components.

export const site = {
  name: 'Shinkafan Nupe',
  tagline: 'Rice from the heart of Nupe land',
  year: 2027,
  contact: {
    phone: '+234 800 000 0000',
    email: 'hello@shinkafannupe.ng',
    address: 'Bida, Niger State, Nigeria',
  },
}

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
]

export const stats = [
  { value: '1,200+', label: 'Partner farmers' },
  { value: '8', label: 'Local government areas' },
  { value: '100%', label: 'Locally grown' },
  { value: '2027', label: 'National launch' },
]

export type Product = {
  name: string
  description: string
  sizes: string[]
  badge?: string
}

export const products: Product[] = [
  {
    name: 'Premium Parboiled',
    description:
      'Long grain, stone-free and parboiled for a firm, non-sticky finish. Ideal for jollof and fried rice.',
    sizes: ['5kg', '10kg', '25kg', '50kg'],
    badge: 'Best seller',
  },
  {
    name: 'Ofada-Style Brown',
    description:
      'Whole grain with the bran intact for a nutty aroma and extra fibre. Great with local stews.',
    sizes: ['2kg', '5kg', '10kg'],
  },
  {
    name: 'Tuwo Rice',
    description:
      'Short, soft grain milled for tuwon shinkafa and masa. Cooks smooth every time.',
    sizes: ['5kg', '10kg', '25kg'],
  },
]

export const processSteps = [
  {
    title: 'Grown',
    text: 'Cultivated on the fertile floodplains of the Niger and Kaduna rivers by local smallholder farmers.',
  },
  {
    title: 'Harvested',
    text: 'Harvested at peak maturity and sun-dried to lock in flavour and reduce breakage.',
  },
  {
    title: 'Milled',
    text: 'Parboiled, destoned and sorted in modern mills for clean, uniform grains.',
  },
  {
    title: 'Delivered',
    text: 'Packed in sealed bags and shipped to homes, retailers and distributors nationwide.',
  },
]

export const values = [
  {
    title: 'Stone-free guarantee',
    text: 'Every batch is mechanically destoned and colour-sorted.',
  },
  {
    title: 'Supporting farmers',
    text: 'Fair prices and inputs for the farmers who grow our rice.',
  },
  {
    title: 'Fresh from the mill',
    text: 'Short supply chains mean fresher rice on your table.',
  },
]
