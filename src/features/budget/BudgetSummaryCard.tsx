import { useState } from 'react'
import { Link } from 'wouter'
import { ArrowLeft, Check, Link2, Pencil } from 'lucide-react'
import { formatBRL } from '../../lib/format'
import { BrandMark } from '../../shared/BrandMark'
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
    <section className="mx-auto max-w-lg px-5 pt-4 pb-10 text-white">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="justify-self-start">
          <Link
            href="/"
            aria-label="Voltar para o início"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </div>

        <BrandMark />

        <div className="justify-self-end">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copiado!
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                Copiar link
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-6">
        <h1 className="font-serif truncate text-3xl font-semibold tracking-tight text-white">
          {day.name}
        </h1>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            {isOverBudget ? (
              <span className="inline-flex items-center rounded-full bg-france-red px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
                Acima do orçamento
              </span>
            ) : (
              <p className="text-xs font-medium text-blue-100/80">Disponível</p>
            )}
            <p className="tabular-nums mt-1 text-4xl font-extrabold tracking-tight text-white sm:text-[42px]">
              {isOverBudget ? '-' : ''}
              {formatBRL(Math.abs(remainingCents))}
            </p>
          </div>

          <span
            className={`tabular-nums mb-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isOverBudget
                ? 'bg-france-red text-white'
                : 'bg-white/15 text-blue-50'
            }`}
          >
            {percentUsed}% usado
          </span>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className={`relative h-full rounded-full transition-all duration-300 ${
              isOverBudget ? 'bg-france-red' : 'bg-white'
            }`}
            style={{ width: `${barWidth}%` }}
          >
            {!isOverBudget && barWidth > 0 && (
              <span
                className="absolute top-0 right-0 h-full w-2 rounded-r-full bg-france-red"
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-blue-100/75">Gasto</p>
            <p className="tabular-nums mt-0.5 text-base font-bold text-white">
              {formatBRL(totalSpentCents)}
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-blue-100/75">Orçamento</p>
            <div className="mt-0.5 flex items-center justify-end gap-1.5">
              <p className="tabular-nums text-base font-bold text-white">
                {formatBRL(day.budget_cents)}
              </p>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label="Editar orçamento"
                  title="Editar orçamento"
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-blue-100/80 transition hover:bg-white/15 hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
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
