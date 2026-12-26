import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../lib/queryClient'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { Expense } from '../expenses/types'
import { createDay, deleteDay, getDay, listDays, updateDayBudget } from './api'
import type { ExpenseDay, ExpenseDaySummary } from './types'

export function useDaysQuery() {
  return useQuery({
    queryKey: queryKeys.days,
    queryFn: listDays,
    enabled: isSupabaseConfigured,
  })
}

export function useDayQuery(id: string | null) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: id ? queryKeys.day(id) : ['days', 'invalid'],
    queryFn: () => getDay(id!),
    enabled: Boolean(id && isSupabaseConfigured),
    initialData: (): ExpenseDay | undefined => {
      if (!id) return undefined
      const days = queryClient.getQueryData<ExpenseDaySummary[]>(queryKeys.days)
      const match = days?.find((day) => day.id === id)
      if (!match) return undefined
      return {
        id: match.id,
        name: match.name,
        budget_cents: match.budget_cents,
        created_at: match.created_at,
      }
    },
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(queryKeys.days)?.dataUpdatedAt,
  })
}

export function useCreateDayMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ name, budgetCents }: { name: string; budgetCents: number }) =>
      createDay(name, budgetCents),
    onSuccess: (day) => {
      queryClient.setQueryData<ExpenseDay>(queryKeys.day(day.id), day)
      queryClient.setQueryData<Expense[]>(queryKeys.expenses(day.id), [])
      queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) => {
        const summary: ExpenseDaySummary = { ...day, total_spent_cents: 0 }
        return prev ? [summary, ...prev] : [summary]
      })
    },
  })
}

export function useUpdateDayBudgetMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, budgetCents }: { id: string; budgetCents: number }) =>
      updateDayBudget(id, budgetCents),
    onSuccess: (updated) => {
      queryClient.setQueryData<ExpenseDay>(queryKeys.day(updated.id), updated)
      queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
        prev?.map((day) =>
          day.id === updated.id
            ? { ...day, budget_cents: updated.budget_cents }
            : day,
        ),
      )
    },
  })
}

export function useDeleteDayMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteDay(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.day(id), exact: true })
      queryClient.removeQueries({ queryKey: queryKeys.expenses(id), exact: true })
      queryClient.setQueryData<ExpenseDaySummary[]>(queryKeys.days, (prev) =>
        prev?.filter((day) => day.id !== id),
      )
    },
  })
}
