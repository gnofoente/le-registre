import { useState, type FormEvent } from 'react'
import { useLocation } from 'wouter'
import { Plus } from 'lucide-react'
import { formatBRLInput, parseBRLToCents } from '../../lib/format'
import { isSupabaseConfigured } from '../../lib/supabase'
import { useCreateDayMutation } from './queries'

export function CreateDayForm() {
  const [, setLocation] = useLocation()
  const createDayMutation = useCreateDayMutation()
  const [name, setName] = useState('')
  const [budget, setBudget] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submitting = createDayMutation.isPending

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Informe um nome para o dia (ex: Praia, Parque).')
      return
    }

    const budgetCents = parseBRLToCents(budget)
    if (budgetCents === null) {
      setError('Informe um orçamento válido em reais (ex: 200,00).')
      return
    }

    try {
      const day = await createDayMutation.mutateAsync({
        name: trimmedName,
        budgetCents,
      })
      setLocation(`/day/${day.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar o dia.')
    }
  }

  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between px-1 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
        <label htmlFor="day-name">Novo dia</label>
        <label htmlFor="day-budget" className="pr-12">
          Orçamento
        </label>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/70 py-1.5 pr-1.5 pl-4 shadow-xs transition focus-within:border-france-blue focus-within:bg-white focus-within:ring-2 focus-within:ring-france-blue/15">
          <input
            id="day-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError(null)
            }}
            placeholder="Praia, Parque..."
            maxLength={80}
            className="min-w-0 flex-1 bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 sm:text-sm"
            disabled={submitting}
          />

          <span className="h-6 w-px shrink-0 bg-slate-200" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-1">
            <span className="text-sm font-medium text-slate-400">R$</span>
            <input
              id="day-budget"
              type="text"
              inputMode="numeric"
              value={budget}
              onChange={(e) => {
                setBudget(formatBRLInput(e.target.value))
                if (error) setError(null)
              }}
              placeholder="200,00"
              className="tabular-nums w-18 bg-transparent text-right text-base font-medium text-slate-900 outline-none placeholder:text-slate-400 sm:w-20 sm:text-sm"
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !isSupabaseConfigured}
            aria-label="Criar dia"
            title="Criar dia"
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
