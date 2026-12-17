
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Trophy,
  CalendarDays,
  ExternalLink,
  RefreshCw,
  Loader2,
  History,
} from 'lucide-react'

import {
  getScoreHistory,
  type ScoreEvent,
} from '../../lib/scoringService'

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getSubmissionType(event: ScoreEvent) {
  return event.code_submission_id
    ? 'Code Editor Submission'
    : 'LeetCode Submission'
}

function ScoreHistoryPage() {
  const [history, setHistory] = useState<ScoreEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getScoreHistory()
      setHistory(data)
    } catch (err) {
      console.error('Score history error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load score history.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  const totalPoints = history.reduce(
    (total, event) => total + event.awarded_points,
    0
  )

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/leaderboard"
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-indigo-600 dark:text-gray-400"
          >
            <ArrowLeft size={16} />
            Back to Leaderboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Score History
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Review points earned from your accepted challenge submissions.
          </p>
        </div>

        <button
          onClick={loadHistory}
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

      {/* Total points */}
      <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6 dark:border-yellow-900 dark:bg-yellow-900/20">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
              Total Points Earned
            </p>

            <p className="mt-2 text-4xl font-bold text-yellow-900 dark:text-yellow-200">
              {loading ? '—' : totalPoints}
            </p>

            <p className="mt-2 text-sm text-yellow-800 dark:text-yellow-300">
              From {history.length} accepted submission
              {history.length === 1 ? '' : 's'}
            </p>
          </div>

          <Trophy size={38} className="text-yellow-600 dark:text-yellow-400" />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Loading score history...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          <p className="font-semibold">Unable to load score history</p>
          <p className="mt-1 text-sm">{error}</p>

          <button
            onClick={loadHistory}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* History list */}
      {!loading && !error && (
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-gray-800">
            <History className="text-indigo-600" size={23} />

            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">
                Points Activity
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your recorded scoring events from all submission methods.
              </p>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="p-12 text-center">
              <Trophy size={38} className="mx-auto text-gray-400" />

              <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                No points earned yet
              </h3>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Get a challenge submission accepted to earn points.
              </p>

              <Link
                to="/challenges"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Explore Challenges
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {history.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="rounded-xl bg-green-100 p-3 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                      <Trophy size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        Challenge completed
                      </p>

                      <p className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {getSubmissionType(event)}
                      </p>

                      <p className="mt-1 break-all text-xs text-gray-500 dark:text-gray-400">
                        Challenge ID: {event.challenge_id}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <CalendarDays size={14} />
                        {formatDate(event.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <p className="text-xl font-bold text-green-600 dark:text-green-400">
                      +{event.awarded_points} pts
                    </p>

                    <Link
                      to={`/challenges/${event.challenge_id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      View Challenge
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export default ScoreHistoryPage
