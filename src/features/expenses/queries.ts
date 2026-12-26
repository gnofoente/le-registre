import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../lib/queryClient'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { ExpenseDaySummary } from '../days/types'
import { addExpense, deleteExpense, listExpenses, updateExpense } from './api'
import type { Expense } from './types'

export function useExpensesQuery(dayId: string | null) {
  return useQuery({
    queryKey: dayId ? queryKeys.expenses(dayId) : ['expenses', 'invalid'],
    queryFn: () => listExpenses(dayId!),
    enabled: Boolean(dayId && isSupabaseConfigured),
  })
}

export function useAddExpenseMutation(dayId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ name, amountCents }: { name: string; amountCents: number }) =>
      addExpense(dayId, name, amountCents),
    onSuccess: (created) => {
      queryClient.setQueryData<Expense[]>(queryKeys.expenses(dayId), (prev) =>
        prev ? [created, ...prev] : [created],
      )
      queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
        prev?.map((day) =>
          day.id === dayId
            ? {
                ...day,
                total_spent_cents: day.total_spent_cents + created.amount_cents,
              }
            : day,
        ),
      )
    },
  })
}

export function useUpdateExpenseMutation(dayId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      expenseId,
      name,
      amountCents,
    }: {
      expenseId: string
      name: string
      amountCents: number
    }) => updateExpense(expenseId, name, amountCents),
    onSuccess: (updated) => {
      const previous = queryClient.getQueryData<Expense[]>(
        queryKeys.expenses(dayId),
      )
      const oldExpense = previous?.find((item) => item.id === updated.id)
      const delta = oldExpense ? updated.amount_cents - oldExpense.amount_cents : 0

      queryClient.setQueryData<Expense[]>(queryKeys.expenses(dayId), (prev) =>
        (prev ?? []).map((item) => (item.id === updated.id ? updated : item)),
      )

      if (delta !== 0) {
        queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
          prev?.map((day) =>
            day.id === dayId
              ? {
                  ...day,
                  total_spent_cents: Math.max(0, day.total_spent_cents + delta),
                }
              : day,
          ),
        )
      }
    },
  })
}

export function useDeleteExpenseMutation(dayId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (expenseId: string) => deleteExpense(expenseId),
    onSuccess: (_data, expenseId) => {
      const previous = queryClient.getQueryData<Expense[]>(
        queryKeys.expenses(dayId),
      )
      const removed = previous?.find((item) => item.id === expenseId)

      queryClient.setQueryData<Expense[]>(queryKeys.expenses(dayId), (prev) =>
        (prev ?? []).filter((item) => item.id !== expenseId),
      )

      if (removed) {
        queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
          prev?.map((day) =>
            day.id === dayId
              ? {
                  ...day,
                  total_spent_cents: Math.max(
                    0,
                    day.total_spent_cents - removed.amount_cents,
                  ),
                }
              : day,
          ),
        )
      }
    },
  })
}
