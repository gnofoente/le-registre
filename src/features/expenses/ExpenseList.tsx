import { useState } from 'react'
import { Receipt, Trash2 } from 'lucide-react'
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-france-blue" />
          <h2 className="text-sm font-bold text-slate-900">Gastos registrados</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
          {expenses.length} {expenses.length === 1 ? 'item' : 'itens'}
        </span>
      </div>

      {expenses.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          Nenhum gasto registrado ainda.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {expenses.map((expense) => {
            const isDeleting = deletingId === expense.id
            return (
              <li
                key={expense.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {expense.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatTime(expense.created_at)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-sm font-semibold text-slate-900">
                    {formatBRL(expense.amount_cents)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(expense.id)}
                    disabled={isDeleting}
                    aria-label={`Remover ${expense.name}`}
                    title="Remover gasto"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-france-red-soft hover:text-france-red disabled:opacity-40"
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
