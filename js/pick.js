export function pickNext(items, seen) {
  const captioned = items.filter((item) => item.caption)
  let pool = captioned.filter((item) => !seen.has(item.id))
  if (pool.length === 0) {
    pool = items.filter((item) => !seen.has(item.id))
  }
  if (pool.length === 0) {
    seen.clear()
    pool = captioned.length > 0 ? captioned : items
  }
  return pool[Math.floor(Math.random() * pool.length)]
}

export function constructionLabel(iso, today) {
  const [year, month, day] = iso.split("-").map(Number)
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  let years = current.getFullYear() - year
  const anniversary = dateInYear(current.getFullYear(), month, day)
  if (anniversary > current) years -= 1
  const start = dateInYear(year + years, month, day)
  const days = Math.round((current - start) / 86400000)
  return `工事中 ${years}年${days}日`
}

function dateInYear(year, month, day) {
  const last = new Date(year, month, 0).getDate()
  return new Date(year, month - 1, Math.min(day, last))
}
