import { getSupabase } from '../../lib/supabase'
import type { ExpenseDay, ExpenseDaySummary } from './types'

export async function listDays(): Promise<ExpenseDaySummary[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expense_days')
    .select('id, name, budget_cents, created_at, expenses(amount_cents)')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Erro ao carregar os dias: ${error.message}`)
  }

  type Row = ExpenseDay & { expenses: { amount_cents: number }[] | null }

  return ((data as Row[]) ?? []).map(({ expenses, ...day }) => ({
    ...day,
    total_spent_cents: (expenses ?? []).reduce(
      (sum, item) => sum + item.amount_cents,
      0,
    ),
  }))
}

export async function createDay(
  name: string,
  budgetCents: number,
): Promise<ExpenseDay> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expense_days')
    .insert({ name: name.trim(), budget_cents: budgetCents })
    .select('id, name, budget_cents, created_at')
    .single()

  if (error) {
    throw new Error(`Não foi possível criar o dia: ${error.message}`)
  }

  return data as ExpenseDay
}

export async function getDay(id: string): Promise<ExpenseDay | null> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expense_days')
    .select('id, name, budget_cents, created_at')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throw new Error(`Erro ao carregar o dia: ${error.message}`)
  }

  return (data as ExpenseDay | null) ?? null
}

export async function updateDayBudget(
  id: string,
  budgetCents: number,
): Promise<ExpenseDay> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expense_days')
    .update({ budget_cents: budgetCents })
    .eq('id', id)
    .select('id, name, budget_cents, created_at')
    .single()

  if (error) {
    throw new Error(`Não foi possível atualizar o orçamento: ${error.message}`)
  }

  return data as ExpenseDay
}

export async function deleteDay(id: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('expense_days').delete().eq('id', id)

  if (error) {
    throw new Error(`Não foi possível excluir o dia: ${error.message}`)
  }
}
