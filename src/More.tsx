import { useState } from 'react'
import { useStored } from './storage'
import { ago, btn, field, Card } from './ui'
import { t } from './i18n'
import type { Session } from './useTimer'
const read = <T,>(k: string, f: T): T => { try { return JSON.parse(localStorage.getItem('ylr:' + k)!) ?? f } catch { return f } }
export function Stats({ sessions }: { sessions: Session[] }) {
  const week = [6, 5, 4, 3, 2, 1, 0].map(ago)
  const habits = read<Record<string, string[]>>('habitLog', {}), salah = read<Record<string, string[]>>('salahLog', {})
  const records = read<{ day: string; minutes: number }[]>('studyRecords', [])
  const mins = (l: { day: string; minutes: number }[], d: string) => l.filter(x => x.day === d).reduce((a, x) => a + x.minutes, 0)
  const charts: [string, number[]][] = [['Focus hours', week.map(d => mins(sessions, d) / 60)], ['Study hours', week.map(d => mins(records, d) / 60)], ['Habits done', week.map(d => habits[d]?.length ?? 0)], ['Prayers', week.map(d => salah[d]?.length ?? 0)]]
  return <div className="grid gap-6 md:grid-cols-2">{charts.map(([name, v]) => <Card key={name} title={name} sticker="⭐">
    <div className="flex h-32 items-end gap-2">{v.map((n, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end text-center text-xs">{+n.toFixed(1)}<span className="rounded-t-full bg-wine" style={{ height: `${n / Math.max(1, ...v) * 80}%` }} /></div>)}</div></Card>)}
    <p>{t('Tasks done')}: {read<string[]>('doneTasks', []).length} · {t('Objectives done')}: {read<string[]>('studyDone', []).length}</p></div>
}
export function Settings({ lang, setLanguage }: { lang: string; setLanguage: (l: string) => void }) {
  const [sound, setSound] = useStored('sound', true)
  const [sure, setSure] = useState(false)
  return <Card title="Settings" sticker="🌸">
    <label className="block">{t('Language')} <select className={field} value={lang} onChange={e => setLanguage(e.target.value)}><option value="en">English</option><option value="ar">العربية</option></select></label>
    <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={sound} onChange={e => setSound(e.target.checked)} />{t('Timer sound')}</label>
    <button className={btn} onClick={() => { if (!sure) return setSure(true); Object.keys(localStorage).filter(k => k.startsWith('ylr:')).forEach(k => localStorage.removeItem(k)); location.reload() }}>{t(sure ? 'Tap again to confirm' : 'Erase all data')}</button>
  </Card>
}
