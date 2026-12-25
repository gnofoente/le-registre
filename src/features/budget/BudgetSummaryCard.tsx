import { useState } from 'react'
import { Check, Copy, Pencil } from 'lucide-react'
import { formatBRL } from '../../lib/format'
import type { ExpenseDay } from '../days/types'
import { EditBudgetForm } from './EditBudgetForm'

interface BudgetSummaryCardProps {
  day: ExpenseDay
  totalSpentCents: number
  onUpdateBudget: (budgetCents: number) => Promise<void>
}

export function BudgetSummaryCard({
  day,
  totalSpentCents,
  onUpdateBudget,
}: BudgetSummaryCardProps) {
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)

  const remainingCents = day.budget_cents - totalSpentCents
  const isOverBudget = remainingCents < 0
  const percentUsed =
    day.budget_cents > 0
      ? Math.round((totalSpentCents / day.budget_cents) * 100)
      : totalSpentCents > 0
        ? 100
        : 0
  const barWidth = Math.min(percentUsed, 100)

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback silencioso caso o clipboard esteja indisponível
    }
  }

  async function handleSaveBudget(budgetCents: number) {
    await onUpdateBudget(budgetCents)
    setEditing(false)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-slate-900">{day.name}</h1>
            <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
              {day.id}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-france-blue hover:bg-france-blue-soft hover:text-france-blue"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-france-blue" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar link
              </>
            )}
          </button>
        </div>
      </div>

      <div className="px-5 py-5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p
              className={`text-xs font-semibold tracking-wide uppercase ${
                isOverBudget ? 'text-france-red' : 'text-slate-500'
              }`}
            >
              {isOverBudget ? 'Acima do orçamento' : 'Disponível'}
            </p>
            <p
              className={`tabular-nums mt-1 text-3xl font-extrabold tracking-tight ${
                isOverBudget ? 'text-france-red' : 'text-france-blue'
              }`}
            >
              {formatBRL(Math.abs(remainingCents))}
            </p>
          </div>

          <span
            className={`tabular-nums rounded-full px-2.5 py-1 text-xs font-bold ${
              isOverBudget
                ? 'bg-france-red-soft text-france-red-dark'
                : 'bg-france-blue-soft text-france-blue'
            }`}
          >
            {percentUsed}% usado
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isOverBudget ? 'bg-france-red' : 'bg-france-blue'
            }`}
            style={{ width: `${barWidth}%` }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <div>
            <span className="text-slate-500">Gasto: </span>
            <span className="tabular-nums font-semibold text-slate-900">
              {formatBRL(totalSpentCents)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Orçamento:</span>
            <span className="tabular-nums font-semibold text-slate-900">
              {formatBRL(day.budget_cents)}
            </span>
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Editar orçamento"
                title="Editar orçamento"
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-france-blue-soft hover:text-france-blue"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {editing && (
          <EditBudgetForm
            currentBudgetCents={day.budget_cents}
            onSave={handleSaveBudget}
            onCancel={() => setEditing(false)}
          />
        )}
      </div>
    </section>
  )
}
