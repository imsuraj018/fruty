
import { supabase } from './supabase'

export type CompetitionStatus = 'upcoming' | 'active' | 'completed'

export interface Competition {
  id: string
  title: string
  description: string | null
  created_by: string
  start_at: string
  end_at: string
  max_teams: number
  status: CompetitionStatus
  created_at: string
  registered_teams: number
}

export interface CreateCompetitionInput {
  title: string
  description: string
  start_at: string
  end_at: string
  max_teams: number
}

export interface CompetitionTeam {
  id: string
  competition_id: string
  team_id: string
  registered_by: string
  registered_at: string
}

function getEffectiveStatus(competition: Competition): CompetitionStatus {
  const now = Date.now()
  const start = new Date(competition.start_at).getTime()
  const end = new Date(competition.end_at).getTime()

  if (now >= end) return 'completed'
  if (now >= start) return 'active'
  return 'upcoming'
}

export async function getCompetitions(): Promise<Competition[]> {
  const { data: competitions, error } = await supabase
    .from('competitions')
    .select('*')
    .order('start_at', { ascending: true })

  if (error) throw error
  if (!competitions?.length) return []

  const competitionIds = competitions.map((item) => item.id)

  const { data: registrations, error: registrationError } = await supabase
    .from('competition_teams')
    .select('competition_id')
    .in('competition_id', competitionIds)

  if (registrationError) throw registrationError

  const registrationCounts = new Map<string, number>()

  for (const registration of registrations ?? []) {
    const current = registrationCounts.get(registration.competition_id) ?? 0
    registrationCounts.set(registration.competition_id, current + 1)
  }

  return competitions.map((item) => {
    const competition = item as Omit<Competition, 'registered_teams'>
    const result: Competition = {
      ...competition,
      registered_teams: registrationCounts.get(item.id) ?? 0,
    }

    return {
      ...result,
      status: getEffectiveStatus(result),
    }
  })
}

export async function createCompetition(
  input: CreateCompetitionInput
): Promise<Competition> {
  const { data: userData, error: userError } = await supabase.auth.getUser()

  if (userError) throw userError
  if (!userData.user) throw new Error('Please log in to create a competition.')

  const start = new Date(input.start_at)
  const end = new Date(input.end_at)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error('Please provide valid competition dates.')
  }

  if (end <= start) {
    throw new Error('The competition end date must be after its start date.')
  }

  if (start <= new Date()) {
    throw new Error('Choose a future start date for the competition.')
  }

  if (!Number.isInteger(input.max_teams) || input.max_teams < 1) {
    throw new Error('Maximum teams must be at least 1.')
  }

  const { data, error } = await supabase
    .from('competitions')
    .insert({
      title: input.title.trim(),
      description: input.description.trim() || null,
      created_by: userData.user.id,
      start_at: start.toISOString(),
      end_at: end.toISOString(),
      max_teams: input.max_teams,
      status: 'upcoming',
    })
    .select()
    .single()

  if (error) throw error

  return {
    ...(data as Omit<Competition, 'registered_teams'>),
    registered_teams: 0,
  }
}

export async function registerTeamForCompetition(
  competitionId: string,
  teamId: string
): Promise<void> {
  const { error } = await supabase.rpc('register_team_for_competition', {
    p_competition_id: competitionId,
    p_team_id: teamId,
  })

  if (error) throw error
}

export async function getCompetitionTeams(
  competitionId: string
): Promise<CompetitionTeam[]> {
  const { data, error } = await supabase
    .from('competition_teams')
    .select('*')
    .eq('competition_id', competitionId)
    .order('registered_at', { ascending: true })

  if (error) throw error

  return (data ?? []) as CompetitionTeam[]
}

export async function getMyCompetitionTeamIds(
  competitionId: string,
  teamIds: string[]
): Promise<string[]> {
  if (teamIds.length === 0) return []

  const { data, error } = await supabase
    .from('competition_teams')
    .select('team_id')
    .eq('competition_id', competitionId)
    .in('team_id', teamIds)

  if (error) throw error

  return (data ?? []).map((item) => item.team_id)
}
