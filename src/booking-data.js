// Demo-only sample availability. There is no backend: every slot here is fixture data.
export const SLOT_TIMES = ['10:00', '11:30', '13:00', '15:30', '17:00']
export const DAYS_AHEAD = 30

// Dates are 'YYYY-MM-DD' keys in India Standard Time, handled as UTC so the visitor's own timezone never shifts them.
export const todayIST = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now)
export const addDays = (key, n) => { const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
export const weekday = key => new Date(key + 'T00:00:00Z').getUTCDay()

// Starts tomorrow so no sample slot is already in the past. Sundays are closed (no entry),
// the first open day from day 3 on is fully booked, and every other open day has one booked slot.
export function getAvailability(today = todayIST()) {
  const days = {}
  let fullDay = null
  for (let i = 1; i <= DAYS_AHEAD; i++) {
    const key = addDays(today, i)
    if (weekday(key) === 0) continue
    if (!fullDay && i >= 3) fullDay = key
    const full = fullDay === key
    days[key] = { full, slots: SLOT_TIMES.map((time, s) => ({ time, booked: full || s === i % SLOT_TIMES.length })) }
  }
  return days
}
