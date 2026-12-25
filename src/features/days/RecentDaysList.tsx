import { useState } from 'react'
import { Link } from 'wouter'
import { Clock, ChevronRight, X } from 'lucide-react'
import { formatBRL, formatShortDate } from '../../lib/format'
import { getRecentDays, removeRecentDay } from './storage'
import type { RecentDay } from './types'

export function RecentDaysList() {
  const [days, setDays] = useState<RecentDay[]>(() => getRecentDays())

  if (days.length === 0) return null

  function handleRemove(id: string) {
    setDays(removeRecentDay(id))
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3 flex items-center gap-2">
        <Clock className="h-4 w-4 text-france-blue" />
        <h2 className="text-sm font-bold text-slate-900">Dias recentes</h2>
        <span className="ml-auto text-xs text-slate-400">Neste dispositivo</span>
      </div>

      <ul className="divide-y divide-slate-100">
        {days.map((day) => (
          <li key={day.id} className="flex items-center gap-2 py-2.5 first:pt-0 last:pb-0">
            <Link
              href={`/day/${day.id}`}
              className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-lg px-1 py-0.5 transition hover:bg-slate-50"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-france-blue">
                  {day.name}
                </p>
                <p className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                  <span className="tabular-nums">
                    Orçamento: {formatBRL(day.budget_cents)}
                  </span>
                  <span>·</span>
                  <span>{formatShortDate(day.visitedAt)}</span>
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-france-blue" />
            </Link>

            <button
              type="button"
              onClick={() => handleRemove(day.id)}
              title="Remover dos recentes"
              aria-label={`Remover ${day.name} dos recentes`}
              className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-france-red-soft hover:text-france-red"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
