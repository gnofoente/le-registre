import { AlertTriangle } from 'lucide-react'
import { isSupabaseConfigured } from '../lib/supabase'

export function SetupNotice() {
  if (isSupabaseConfigured) return null

  return (
    <div className="rounded-xl border border-france-red/30 bg-france-red-soft p-4 text-sm text-slate-800">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-france-red" />
        <div className="space-y-1">
          <p className="font-semibold text-france-red-dark">
            Supabase ainda não configurado
          </p>
          <p className="text-slate-700">
            Copie <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env.example</code>{' '}
            para <code className="rounded bg-white px-1.5 py-0.5 text-xs">.env</code>, preencha
            suas chaves e execute{' '}
            <code className="rounded bg-white px-1.5 py-0.5 text-xs">supabase/schema.sql</code>{' '}
            no painel do Supabase.
          </p>
        </div>
      </div>
    </div>
  )
}
