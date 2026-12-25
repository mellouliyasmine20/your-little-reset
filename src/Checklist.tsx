import { motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { t } from './i18n'
export type Item = { id: string; label: string }
type Props = { items: Item[]; done: string[]; onToggle: (id: string) => void; onRemove?: (id: string) => void }
export default function Checklist({ items, done, onToggle, onRemove }: Props) {
  return <ul className="space-y-1">
    {items.map(({ id, label }) => {
      const checked = done.includes(id)
      return <li key={id} className="flex items-center gap-2">
        <button onClick={() => onToggle(id)} aria-pressed={checked} className="flex flex-1 items-center gap-3 min-h-11 text-left">
          <motion.span whileTap={{ scale: 0.7 }} className={`grid size-6 shrink-0 place-items-center rounded-full border-2 border-wine ${checked ? 'bg-wine text-white' : 'bg-white'}`}>
            {checked && <Check size={14} />}
          </motion.span>
          <span className={checked ? 'line-through opacity-60' : ''}>{t(label)}</span>
        </button>
        {onRemove && <button onClick={() => onRemove(id)} aria-label={`${t('Delete')} ${label}`} className="grid size-11 place-items-center"><X size={16} /></button>}
      </li>
    })}
  </ul>
}
