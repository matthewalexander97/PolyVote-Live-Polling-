import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppShell({ children }) {
  const { user, loading } = useAuth()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="block">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Real-time polling
            </p>
            <h1 className="text-2xl font-bold text-white">Poll Live</h1>
          </Link>
          <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">
            {loading ? 'Checking session...' : user ? 'Signed in' : 'Guest'}
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
    </div>
  )
}
