import { supabase } from './supabase'

export interface LeaderboardEntry {
  user_id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  total_points: number
  accepted_submissions: number
  rank: number
}

interface ScoreRecord {
  user_id: string
  awarded_points: number
}

interface ProfileRecord {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
}

interface UserAggregate {
  total_points: number
  accepted_submissions: number
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  // Fetch all recorded score events
  const { data: scoreData, error: scoreError } = await supabase
    .from('score_events')
    .select('user_id, awarded_points')

  if (scoreError) {
    throw new Error(scoreError.message)
  }

  const scoreRecords = (scoreData ?? []) as ScoreRecord[]

  if (scoreRecords.length === 0) {
    return []
  }

  // Aggregate points by user
  const aggregates = new Map<string, UserAggregate>()

  for (const record of scoreRecords) {
    const existing = aggregates.get(record.user_id) ?? {
      total_points: 0,
      accepted_submissions: 0,
    }

    existing.total_points += record.awarded_points
    existing.accepted_submissions += 1

    aggregates.set(record.user_id, existing)
  }

  const userIds = Array.from(aggregates.keys())

  // Fetch corresponding profiles
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('id, username, full_name, avatar_url')
    .in('id', userIds)

  if (profileError) {
    throw new Error(profileError.message)
  }

  const profiles = (profileData ?? []) as ProfileRecord[]

  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile])
  )

  // Construct leaderboard
  const leaderboard = userIds.map((userId) => {
    const aggregate = aggregates.get(userId)!
    const profile = profileMap.get(userId)

    return {
      user_id: userId,
      username: profile?.username ?? 'Unknown User',
      full_name: profile?.full_name ?? null,
      avatar_url: profile?.avatar_url ?? null,
      total_points: aggregate.total_points,
      accepted_submissions: aggregate.accepted_submissions,
      rank: 0,
    }
  })

  // Highest points first; use accepted submissions as tie-breaker
  leaderboard.sort((a, b) => {
    if (b.total_points !== a.total_points) {
      return b.total_points - a.total_points
    }

    return b.accepted_submissions - a.accepted_submissions
  })

  // Competition ranking: 1, 2, 2, 4
  let currentRank = 0
  let previousPoints: number | null = null

  leaderboard.forEach((entry, index) => {
    if (entry.total_points !== previousPoints) {
      currentRank = index + 1
      previousPoints = entry.total_points
    }

    entry.rank = currentRank
  })

  return leaderboard
}

export async function getMyLeaderboardPosition(): Promise<LeaderboardEntry | null> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('Please log in to view your ranking.')
  }

  const leaderboard = await getLeaderboard()

  return leaderboard.find((entry) => entry.user_id === user.id) ?? null
}