
import { supabase } from './supabase'

export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard'

export interface ChallengeExample {
  input: string
  output: string
  explanation?: string
}

export interface ChallengeStarterCode {
  cpp?: string
  python?: string
  java?: string
  javascript?: string
}

export interface Challenge {
  id: string
  title: string
  description: string | null
  difficulty: ChallengeDifficulty
  category: string
  problem_url: string | null
  points: number
  start_at: string | null
  end_at: string | null
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string

  concept?: string | null
  input_format?: string | null
  output_format?: string | null
  constraints_text?: string | null
  examples?: ChallengeExample[]
  starter_code?: ChallengeStarterCode
  tags?: string[]
}

export interface CreateChallengeInput {
  title: string
  description: string
  difficulty: ChallengeDifficulty
  category: string
  problem_url?: string | null
  points: number
  start_at?: string | null
  end_at?: string | null

  concept?: string
  input_format?: string
  output_format?: string
  constraints_text?: string
  examples?: ChallengeExample[]
  starter_code?: ChallengeStarterCode
  tags?: string[]
}

export type UpdateChallengeInput = Partial<CreateChallengeInput> & {
  is_active?: boolean
}

async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) throw error

  if (!user) {
    throw new Error('You must be logged in to perform this action.')
  }

  return user.id
}

export async function getActiveChallenges(): Promise<Challenge[]> {
  const { data, error } = await supabase
    .from('challenges')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []) as Challenge[]
}

export async function getMyChallenges(): Promise<Challenge[]> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('challenges')
    .select('*')
    .eq('created_by', userId)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data ?? []) as Challenge[]
}

export async function getChallengeById(
  challengeId: string
): Promise<Challenge> {
  const { data, error } = await supabase
    .from('challenges')
    .select('*')
    .eq('id', challengeId)
    .single()

  if (error) throw error

  return data as Challenge
}

export async function createChallenge(
  input: CreateChallengeInput
): Promise<Challenge> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('challenges')
    .insert({
      ...input,
      problem_url: input.problem_url?.trim() || null,
      created_by: userId,
    })
    .select()
    .single()

  if (error) throw error

  return data as Challenge
}

export async function updateChallenge(
  challengeId: string,
  updates: UpdateChallengeInput
): Promise<Challenge> {
  const payload = { ...updates }

  if ('problem_url' in payload) {
    payload.problem_url = payload.problem_url?.trim() || null
  }

  const { data, error } = await supabase
    .from('challenges')
    .update(payload)
    .eq('id', challengeId)
    .select()
    .single()

  if (error) throw error

  return data as Challenge
}

export async function deleteChallenge(
  challengeId: string
): Promise<void> {
  const { error } = await supabase
    .from('challenges')
    .delete()
    .eq('id', challengeId)

  if (error) throw error
}
