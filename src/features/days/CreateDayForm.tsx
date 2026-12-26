import { useState, type FormEvent } from 'react'
import { useLocation } from 'wouter'
import { Plus } from 'lucide-react'
import { parseBRLToCents } from '../../lib/format'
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
      setError('Informe um orçamento válido em reais (ex: 150,00).')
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h1 className="text-lg font-bold text-slate-900">Novo dia de gastos</h1>
        <p className="text-sm text-slate-500">
          Defina o passeio e o orçamento para acompanhar seus gastos na hora.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="day-name"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase"
          >
            Nome do dia
          </label>
          <input
            id="day-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Praia de Ipanema, Parque Ibirapuera"
            maxLength={80}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:ring-2 focus:ring-france-blue/15 sm:text-sm"
            disabled={submitting}
          />
        </div>

        <div>
          <label
            htmlFor="day-budget"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase"
          >
            Orçamento (R$)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-base font-semibold text-slate-400 sm:text-sm">
              R$
            </span>
            <input
              id="day-budget"
              type="text"
              inputMode="decimal"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="200,00"
              className="tabular-nums w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3.5 pl-11 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-blue focus:ring-2 focus:ring-france-blue/15 sm:pl-10 sm:text-sm"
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
          disabled={submitting || !isSupabaseConfigured}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-france-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-france-blue-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {submitting ? 'Criando...' : 'Criar dia'}
        </button>
      </form>
    </section>
  )
}
