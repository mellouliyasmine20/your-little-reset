import { useEffect, useRef, useState } from 'react'
import { today, useStored } from './storage'
export type Mode = 'focus' | 'short' | 'long'
export type Session = { at: number; day: string; minutes: number }

// Lives in App, so it keeps running across pages. Time comes from a saved end timestamp, so it cannot drift.
export function useTimer() {
  const [mins, setMins] = useStored<Record<Mode, number>>('durations', { focus: 25, short: 5, long: 15 })
  const [state, setState] = useStored<{ mode: Mode; endsAt: number | null; left: number | null }>('timer', { mode: 'focus', endsAt: null, left: null })
  const [history, setHistory] = useStored<Session[]>('sessions', [])
  const [, tick] = useState(0)
  const audio = useRef<AudioContext | null>(null)
  const total = mins[state.mode] * 60
  const left = state.endsAt ? Math.max(0, Math.ceil((state.endsAt - Date.now()) / 1000)) : state.left ?? total

  useEffect(() => {
    if (!state.endsAt) return
    const end = state.endsAt
    let fired = false
    const check = () => {
      tick(n => n + 1)
      if (fired || Date.now() < end) return
      fired = true
      let next: Mode = 'focus'
      if (state.mode === 'focus') {
        setHistory(h => [{ at: end, day: today(), minutes: mins.focus }, ...h])
        next = (history.length + 1) % 4 === 0 ? 'long' : 'short'
      }
      setState({ mode: next, endsAt: null, left: null })
      const ctx = audio.current
      if (ctx && localStorage.getItem('ylr:sound') !== 'false') [660, 880, 990].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.25
        o.frequency.value = f; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
        o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.6)
      })
    }
    check()
    const id = setInterval(check, 250)
    return () => clearInterval(id)
  }, [state.endsAt])

  return {
    mins, history, left, total, mode: state.mode, running: !!state.endsAt, paused: !state.endsAt && state.left !== null,
    start() { audio.current ??= new AudioContext(); void audio.current.resume(); setState({ ...state, endsAt: Date.now() + left * 1000 }) },
    pause: () => setState({ ...state, endsAt: null, left }),
    reset: () => setState({ ...state, endsAt: null, left: null }),
    select: (mode: Mode) => setState({ mode, endsAt: null, left: null }),
    setMinutes: (m: Mode, v: number) => setMins({ ...mins, [m]: Math.min(180, Math.max(1, Math.round(v) || 1)) }),
  }
}
