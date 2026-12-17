
import { supabase } from './supabase'

export interface ScoreEvent {
  id: string
  submission_id: string | null
  code_submission_id: string | null
  challenge_id: string
  user_id: string
  awarded_points: number
  created_at: string
}

export interface UserScore {
  totalPoints: number
  totalAcceptedSubmissions: number
  scoreHistory: ScoreEvent[]
}

async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('Please log in to view your scores.')
  }

  return user.id
}

export async function getMyScore(): Promise<UserScore> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('score_events')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  const scoreHistory = (data ?? []) as ScoreEvent[]

  const totalPoints = scoreHistory.reduce(
    (total, event) => total + event.awarded_points,
    0
  )

  return {
    totalPoints,
    totalAcceptedSubmissions: scoreHistory.length,
    scoreHistory,
  }
}

export async function getScoreHistory(): Promise<ScoreEvent[]> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('score_events')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as ScoreEvent[]
}

export async function getChallengePoints(
  challengeId: string
): Promise<number> {
  const { data, error } = await supabase
    .from('challenges')
    .select('points')
    .eq('id', challengeId)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data.points
}
