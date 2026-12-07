/** "18 Dec 2026" */
export function formatDate(date: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = new Date(date)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-GB', opts)
}

/** Splits a date into parts for calendar blocks. */
export function splitDate(date: string) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return { day: '--', month: date, weekday: '', year: '' }
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: d.toLocaleString('en-GB', { month: 'short' }).toUpperCase(),
    weekday: d.toLocaleString('en-GB', { weekday: 'long' }),
    year: String(d.getFullYear()),
  }
}

/** Card issue date, e.g. "18 DEC 2026". */
export function formatIssueDate(date: Date | string = new Date()) {
  return new Date(date).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
}
