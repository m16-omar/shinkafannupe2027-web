/*
 * "A Personal Declaration to the People of Niger State": the candidate's own text, word for word.
 * The page arranges it into chapters; nothing here is paraphrased. Fix wording here, never in the page.
 */

export const DECLARATION_TITLE = 'A PERSONAL DECLARATION TO THE PEOPLE OF NIGER STATE'
export const DECLARATION_BANNER = 'NIGER RENAISSANCE 2027'

export const PREAMBLE =
  'There comes a defining moment in the life of every individual when personal ambition must give way to a greater sense of responsibility; when the desire to occupy an office must be measured against the duty to transform lives; and when silence in the face of persistent challenges becomes an unacceptable option.'

export const MOMENT = 'For me, that moment is now.'

export const INTRODUCTION =
  'I am Alhaji Idris Usman (SHINKAFAN NUPE), and I make this declaration not out of desperation for political power, not out of bitterness against anyone, and certainly not because I consider public office a personal entitlement. I make it out of a deep conviction that Niger State deserves a new direction, a more purposeful leadership philosophy, and a future built on productivity, prosperity, justice and human dignity.'

/** "MY JOURNEY IS A JOURNEY OF SERVICE. MY ASPIRATION IS … MY COVENANT IS …", one sentence each. */
export const TRIAD = [
  { lead: 'MY JOURNEY', rest: 'IS A JOURNEY OF SERVICE.' },
  { lead: 'MY ASPIRATION', rest: 'IS A CALL TO RESPONSIBILITY.' },
  { lead: 'MY COVENANT', rest: 'IS WITH THE PEOPLE AND THE FUTURE OF NIGER STATE.' },
]

/** A paragraph, or a line the page should lift out as a pull quote. */
export type Para = string | { quote: string }

export interface Chapter {
  id: string
  /** The heading before the colon, e.g. "MY JOURNEY". */
  label: string
  /** The heading after the colon, if any. */
  title?: string
  paras: Para[]
}

export const JOURNEY: Chapter = {
  id: 'journey',
  label: 'MY JOURNEY',
  title: 'FROM AGRICULTURAL SERVICE TO A GREATER NATIONAL RESPONSIBILITY',
  paras: [
    'My traditional title, Shinkafan Nupe, is a reflection of my contribution to the promotion and expansion of rice production. It represents my conviction that agriculture is not merely an occupation for rural communities; it is a powerful instrument for wealth creation, employment, food security, industrial development and social stability.',
    'I have witnessed the enormous productive capacity of our land and the resilience of our people. I have also seen how much opportunity remains untapped.',
    'Niger State is blessed with vast agricultural resources, water bodies, mineral deposits, fertile land, strategic geographical advantages and a hardworking population. Yet, the critical question remains:',
    { quote: 'Why should a state so richly endowed continue to struggle with insecurity, unemployment, poverty, inadequate healthcare, educational challenges and widespread economic vulnerability?' },
    { quote: 'I refuse to accept that this is the best Niger State can offer its people.' },
    'Our challenge is not simply a shortage of resources. It is the need for purposeful leadership, effective institutions, prudent management, strategic investment and the political will to convert our enormous potential into measurable prosperity.',
  ],
}

export const CONVICTION: Chapter = {
  id: 'conviction',
  label: 'MY CONVICTION',
  title: 'GOVERNANCE MUST BE ABOUT PEOPLE, NOT POLITICAL THEATRE',
  paras: [
    { quote: 'I believe leadership is a sacred trust, not a personal possession.' },
    'The purpose of government is not to celebrate political officeholders, manufacture political heroes or turn public resources into instruments of personal recognition.',
    'Government exists to protect lives, create opportunities, develop human capacity, strengthen institutions and improve the living conditions of citizens.',
    'I am deeply concerned that our political environment is increasingly dominated by personality contests, character assassination, political mischief, entertainment and theatrics, while the fundamental challenges confronting ordinary people receive insufficient attention.',
    'Our people do not need political performances in place of policy.',
    'They need security in their communities, food on their tables, quality education for their children, accessible healthcare, opportunities for employment, support for farmers, functional infrastructure and an economy that rewards hard work.',
  ],
}

/** "A hungry citizen does not need …": one paragraph, shown as three panels. */
export const DOES_NOT_NEED = [
  'A hungry citizen does not need political entertainment.',
  'An unemployed graduate does not need empty promises.',
  'A community under threat does not need political sympathy without decisive action.',
]

export const CONVICTION_CLOSE = 'Niger State needs solutions, not slogans without substance.'

export const VISION_INTRO = [
  'I present NIGER RENAISSANCE 2027 as a covenant for the economic, social and institutional transformation of our state.',
  'It is a development philosophy founded on three strategic pillars:',
]

export interface Pillar {
  n: number
  title: string
  icon: string
  paras: Para[]
}

export const PILLARS: Pillar[] = [
  {
    n: 1,
    title: 'SECURITY AND SOCIAL STABILITY',
    icon: 'ShieldCheck',
    paras: [
      { quote: 'No meaningful development can take place where lives and livelihoods are constantly threatened.' },
      'My vision is to pursue a comprehensive security framework that combines effective intelligence, strengthened security institutions, community participation, modern technology, accountable enforcement and sustainable economic interventions.',
      'We must address the conditions that make communities vulnerable to criminal recruitment, banditry and violent extremism.',
      'Security must protect not only our towns and cities but also our villages, farms, highways, forests, markets and rural settlements.',
      'We must restore the confidence of our farmers to return to their farms, traders to conduct their businesses and families to live without fear.',
      'I firmly believe that sincere and sustained prosperity is one of the most enduring foundations for defeating banditry and insecurity.',
    ],
  },
  {
    n: 2,
    title: 'HUMAN CAPACITY DEVELOPMENT',
    icon: 'GraduationCap',
    paras: [
      { quote: 'The greatest resource of Niger State is not beneath its soil; it is within its people.' },
      'Our children, young people, women, farmers, artisans, entrepreneurs, teachers, healthcare workers and professionals constitute the real foundation of our future.',
      'My administration would prioritise quality education, technical and vocational training, healthcare delivery, youth enterprise development, women’s economic empowerment and opportunities for people with disabilities.',
      'We must build a society where merit is rewarded, talent is developed and opportunities are not reserved for political connections.',
      'No child should be denied a future because of the circumstances of birth. No young person should be condemned to unemployment because government has failed to create an enabling environment.',
      'Human development must become the foundation of our prosperity, not an afterthought in our budget.',
    ],
  },
  {
    n: 3,
    title: 'ECONOMIC GROWTH AND INFRASTRUCTURE',
    icon: 'Factory',
    paras: [
      'Niger State must move beyond an economy that depends predominantly on the circulation of public funds.',
      'We must build a productive economy that creates wealth, attracts investment, supports enterprise and generates sustainable employment.',
      'Our agricultural resources must become the foundation of industrial development. Our mineral resources must create responsible economic value. Our strategic location must become an advantage for commerce, logistics and manufacturing.',
    ],
  },
]

export const CITIES_INTRO = 'This is why I propose an interconnected network of economic prosperity cities:'

export interface City {
  id: string
  name: string
  /** The rest of the city's name, after the town. */
  title: string
  text: string
  /** Rough position on the map (longitude °E, latitude °N). For layout only. */
  lon: number
  lat: number
}

export const CITIES: City[] = [
  { id: 'borgu', name: 'BORGU', title: 'ECONOMIC PROSPERITY AND TOURISM DEVELOPMENT HUB', text: 'Unlocking opportunities in fisheries, aquaculture, agriculture, livestock, renewable energy and sustainable tourism.', lon: 4.55, lat: 9.95 },
  { id: 'kontagora', name: 'KONTAGORA', title: 'NORTHERN INDUSTRIAL, AGRICULTURAL AND LIVESTOCK PROSPERITY HUB', text: 'Unlocking the productive capacity of northern Niger State through agriculture, livestock, agro-processing, commerce and industrial investment.', lon: 5.47, lat: 10.4 },
  { id: 'bida', name: 'BIDA', title: 'AGRICULTURAL COMMERCIAL AND AGRO-INDUSTRIAL CITY', text: 'Transforming agricultural potential into large-scale commerce, processing, storage, manufacturing and export opportunities.', lon: 6.01, lat: 9.08 },
  { id: 'minna', name: 'MINNA', title: 'METROPOLITAN ECONOMIC PROSPERITY AND INNOVATION CITY', text: 'Developing a modern capital anchored on technology, healthcare, education, financial services, innovation and enterprise.', lon: 6.55, lat: 9.61 },
  { id: 'suleja', name: 'SULEJA', title: 'GATEWAY ECONOMIC PROSPERITY AND SMART INDUSTRIAL CITY', text: 'Harnessing its strategic proximity to Abuja for manufacturing, logistics, commercial activities, technology and investment.', lon: 7.18, lat: 9.18 },
]

/** The order the declaration lists them in. */
export const CITY_ORDER = ['bida', 'kontagora', 'minna', 'suleja', 'borgu']

export const CITIES_CAVEAT =
  'These are not promises that government can fulfil by merely announcing projects. They are strategic development proposals requiring feasibility studies, credible partnerships, responsible financing, private-sector participation and transparent implementation.'

export const VISION_OBJECTIVE = 'My objective is to make Niger State a destination for investment, enterprise, innovation and productive opportunities.'

export const APPROACH: Chapter = {
  id: 'approach',
  label: 'MY APPROACH',
  title: 'RESPONSIBLE GOVERNMENT, INDEPENDENT INVESTMENT AND ACCOUNTABILITY',
  paras: [
    'I do not believe that government must finance every development project from its annual budget.',
    'Government must provide the right policies, infrastructure, security, regulatory environment and institutional support to attract private investors, development finance institutions, strategic partners and responsible international capital.',
    'Every major project must have a clear economic justification, transparent financing structure, implementation timetable and measurable public benefit.',
    'Public resources must be protected. Contracts must be transparent. Projects must be evaluated on their value to the people, not their political publicity.',
  ],
}

export const PRECEDENCE_SENTENCE =
  'I advocate a government where competence takes precedence over connections, integrity over influence, and performance over propaganda.'
/** The three pairs in that sentence, for the graphic beside it. */
export const PRECEDENCE: [string, string][] = [
  ['competence', 'connections'],
  ['integrity', 'influence'],
  ['performance', 'propaganda'],
]

export const VALUES_LEAD = 'My proposed administration would be guided by three uncompromising values:'
export const VALUES = ['MERITOCRACY.', 'PRAGMATISM.', 'HONESTY.']
export const VALUES_CLOSE = 'These values must become the foundation of appointments, public expenditure, project execution and the conduct of government.'

export const PHILOSOPHY: Chapter = {
  id: 'philosophy',
  label: 'MY POLITICAL PHILOSOPHY',
  title: 'HAMMAYYA, NOT ADAWA',
  paras: [
    'I have no personal vendetta against anyone.',
    'I do not believe that political disagreement should become personal hatred, nor should the pursuit of public office become an excuse for destroying relationships, reputations or the dignity of others.',
  ],
}
export const PHILOSOPHY_LINE = 'My philosophy is Hammayya, not Adawa — constructive engagement, not hostility.'
export const PHILOSOPHY_REST = [
  'I will criticise policies where necessary, question failures where accountability is required and challenge decisions that undermine the interests of our people. But I will not confuse political opposition with personal enmity.',
  'I believe justice must be applied across board, without discrimination, political favouritism or selective accountability.',
  'The Niger State of our dreams cannot be built on revenge, exclusion or the perpetual politics of bitterness.',
  'It must be built on fairness, inclusion, discipline and a shared commitment to progress.',
]

export const COVENANT: Chapter = {
  id: 'covenant',
  label: 'MY COVENANT',
  title: 'A DIFFERENT STANDARD OF LEADERSHIP',
  paras: [
    'I am conscious that the challenges confronting Niger State cannot be resolved by one individual acting alone.',
    'It will require the collective wisdom of our traditional institutions, religious leaders, professionals, farmers, business community, civil servants, women, youths, development partners and citizens across all our communities.',
    { quote: 'I therefore seek a partnership with the people, not a blank cheque for political power.' },
    'I want our people to examine my ideas, question my proposals, scrutinise my commitments and hold me accountable to the standards I set.',
    'I do not ask to be judged by the volume of my political declarations, but by the seriousness of my ideas, the credibility of my plans and the results I am prepared to pursue.',
    'I am not offering the people another season of political excitement. I am offering a conversation about the future of our state.',
  ],
}

/** "A future where …": one sentence, its clauses shown as a list. */
export const FUTURE_LEAD = 'A future where'
export const FUTURE_CLAUSES = [
  'our farmers become prosperous entrepreneurs;',
  'our young people become productive innovators;',
  'our women become stronger economic participants;',
  'our communities become secure;',
  'our schools produce capable citizens;',
  'our healthcare system protects lives;',
  'and our natural resources create opportunities for generations yet unborn.',
]

export const FAITH: Chapter = {
  id: 'faith',
  label: 'MY FAITH, MY STRENGTH AND MY RESOLVE',
  paras: [
    'In this journey, I draw strength from my faith in Almighty Allah.',
    'I have always held firmly to the counsel that I must rely on Allah, harbour hatred against no one, remain steadfast in righteousness and allow Him to determine the outcome of every sincere effort.',
    'I understand that political ambition is temporary, public office is a trust, and human beings will ultimately be accountable for how they discharge their responsibilities.',
    'I will therefore continue to pursue this aspiration with patience, courage, humility and an unwavering commitment to what I believe is right.',
    { quote: 'I am not afraid of the challenges ahead. I am more concerned about the consequences of doing nothing while the future of our people remains at stake.' },
  ],
}

export const PEOPLE: Chapter = {
  id: 'people',
  label: 'TO THE PEOPLE OF NIGER STATE',
  paras: [
    'Our state is bigger than any political party, individual, political structure or temporary administration.',
    'Our destiny must not be reduced to the private ambitions of politicians.',
    'Niger State should never become a commodity for sale to the highest political bidder. It belongs to its people, and its resources must serve their collective interests.',
    'The question before us in 2027 is not simply who occupies Government House.',
  ],
}
export const THE_QUESTION_LEAD = 'The more important question is:'
export const THE_QUESTION = 'Who has a credible vision, a practical programme, the courage to make difficult decisions and the integrity to put the people first?'
export const INVITATION = 'I invite you to join me in this journey of ideas, purposeful leadership and sustainable prosperity.'
export const REPLACE_SENTENCE =
  'Let us replace political theatrics with development. Let us replace empty promises with measurable commitments. Let us replace waste with productivity, exclusion with opportunity, and insecurity with a future founded on economic dignity.'
/** The swaps in that paragraph, for the graphic beside it. */
export const REPLACE: [string, string][] = [
  ['political theatrics', 'development'],
  ['empty promises', 'measurable commitments'],
  ['waste', 'productivity'],
  ['exclusion', 'opportunity'],
  ['insecurity', 'a future founded on economic dignity'],
]
export const PEOPLE_CLOSE = 'Let us build a Niger State where prosperity is not the privilege of a few, but an opportunity accessible to all.'

export const LITANY = [
  'MY JOURNEY IS ONE OF SERVICE.',
  'MY CONVICTION IS ONE OF PURPOSE.',
  'MY VISION IS ONE OF TRANSFORMATION.',
  'MY POLITICAL PHILOSOPHY IS ONE OF JUSTICE AND INCLUSION.',
  'MY COVENANT IS WITH THE PEOPLE AND THE FUTURE OF NIGER STATE.',
]

export const SIGNATURE = 'I am Alhaji Idris Usman, SHINKAFAN NUPE.'
export const BELIEF = 'And I believe that the time has come for a new Niger State — a state that works, produces, protects, empowers and prospers.'
export const TAGLINE_LEAD = 'NIGER RENAISSANCE 2027:'
export const TAGLINE: [string, string][] = [
  ['POTENTIAL', 'PRODUCTIVITY'],
  ['CHALLENGES', 'OPPORTUNITIES'],
  ['PROMISES', 'PROSPERITY'],
]
export const PRAYER =
  'May Almighty Allah guide our intentions, strengthen our resolve and grant Niger State the leadership and future its people deserve. Ameen.'

/** The chapter rail, in reading order. */
export const CHAPTERS: { id: string; label: string }[] = [
  { id: 'moment', label: 'The moment' },
  { id: 'journey', label: 'My journey' },
  { id: 'conviction', label: 'My conviction' },
  { id: 'vision', label: 'My vision' },
  { id: 'approach', label: 'My approach' },
  { id: 'philosophy', label: 'My philosophy' },
  { id: 'covenant', label: 'My covenant' },
  { id: 'faith', label: 'My faith' },
  { id: 'people', label: 'To the people' },
  { id: 'signed', label: 'Signed' },
]
