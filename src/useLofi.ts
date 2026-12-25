import { useEffect, useRef, useState } from 'react'
import { useStored } from './storage'
// Original music generated in the browser: no audio files, no licences.
export const TRACKS = [
  { name: 'Butter Morning', beat: 2.8, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]] },
  { name: 'Burgundy Library', beat: 3.4, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [50, 53, 57, 60], [52, 56, 59, 62]] },
  { name: 'Blue Window', beat: 3.1, chords: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 71]] },
]
export function useLofi() {
  const [track, setTrack] = useStored('track', 0)
  const [volume, setVolume] = useStored('volume', 0.6)
  const [playing, setPlaying] = useState(false)
  const master = useRef<GainNode | null>(null)

  useEffect(() => {
    if (!playing) return
    const ctx = new AudioContext(), out = ctx.createGain(), filter = ctx.createBiquadFilter()
    filter.frequency.value = 1400; out.gain.value = volume
    filter.connect(out).connect(ctx.destination); master.current = out
    const { chords, beat } = TRACKS[track]
    let next = ctx.currentTime + 0.05, i = 0
    const note = (midi: number, t: number, len: number, peak: number) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12)
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + len)
      o.connect(g).connect(filter); o.start(t); o.stop(t + len)
    }
    const schedule = () => {
      while (next < ctx.currentTime + 1.5) {
        const c = chords[i++ % chords.length]
        c.forEach((m, k) => note(m, next + k * 0.06, beat, 0.12))
        note(c[0] - 12, next, beat, 0.2)
        ;[2, 3, 1].forEach((n, k) => note(c[n] + 12, next + beat * (k + 1) / 4, 0.7, 0.07))
        next += beat
      }
    }
    void ctx.resume(); schedule()
    const id = setInterval(schedule, 200)
    return () => { clearInterval(id); void ctx.close() }
  }, [playing, track])
  useEffect(() => { if (master.current) master.current.gain.value = volume }, [volume])

  const step = (d: number) => setTrack((track + d + TRACKS.length) % TRACKS.length)
  return { track, setTrack, volume, setVolume, playing, toggle: () => setPlaying(!playing), step }
}
