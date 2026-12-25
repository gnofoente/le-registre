import { useEffect, useState } from 'react'
import { Link } from 'wouter'
import { CalendarDays, ChevronRight, Trash2 } from 'lucide-react'
import { formatBRL, formatShortDate } from '../../lib/format'
import { isSupabaseConfigured } from '../../lib/supabase'
import { deleteDay, listDays } from './api'
import { DeleteDayModal } from './DeleteDayModal'
import type { ExpenseDaySummary } from './types'

export function DaysList() {
  const [days, setDays] = useState<ExpenseDaySummary[]>([])
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState<string | null>(null)
  const [dayToDelete, setDayToDelete] = useState<ExpenseDaySummary | null>(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return

    let active = true

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const loaded = await listDays()
        if (active) setDays(loaded)
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar os dias.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  if (!isSupabaseConfigured) return null

  async function handleConfirmDelete() {
    if (!dayToDelete) return
    await deleteDay(dayToDelete.id)
    setDays((prev) => prev.filter((item) => item.id !== dayToDelete.id))
    setDayToDelete(null)
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-france-blue" />
            <h2 className="text-sm font-bold text-slate-900">Dias registrados</h2>
          </div>
          {!loading && !error && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {days.length} {days.length === 1 ? 'dia' : 'dias'}
            </span>
          )}
        </div>

        {loading && (
          <p className="py-6 text-center text-sm text-slate-400">
            Carregando dias...
          </p>
        )}

        {!loading && error && (
          <p className="rounded-lg bg-france-red-soft px-3 py-2 text-xs font-medium text-france-red-dark">
            {error}
          </p>
        )}

        {!loading && !error && days.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-400">
            Nenhum dia registrado ainda.
          </p>
        )}

        {!loading && !error && days.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {days.map((day) => {
              const remainingCents = day.budget_cents - day.total_spent_cents
              const isOverBudget = remainingCents < 0

              return (
                <li
                  key={day.id}
                  className="flex items-center gap-1 py-2 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/day/${day.id}`}
                    className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-2 py-2 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-france-blue">
                          {day.name}
                        </p>
                        <span className="shrink-0 text-xs text-slate-400">
                          {formatShortDate(day.created_at)}
                        </span>
                      </div>
                      <p className="tabular-nums mt-0.5 text-xs text-slate-500">
                        Gasto {formatBRL(day.total_spent_cents)} de{' '}
                        {formatBRL(day.budget_cents)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`tabular-nums rounded-full px-2 py-0.5 text-xs font-semibold ${
                          isOverBudget
                            ? 'bg-france-red-soft text-france-red-dark'
                            : 'bg-france-blue-soft text-france-blue'
                        }`}
                      >
                        {isOverBudget ? '-' : ''}
                        {formatBRL(Math.abs(remainingCents))}
                      </span>
                      <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-france-blue" />
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDayToDelete(day)}
                    aria-label={`Excluir ${day.name}`}
                    title="Excluir dia"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-france-red-soft hover:text-france-red"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {dayToDelete && (
        <DeleteDayModal
          dayName={dayToDelete.name}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDayToDelete(null)}
        />
      )}
    </>
  )
}
