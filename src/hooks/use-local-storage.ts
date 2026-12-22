import { useCallback, useState } from 'react'

/**
 * State persisted to localStorage. Used for interface preferences and other
 * non-sensitive values only — never credentials (BR-103).
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? initialValue : (JSON.parse(stored) as T)
    } catch {
      return initialValue
    }
  })

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved = next instanceof Function ? next(current) : next
        try {
          localStorage.setItem(key, JSON.stringify(resolved))
        } catch {
          // Storage unavailable: the value still applies for this session.
        }
        return resolved
      })
    },
    [key],
  )

  return [value, update] as const
}
