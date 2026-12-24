export const email = 'rigamamba@gmail.com'
export const phone = '+371 24 848 004'
export const tel = 'tel:' + phone.replaceAll(' ', '')
export const rates = [
  { price: 140, slots: ['17:00', '17:30', '18:00'] },
  { price: 170, slots: ['10:00', '14:00', '18:00'] },
]
export function rigaToday(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Riga' }).format(now)
}
export const asDate = (iso) => new Date(iso + 'T12:00:00Z')
export const key = (d) => d.toISOString().slice(0, 10)
export function category(date) {
  return [5, 6, 0].includes(asDate(date).getUTCDay()) ? 1 : 0
}
export function nextDate(today, kind) {
  const d = asDate(today)
  do {
    d.setUTCDate(d.getUTCDate() + 1)
  } while (kind !== undefined && category(key(d)) !== kind)
  return key(d)
}
export function monthGrid(month) {
  const start = asDate(month + '-01')
  const empty = (start.getUTCDay() + 6) % 7
  const last = new Date(start)
  last.setUTCMonth(start.getUTCMonth() + 1, 0)
  return [
    ...Array(empty).fill(null),
    ...Array.from(
      { length: last.getUTCDate() },
      (_, i) => month + '-' + String(i + 1).padStart(2, '0'),
    ),
  ]
}
