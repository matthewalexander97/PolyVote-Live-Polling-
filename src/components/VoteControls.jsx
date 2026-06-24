import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function VoteControls({
  netScore,
  upvotes,
  downvotes,
  userVote,
  disabled = false,
  onVote,
}) {
  const { user } = useAuth()
  const [loginPrompt, setLoginPrompt] = useState('')

  async function handleVote(direction) {
    if (!user) {
      setLoginPrompt('Please log in to upvote or downvote.')
      return
    }

    setLoginPrompt('')
    await onVote(direction)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleVote('upvote')}
          className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
            userVote === 'upvote'
              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
              : 'border-slate-700 text-slate-300 hover:border-emerald-500 hover:text-emerald-300'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          aria-label="Upvote"
        >
          Upvote
        </button>

        <span
          className={`min-w-12 text-center text-lg font-semibold ${
            netScore > 0
              ? 'text-emerald-400'
              : netScore < 0
                ? 'text-rose-400'
                : 'text-slate-300'
          }`}
        >
          {netScore > 0 ? `+${netScore}` : netScore}
        </span>

        <button
          type="button"
          disabled={disabled}
          onClick={() => handleVote('downvote')}
          className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
            userVote === 'downvote'
              ? 'border-rose-500 bg-rose-500/20 text-rose-300'
              : 'border-slate-700 text-slate-300 hover:border-rose-500 hover:text-rose-300'
          } disabled:cursor-not-allowed disabled:opacity-50`}
          aria-label="Downvote"
        >
          Downvote
        </button>
      </div>

      <p className="text-xs text-slate-500">
        {upvotes} up · {downvotes} down
      </p>

      {loginPrompt ? (
        <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
          {loginPrompt}
        </p>
      ) : null}
    </div>
  )
}