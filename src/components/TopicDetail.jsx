import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { castTopicVote, fetchTopicDetail } from '../lib/topics'
import { getUserVote, summarizeVotes } from '../lib/votes'
import VoteControls from './VoteControls'

const POLL_INTERVAL_MS = 10_000

function TopicDetailView({ topicId }) {
  const { user } = useAuth()
  const [topic, setTopic] = useState(null)
  const [votes, setVotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isVoting, setIsVoting] = useState(false)

  const refreshTopic = useCallback(async () => {
    const data = await fetchTopicDetail(topicId)
    setTopic(data.topic)
    setVotes(data.votes)
    setError(data.topic ? '' : 'Topic not found.')
    setLoading(false)
  }, [topicId])

  useEffect(() => {
    let cancelled = false

    async function pollTopic() {
      if (!topicId) {
        if (!cancelled) {
          setError('Topic not found.')
          setLoading(false)
        }
        return
      }

      try {
        const data = await fetchTopicDetail(topicId)
        if (cancelled) {
          return
        }

        setTopic(data.topic)
        setVotes(data.votes)
        setError(data.topic ? '' : 'Topic not found.')
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.message ?? 'Failed to load topic.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void pollTopic()

    const intervalId = window.setInterval(() => {
      void pollTopic()
    }, POLL_INTERVAL_MS)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [topicId])

  async function handleVote(direction) {
    if (!user || !topic) {
      return
    }

    setIsVoting(true)

    try {
      await castTopicVote(topic.id, user.id, direction)
      await refreshTopic()
    } catch (voteError) {
      setError(voteError.message ?? 'Failed to save your vote.')
    } finally {
      setIsVoting(false)
    }
  }

  if (loading) {
    return (
      <p className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-8 text-slate-300">
        Loading topic...
      </p>
    )
  }

  if (!topic) {
    return (
      <section className="space-y-4">
        <Link to="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to feed
        </Link>
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error || 'Topic not found.'}
        </p>
      </section>
    )
  }

  const { upvotes, downvotes, netScore } = summarizeVotes(votes)
  const authorName = topic.profiles?.username || 'Unknown author'

  return (
    <section className="space-y-6">
      <Link to="/" className="inline-block text-sm text-emerald-400 hover:text-emerald-300">
        ← Back to feed
      </Link>

      <article className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl shadow-black/20">
        <p className="text-sm font-medium text-emerald-400">Topic detail</p>
        <h2 className="mt-2 text-3xl font-semibold text-white">{topic.title}</h2>
        <p className="mt-4 text-lg text-slate-300">{topic.description}</p>
        <p className="mt-4 text-sm text-slate-500">
          By {authorName} · {new Date(topic.created_at).toLocaleString()}
        </p>

        <div className="mt-8 border-t border-slate-800 pt-6">
          <VoteControls
            netScore={netScore}
            upvotes={upvotes}
            downvotes={downvotes}
            userVote={getUserVote(votes, topic.id, user?.id)}
            disabled={isVoting}
            onVote={handleVote}
          />
        </div>
      </article>

      {error ? (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      <p className="text-sm text-slate-500">
        Vote totals refresh automatically every 10 seconds.
      </p>
    </section>
  )
}

export default function TopicDetail() {
  const { id } = useParams()

  return <TopicDetailView key={id} topicId={id} />
}