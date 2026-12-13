
import { supabase } from './supabase'

// ============================================
// TYPES
// ============================================

export interface Team {
  id: string
  name: string
  description: string | null
  invite_code: string
  created_by: string
  created_at: string
}

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  role: 'owner' | 'admin' | 'member'
  joined_at: string
}

export interface TeamMemberWithProfile extends TeamMember {
  full_name: string | null
  username: string
  avatar_url: string | null
}

export interface CreateTeamInput {
  name: string
  description: string
}

// ============================================
// AUTHENTICATION HELPER
// ============================================

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error('You must be logged in to perform this action.')
  }

  return data.user.id
}

// ============================================
// GET MY TEAMS
// ============================================

export async function getMyTeams(): Promise<Team[]> {
  const userId = await getCurrentUserId()

  const { data, error } = await supabase
    .from('team_members')
    .select(`
      team:teams (
        id,
        name,
        description,
        invite_code,
        created_by,
        created_at
      )
    `)
    .eq('user_id', userId)

  if (error) {
    throw error
  }

  return (data ?? []).flatMap((item) => {
    if (!item.team) {
      return []
    }

    return [item.team as unknown as Team]
  })
}

// ============================================
// CREATE TEAM
// ============================================

export async function createTeam(
  input: CreateTeamInput
): Promise<Team> {
  await getCurrentUserId()

  const name = input.name.trim()
  const description = input.description.trim()

  if (name.length < 3) {
    throw new Error(
      'Team name must contain at least 3 characters.'
    )
  }

  if (name.length > 60) {
    throw new Error(
      'Team name cannot exceed 60 characters.'
    )
  }

  const { data, error } = await supabase.rpc(
    'create_team',
    {
      p_name: name,
      p_description: description || null,
    }
  )

  if (error) {
    throw error
  }

  if (!data) {
    throw new Error('Team creation returned no data.')
  }

  return data as unknown as Team
}

// ============================================
// JOIN TEAM
// ============================================

export async function joinTeam(
  inviteCode: string
): Promise<void> {
  await getCurrentUserId()

  const normalizedCode = inviteCode.trim().toUpperCase()

  if (!normalizedCode) {
    throw new Error('Please enter an invite code.')
  }

  const { error } = await supabase.rpc(
    'join_team',
    {
      p_invite_code: normalizedCode,
    }
  )

  if (error) {
    throw error
  }
}

// ============================================
// GET TEAM DETAILS
// ============================================

export async function getTeamById(
  teamId: string
): Promise<Team> {
  await getCurrentUserId()

  const { data, error } = await supabase
    .from('teams')
    .select(`
      id,
      name,
      description,
      invite_code,
      created_by,
      created_at
    `)
    .eq('id', teamId)
    .single()

  if (error) {
    throw error
  }

  return data as Team
}

// ============================================
// GET TEAM MEMBERS
// ============================================

export async function getTeamMembers(
  teamId: string
): Promise<TeamMemberWithProfile[]> {
  await getCurrentUserId()

  const { data: members, error: membersError } =
    await supabase
      .from('team_members')
      .select(`
        id,
        team_id,
        user_id,
        role,
        joined_at
      `)
      .eq('team_id', teamId)
      .order('joined_at', { ascending: true })

  if (membersError) {
    throw membersError
  }

  if (!members || members.length === 0) {
    return []
  }

  const userIds = members.map((member) => member.user_id)

  const { data: profiles, error: profilesError } =
    await supabase
      .from('profiles')
      .select(`
        id,
        username,
        full_name,
        avatar_url
      `)
      .in('id', userIds)

  if (profilesError) {
    throw profilesError
  }

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile,
    ])
  )

  return members.map((member) => {
    const profile = profileMap.get(member.user_id)

    return {
      ...member,
      role: member.role as TeamMember['role'],
      username: profile?.username ?? 'Unknown',
      full_name: profile?.full_name ?? null,
      avatar_url: profile?.avatar_url ?? null,
    }
  })
}

// ============================================
// LEAVE TEAM
// ============================================

export async function leaveTeam(
  teamId: string
): Promise<void> {
  await getCurrentUserId()

  const { error } = await supabase.rpc(
    'leave_team',
    {
      p_team_id: teamId,
    }
  )

  if (error) {
    throw error
  }
}
