import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useRoute } from 'wouter'
import { Trash2 } from 'lucide-react'
import { extractUuid } from '../../lib/format'
import { queryKeys } from '../../lib/queryClient'
import { isSupabaseConfigured } from '../../lib/supabase'
import { Header } from '../../shared/Header'
import { PullToRefresh } from '../../shared/PullToRefresh'
import { SetupNotice } from '../../shared/SetupNotice'
import { BudgetSummaryCard } from '../budget/BudgetSummaryCard'
import { DeleteDayModal } from '../days/DeleteDayModal'
import {
  useDayQuery,
  useDeleteDayMutation,
  useUpdateDayBudgetMutation,
} from '../days/queries'
import type { ExpenseDaySummary } from '../days/types'
import { AddExpenseForm } from './AddExpenseForm'
import { ExpenseList } from './ExpenseList'
import {
  useAddExpenseMutation,
  useDeleteExpenseMutation,
  useExpensesQuery,
} from './queries'

export function DayLedgerPage() {
  const queryClient = useQueryClient()
  const [, setLocation] = useLocation()
  const [, params] = useRoute('/day/:id')
  const dayId = params?.id ? extractUuid(params.id) : null

  const dayQuery = useDayQuery(dayId)
  const expensesQuery = useExpensesQuery(dayId)

  const updateBudgetMutation = useUpdateDayBudgetMutation()
  const deleteDayMutation = useDeleteDayMutation()
  const addExpenseMutation = useAddExpenseMutation(dayId ?? '')
  const deleteExpenseMutation = useDeleteExpenseMutation(dayId ?? '')

  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const day = dayQuery.data ?? null
  const expenses = expensesQuery.data ?? []
  const isLoading = dayQuery.isLoading || (Boolean(day) && expensesQuery.isLoading)

  const rawError = dayQuery.error ?? expensesQuery.error
  const errorMessage = !isSupabaseConfigured
    ? null
    : !dayId
      ? 'Código (UUID) inválido.'
      : rawError
        ? rawError instanceof Error
          ? rawError.message
          : 'Erro ao carregar o dia.'
        : !dayQuery.isLoading && !day
          ? 'Dia não encontrado. Verifique o UUID ou crie um novo dia.'
          : null

  const totalSpentCents = expenses.reduce((sum, item) => sum + item.amount_cents, 0)

  async function handleUpdateBudget(budgetCents: number) {
    if (!day) return
    await updateBudgetMutation.mutateAsync({ id: day.id, budgetCents })
  }

  async function handleAddExpense(name: string, amountCents: number) {
    if (!day) return
    await addExpenseMutation.mutateAsync({ name, amountCents })
  }

  async function handleDeleteExpense(expenseId: string) {
    await deleteExpenseMutation.mutateAsync(expenseId)
  }

  async function handleDeleteDay() {
    if (!day) return
    await deleteDayMutation.mutateAsync(day.id)
    setLocation('/')
  }

  async function handleRefresh() {
    if (!dayId || !isSupabaseConfigured) return
    const [dayResult, expensesResult] = await Promise.all([
      dayQuery.refetch(),
      expensesQuery.refetch(),
    ])

    const refreshedDay = dayResult.data
    const refreshedExpenses = expensesResult.data
    if (refreshedDay && refreshedExpenses) {
      const refreshedTotal = refreshedExpenses.reduce(
        (sum, item) => sum + item.amount_cents,
        0,
      )
      queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
        prev?.map((item) =>
          item.id === refreshedDay.id
            ? {
                ...item,
                name: refreshedDay.name,
                budget_cents: refreshedDay.budget_cents,
                total_spent_cents: refreshedTotal,
              }
            : item,
        ),
      )
    }
  }

  return (
    <div className="min-h-dvh bg-[#F7F8FA]">
      <Header showBack />
      <PullToRefresh onRefresh={handleRefresh}>
        <main className="mx-auto max-w-lg space-y-4 px-4 py-4 sm:space-y-5 sm:py-6">
        <SetupNotice />

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
            Carregando registro...
          </div>
        )}

        {!isLoading && errorMessage && (
          <div className="rounded-2xl border border-france-red/25 bg-white p-6 text-center shadow-xs">
            <p className="text-sm font-medium text-france-red-dark">
              {errorMessage}
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex items-center rounded-xl bg-france-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-france-blue-dark"
            >
              Voltar para o início
            </Link>
          </div>
        )}

        {!isLoading && !errorMessage && day && (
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
      </PullToRefresh>
    </div>
  )
}
