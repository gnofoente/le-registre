import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Check, Pencil, X } from 'lucide-react'
import {
  formatBRLInput,
  formatCentsForInput,
  parseBRLToCents,
} from '../../lib/format'
import type { Expense } from './types'

interface EditExpenseModalProps {
  expense: Expense
  onSave: (name: string, amountCents: number) => Promise<void>
  onCancel: () => void
}

export function EditExpenseModal({
  expense,
  onSave,
  onCancel,
}: EditExpenseModalProps) {
  const amountInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(expense.name)
  const [amount, setAmount] = useState(() =>
    formatCentsForInput(expense.amount_cents),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape' && !saving) {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [saving, onCancel])

  function handleNameKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      amountInputRef.current?.focus()
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return

    setError(null)
    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Digite o que comprou.')
      return
    }

    const amountCents = parseBRLToCents(amount)
    if (amountCents === null || amountCents <= 0) {
      setError('Informe um valor maior que zero (ex: 15,50).')
      return
    }

    if (trimmedName === expense.name && amountCents === expense.amount_cents) {
      onCancel()
      return
    }

    setSaving(true)
    try {
      await onSave(trimmedName, amountCents)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar alterações.')
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-expense-title"
      onClick={() => {
        if (!saving) onCancel()
      }}
    >
      <div
        className="w-full max-w-sm rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-france-blue-soft text-france-blue">
              <Pencil className="h-4 w-4" />
            </span>
            <h2
              id="edit-expense-title"
              className="font-serif text-xl font-semibold tracking-tight text-slate-900"
            >
              Editar gasto
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Fechar"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="edit-expense-name"
              className="mb-1.5 block text-[11px] font-semibold tracking-wide text-slate-400 uppercase"
            >
              Descrição
            </label>
            <input
              id="edit-expense-name"
              type="text"
              autoFocus
              enterKeyHint="next"
              maxLength={80}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError(null)
              }}
              onKeyDown={handleNameKeyDown}
              placeholder="O que comprou?"
              disabled={saving}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:bg-white focus:ring-2 focus:ring-france-blue/15 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="edit-expense-amount"
              className="mb-1.5 block text-[11px] font-semibold tracking-wide text-slate-400 uppercase"
            >
              Valor (R$)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm font-medium text-slate-400">
                R$
              </span>
              <input
                ref={amountInputRef}
                id="edit-expense-amount"
                type="text"
                inputMode="numeric"
                enterKeyHint="done"
                value={amount}
                onChange={(e) => {
                  setAmount(formatBRLInput(e.target.value))
                  if (error) setError(null)
                }}
                placeholder="0,00"
                disabled={saving}
                className="tabular-nums w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-11 text-base font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:bg-white focus:ring-2 focus:ring-france-blue/15 sm:text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-france-red-soft px-3 py-2 text-xs font-medium text-france-red-dark">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-france-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-france-blue-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
