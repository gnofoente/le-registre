import { Link } from 'wouter'
import { ArrowLeft } from 'lucide-react'
import { TricoloreBar } from './TricoloreBar'

interface HeaderProps {
  showBack?: boolean
}

export function Header({ showBack = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <TricoloreBar />
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3">
          {showBack && (
            <Link
              href="/"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-france-blue hover:text-france-blue"
              aria-label="Voltar para o início"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          )}
          <Link href="/" className="group flex items-center gap-2.5">
            <span
              className="flex h-6 w-8 overflow-hidden rounded border border-slate-200 shadow-2xs"
              aria-hidden="true"
            >
              <span className="w-1/3 bg-france-blue" />
              <span className="w-1/3 bg-white" />
              <span className="w-1/3 bg-france-red" />
            </span>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-france-blue">
                Le Registre
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Gastos do dia
              </span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  )
}
