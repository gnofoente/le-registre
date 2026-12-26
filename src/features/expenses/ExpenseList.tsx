import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { formatBRL, formatTime } from '../../lib/format'
import type { Expense } from './types'

interface ExpenseListProps {
  expenses: Expense[]
  onDelete: (expenseId: string) => Promise<void>
}

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section>
      <div className="mb-3 flex items-baseline gap-2">
        <h2 className="font-serif text-xl font-semibold tracking-tight text-slate-900">
          Gastos
        </h2>
        <span className="text-sm font-medium text-slate-400">
          ({expenses.length})
        </span>
      </div>

      {expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">Nenhum gasto registrado ainda.</p>
          <p className="mt-1 text-xs text-slate-400">
            Use o campo acima para anotar o primeiro gasto.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-dotted divide-slate-200">
          {expenses.map((expense) => {
            const isDeleting = deletingId === expense.id
            return (
              <li
                key={expense.id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-slate-900">
                    {expense.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatTime(expense.created_at)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-[15px] font-semibold text-slate-900">
                    {formatBRL(expense.amount_cents)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(expense.id)}
                    disabled={isDeleting}
                    aria-label={`Remover ${expense.name}`}
                    title="Remover gasto"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-france-red-soft hover:text-france-red disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
