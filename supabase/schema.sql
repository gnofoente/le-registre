-- Le Registre — Supabase Schema
-- Execute este arquivo no SQL Editor do seu projeto Supabase.

create extension if not exists pgcrypto;

create table if not exists public.expense_days (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  budget_cents integer not null check (budget_cents >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.expense_days(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  amount_cents integer not null check (amount_cents > 0),
  created_at timestamptz not null default now()
);

create index if not exists expenses_day_id_created_at_idx
  on public.expenses (day_id, created_at desc);

-- Permissões de acesso para a API pública (publishable / anon key)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.expense_days to anon, authenticated;
grant select, insert, update, delete on table public.expenses to anon, authenticated;

-- Row Level Security (acesso aberto via UUID compartilhável, sem login)
alter table public.expense_days enable row level security;
alter table public.expenses enable row level security;

create policy "Anyone can read expense_days"
  on public.expense_days for select
  using (true);

create policy "Anyone can create expense_days"
  on public.expense_days for insert
  with check (true);

create policy "Anyone can update expense_days"
  on public.expense_days for update
  using (true)
  with check (true);

create policy "Anyone can delete expense_days"
  on public.expense_days for delete
  using (true);

create policy "Anyone can read expenses"
  on public.expenses for select
  using (true);

create policy "Anyone can create expenses"
  on public.expenses for insert
  with check (true);

create policy "Anyone can update expenses"
  on public.expenses for update
  using (true)
  with check (true);

create policy "Anyone can delete expenses"
  on public.expenses for delete
  using (true);
