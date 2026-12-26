import { useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { formatCentsForInput, parseBRLToCents } from '../../lib/format'

interface EditBudgetFormProps {
  currentBudgetCents: number
  onSave: (budgetCents: number) => Promise<void>
  onCancel: () => void
}

export function EditBudgetForm({
  currentBudgetCents,
  onSave,
  onCancel,
}: EditBudgetFormProps) {
  const [value, setValue] = useState(() => formatCentsForInput(currentBudgetCents))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const cents = parseBRLToCents(value)
    if (cents === null) {
      setError('Digite um valor válido (ex: 250,00).')
      return
    }

    setSaving(true)
    try {
      await onSave(cents)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-slate-400 sm:text-xs">
            R$
          </span>
          <input
            type="text"
            inputMode="decimal"
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="tabular-nums w-full rounded-lg border border-france-blue bg-white py-1.5 pr-3 pl-10 text-base text-slate-900 outline-none ring-2 ring-france-blue/15 sm:pl-9 sm:text-sm"
            disabled={saving}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          aria-label="Salvar orçamento"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-france-blue text-white transition hover:bg-france-blue-dark disabled:opacity-50 sm:h-8 sm:w-8"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          aria-label="Cancelar edição"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 sm:h-8 sm:w-8"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {error && <p className="text-xs font-medium text-france-red-dark">{error}</p>}
    </form>
  )
}
