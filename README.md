# Le Registre

Registro simples e rápido para acompanhar gastos de um dia na praia, parque ou passeio contra um orçamento em reais (R$).

## Stack

- **Vite + React + TypeScript + Tailwind CSS v4**
- **Supabase** (Postgres) para armazenamento dos dias e gastos
- **Vercel** para hospedagem (`vercel.json` já configurado para rotas `/day/:id`)

## Estrutura por feature

```
src/
├── lib/                 # Cliente Supabase e formatação BRL / UUID
├── shared/              # Barra Tricolore, cabeçalho e aviso de configuração
└── features/
    ├── days/            # Criar dia, abrir por UUID, dias recentes (localStorage)
    ├── budget/          # Resumo do orçamento, barra de uso e edição inline
    └── expenses/        # Adicionar, listar e remover gastos de um dia
```

## Configuração

1. **Banco no Supabase**: execute [supabase/schema.sql](supabase/schema.sql) no SQL Editor do seu projeto Supabase.
2. **Variáveis de ambiente**: copie `.env.example` para `.env` e preencha:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon
   ```
3. **Rodar localmente**:
   ```bash
   npm install
   npm run dev
   ```
   *(Ou com Deno: `deno install --node-modules-dir=auto && deno run -A npm:vite`)*

## Deploy na Vercel

1. Importe o repositório na Vercel (detecção automática de **Vite**).
2. Adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` nas Environment Variables da Vercel.
3. Faça o deploy — qualquer link `/day/<uuid>` funcionará diretamente graças ao `vercel.json`.
