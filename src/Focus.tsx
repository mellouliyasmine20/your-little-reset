import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import type { useTimer, Mode } from './useTimer'
import { TRACKS, type useLofi } from './useLofi'
import { today } from './storage'
import { t as tr, locale } from './i18n'

const LABELS: Record<Mode, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' }
const round = 'grid size-12 place-items-center rounded-full border-2 border-wine bg-white'
export default function Focus({ timer: t, music: m }: { timer: ReturnType<typeof useTimer>; music: ReturnType<typeof useLofi> }) {
  const clock = `${String(Math.floor(t.left / 60)).padStart(2, '0')}:${String(t.left % 60).padStart(2, '0')}`
  const sessions = t.history.filter(s => s.day === today())
  return <div className="grid gap-5 lg:grid-cols-2">
    <section className="paper rounded-[2rem] p-6 text-center">
      <h1 className="font-display text-4xl">{tr('Focus Room')} 🕯️</h1>
      <div className="my-4 flex flex-wrap justify-center gap-2">
        {(Object.keys(LABELS) as Mode[]).map(k => <button key={k} onClick={() => t.select(k)} aria-pressed={t.mode === k} className={`min-h-11 rounded-full px-4 ${t.mode === k ? 'bg-wine text-white' : 'bg-white'}`}>{tr(LABELS[k])}</button>)}
      </div>
      <div className="relative mx-auto w-64">
        <svg viewBox="0 0 120 120" className="-rotate-90">
          <circle cx="60" cy="60" r="54" fill="#fff" stroke="#A9D5FA" strokeWidth="8" />
          <motion.circle cx="60" cy="60" r="54" fill="none" stroke="#5A0A1C" strokeWidth="8" strokeLinecap="round" animate={{ pathLength: 1 - t.left / t.total }} />
        </svg>
        <p role="timer" className="absolute inset-0 grid place-items-center font-display text-6xl">{clock}</p>
      </div>
      <div className="my-4 flex justify-center gap-3">
        <button onClick={t.running ? t.pause : t.start} className="min-h-12 rounded-full bg-wine px-8 text-white">{tr(t.running ? 'Pause' : t.paused ? 'Resume' : 'Start')}</button>
        <button onClick={t.reset} aria-label={tr('Reset timer')} className={round}><RotateCcw /></button>
      </div>
      <div className="flex justify-center gap-3">
        {(Object.keys(LABELS) as Mode[]).map(k => <label key={k} className="text-sm">{tr(LABELS[k])} ({tr('min')})
          <input type="number" min={1} max={180} disabled={t.running || t.paused} value={t.mins[k]} onChange={e => t.setMinutes(k, +e.target.value)} className="mt-1 block w-20 rounded-full bg-white px-3 py-2 text-center disabled:opacity-50" /></label>)}
      </div>
    </section>
    <div className="space-y-5">
      <section className="rounded-3xl bg-sky/50 p-5">
        <h2 className="font-display text-2xl">🎧 {TRACKS[m.track].name}</h2>
        <div aria-hidden className="my-3 flex h-12 items-end gap-1">
          {Array.from({ length: 16 }, (_, i) => <motion.span key={i} className="flex-1 rounded-full bg-wine" animate={{ height: m.playing ? ['20%', `${45 + (i * 37) % 55}%`, '20%'] : '12%' }} transition={{ repeat: m.playing ? Infinity : 0, duration: 0.8 + (i % 5) * 0.15 }} />)}
        </div>
        <div className="flex justify-center gap-3" dir="ltr">
          <button onClick={() => m.step(-1)} aria-label={tr('Previous track')} className={round}><SkipBack /></button>
          <button onClick={m.toggle} aria-label={tr(m.playing ? 'Pause music' : 'Play music')} className={round}>{m.playing ? <Pause /> : <Play />}</button>
          <button onClick={() => m.step(1)} aria-label={tr('Next track')} className={round}><SkipForward /></button>
        </div>
        <label className="mt-3 block text-sm">{tr('Volume')}<input type="range" min={0} max={1} step={0.05} value={m.volume} onChange={e => m.setVolume(+e.target.value)} className="w-full accent-wine" /></label>
        {TRACKS.map((x, i) => <button key={x.name} onClick={() => m.setTrack(i)} className={`block w-full min-h-11 rounded-full px-4 text-start ${i === m.track ? 'bg-white font-bold' : ''}`}>{x.name}</button>)}
      </section>
      <section className="rounded-3xl border-2 border-wine/15 p-5">
        <h2 className="font-display text-2xl">{sessions.length} {tr('sessions today')}</h2>
        {sessions.length === 0 && <p>{tr('Finish a focus session and it shows up here.')}</p>}
        <ul>{sessions.map(s => <li key={s.at}>{new Date(s.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}, {s.minutes} {tr('min')}</li>)}</ul>
      </section>
    </div>
  </div>
}
