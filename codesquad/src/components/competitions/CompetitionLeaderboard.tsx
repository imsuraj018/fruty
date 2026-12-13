
import { useEffect, useState } from 'react'
import {
  Trophy,
  Medal,
  Users,
  CheckCircle2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

import {
  getCompetitionLeaderboard,
  type CompetitionLeaderboardEntry,
} from '../../lib/competitionLeaderboardService'

interface Props {
  competitionId: string
}

export default function CompetitionLeaderboard({
  competitionId,
}: Props) {
  const [entries, setEntries] = useState<CompetitionLeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null)

  async function loadLeaderboard() {
    try {
      setLoading(true)
      setError('')

      const data = await getCompetitionLeaderboard(competitionId)
      setEntries(data)
    } catch (err) {
      console.error(err)
      setError(
        err instanceof Error ? err.message : 'Unable to load leaderboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (competitionId) loadLeaderboard()
  }, [competitionId])

  function getRankIcon(rank: number) {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />

    return <span className="font-semibold text-gray-500">#{rank}</span>
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 p-8 text-center dark:border-gray-700">
        <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-indigo-500" />
        <p className="text-sm text-gray-500">Loading leaderboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/30">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={loadLeaderboard}
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Competition Leaderboard
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Rankings based on accepted submissions
          </p>
        </div>

        <button
          onClick={loadLeaderboard}
          title="Refresh leaderboard"
          className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No registered teams yet.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => {
            const isExpanded = expandedTeam === entry.team_id

            return (
              <div
                key={entry.team_id}
                className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
              >
                <button
                  onClick={() =>
                    setExpandedTeam(isExpanded ? null : entry.team_id)
                  }
                  className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {getRankIcon(entry.rank)}

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900 dark:text-white">
                        {entry.team_name}
                      </p>
                      <p className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {entry.member_count} members
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {entry.accepted_submissions} accepted
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {entry.total_points} pts
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Registered team members
                    </p>

                    {entry.members.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No member records found.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {entry.members.map((member) => (
                          <div
                            key={member.user_id}
                            className="flex items-center justify-between rounded-lg bg-white px-3 py-2 dark:bg-gray-900"
                          >
                            <div>
                              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                {member.full_name || member.username}
                              </p>
                              <p className="text-xs text-gray-500">
                                @{member.username}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
