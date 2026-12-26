import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useRoute } from 'wouter'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { extractUuid } from '../../lib/format'
import { queryKeys } from '../../lib/queryClient'
import { isSupabaseConfigured } from '../../lib/supabase'
import { BrandMark } from '../../shared/BrandMark'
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
import { EditExpenseModal } from './EditExpenseModal'
import { ExpenseList } from './ExpenseList'
import {
  useAddExpenseMutation,
  useDeleteExpenseMutation,
  useExpensesQuery,
  useUpdateExpenseMutation,
} from './queries'
import type { Expense } from './types'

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
  const updateExpenseMutation = useUpdateExpenseMutation(dayId ?? '')
  const deleteExpenseMutation = useDeleteExpenseMutation(dayId ?? '')

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null)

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

  async function handleUpdateExpense(name: string, amountCents: number) {
    if (!expenseToEdit) return
    await updateExpenseMutation.mutateAsync({
      expenseId: expenseToEdit.id,
      name,
      amountCents,
    })
    setExpenseToEdit(null)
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
    <PullToRefresh onRefresh={handleRefresh} variant="dark">
      <div className="flex min-h-dvh flex-col bg-white">
        <div className="bg-gradient-to-b from-france-blue to-[#001760]">
          {!isLoading && !errorMessage && day ? (
            <BudgetSummaryCard
              day={day}
              totalSpentCents={totalSpentCents}
              onUpdateBudget={handleUpdateBudget}
            />
          ) : (
            <div className="mx-auto max-w-lg px-5 pt-4 pb-10 text-white">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center">
                <Link
                  href="/"
                  aria-label="Voltar para o início"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Link>
                <BrandMark />
                <div />
              </div>
            </div>
          )}
        </div>

        <main className="-mt-5 flex-1 rounded-t-[28px] bg-white shadow-[0_-8px_28px_rgba(0,23,96,0.14)]">
        <div className="mx-auto max-w-lg space-y-6 px-5 pt-6 pb-8">
          <SetupNotice />

          {isLoading && (
            <p className="py-10 text-center text-sm text-slate-400">
              Carregando registro...
            </p>
          )}

          {!isLoading && errorMessage && (
            <div className="rounded-2xl border border-france-red/25 bg-france-red-soft/50 p-6 text-center">
              <p className="text-sm font-medium text-france-red-dark">
                {errorMessage}
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex items-center rounded-full bg-france-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-france-blue-dark"
              >
                Voltar para o início
              </Link>
            </div>
          )}

          {!isLoading && !errorMessage && day && (
            <>
              <AddExpenseForm onAdd={handleAddExpense} />
              <ExpenseList
                expenses={expenses}
                onEdit={setExpenseToEdit}
                onDelete={handleDeleteExpense}
              />

              <footer className="space-y-3 border-t border-slate-100 pt-5 text-center">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-400 transition hover:bg-france-red-soft hover:text-france-red"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir este dia
                </button>
                <p className="font-mono text-[11px] text-slate-300">{day.id}</p>
              </footer>

              {expenseToEdit && (
                <EditExpenseModal
                  expense={expenseToEdit}
                  onSave={handleUpdateExpense}
                  onCancel={() => setExpenseToEdit(null)}
                />
              )}

              {showDeleteModal && (
                <DeleteDayModal
                  dayName={day.name}
                  onConfirm={handleDeleteDay}
                  onCancel={() => setShowDeleteModal(false)}
                />
              )}
            </>
          )}
        </div>
        </main>
      </div>
    </PullToRefresh>
  )
}
