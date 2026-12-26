import { useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import {
  formatBRLInput,
  formatCentsForInput,
  parseBRLToCents,
} from '../../lib/format'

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
    <form onSubmit={handleSubmit} className="mt-4 space-y-2">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-semibold text-slate-400 sm:text-xs">
            R$
          </span>
          <input
            type="text"
            inputMode="numeric"
            autoFocus
            value={value}
            onChange={(e) => setValue(formatBRLInput(e.target.value))}
            placeholder="0,00"
            className="tabular-nums w-full rounded-2xl bg-white py-2 pr-3 pl-10 text-base font-semibold text-slate-900 shadow-xs outline-none ring-2 ring-white/40 sm:pl-9 sm:text-sm"
            disabled={saving}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          aria-label="Salvar orçamento"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-france-blue shadow-xs transition hover:bg-blue-50 disabled:opacity-50 sm:h-9 sm:w-9"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          aria-label="Cancelar edição"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 sm:h-9 sm:w-9"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {error && (
        <p className="rounded-lg bg-france-red/90 px-2.5 py-1.5 text-xs font-medium text-white">
          {error}
        </p>
      )}
    </form>
  )
}
