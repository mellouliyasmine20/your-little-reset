import { useState } from 'react'
import Checklist from './Checklist'
import { useStored, today } from './storage'
import { ago, btn, field, flip, Card } from './ui'
import { t, locale } from './i18n'
type Task = { id: string; label: string }
export type Record_ = { day: string; subject: string; minutes: number }
export default function Study() {
  const [subjects, setSubjects] = useStored('subjects', ['Artificial Intelligence', 'Machine Learning', 'Data Science', 'Python'])
  const [tasks, setTasks] = useStored<Task[]>('studyTasks', [])
  const [done, setDone] = useStored<string[]>('studyDone', [])
  const [records, setRecords] = useStored<Record_[]>('studyRecords', [])
  const [plan, setPlan] = useStored<string[]>('schedule', Array(7).fill(''))
  const [notes, setNotes] = useStored('notes', '')
  const [f, setF] = useState({ subject: '', name: '', task: '', due: '', priority: 'Medium', minutes: 30 })
  const subject = f.subject || subjects[0] || ''
  const sum = (n: number) => (records.filter(r => r.day >= ago(n - 1)).reduce((a, r) => a + r.minutes, 0) / 60).toFixed(1)
  return <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 *:min-w-0">
    <Card title="Subject" sticker="📚">
      <div className="flex flex-wrap gap-2">{subjects.map(s => <button key={s} aria-label={`${t('Delete')} ${s}`} onClick={() => setSubjects(subjects.filter(x => x !== s))} className="min-h-11 rounded-full bg-butter px-4">{t(s)} ×</button>)}</div>
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); const n = f.name.trim(); if (n && !subjects.includes(n)) setSubjects([...subjects, n]); setF({ ...f, name: '' }) }}>
        <input className={field} placeholder={t('New subject')} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /><button className={btn}>{t('Add')}</button></form>
      <select aria-label={t('Subject')} className={field} value={subject} onChange={e => setF({ ...f, subject: e.target.value })}>{subjects.map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
      <div className="flex gap-2"><input type="number" min={1} aria-label={t('Minutes studied')} className={field + ' w-24'} value={f.minutes} onChange={e => setF({ ...f, minutes: +e.target.value })} />
        <button className={btn} onClick={() => f.minutes > 0 && setRecords([...records, { day: today(), subject, minutes: f.minutes }])}>{t('Record')}</button></div>
      <p>{t('Study hours')}: {t('This week')} {sum(7)} · {t('This month')} {sum(30)}</p>
    </Card>
    <Card title="Task or goal" sticker="🖇️">
      <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (!f.task.trim()) return; setTasks([...tasks, { id: String(Date.now()), label: [f.task.trim(), t(subject), f.due, t(f.priority)].filter(Boolean).join(' · ') }]); setF({ ...f, task: '' }) }}>
        <input className={field} placeholder={t('Task or goal')} value={f.task} onChange={e => setF({ ...f, task: e.target.value })} />
        <input type="date" aria-label={t('Deadline')} className={field} value={f.due} onChange={e => setF({ ...f, due: e.target.value })} />
        <select className={field} value={f.priority} onChange={e => setF({ ...f, priority: e.target.value })}>{['High', 'Medium', 'Low'].map(p => <option key={p} value={p}>{t(p)}</option>)}</select>
        <button className={btn}>{t('Add')}</button></form>
      <Checklist items={tasks} done={done} onToggle={id => setDone(flip(done, id))} onRemove={id => setTasks(tasks.filter(x => x.id !== id))} />
    </Card>
    <Card title="Weekly schedule" sticker="🗓️">{plan.map((v, i) => <label key={i} className="flex items-center gap-2"><span className="w-20">{new Date(2024, 0, 1 + i).toLocaleDateString(locale(), { weekday: 'short' })}</span><input className={field + ' flex-1'} value={v} onChange={e => setPlan(plan.map((x, j) => j === i ? e.target.value : x))} /></label>)}</Card>
    <Card title="Notes" sticker="📝"><textarea aria-label={t('Notes')} rows={10} className="w-full rounded-2xl bg-butter/40 p-3" value={notes} onChange={e => setNotes(e.target.value)} /></Card>
  </div>
}
