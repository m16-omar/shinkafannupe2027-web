import { useEffect, useState } from 'react'

// Shared across pages so navigating back doesn't refetch or flicker.
const cache = new Map<string, unknown>()
const inflight = new Map<string, Promise<unknown>>()

/**
 * Live content from the API, starting from (and falling back to) built-in data.
 * Empty API results also keep the fallback, so a fresh database never shows a blank page.
 */
export function useContent<T>(key: string, fetcher: () => Promise<T[]>, fallback: T[]): T[] {
  const [data, setData] = useState<T[]>(() => (cache.get(key) as T[] | undefined) ?? fallback)

  useEffect(() => {
    if (cache.has(key)) return
    let active = true
    let promise = inflight.get(key) as Promise<T[]> | undefined
    if (!promise) {
      promise = fetcher()
      inflight.set(key, promise)
    }
    promise
      .then((result) => {
        if (result.length > 0) cache.set(key, result)
        if (active && result.length > 0) setData(result)
      })
      .catch((err) => console.warn(`Using built-in ${key}; API unavailable:`, err))
      .finally(() => inflight.delete(key))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return data
}
