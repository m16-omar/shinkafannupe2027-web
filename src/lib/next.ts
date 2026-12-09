/** A same-site path from ?next=, so login/sign-up can return people where they were. Anything else is ignored. */
export function safeNext(params: URLSearchParams, fallback = '/dashboard'): string {
  const next = params.get('next') ?? ''
  return next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback
}
