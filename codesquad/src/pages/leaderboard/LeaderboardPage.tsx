import { useCallback, useEffect, useState } from 'react'
import {
  Trophy,
  Medal,
  RefreshCw,
  Loader2,
  Users,
  Target,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import {
  getLeaderboard,
  type LeaderboardEntry,
} from '../../lib/leaderboardService'

function getRankStyle(rank: number) {
  if (rank === 1) {
    return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
  }

  if (rank === 2) {
    return 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200'
  }

  if (rank === 3) {
    return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
  }

  return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function LeaderboardPage() {
  const { user } = useAuth()

  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getLeaderboard()
      setEntries(data)
    } catch (err) {
      console.error('Leaderboard error:', err)
      setError(
        err instanceof Error ? err.message : 'Unable to load leaderboard.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const myEntry = entries.find((entry) => entry.user_id === user?.id)

  const totalParticipants = entries.length

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Leaderboard
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            See how you rank against other CodeSquad participants.
          </p>
        </div>

        <button
          onClick={loadLeaderboard}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={18}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Participants
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {loading ? '—' : totalParticipants}
              </p>
            </div>

            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your Total Points
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {loading ? '—' : myEntry?.total_points ?? 0}
              </p>
            </div>

            <div className="rounded-xl bg-yellow-100 p-3 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
              <Trophy size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Personal rank */}
      {!loading && !error && myEntry && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 dark:border-indigo-900 dark:bg-indigo-900/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                Your current ranking
              </p>

              <p className="mt-1 text-2xl font-bold text-indigo-900 dark:text-white">
                Rank #{myEntry.rank}
              </p>
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold text-indigo-900 dark:text-white">
                {myEntry.total_points}
              </p>

              <p className="text-xs text-indigo-700 dark:text-indigo-300">
                Total points
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Loading leaderboard...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          <p className="font-semibold">Unable to load leaderboard</p>
          <p className="mt-1 text-sm">{error}</p>

          <button
            onClick={loadLeaderboard}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Leaderboard table */}
      {!loading && !error && (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-gray-800">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Individual Rankings
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Rankings based on accepted challenge submissions.
              </p>
            </div>

            <Medal className="text-yellow-500" size={25} />
          </div>

          {entries.length === 0 ? (
            <div className="p-12 text-center">
              <Target
                size={38}
                className="mx-auto text-gray-400"
              />

              <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                No rankings available yet
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Rankings will appear when participants earn points.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Rank</th>
                    <th className="px-5 py-4">Participant</th>
                    <th className="px-5 py-4 text-center">Accepted</th>
                    <th className="px-5 py-4 text-right">Points</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {entries.map((entry) => {
                    const displayName =
                      entry.full_name || entry.username

                    const isMe = entry.user_id === user?.id

                    return (
                      <tr
                        key={entry.user_id}
                        className={
                          isMe
                            ? 'bg-indigo-50/70 dark:bg-indigo-900/10'
                            : 'transition hover:bg-gray-50 dark:hover:bg-gray-800/40'
                        }
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-sm font-bold ${getRankStyle(
                              entry.rank
                            )}`}
                          >
                            {entry.rank}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {entry.avatar_url ? (
                              <img
                                src={entry.avatar_url}
                                alt={displayName}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                {getInitials(displayName) || '?'}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {displayName}
                                {isMe && (
                                  <span className="ml-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                    You
                                  </span>
                                )}
                              </p>

                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                @{entry.username}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-center text-sm text-gray-600 dark:text-gray-300">
                          {entry.accepted_submissions}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {entry.total_points}
                          </span>

                          <span className="ml-1 text-xs text-gray-500 dark:text-gray-400">
                            pts
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default LeaderboardPage