/* Site-wide settings. Edit here, not in the pages. */

export const SITE = {
  name: 'Shinkafan Nupe 2027',
  candidate: 'Alhaji Idris Usman Makanta',
  nickname: 'Shinkafan Nupe',
  office: 'Governor, Niger State',
  party: 'Action Democratic Party',
  partyShort: 'ADP',
  partyMottos: ['One Destiny, Action Forward', 'The Credible Alternative'],
  slogan: 'Birthing a New Niger Renaissance',
  values: ['Leadership', 'Service', 'Progress'],
  url: 'https://www.shinkafannupe2027.ng',
  domain: 'www.shinkafannupe2027.ng',
  email: 'info@shinkafannupe2027.ng',
  phoneDisplay: '0803 749 4066',
  phoneIntl: '+2348037494066',
  whatsapp: '2348037494066',
  /** The countdown on the launch page ran to this moment (Lagos time). */
  launchAt: '2026-12-18T00:00:00+01:00',
} as const

/** WhatsApp share link with a message. */
export function whatsappShare(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}
