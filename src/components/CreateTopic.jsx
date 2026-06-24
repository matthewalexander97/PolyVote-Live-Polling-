import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createTopic } from '../lib/topics'

export default function CreateTopic() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Security check: If a user somehow reaches this URL without logging in, block them.
  if (!user) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-8 text-center">
        <p className="text-amber-200">You must be logged in to post a new topic.</p>
        <Link to="/auth" className="mt-4 inline-block font-medium text-amber-400 hover:text-amber-300">
          Go to Login →
        </Link>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!title.trim() || !description.trim()) {
        throw new Error('Please fill out both the title and description.')
      }

      const newTopic = await createTopic(title.trim(), description.trim(), user.id)
      
      // On success, redirect the user directly to their brand new topic!
      navigate(`/topics/${newTopic.id}`)
      
    } catch (err) {
      setError(err.message || 'Failed to create topic.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/" className="inline-block text-sm text-emerald-400 hover:text-emerald-300 mb-6">
        ← Back to feed
      </Link>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl shadow-black/20">
        <h2 className="text-3xl font-semibold text-white">Start a Discussion</h2>
        <p className="mt-2 text-sm text-slate-400">
          Post a clear question or topic for the community to vote on.
        </p>

        {error ? (
          <div className="mt-6 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300" htmlFor="title">
              Topic Title
            </label>
            <input
              id="title"
              type="text"
              required
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="e.g., Should we adopt a 4-day work week?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300" htmlFor="description">
              Description / Details
            </label>
            <textarea
              id="description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="Provide some context for your poll..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {loading ? 'Posting...' : 'Publish Topic'}
          </button>
        </form>
      </div>
    </div>
  )
}