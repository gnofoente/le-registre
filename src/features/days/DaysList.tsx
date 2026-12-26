import { useState } from 'react'
import { Link } from 'wouter'
import { ChevronRight, Trash2 } from 'lucide-react'
import { formatBRL, formatShortDate } from '../../lib/format'
import { isSupabaseConfigured } from '../../lib/supabase'
import { DeleteDayModal } from './DeleteDayModal'
import { useDaysQuery, useDeleteDayMutation } from './queries'
import type { ExpenseDaySummary } from './types'

export function DaysList() {
  const { data: days = [], isLoading, error } = useDaysQuery()
  const deleteDayMutation = useDeleteDayMutation()
  const [dayToDelete, setDayToDelete] = useState<ExpenseDaySummary | null>(null)

  if (!isSupabaseConfigured) return null

  const errorMessage = error
    ? error instanceof Error
      ? error.message
      : 'Erro ao carregar os dias.'
    : null

  async function handleConfirmDelete() {
    if (!dayToDelete) return
    await deleteDayMutation.mutateAsync(dayToDelete.id)
    setDayToDelete(null)
  }

  return (
    <>
      <section>
        <div className="mb-3 flex items-baseline gap-2">
          <h2 className="font-serif text-xl font-semibold tracking-tight text-slate-900">
            Dias registrados
          </h2>
          {!isLoading && !errorMessage && (
            <span className="text-sm font-medium text-slate-400">
              ({days.length})
            </span>
          )}
        </div>

        {isLoading && (
          <p className="py-8 text-center text-sm text-slate-400">
            Carregando dias...
          </p>
        )}

        {!isLoading && errorMessage && (
          <p className="rounded-lg bg-france-red-soft px-3 py-2 text-xs font-medium text-france-red-dark">
            {errorMessage}
          </p>
        )}

        {!isLoading && !errorMessage && days.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
            <p className="text-sm text-slate-400">Nenhum dia registrado ainda.</p>
            <p className="mt-1 text-xs text-slate-400">
              Crie o primeiro dia acima para começar.
            </p>
          </div>
        )}

        {!isLoading && !errorMessage && days.length > 0 && (
          <ul className="divide-y divide-dotted divide-slate-200">
            {days.map((day) => {
              const remainingCents = day.budget_cents - day.total_spent_cents
              const isOverBudget = remainingCents < 0

              return (
                <li
                  key={day.id}
                  className="flex items-center gap-1 py-2.5 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/day/${day.id}`}
                    className="group flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-1.5 py-1.5 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <p className="truncate text-[15px] font-semibold text-slate-900 group-hover:text-france-blue">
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

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-france-red-soft hover:text-france-red"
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
