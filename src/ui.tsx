import type { ReactNode } from 'react'
import { t } from './i18n'
export const field = 'max-w-full min-h-11 min-w-0 rounded-full border-2 border-wine/20 bg-white px-4'
export const btn = 'min-h-11 rounded-full bg-wine px-5 text-white'
export const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE') }
export const flip = (l: string[], x: string) => l.includes(x) ? l.filter(y => y !== x) : [...l, x]
export const Card = ({ title, sticker, children }: { title: string; sticker: string; children: ReactNode }) =>
  <section className="relative rounded-3xl border-2 border-wine/15 p-5 space-y-3"><span aria-hidden className="absolute -top-3 end-4 rotate-12 text-3xl">{sticker}</span><h2 className="font-display text-2xl">{t(title)}</h2>{children}</section>
