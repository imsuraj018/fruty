
import { supabase } from './supabase'

export type ChallengeDifficulty = 'Easy' | 'Medium' | 'Hard'

export interface Challenge {
  id: string
  title: string
  description: string | null
  difficulty: ChallengeDifficulty
  category: string
  problem_url: string
  points: number
  start_at: string | null
  end_at: string | null
  is_active: boolean
  created_by: string
  created_at: string
  updated_at: string
}

export interface CreateChallengeInput {
  title: string
  description: string
  difficulty: ChallengeDifficulty
  category: string
  problem_url: string
  points: number
  start_at?: string | null
  end_at?: string | null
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
  const { data, error } = await supabase
    .from('challenges')
    .update(updates)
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
