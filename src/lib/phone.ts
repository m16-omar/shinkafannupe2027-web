/** Nigerian mobile number in local form (08031234567), or null. Accepts +234, spaces and dashes. */
export function normalisePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('234') && digits.length === 13) digits = '0' + digits.slice(3)
  else if (digits.length === 10 && /^[789]/.test(digits)) digits = '0' + digits
  return /^0[789][01]\d{8}$/.test(digits) ? digits : null
}

export const PHONE_ERROR = 'Enter a valid Nigerian mobile number, e.g. 0803 123 4567.'
