import type { ExpenseDay, RecentDay } from './types'

const STORAGE_KEY = 'le_registre:recent_days'
const MAX_RECENT = 10

export function getRecentDays(): RecentDay[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as RecentDay[]) : []
  } catch {
    return []
  }
}

export function saveRecentDay(day: ExpenseDay): RecentDay[] {
  const existing = getRecentDays().filter((item) => item.id !== day.id)
  const next: RecentDay[] = [
    {
      id: day.id,
      name: day.name,
      budget_cents: day.budget_cents,
      visitedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, MAX_RECENT)

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignora falhas de armazenamento local (ex: modo privado restrito)
  }

  return next
}

export function removeRecentDay(id: string): RecentDay[] {
  const next = getRecentDays().filter((item) => item.id !== id)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // noop
  }
  return next
}
