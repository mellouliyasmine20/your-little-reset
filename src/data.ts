export type Habit = { id: string; label: string; cat?: string }
export const HABITS: Habit[] = ['No unnecessary phone use', 'No social media while studying', 'Read a book', 'Drink enough water', 'Wake up early'].map(l => ({ id: l, label: l }))
export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map(l => ({ id: l, label: l }))
