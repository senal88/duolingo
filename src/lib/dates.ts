/* Datas locais em formato estável (yyyy-mm-dd) e utilitários de tempo. */

export const dayKey = (d: Date = new Date()): string => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const monthKey = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

export const addDays = (key: string, delta: number): string => {
  const [y, m, d] = key.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + delta)
  return dayKey(dt)
}

export const daysBetween = (a: string, b: string): number => {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  const t1 = new Date(y1, m1 - 1, d1).getTime()
  const t2 = new Date(y2, m2 - 1, d2).getTime()
  return Math.round((t2 - t1) / 86400000)
}

export const weekStart = (d: Date = new Date()): string => {
  const dt = new Date(d)
  const dow = (dt.getDay() + 6) % 7 // segunda = 0
  dt.setDate(dt.getDate() - dow)
  return dayKey(dt)
}

export const lastNDays = (n: number, from: Date = new Date()): string[] => {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date(from)
    dt.setDate(dt.getDate() - i)
    out.push(dayKey(dt))
  }
  return out
}

export const weekdayShort = (key: string): string => {
  const [y, m, d] = key.split('-').map(Number)
  return ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][new Date(y, m - 1, d).getDay()]
}

export const formatMinutes = (min: number): string => {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const r = min % 60
  return r === 0 ? `${h} h` : `${h} h ${r} min`
}

export const relativeLabel = (ts: number): string => {
  const diff = Date.now() - ts
  const min = Math.round(diff / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  return `há ${d} d`
}
