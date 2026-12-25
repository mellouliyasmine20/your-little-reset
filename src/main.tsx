import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Home, Timer, Sprout, Moon, BookOpen, ChartColumn, Settings } from 'lucide-react'
import Dashboard from './Dashboard'
import './index.css'
import Habits from './Habits'
import Salah from './Salah'
import Study from './Study'
import { Stats, Settings as Prefs } from './More'
import { setLang, t } from './i18n'
import { useStored } from './storage'
import Focus from './Focus'
import { useTimer } from './useTimer'
import { useLofi } from './useLofi'
import { today } from './storage'

const NAV = [['Home', Home], ['Focus', Timer], ['Habits', Sprout], ['Salah', Moon], ['Study', BookOpen], ['Stats', ChartColumn], ['Settings', Settings]] as const

function App() {
  const [page, setPage] = useState<string>('Home')
  const timer = useTimer(), music = useLofi()
  const [lang, setLanguage] = useStored('lang', 'en')
  setLang(lang)
  const studied = timer.history.filter(s => s.day === today()).reduce((n, s) => n + s.minutes, 0)
  return <MotionConfig reducedMotion="user">
    <nav className="fixed z-10 inset-x-0 bottom-0 grid grid-cols-7 bg-wine text-white pb-[env(safe-area-inset-bottom)] md:end-auto md:top-0 md:w-52 md:flex md:flex-col md:gap-1 md:p-3">
      <p className="hidden md:block font-display text-3xl p-3">Your Little Reset ♡</p>
      {NAV.map(([label, Icon]) =>
        <button key={label} onClick={() => setPage(label)} aria-current={page === label ? 'page' : undefined}
          className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 min-h-14 md:min-h-11 md:px-3 md:rounded-full text-[10px] md:text-base ${page === label ? 'bg-butter text-wine' : ''}`}>
          <Icon size={20} />{t(label)}
        </button>)}
    </nav>
    <main className="md:ms-52 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-28 md:p-8">
      <AnimatePresence mode="wait">
        <motion.div key={page} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {page === 'Home' ? <Dashboard studied={studied} openFocus={() => setPage('Focus')} /> :
           page === 'Focus' ? <Focus timer={timer} music={music} /> :
            page === 'Habits' ? <Habits /> : page === 'Salah' ? <Salah /> : page === 'Study' ? <Study /> :
           page === 'Stats' ? <Stats sessions={timer.history} /> : <Prefs lang={lang} setLanguage={setLanguage} />}
        </motion.div>
      </AnimatePresence>
    </main>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App />)
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('/sw.js')
