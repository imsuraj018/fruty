
import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Trophy, Users, CheckCircle2 } from 'lucide-react'
import {
  getCompetitionLeaderboard,
  type CompetitionLeaderboardEntry,
} from '../../lib/competitionLeaderboardService'
import { supabase } from '../../lib/supabase'

interface CompetitionInfo {
  id: string
  title: string
  start_at: string
  end_at: string
  status: string
}

function formatDate(value: string) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function rankStyle(rank: number) {
  if (rank === 1) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
  if (rank === 2) return 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
  if (rank === 3) return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
  return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
}

export default function CompetitionLeaderboardPage() {
  const { competitionId } = useParams<{ competitionId: string }>()

  const [competition, setCompetition] = useState<CompetitionInfo | null>(null)
  const [entries, setEntries] = useState<CompetitionLeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLeaderboard = useCallback(async () => {
    if (!competitionId) {
      setError('Competition ID is missing.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const { data, error: competitionError } = await supabase
        .from('competitions')
        .select('id, title, start_at, end_at, status')
        .eq('id', competitionId)
        .single()

      if (competitionError) throw competitionError

      const leaderboard = await getCompetitionLeaderboard(competitionId)

      setCompetition(data as CompetitionInfo)
      setEntries(leaderboard)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load the competition leaderboard.'
      )
    } finally {
      setLoading(false)
    }
  }, [competitionId])

  useEffect(() => {
    void loadLeaderboard()
  }, [loadLeaderboard])

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <Link
        to="/competitions"
        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
      >
        <ArrowLeft size={17} />
        Back to competitions
      </Link>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {competition?.title ?? 'Competition leaderboard'}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Team rankings based on competition-period points.
          </p>
        </div>

        <button
          onClick={() => void loadLeaderboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {competition && (
        <div className="grid gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Competition starts</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
              {formatDate(competition.start_at)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Competition ends</p>
            <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
              {formatDate(competition.end_at)}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-200 p-10 text-center text-gray-500 dark:border-gray-800">
          Loading team rankings...
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <Trophy size={34} className="mx-auto mb-3 text-gray-400" />
          <p className="font-semibold text-gray-900 dark:text-white">
            No registered teams yet
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Team rankings will appear after teams register.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Trophy size={17} />
                Registered teams
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {entries.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Users size={17} />
                Registered players
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {entries.reduce((total, entry) => total + entry.member_count, 0)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <CheckCircle2 size={17} />
                Accepted submissions
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {entries.reduce((total, entry) => total + entry.accepted_submissions, 0)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Team leaderboard
              </h2>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {entries.map((entry) => (
                <div
                  key={entry.team_id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${rankStyle(entry.rank)}`}
                    >
                      #{entry.rank}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                        {entry.team_name}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {entry.member_count} registered members
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {entry.members.map((member) => (
                          <span
                            key={member.user_id}
                            className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                          >
                            {member.full_name || member.username}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 gap-6 pl-13 sm:pl-0">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Accepted
                      </p>
                      <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                        {entry.accepted_submissions}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Points
                      </p>
                      <p className="mt-1 text-lg font-bold text-indigo-600 dark:text-indigo-400">
                        {entry.total_points}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
