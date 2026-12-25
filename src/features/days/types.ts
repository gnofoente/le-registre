export interface ExpenseDay {
  id: string
  name: string
  budget_cents: number
  created_at: string
}

export interface ExpenseDaySummary extends ExpenseDay {
  total_spent_cents: number
}
