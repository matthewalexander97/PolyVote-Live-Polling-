import { supabase } from './supabaseClient'

// Added 'description' so the UI can actually render the body of your topics
const topicSelect = `
  id,
  title,
  description,
  created_at,
  creator_id,
  profiles:creator_id (
    username
  )
`

export async function fetchTopicsFeed() {
  const [{ data: topics, error: topicsError }, { data: votes, error: votesError }] =
    await Promise.all([
      supabase
        .from('topics')
        .select(topicSelect)
        .order('created_at', { ascending: false }),
      // Fetching vote_type instead of the broken option_index
      supabase.from('votes').select('topic_id, vote_type, user_id'),
    ])

  if (topicsError) {
    throw topicsError
  }

  if (votesError) {
    throw votesError
  }

  return {
    topics: topics ?? [],
    votes: votes ?? [],
  }
}

export async function fetchTopicDetail(topicId) {
  const [{ data: topic, error: topicError }, { data: votes, error: votesError }] =
    await Promise.all([
      supabase.from('topics').select(topicSelect).eq('id', topicId).maybeSingle(),
      // Fetching vote_type instead of the broken option_index
      supabase.from('votes').select('topic_id, vote_type, user_id').eq('topic_id', topicId),
    ])

  if (topicError) {
    throw topicError
  }

  if (votesError) {
    throw votesError
  }

  return {
    topic,
    votes: votes ?? [],
  }
}

export async function castTopicVote(topicId, userId, direction) {
  // Check if the user already has a vote on this topic
  const { data: existingVote, error: existingError } = await supabase
    .from('votes')
    .select('id, vote_type')
    .eq('topic_id', topicId)
    .eq('user_id', userId)
    .maybeSingle()

  if (existingError) {
    throw existingError
  }

  // If the user clicks the same button they already pressed, remove their vote
  if (existingVote?.vote_type === direction) {
    const { error } = await supabase.from('votes').delete().eq('id', existingVote.id)

    if (error) {
      throw error
    }

    return
  }

  // If the user is changing their vote (e.g., from downvote to upvote)
  if (existingVote) {
    const { error } = await supabase
      .from('votes')
      .update({ vote_type: direction })
      .eq('id', existingVote.id)

    if (error) {
      throw error
    }

    return
  }

  // If the user has never voted on this topic, insert a brand new vote
  const { error } = await supabase.from('votes').insert({
    topic_id: topicId,
    user_id: userId,
    vote_type: direction,
  })

  if (error) {
    throw error
  }
}

export async function createTopic(title, description, userId) {
  const { data, error } = await supabase
    .from('topics')
    .insert([
      { 
        title, 
        description, 
        creator_id: userId 
      }
    ])
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}