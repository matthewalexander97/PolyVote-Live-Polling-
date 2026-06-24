export function summarizeVotes(votes = []) {
  // Count how many of each vote type exist for a topic
  const upvotes = votes.filter((vote) => vote.vote_type === 'upvote').length
  const downvotes = votes.filter((vote) => vote.vote_type === 'downvote').length

  return {
    upvotes,
    downvotes,
    netScore: upvotes - downvotes,
  }
}

export function getUserVote(votes = [], topicId, userId) {
  if (!userId) {
    return null
  }

  // Find if this specific user has voted on this specific topic
  const vote = votes.find(
    (entry) => entry.topic_id === topicId && entry.user_id === userId,
  )

  if (!vote) {
    return null
  }

  // Return the exact string our UI expects: 'upvote' or 'downvote'
  return vote.vote_type
}