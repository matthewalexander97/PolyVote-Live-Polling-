import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, signOut } = useAuth()

  return (
    <nav className="border-b border-slate-800 bg-slate-900/50 px-6 py-4 mb-8">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <Link to="/" className="text-xl font-bold text-white transition hover:text-emerald-400">
          PolyVote
        </Link>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm text-slate-400">
                {user.user_metadata?.username || user.email}
              </span>
              <Link 
                to="/create" 
                className="rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
              >
                + New Topic
              </Link>
              
              <button
                onClick={() => signOut()}
                className="text-sm font-medium text-rose-400 transition hover:text-rose-300"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="rounded-lg bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
            >
              Log In / Sign Up
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}