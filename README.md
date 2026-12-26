# Le Registre

A simple, fast expense ledger to track spending against a budget during a day at the beach, park, or outing (in BRL `R$`, with a French Tricolore color scheme).

## Stack

- **Vite + React + TypeScript + Tailwind CSS v4**
- **Supabase** (Postgres) for storing expense days and expenses
- **Vercel** for hosting (`vercel.json` is preconfigured for `/day/:id` routes)

## Feature Structure

```
src/
├── lib/                 # Supabase client and BRL / UUID helpers
├── shared/              # Brand mark, pull-to-refresh, and setup notice
└── features/
    ├── days/            # Create, list, and delete expense days (UUID-based)
    ├── budget/          # Budget summary, progress bar, and inline budget editor
    └── expenses/        # Add, list, and delete expenses for a day
```

## Setup

1. **Supabase database**: run [supabase/schema.sql](supabase/schema.sql) in your Supabase project's SQL Editor.
2. **Environment variables**: copy `.env.example` to `.env` and fill in your Project URL and Publishable (or legacy `anon`) key:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_...
   ```
3. **Run locally**:
   ```bash
   npm install
   npm run dev
   ```
   *(Or with Deno: `deno install --node-modules-dir=auto && deno task dev` — pass `-- --host` to access from another device on the same Wi-Fi.)*

## Deploying to Vercel

1. Import this repository in Vercel (**Vite** is detected automatically).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
3. Deploy — direct `/day/<uuid>` links work out of the box via `vercel.json`.
