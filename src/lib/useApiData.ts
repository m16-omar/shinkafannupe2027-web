import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data from the API with explicit loading, error and retry states.
 * `key` changes trigger a reload; pass null to skip loading.
 */
export function useApiData<T>(key: string | null, fetcher: () => Promise<T>) {
  const [state, setState] = useState<{ key: string | null; data?: T; error?: unknown }>({ key: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (key === null) return
    let live = true
    fetcher()
      .then((data) => { if (live) setState({ key: `${key}#${attempt}`, data }) })
      .catch((error) => { if (live) setState({ key: `${key}#${attempt}`, error }) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const current = state.key === `${key}#${attempt}`
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const set = useCallback((data: T) => setState({ key: `${key}#${attempt}`, data }), [key, attempt])
  return {
    data: current ? state.data : undefined,
    error: current ? state.error : undefined,
    loading: key !== null && !current,
    retry,
    set,
  }
}
