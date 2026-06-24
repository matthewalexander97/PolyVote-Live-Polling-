import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { castTopicVote, fetchTopicsFeed } from '../lib/topics'
import { getUserVote, summarizeVotes } from '../lib/votes'
import VoteControls from './VoteControls'

const POLL_INTERVAL_MS = 10_000

export default function TopicFeed() {
  const { user } = useAuth()
  const [topics, setTopics] = useState([])
  const [votes, setVotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [votingTopicId, setVotingTopicId] = useState(null)

  const refreshFeed = useCallback(async () => {
    const data = await fetchTopicsFeed()
    setTopics(data.topics)
    setVotes(data.votes)
    setError('')
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function pollFeed() {
      try {
        const data = await fetchTopicsFeed()
        if (cancelled) {
          return
        }

        setTopics(data.topics)
        setVotes(data.votes)
        setError('')
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.message ?? 'Failed to load topics.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void pollFeed()

    const intervalId = window.setInterval(() => {
      void pollFeed()
    }, POLL_INTERVAL_MS)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [])

  async function handleVote(topicId, direction) {
    if (!user) {
      return
    }

    setVotingTopicId(topicId)

    try {
      await castTopicVote(topicId, user.id, direction)
      await refreshFeed()
    } catch (voteError) {
      setError(voteError.message ?? 'Failed to save your vote.')
    } finally {
      setVotingTopicId(null)
    }
  }

  if (loading) {
    return (
      <p className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-8 text-slate-300">
        Loading topics...
      </p>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-medium text-emerald-400">Main feed</p>
        <h2 className="mt-1 text-3xl font-semibold text-white">Topics</h2>
        <p className="mt-2 text-sm text-slate-400">
          Vote counts refresh automatically every 10 seconds.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      {topics.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-700 px-6 py-10 text-center text-slate-400">
          No topics yet. Create one in Supabase to see it here.
        </p>
      ) : (
        <ul className="space-y-4">
          {topics.map((topic) => {
            const topicVotes = votes.filter((vote) => vote.topic_id === topic.id)
            const { upvotes, downvotes, netScore } = summarizeVotes(topicVotes)
            const authorName = topic.profiles?.username || 'Unknown author'

            return (
              <li
                key={topic.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-black/20"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/topics/${topic.id}`}
                      className="text-xl font-semibold text-white transition hover:text-emerald-300"
                    >
                      {topic.title}
                    </Link>
                    <p className="mt-2 line-clamp-2 text-slate-300">{topic.description}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      By {authorName} · {new Date(topic.created_at).toLocaleString()}
                    </p>
                  </div>

                  <VoteControls
                    netScore={netScore}
                    upvotes={upvotes}
                    downvotes={downvotes}
                    userVote={getUserVote(votes, topic.id, user?.id)}
                    disabled={votingTopicId === topic.id}
                    onVote={(direction) => handleVote(topic.id, direction)}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}