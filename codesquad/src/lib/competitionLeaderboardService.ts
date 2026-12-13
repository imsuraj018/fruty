
import { supabase } from './supabase'

export interface CompetitionLeaderboardEntry {
  rank: number
  team_id: string
  team_name: string
  total_points: number
  accepted_submissions: number
  member_count: number
  members: {
    user_id: string
    username: string
    full_name: string | null
  }[]
}

export async function getCompetitionLeaderboard(
  competitionId: string
): Promise<CompetitionLeaderboardEntry[]> {
  const { data: competition, error: competitionError } = await supabase
    .from('competitions')
    .select('id, start_at, end_at')
    .eq('id', competitionId)
    .single()

  if (competitionError) throw competitionError

  const { data: registrations, error: registrationError } = await supabase
    .from('competition_teams')
    .select('team_id')
    .eq('competition_id', competitionId)

  if (registrationError) throw registrationError

  if (!registrations?.length) return []

  const teamIds = registrations.map((item) => item.team_id)

  const { data: competitionMembers, error: membersError } = await supabase
    .from('competition_members')
    .select('team_id, user_id')
    .eq('competition_id', competitionId)
    .in('team_id', teamIds)

  if (membersError) throw membersError

  const userIds = [
    ...new Set((competitionMembers ?? []).map((member) => member.user_id)),
  ]

  const { data: teams, error: teamsError } = await supabase
    .from('teams')
    .select('id, name')
    .in('id', teamIds)

  if (teamsError) throw teamsError

  const { data: profiles, error: profilesError } = userIds.length
    ? await supabase
        .from('profiles')
        .select('id, username, full_name')
        .in('id', userIds)
    : { data: [], error: null }

  if (profilesError) throw profilesError

  const { data: scoreEvents, error: scoresError } = userIds.length
    ? await supabase
        .from('score_events')
        .select('user_id, awarded_points')
        .in('user_id', userIds)
        .gte('created_at', competition.start_at)
        .lte('created_at', competition.end_at)
    : { data: [], error: null }

  if (scoresError) throw scoresError

  const teamNames = new Map(
    (teams ?? []).map((team) => [team.id, team.name])
  )

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile])
  )

  const pointsByUser = new Map<string, number>()
  const acceptedByUser = new Map<string, number>()

  for (const event of scoreEvents ?? []) {
    pointsByUser.set(
      event.user_id,
      (pointsByUser.get(event.user_id) ?? 0) + event.awarded_points
    )

    acceptedByUser.set(
      event.user_id,
      (acceptedByUser.get(event.user_id) ?? 0) + 1
    )
  }

  const entries = teamIds.map((teamId) => {
    const members = (competitionMembers ?? [])
      .filter((member) => member.team_id === teamId)
      .map((member) => {
        const profile = profileMap.get(member.user_id)

        return {
          user_id: member.user_id,
          username: profile?.username ?? 'unknown_user',
          full_name: profile?.full_name ?? null,
        }
      })

    const memberIds = members.map((member) => member.user_id)

    const totalPoints = memberIds.reduce(
      (total, userId) => total + (pointsByUser.get(userId) ?? 0),
      0
    )

    const acceptedSubmissions = memberIds.reduce(
      (total, userId) => total + (acceptedByUser.get(userId) ?? 0),
      0
    )

    return {
      rank: 0,
      team_id: teamId,
      team_name: teamNames.get(teamId) ?? 'Unknown team',
      total_points: totalPoints,
      accepted_submissions: acceptedSubmissions,
      member_count: members.length,
      members,
    }
  })

  entries.sort((a, b) => {
    if (b.total_points !== a.total_points) {
      return b.total_points - a.total_points
    }

    if (b.accepted_submissions !== a.accepted_submissions) {
      return b.accepted_submissions - a.accepted_submissions
    }

    return a.team_name.localeCompare(b.team_name)
  })

  let currentRank = 0
  let previousPoints: number | null = null
  let previousSubmissions: number | null = null

  entries.forEach((entry, index) => {
    if (
      previousPoints !== entry.total_points ||
      previousSubmissions !== entry.accepted_submissions
    ) {
      currentRank = index + 1
      previousPoints = entry.total_points
      previousSubmissions = entry.accepted_submissions
    }

    entry.rank = currentRank
  })

  return entries
}
