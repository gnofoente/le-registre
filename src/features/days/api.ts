import { getSupabase } from '../../lib/supabase'
import type { ExpenseDay } from './types'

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
