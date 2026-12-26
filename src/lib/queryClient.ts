import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

export const queryKeys = {
  days: ['days'] as const,
  day: (id: string) => ['days', id] as const,
  expenses: (dayId: string) => ['expenses', dayId] as const,
}
