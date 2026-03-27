import { useEffect, useState } from 'react'

function readValue<T>(key: string, initialValue: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw === null ? initialValue : (JSON.parse(raw) as T)
  } catch {
    return initialValue
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readValue(key, initialValue))

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be unavailable (private mode, quota) — keep in-memory state.
    }
  }, [key, value])

  return [value, setValue] as const
}
