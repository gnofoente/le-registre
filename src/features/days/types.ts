export interface ExpenseDay {
  id: string
  name: string
  budget_cents: number
  created_at: string
}

export interface RecentDay {
  id: string
  name: string
  budget_cents: number
  visitedAt: string
}
