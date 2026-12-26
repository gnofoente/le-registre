import { useRef, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { parseBRLToCents } from '../../lib/format'

interface AddExpenseFormProps {
  onAdd: (name: string, amountCents: number) => Promise<void>
}

export function AddExpenseForm({ onAdd }: AddExpenseFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Digite o nome do gasto.')
      return
    }

    const amountCents = parseBRLToCents(amount)
    if (amountCents === null || amountCents <= 0) {
      setError('Informe um valor maior que zero (ex: 15,50).')
      return
    }

    setSubmitting(true)
    try {
      await onAdd(trimmedName, amountCents)
      setName('')
      setAmount('')
      nameInputRef.current?.focus()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar gasto.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="mb-3 text-sm font-bold text-slate-900">Adicionar gasto</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
          <input
            ref={nameInputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Água de coco, Estacionamento"
            maxLength={80}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:ring-2 focus:ring-france-blue/15 sm:text-sm"
            disabled={submitting}
          />

          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-base font-semibold text-slate-400 sm:text-sm">
              R$
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0,00"
              className="tabular-nums w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-10 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:ring-2 focus:ring-france-blue/15 sm:pl-9 sm:text-sm"
              disabled={submitting}
            />
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-france-red-soft px-3 py-2 text-xs font-medium text-france-red-dark">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-france-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-france-blue-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {submitting ? 'Adicionando...' : 'Adicionar gasto'}
        </button>
      </form>
    </section>
  )
}
