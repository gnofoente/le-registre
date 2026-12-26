import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { formatBRL, formatTime } from '../../lib/format'
import type { Expense } from './types'

const LONG_PRESS_MS = 450
const MOVE_CANCEL_PX = 10

interface ExpenseListProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (expenseId: string) => Promise<void>
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const lastPointerTypeRef = useRef<string>('mouse')
  const pressTimerRef = useRef<number | null>(null)
  const pressStartRef = useRef<{ x: number; y: number } | null>(null)
  const ignoreNextClickRef = useRef(false)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [pressingId, setPressingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  function clearLongPress() {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current)
      pressTimerRef.current = null
    }
    pressStartRef.current = null
    setPressingId(null)
  }

  useEffect(() => {
    return () => clearLongPress()
  }, [])

  useEffect(() => {
    if (!selectedId) return

    function handleOutsidePointerDown(e: PointerEvent) {
      if (listRef.current && !listRef.current.contains(e.target as Node)) {
        setSelectedId(null)
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown)
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown)
    }
  }, [selectedId])

  function handlePointerDown(
    e: React.PointerEvent<HTMLLIElement>,
    expense: Expense,
  ) {
    lastPointerTypeRef.current = e.pointerType

    if (e.pointerType !== 'touch') return
    if ((e.target as HTMLElement).closest('button')) return

    clearLongPress()
    pressStartRef.current = { x: e.clientX, y: e.clientY }
    setPressingId(expense.id)

    pressTimerRef.current = window.setTimeout(() => {
      pressTimerRef.current = null
      pressStartRef.current = null
      ignoreNextClickRef.current = true
      setPressingId(null)
      setSelectedId(null)
      navigator.vibrate?.(15)
      onEdit(expense)
    }, LONG_PRESS_MS)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLLIElement>) {
    if (!pressStartRef.current) return
    const dx = Math.abs(e.clientX - pressStartRef.current.x)
    const dy = Math.abs(e.clientY - pressStartRef.current.y)
    if (dx > MOVE_CANCEL_PX || dy > MOVE_CANCEL_PX) {
      clearLongPress()
    }
  }

  function handleRowClick(expense: Expense) {
    if (ignoreNextClickRef.current) {
      ignoreNextClickRef.current = false
      return
    }

    // Mobile edits via press-and-hold, not single tap
    if (lastPointerTypeRef.current === 'touch') {
      return
    }

    // Desktop: first click highlights, second click on the same row opens edit modal
    if (selectedId === expense.id) {
      setSelectedId(null)
      onEdit(expense)
    } else {
      setSelectedId(expense.id)
    }
  }

  async function handleDelete(id: string) {
    clearLongPress()
    setDeletingId(id)
    try {
      await onDelete(id)
      if (selectedId === id) setSelectedId(null)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="font-serif text-xl font-semibold tracking-tight text-slate-900">
            Gastos
          </h2>
          <span className="text-sm font-medium text-slate-400">
            ({expenses.length})
          </span>
        </div>

        {expenses.length > 0 && (
          <p className="text-[11px] font-medium text-slate-400">
            <span className="sm:hidden">Segure para editar</span>
            <span className="hidden sm:inline">Clique 2x para editar</span>
          </p>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
          <p className="text-sm text-slate-400">Nenhum gasto registrado ainda.</p>
          <p className="mt-1 text-xs text-slate-400">
            Use o campo acima para anotar o primeiro gasto.
          </p>
        </div>
      ) : (
        <ul ref={listRef} className="divide-y divide-dotted divide-slate-200">
          {expenses.map((expense) => {
            const isDeleting = deletingId === expense.id
            const isSelected = selectedId === expense.id
            const isPressing = pressingId === expense.id

            return (
              <li
                key={expense.id}
                onPointerDown={(e) => handlePointerDown(e, expense)}
                onPointerMove={handlePointerMove}
                onPointerUp={clearLongPress}
                onPointerCancel={clearLongPress}
                onPointerLeave={clearLongPress}
                onContextMenu={(e) => {
                  if (lastPointerTypeRef.current === 'touch') {
                    e.preventDefault()
                  }
                }}
                onClick={() => handleRowClick(expense)}
                className={`flex cursor-pointer touch-manipulation select-none items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-all duration-150 [-webkit-touch-callout:none] ${
                  isPressing
                    ? 'scale-[0.985] bg-france-blue-soft ring-1 ring-france-blue/30'
                    : isSelected
                      ? 'bg-france-blue-soft/80 ring-1 ring-france-blue/20'
                      : 'hover:bg-slate-50/80'
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-slate-900">
                    {expense.name}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatTime(expense.created_at)}
                    {isPressing && (
                      <span className="ml-2 font-medium text-france-blue">
                        Editando...
                      </span>
                    )}
                    {!isPressing && isSelected && (
                      <span className="ml-2 font-medium text-france-blue">
                        Clique novamente para editar
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-[15px] font-semibold text-slate-900">
                    {formatBRL(expense.amount_cents)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(expense.id)
                    }}
                    disabled={isDeleting}
                    aria-label={`Remover ${expense.name}`}
                    title="Remover gasto"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition hover:bg-france-red-soft hover:text-france-red disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
