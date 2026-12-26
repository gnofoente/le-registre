import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import { formatBRLInput, parseBRLToCents } from '../../lib/format'

interface AddExpenseFormProps {
  onAdd: (name: string, amountCents: number) => Promise<void>
}

export function AddExpenseForm({ onAdd }: AddExpenseFormProps) {
  const nameInputRef = useRef<HTMLInputElement>(null)
  const amountInputRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd() {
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

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
  }

  function handleNameKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      amountInputRef.current?.focus()
    }
  }

  function handleAmountKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      amountInputRef.current?.blur()
    }
  }

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/70 py-1.5 pr-1.5 pl-4 shadow-xs transition focus-within:border-france-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-france-blue/15">
          <input
            ref={nameInputRef}
            type="text"
            enterKeyHint="next"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError(null)
            }}
            onKeyDown={handleNameKeyDown}
            placeholder="O que comprou?"
            maxLength={80}
            aria-label="O que comprou?"
            className="min-w-0 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 sm:text-sm"
            disabled={submitting}
          />

          <span className="h-6 w-px shrink-0 bg-slate-200" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-1">
            <span className="text-sm font-medium text-slate-400">R$</span>
            <input
              ref={amountInputRef}
              type="text"
              inputMode="numeric"
              enterKeyHint="done"
              value={amount}
              onChange={(e) => {
                setAmount(formatBRLInput(e.target.value))
                if (error) setError(null)
              }}
              onKeyDown={handleAmountKeyDown}
              placeholder="0,00"
              aria-label="Valor em reais"
              className="tabular-nums w-18 bg-transparent text-right text-base font-medium text-slate-900 outline-none placeholder:text-slate-400 sm:w-20 sm:text-sm"
              disabled={submitting}
            />
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={submitting}
            aria-label="Adicionar gasto"
            title="Adicionar gasto"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-france-blue text-white shadow-xs transition hover:bg-france-blue-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <p className="mt-2 rounded-lg bg-france-red-soft px-3 py-1.5 text-xs font-medium text-france-red-dark">
            {error}
          </p>
        )}
      </form>
    </section>
  )
}
