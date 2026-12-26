import { useEffect, useState } from 'react'
import { Link, useLocation, useRoute } from 'wouter'
import { Trash2 } from 'lucide-react'
import { extractUuid } from '../../lib/format'
import { Header } from '../../shared/Header'
import { SetupNotice } from '../../shared/SetupNotice'
import { BudgetSummaryCard } from '../budget/BudgetSummaryCard'
import { deleteDay, getDay, updateDayBudget } from '../days/api'
import { DeleteDayModal } from '../days/DeleteDayModal'
import type { ExpenseDay } from '../days/types'
import { addExpense, deleteExpense, listExpenses } from './api'
import { AddExpenseForm } from './AddExpenseForm'
import { ExpenseList } from './ExpenseList'
import type { Expense } from './types'

export function DayLedgerPage() {
  const [, setLocation] = useLocation()
  const [, params] = useRoute('/day/:id')
  const dayId = params?.id ? extractUuid(params.id) : null

  const [day, setDay] = useState<ExpenseDay | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      if (!dayId) {
        setError('Código (UUID) inválido.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)
      try {
        const [loadedDay, loadedExpenses] = await Promise.all([
          getDay(dayId),
          listExpenses(dayId),
        ])
        if (!active) return

        if (!loadedDay) {
          setDay(null)
          setError('Dia não encontrado. Verifique o UUID ou crie um novo dia.')
        } else {
          setDay(loadedDay)
          setExpenses(loadedExpenses)
        }
      } catch (err) {
        if (!active) return
        setError(err instanceof Error ? err.message : 'Erro ao carregar o dia.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [dayId])

  const totalSpentCents = expenses.reduce((sum, item) => sum + item.amount_cents, 0)

  async function handleUpdateBudget(budgetCents: number) {
    if (!day) return
    const updated = await updateDayBudget(day.id, budgetCents)
    setDay(updated)
  }

  async function handleAddExpense(name: string, amountCents: number) {
    if (!day) return
    const created = await addExpense(day.id, name, amountCents)
    setExpenses((prev) => [created, ...prev])
  }

  async function handleDeleteExpense(expenseId: string) {
    await deleteExpense(expenseId)
    setExpenses((prev) => prev.filter((item) => item.id !== expenseId))
  }

  async function handleDeleteDay() {
    if (!day) return
    await deleteDay(day.id)
    setLocation('/')
  }

  return (
    <div className="min-h-dvh bg-[#F7F8FA]">
      <Header showBack />
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4 sm:space-y-5 sm:py-6">
        <SetupNotice />

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
            Carregando registro...
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-france-red/25 bg-white p-6 text-center shadow-xs">
            <p className="text-sm font-medium text-france-red-dark">{error}</p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center rounded-xl bg-france-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-france-blue-dark"
            >
              Voltar para o início
            </Link>
          </div>
        )}

        {!loading && day && (
          <>
            <BudgetSummaryCard
              day={day}
              totalSpentCents={totalSpentCents}
              onUpdateBudget={handleUpdateBudget}
            />
            <AddExpenseForm onAdd={handleAddExpense} />
            <ExpenseList expenses={expenses} onDelete={handleDeleteExpense} />

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-400 transition hover:bg-france-red-soft hover:text-france-red"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir este dia
              </button>
            </div>

            {showDeleteModal && (
              <DeleteDayModal
                dayName={day.name}
                onConfirm={handleDeleteDay}
                onCancel={() => setShowDeleteModal(false)}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}
