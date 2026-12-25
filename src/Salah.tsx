import { useState } from 'react'
import Checklist from './Checklist'
import { useStored, today } from './storage'
import { ago, flip, Card } from './ui'
import { t } from './i18n'
import { PRAYERS } from './data'
export default function Salah() {
  const [log, setLog] = useStored<Record<string, string[]>>('salahLog', {})
  const [day, setDay] = useState(today())
  const now = new Date(), month = today().slice(0, 8)
  const days = Array.from({ length: now.getDate() }, (_, i) => month + String(i + 1).padStart(2, '0'))
  const rate = (ds: string[]) => Math.round(ds.reduce((n, d) => n + (log[d]?.length ?? 0), 0) / (ds.length * 5) * 100)
  return <div className="grid gap-6 lg:grid-cols-2">
    <Card title="Salah" sticker="🌙">
      <p>{day} · {(log[day]?.length ?? 0) * 20}%</p>
      <Checklist items={PRAYERS} done={log[day] ?? []} onToggle={p => setLog({ ...log, [day]: flip(log[day] ?? [], p) })} />
    </Card>
    <Card title="This month" sticker="✨">
      <p className="text-sm">{t('Tap a day to edit it')}</p>
      <div className="grid grid-cols-7 gap-1">{days.map((d, i) => <button key={d} onClick={() => setDay(d)} className={`min-h-11 rounded-xl ${d === day ? 'ring-2 ring-wine' : ''} ${(log[d]?.length ?? 0) === 5 ? 'bg-wine text-white' : log[d]?.length ? 'bg-butter' : 'bg-sky/30'}`}>{i + 1}</button>)}</div>
      <p>{t('This week')}: {rate([0, 1, 2, 3, 4, 5, 6].map(ago))}% · {t('This month')}: {rate(days)}%</p>
    </Card>
  </div>
}
