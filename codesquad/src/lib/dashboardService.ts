
import { supabase } from './supabase'

export interface DashboardStats {
  totalPoints: number
  totalSubmissions: number
  acceptedSubmissions: number
  pendingSubmissions: number
  teamCount: number
  activeChallenges: number
}

export interface DashboardActivity {
  id: string
  challengeTitle: string
  status: 'pending' | 'accepted' | 'rejected'
  submittedAt: string
  points: number
}

export interface DashboardData {
  stats: DashboardStats
  recentActivity: DashboardActivity[]
}

export async function getDashboardData(
  userId: string
): Promise<DashboardData> {
  const [
    submissionsResult,
    teamsResult,
    challengesResult,
    scoresResult
  ] = await Promise.all([
    supabase
      .from('submissions')
      .select('id, challenge_id, status, submitted_at')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false }),

    supabase
      .from('team_members')
      .select('team_id')
      .eq('user_id', userId),

    supabase
      .from('challenges')
      .select('id')
      .eq('is_active', true),

    supabase
      .from('score_events')
      .select('awarded_points')
      .eq('user_id', userId)
  ])

  if (submissionsResult.error) throw submissionsResult.error
  if (teamsResult.error) throw teamsResult.error
  if (challengesResult.error) throw challengesResult.error
  if (scoresResult.error) throw scoresResult.error

  const submissions = submissionsResult.data ?? []
  const teams = teamsResult.data ?? []
  const challenges = challengesResult.data ?? []
  const scores = scoresResult.data ?? []

  const totalPoints = scores.reduce(
    (sum, score) => sum + (score.awarded_points ?? 0),
    0
  )

  const acceptedSubmissions = submissions.filter(
    item => item.status === 'accepted'
  ).length

  const pendingSubmissions = submissions.filter(
    item => item.status === 'pending'
  ).length

  const challengeIds = [
    ...new Set(submissions.map(item => item.challenge_id))
  ]

  let challengeTitles: Record<string, string> = {}

  if (challengeIds.length > 0) {
    const { data, error } = await supabase
      .from('challenges')
      .select('id, title')
      .in('id', challengeIds)

    if (error) throw error

    challengeTitles = Object.fromEntries(
      (data ?? []).map(challenge => [
        challenge.id,
        challenge.title
      ])
    )
  }

  const { data: submissionScores, error: submissionScoresError } =
    await supabase
      .from('score_events')
      .select('submission_id, awarded_points')
      .eq('user_id', userId)

  if (submissionScoresError) throw submissionScoresError

  const pointsBySubmission = new Map(
    (submissionScores ?? []).map(score => [
      score.submission_id,
      score.awarded_points ?? 0
    ])
  )

  const recentActivity: DashboardActivity[] = submissions
    .slice(0, 5)
    .map(submission => ({
      id: submission.id,
      challengeTitle:
        challengeTitles[submission.challenge_id] ?? 'Challenge',
      status: submission.status,
      submittedAt: submission.submitted_at,
      points: pointsBySubmission.get(submission.id) ?? 0
    }))

  return {
    stats: {
      totalPoints,
      totalSubmissions: submissions.length,
      acceptedSubmissions,
      pendingSubmissions,
      teamCount: teams.length,
      activeChallenges: challenges.length
    },
    recentActivity
  }
}
