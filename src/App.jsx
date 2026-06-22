import AppShell from './components/AppShell'
import { AppProvider, useAppContext } from './context/AppContext'
import { appConfig } from './lib/config'

function HomePage() {
  const { appName } = useAppContext()

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl shadow-black/20">
      <p className="text-sm font-medium text-emerald-400">Welcome</p>
      <h2 className="mt-2 text-3xl font-semibold text-white">{appName}</h2>
      <p className="mt-4 max-w-2xl text-slate-300">{appConfig.description}</p>
      <p className="mt-6 text-sm text-slate-400">
        Project scaffold is ready. Next up: Supabase auth, topics, votes, and live
        comments.
      </p>
    </section>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <HomePage />
      </AppShell>
    </AppProvider>
  )
}
