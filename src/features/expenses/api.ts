import { getSupabase } from '../../lib/supabase'
import type { Expense } from './types'

export async function listExpenses(dayId: string): Promise<Expense[]> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expenses')
    .select('id, day_id, name, amount_cents, created_at')
    .eq('day_id', dayId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Erro ao carregar gastos: ${error.message}`)
  }

  return (data as Expense[]) ?? []
}

export async function addExpense(
  dayId: string,
  name: string,
  amountCents: number,
): Promise<Expense> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expenses')
    .insert({ day_id: dayId, name: name.trim(), amount_cents: amountCents })
    .select('id, day_id, name, amount_cents, created_at')
    .single()

  if (error) {
    throw new Error(`Não foi possível adicionar o gasto: ${error.message}`)
  }

  return data as Expense
}

export async function updateExpense(
  expenseId: string,
  name: string,
  amountCents: number,
): Promise<Expense> {
  const supabase = getSupabase()
  const { data, error } = await supabase
    .from('expenses')
    .update({ name: name.trim(), amount_cents: amountCents })
    .eq('id', expenseId)
    .select('id, day_id, name, amount_cents, created_at')
    .single()

  if (error) {
    throw new Error(`Não foi possível atualizar o gasto: ${error.message}`)
  }

  return data as Expense
}

export async function deleteExpense(expenseId: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('expenses').delete().eq('id', expenseId)

  if (error) {
    throw new Error(`Não foi possível remover o gasto: ${error.message}`)
  }
}
