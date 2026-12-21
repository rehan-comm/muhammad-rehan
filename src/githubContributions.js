const DAY = 86400000

export function buildCalendar(contributions) {
  if (!Array.isArray(contributions) || !contributions.length || contributions.length > 371) {
    throw new Error('Invalid contribution data')
  }
  const days = [...contributions].sort((a, b) => String(a.date).localeCompare(String(b.date)))
  days.forEach((day, index) => {
    const timestamp = Date.parse(`${day.date}T00:00:00Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date) || !Number.isFinite(timestamp)
      || new Date(timestamp).toISOString().slice(0, 10) !== day.date
      || !Number.isInteger(day.count) || day.count < 0
      || !Number.isInteger(day.level) || day.level < 0 || day.level > 4
      || (index > 0 && timestamp - Date.parse(`${days[index - 1].date}T00:00:00Z`) !== DAY)) {
      throw new Error('Invalid contribution day')
    }
  })
  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
  const weeks = Math.ceil((offset + days.length) / 7)
  const tiles = Array.from({ length: weeks * 7 }, (_, index) => days[index - offset] ?? null)
  const months = []
  const formatter = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })
  days.forEach((day, index) => {
    const date = new Date(`${day.date}T00:00:00Z`)
    const column = Math.floor((index + offset) / 7) + 1
    if ((index === 0 || date.getUTCDate() === 1) && column <= weeks - 2
      && (!months.length || column - months[months.length - 1].column >= 3)) {
      months.push({ label: formatter.format(date), column, key: day.date })
    }
  })
  return { tiles, weeks, months, total: days.reduce((sum, day) => sum + day.count, 0) }
}
