
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Trophy,
  Loader2,
} from 'lucide-react'

import { supabase } from '../../lib/supabase'
import {
  getCompetitionTeams,
  type CompetitionTeam,
} from '../../lib/competitionService'
import {
  getCompetitionLeaderboard,
  type CompetitionLeaderboardEntry,
} from '../../lib/competitionLeaderboardService'

import CompetitionProgress from '../../components/competitions/CompetitionProgress'
import CompetitionStats from '../../components/competitions/CompetitionStats'
import CompetitionLeaderboard from '../../components/competitions/CompetitionLeaderboard'
import CompetitionOverview from '../../components/competitions/CompetitionOverview'
import CompetitionTeams from '../../components/competitions/CompetitionTeams'

interface CompetitionDetails {
  id: string
  title: string
  description: string | null
  start_at: string
  end_at: string
  max_teams: number
  status: string
  created_by: string
}

export interface RegisteredMember {
  user_id: string
  username: string
  full_name: string | null
}

export interface RegisteredTeam {
  id: string
  name: string
  members: RegisteredMember[]
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function CompetitionDetailsPage() {
  const { competitionId } = useParams<{ competitionId: string }>()

  const [competition, setCompetition] =
    useState<CompetitionDetails | null>(null)

  const [registrations, setRegistrations] = useState<CompetitionTeam[]>([])
  const [registeredTeams, setRegisteredTeams] = useState<RegisteredTeam[]>([])
  const [leaderboardEntries, setLeaderboardEntries] = useState<
    CompetitionLeaderboardEntry[]
  >([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDetails = useCallback(async () => {
    if (!competitionId) {
      setError('Invalid competition ID.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const { data: competitionData, error: competitionError } =
        await supabase
          .from('competitions')
          .select('*')
          .eq('id', competitionId)
          .single()

      if (competitionError) throw competitionError

      const currentCompetition = competitionData as CompetitionDetails
      setCompetition(currentCompetition)

      const registrationData = await getCompetitionTeams(competitionId)
      setRegistrations(registrationData)

      if (registrationData.length === 0) {
        setRegisteredTeams([])
        setLeaderboardEntries([])
        return
      }

      const teamIds = registrationData.map((item) => item.team_id)

      const { data: teamData, error: teamError } = await supabase
        .from('teams')
        .select('id, name')
        .in('id', teamIds)

      if (teamError) throw teamError

      const { data: memberData, error: memberError } = await supabase
        .from('competition_members')
        .select('team_id, user_id')
        .eq('competition_id', competitionId)

      if (memberError) throw memberError

      const userIds = [
        ...new Set((memberData ?? []).map((member) => member.user_id)),
      ]

      let profiles: {
        id: string
        username: string
        full_name: string | null
      }[] = []

      if (userIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('id, username, full_name')
          .in('id', userIds)

        if (profileError) throw profileError
        profiles = profileData ?? []
      }

      const profileMap = new Map(
        profiles.map((profile) => [profile.id, profile])
      )

      const teamsWithMembers: RegisteredTeam[] = (teamData ?? []).map(
        (team) => {
          const members = (memberData ?? [])
            .filter((member) => member.team_id === team.id)
            .map((member) => {
              const profile = profileMap.get(member.user_id)

              return {
                user_id: member.user_id,
                username: profile?.username ?? 'Unknown user',
                full_name: profile?.full_name ?? null,
              }
            })

          return {
            id: team.id,
            name: team.name,
            members,
          }
        }
      )

      setRegisteredTeams(teamsWithMembers)

      // Load leaderboard data for the statistics component.
      // The dedicated leaderboard component also loads its own latest data.
      try {
        const leaderboard = await getCompetitionLeaderboard(competitionId)
        setLeaderboardEntries(leaderboard)
      } catch (leaderboardError) {
        console.error('Unable to load competition statistics:', leaderboardError)
        setLeaderboardEntries([])
      }
    } catch (err) {
      console.error('Competition details error:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load competition details.'
      )
    } finally {
      setLoading(false)
    }
  }, [competitionId])

  useEffect(() => {
    void loadDetails()
  }, [loadDetails])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-gray-500">
        <Loader2 className="animate-spin" size={22} />
        Loading competition...
      </div>
    )
  }

  if (error || !competition) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Link
          to="/competitions"
          className="mb-5 inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft size={17} />
          Back to competitions
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error || 'Competition not found.'}
        </div>
      </div>
    )
  }

  const status =
    Date.now() >= new Date(competition.end_at).getTime()
      ? 'completed'
      : Date.now() >= new Date(competition.start_at).getTime()
        ? 'active'
        : 'upcoming'

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <Link
        to="/competitions"
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
      >
        <ArrowLeft size={17} />
        Back to competitions
      </Link>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              <Trophy size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {competition.title}
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Team competition
              </p>
            </div>
          </div>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
            {status}
          </span>
        </div>

        <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-gray-600 dark:text-gray-400">
          {competition.description || 'No description provided.'}
        </p>

        <div className="mt-6 grid gap-4 border-t border-gray-100 pt-5 dark:border-gray-800 sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <CalendarDays size={16} />
              Start date
            </p>
            <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
              {formatDate(competition.start_at)}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <CalendarDays size={16} />
              End date
            </p>
            <p className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">
              {formatDate(competition.end_at)}
            </p>
          </div>

          <CompetitionOverview
            registeredTeams={registrations.length}
            maxTeams={competition.max_teams}
          />
        </div>
      </section>

      <CompetitionProgress
        startAt={competition.start_at}
        endAt={competition.end_at}
      />

      <CompetitionStats entries={leaderboardEntries} />

      <CompetitionLeaderboard competitionId={competition.id} />

      <CompetitionTeams teams={registeredTeams} onRefresh={loadDetails} />
    </div>
  )
}
