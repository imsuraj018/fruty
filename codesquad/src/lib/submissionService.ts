import { supabase } from './supabase'

export type SubmissionStatus = 'pending' | 'accepted' | 'rejected'

export interface Submission {
  id: string
  challenge_id: string
  user_id: string
  submission_url: string
  notes: string | null
  status: SubmissionStatus
  submitted_at: string
  reviewed_at: string | null
  reviewed_by: string | null
  review_feedback: string | null
}

export interface CreateSubmissionInput {
  challenge_id: string
  submission_url: string
  notes?: string
}

export interface ReviewSubmissionInput {
  submission_id: string
  status: 'accepted' | 'rejected'
  feedback?: string
}

async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new Error('Please log in to continue.')
  }

  return user.id
}

export function validateSubmissionUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url.trim())

    return (
      parsedUrl.protocol === 'https:' &&
      (parsedUrl.hostname === 'leetcode.com' ||
        parsedUrl.hostname.endsWith('.leetcode.com'))
    )
  } catch {
    return false
  }
}

export async function createSubmission(
  input: CreateSubmissionInput
): Promise<Submission> {
  const userId = await getCurrentUserId()

  if (!validateSubmissionUrl(input.submission_url)) {
    throw new Error(
      'Enter a valid HTTPS LeetCode submission URL.'
    )
  }

  const { data, error } = await supabase
    .from('submissions')
    .insert({
      challenge_id: input.challenge_id,
      user_id: userId,
      submission_url: input.submission_url.trim(),
      notes: input.notes?.trim() || null,
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Submission
}

export async function getMySubmissions(): Promise<Submission[]> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Submission[]
}

export async function getChallengeSubmissions(
  challengeId: string
): Promise<Submission[]> {
  await getCurrentUserId()

  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('challenge_id', challengeId)
    .order('submitted_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Submission[]
}

export async function getMyChallengeSubmissions(
  challengeId: string
): Promise<Submission[]> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('submissions')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Submission[]
}

export async function reviewSubmission(
  input: ReviewSubmissionInput
): Promise<Submission> {
  await getCurrentUserId()

  const { data, error } = await supabase.rpc('review_submission', {
    p_submission_id: input.submission_id,
    p_status: input.status,
    p_feedback: input.feedback?.trim() || null,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data as Submission
}