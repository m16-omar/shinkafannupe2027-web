import { sendAnalytics } from '../services/api'

/*
 * First-party, cookie-free analytics. A random visitor ID lives in localStorage
 * and a session ID in sessionStorage; nothing personal is sent.
 */

function randomId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')
}

function stored(storage: () => Storage, key: string) {
  try {
    let value = storage().getItem(key)
    if (!value) {
      value = randomId()
      storage().setItem(key, value)
    }
    return value
  } catch {
    return ''
  }
}

let firstPageView = true

/** Where this visit came from, remembered for the whole session (like GA's session source). */
function sourceHint() {
  try {
    const params = new URLSearchParams(window.location.search)
    const utm = params.get('utm_source') || params.get('ref') || params.get('source')
    if (utm) {
      sessionStorage.setItem('sn.source', utm)
      return utm
    }
    const saved = sessionStorage.getItem('sn.source')
    if (saved) return saved
    const host = document.referrer ? new URL(document.referrer).hostname : ''
    const source = host && host !== window.location.hostname ? host : 'direct'
    sessionStorage.setItem('sn.source', source)
    return source
  } catch {
    return ''
  }
}

export type TrackedEvent = 'page_view' | 'card_download' | 'whatsapp_share' | 'registration' | 'login' | 'volunteer' | 'update_signup'

export function track(event: TrackedEvent, path = window.location.pathname) {
  // Only the landing page view carries the external referrer; later views are in-site navigation.
  const referrer = firstPageView ? document.referrer : ''
  if (event === 'page_view') firstPageView = false
  sendAnalytics({
    event,
    path,
    title: document.title,
    referrer,
    source: sourceHint(),
    visitor_id: stored(() => localStorage, 'sn.vid'),
    session_id: stored(() => sessionStorage, 'sn.sid'),
  })
}
