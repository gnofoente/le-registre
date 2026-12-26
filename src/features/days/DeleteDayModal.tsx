import { useEffect, useState, type FormEvent } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'

interface DeleteDayModalProps {
  dayName: string
  onConfirm: () => Promise<void>
  onCancel: () => void
}

export function DeleteDayModal({
  dayName,
  onConfirm,
  onCancel,
}: DeleteDayModalProps) {
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isConfirmed = confirmation.trim().toLowerCase() === 'delete'

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !deleting) {
        onCancel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [deleting, onCancel])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!isConfirmed || deleting) return

    setError(null)
    setDeleting(true)
    try {
      await onConfirm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir o dia.')
      setDeleting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-day-title"
      onClick={() => {
        if (!deleting) onCancel()
      }}
    >
      <div
        className="w-full max-w-sm rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-france-red-soft text-france-red">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2
              id="delete-day-title"
              className="font-serif text-xl font-semibold tracking-tight text-slate-900"
            >
              Excluir dia
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Fechar"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          Isso vai excluir <strong className="text-slate-900">{dayName}</strong> e todos os
          seus gastos permanentemente.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="confirm-delete-input"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Digite{' '}
              <code className="rounded bg-france-red-soft px-1.5 py-0.5 font-mono font-bold text-france-red-dark">
                delete
              </code>{' '}
              para confirmar
            </label>
            <input
              id="confirm-delete-input"
              type="text"
              autoFocus
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="delete"
              disabled={deleting}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 font-mono text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-france-red focus:bg-white focus:ring-2 focus:ring-france-red/15 sm:text-sm"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-france-red-soft px-3 py-2 text-xs font-medium text-france-red-dark">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={deleting}
              className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isConfirmed || deleting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-france-red px-4 py-2 text-xs font-semibold text-white transition hover:bg-france-red-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Excluindo...' : 'Excluir dia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
