import { useState, type FormEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import Checklist, { type Item } from './Checklist'
import { today, useStored } from './storage'
import { HABITS, PRAYERS, type Habit } from './data'
import { t, locale } from './i18n'

const QUOTES = ['Small steps still move you forward.', 'Begin with one gentle task.', 'Progress, not perfection.', 'Your future self will thank you.']
const flip = (list: string[], id: string) => list.includes(id) ? list.filter(x => x !== id) : [...list, id]

function Card({ title, tone = 'bg-white', children }: { title: string; tone?: string; children: ReactNode }) {
  return <section className={`rounded-3xl border-2 border-wine/15 p-5 ${tone}`}>
    <h2 className="font-display text-2xl mb-2">{t(title)}</h2>{children}
  </section>
}

export default function Dashboard({ studied, openFocus }: { studied: number; openFocus: () => void }) {
  const day = today()
  const [name, setName] = useStored('name', 'Yasmina')
  const [tasks, setTasks] = useStored<Item[]>('tasks', [])
  const [doneTasks, setDoneTasks] = useStored<string[]>('doneTasks', [])
  const [habits, setHabits] = useStored<Record<string, string[]>>('habitLog', {})
  const [salah, setSalah] = useStored<Record<string, string[]>>('salahLog', {})
  const [list] = useStored<Habit[]>('habits', HABITS)
  const [draft, setDraft] = useState('')

  const h = habits[day] ?? [], s = salah[day] ?? []
  const total = tasks.length + list.length
  const progress = Math.round((tasks.filter(t => doneTasks.includes(t.id)).length + h.filter(x => list.some(l => l.id === x)).length) / total * 100)

  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!draft.trim()) return
    setTasks([...tasks, { id: Date.now().toString(), label: draft.trim() }])
    setDraft('')
  }

  return <div className="space-y-5">
    <header className="paper relative overflow-hidden rounded-[2rem] p-6 md:p-10">
      <p>{new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 className="font-display text-4xl md:text-6xl">{t('Hello,')}{' '}
        <input aria-label={t('Your name')} value={name} onChange={e => setName(e.target.value)} className="w-48 bg-transparent border-b-2 border-dashed border-wine/40" />
      </h1>
      <p className="mt-2">{t(QUOTES[new Date().getDate() % QUOTES.length])}</p>
      <motion.span aria-hidden animate={{ rotate: [-6, 6, -6] }} transition={{ repeat: Infinity, duration: 6 }} className="absolute right-4 top-3 text-5xl">🎀</motion.span>
      <div className="mt-6 h-4 rounded-full bg-white" role="progressbar" aria-label="Tasks and habits done today" aria-valuenow={progress}>
        <motion.div className="h-full rounded-full bg-wine" animate={{ width: `${progress}%` }} />
      </div>
      <p className="mt-1 text-sm">{progress}% {t('of today’s tasks and habits')}{progress === 100 && ' ✨ beautifully done'}</p>
    </header>
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-sky/50 p-5">
      <p className="font-display text-2xl">📚 {studied} {t('focus minutes today')}</p>
      <button onClick={openFocus} className="min-h-11 rounded-full bg-wine px-6 text-white">{t('Open Focus Room')}</button>
    </section>
    <div className="grid gap-5 lg:grid-cols-3">
      <Card title="Today’s tasks">
        <form onSubmit={add} className="flex gap-2 mb-2">
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder={t('Add a task')} className="min-w-0 flex-1 rounded-full border-2 border-wine/20 px-4" />
          <button className="min-h-11 rounded-full bg-wine px-5 text-white">{t('Add')}</button>
        </form>
        {tasks.length === 0 && <p className="text-sm">{t('Nothing yet. Add your first task.')}</p>}
        <Checklist items={tasks} done={doneTasks} onToggle={id => setDoneTasks(flip(doneTasks, id))} onRemove={id => setTasks(tasks.filter(t => t.id !== id))} />
      </Card>
      <Card title="Habits" tone="bg-sky/40">
        <Checklist items={list} done={h} onToggle={id => setHabits({ ...habits, [day]: flip(h, id) })} />
      </Card>
      <Card title="Salah" tone="bg-butter/50">
        <Checklist items={PRAYERS} done={s} onToggle={id => setSalah({ ...salah, [day]: flip(s, id) })} />
      </Card>
    </div>
  </div>
}
