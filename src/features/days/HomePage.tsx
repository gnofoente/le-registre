import { Header } from '../../shared/Header'
import { SetupNotice } from '../../shared/SetupNotice'
import { CreateDayForm } from './CreateDayForm'
import { OpenByUuidForm } from './OpenByUuidForm'
import { RecentDaysList } from './RecentDaysList'

export function HomePage() {
  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      <Header />
      <main className="mx-auto max-w-lg space-y-5 px-4 py-6">
        <SetupNotice />
        <CreateDayForm />
        <RecentDaysList />
        <OpenByUuidForm />
      </main>
    </div>
  )
}
