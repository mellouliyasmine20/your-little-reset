import { useEffect, useState } from 'react'
// Single access point to storage: swap this for IndexedDB or cloud sync later.
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem('ylr:' + key); return raw ? JSON.parse(raw) as T : initial }
    catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem('ylr:' + key, JSON.stringify(value)) } catch { /* storage unavailable */ }
  }, [key, value])
  return [value, setValue] as const
}
// Local date (not UTC), so the day changes at your midnight.
export const today = () => new Date().toLocaleDateString('sv-SE')
