import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../lib/queryClient'
import { isSupabaseConfigured } from '../../lib/supabase'
import { BrandMark } from '../../shared/BrandMark'
import { PullToRefresh } from '../../shared/PullToRefresh'
import { SetupNotice } from '../../shared/SetupNotice'
import { CreateDayForm } from './CreateDayForm'
import { DaysList } from './DaysList'

export function HomePage() {
  const queryClient = useQueryClient()

  async function handleRefresh() {
    if (!isSupabaseConfigured) return
    await queryClient.refetchQueries({ queryKey: queryKeys.days })
  }

  return (
    <PullToRefresh onRefresh={handleRefresh} variant="dark">
      <div className="flex min-h-dvh flex-col bg-white">
        <header className="bg-gradient-to-b from-france-blue to-[#001760]">
          <div className="mx-auto max-w-lg px-5 pt-6 pb-11 text-center text-white">
            <BrandMark size="lg" />
            <h1 className="font-serif mt-5 text-3xl font-semibold tracking-tight text-white">
              Qual o passeio de hoje?
            </h1>
            <p className="mt-1.5 text-sm text-blue-100/80">
              Defina o orçamento e acompanhe cada gasto na hora.
            </p>
          </div>
        </header>

        <main className="-mt-5 flex-1 rounded-t-[28px] bg-white shadow-[0_-8px_28px_rgba(0,23,96,0.14)]">
          <div className="mx-auto max-w-lg space-y-6 px-5 pt-6 pb-8">
            <SetupNotice />
            <CreateDayForm />
            <DaysList />
          </div>
        </main>
      </div>
    </PullToRefresh>
  )
}
