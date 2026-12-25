import { useState } from 'react'
import { X } from 'lucide-react'
import Checklist from './Checklist'
import { useStored, today } from './storage'
import { ago, btn, field, flip, Card } from './ui'
import { t } from './i18n'
import { HABITS, type Habit } from './data'
export default function Habits() {
  const [list, setList] = useStored<Habit[]>('habits', HABITS)
  const [log, setLog] = useStored<Record<string, string[]>>('habitLog', {})
  const [d, setD] = useStored('detox', { days: 7, goal: '', avoid: '', done: [] as string[], notes: {} as Record<string, string> })
  const [name, setName] = useState(''), [cat, setCat] = useState('')
  const day = today()
  const streak = (id: string) => { let i = log[day]?.includes(id) ? 0 : 1, n = 0; while (log[ago(i++)]?.includes(id)) n++; return n }
  return <div className="grid gap-6 lg:grid-cols-2">
    <Card title="Habits" sticker="🌷">
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (name.trim()) setList([...list, { id: String(Date.now()), label: name.trim(), cat }]); setName('') }}>
        <input className={field} value={name} onChange={e => setName(e.target.value)} placeholder={t('New habit')} />
        <input className={field} value={cat} onChange={e => setCat(e.target.value)} placeholder={t('Category')} />
        <button className={btn}>{t('Add')}</button></form>
      {list.map(h => <div key={h.id} className="rounded-2xl bg-sky/30 p-3">
        <Checklist items={[h]} done={log[day] ?? []} onToggle={id => setLog({ ...log, [day]: flip(log[day] ?? [], id) })} onRemove={id => setList(list.filter(x => x.id !== id))} />
        <input aria-label={h.label} className="w-full bg-transparent text-sm" value={t(h.label)} onChange={e => setList(list.map(x => x.id === h.id ? { ...x, label: e.target.value } : x))} />
        <p className="text-sm">{h.cat} 🔥 {streak(h.id)} {t('day streak')}</p>
        <div className="flex gap-1" aria-label={t('Last 7 days')}>{[6, 5, 4, 3, 2, 1, 0].map(n => <span key={n} title={ago(n)} className={`h-3 flex-1 rounded-full ${log[ago(n)]?.includes(h.id) ? 'bg-wine' : 'bg-white'}`} />)}</div>
      </div>)}
    </Card>
    <Card title="Dopamine Detox" sticker="🎀">
      <label className="block">{t('Days')} <input type="number" min={1} max={365} className={field} value={d.days} onChange={e => setD({ ...d, days: Math.max(1, +e.target.value) })} /></label>
      <textarea className="w-full rounded-2xl bg-butter/50 p-3" placeholder={t('Daily objective')} value={d.goal} onChange={e => setD({ ...d, goal: e.target.value })} />
      <textarea className="w-full rounded-2xl bg-butter/50 p-3" placeholder={t('Restricted activities')} value={d.avoid} onChange={e => setD({ ...d, avoid: e.target.value })} />
      <button className={btn} aria-pressed={d.done.includes(day)} onClick={() => setD({ ...d, done: flip(d.done, day) })}>{d.done.includes(day) ? '✓ ' : ''}{t('I stayed on track today')}</button>
      <progress className="w-full accent-wine" max={d.days} value={d.done.length} /><p>{d.done.length}/{d.days} {t('days completed')}</p>
      <textarea className="w-full rounded-2xl bg-sky/30 p-3" placeholder={t('Today’s reflection')} value={d.notes[day] ?? ''} onChange={e => setD({ ...d, notes: { ...d.notes, [day]: e.target.value } })} />
    </Card>
  </div>
}
