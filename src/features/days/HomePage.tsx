import { Header } from '../../shared/Header'
import { SetupNotice } from '../../shared/SetupNotice'
import { CreateDayForm } from './CreateDayForm'
import { DaysList } from './DaysList'

export function HomePage() {
  return (
    <div className="min-h-dvh bg-[#F7F8FA]">
      <Header />
      <main className="mx-auto max-w-lg space-y-4 px-4 py-4 sm:space-y-5 sm:py-6">
        <SetupNotice />
        <CreateDayForm />
        <DaysList />
      </main>
    </div>
  )
}
