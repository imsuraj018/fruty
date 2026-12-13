
import { supabase } from './supabase'

export interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  leetcode_username: string | null
  created_at: string
  updated_at: string
}

export interface ProfileUpdate {
  username: string
  full_name: string
  bio: string
  leetcode_username: string
}

export async function getProfile(
  userId: string
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    throw error
  }

  return data as Profile
}

export async function updateProfile(
  userId: string,
  profile: ProfileUpdate
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      username: profile.username.trim(),
      full_name: profile.full_name.trim(),
      bio: profile.bio.trim(),
      leetcode_username: profile.leetcode_username.trim(),
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data as Profile
}
