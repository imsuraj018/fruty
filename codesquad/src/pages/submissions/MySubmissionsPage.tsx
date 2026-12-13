import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ExternalLink,
  FileCode2,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react'

import {
  getMySubmissions,
  type Submission,
} from '../../lib/submissionService'

import {
  getActiveChallenges,
  type Challenge,
} from '../../lib/challengeService'

function getStatusDetails(status: Submission['status']) {
  switch (status) {
    case 'accepted':
      return {
        label: 'Accepted',
        className:
          'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
        icon: CheckCircle2,
      }

    case 'rejected':
      return {
        label: 'Rejected',
        className:
          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        icon: XCircle,
      }

    default:
      return {
        label: 'Pending Review',
        className:
          'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
        icon: Clock,
      }
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MySubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadSubmissions()
  }, [])

  async function loadSubmissions() {
    try {
      setLoading(true)
      setError('')

      const [submissionData, challengeData] = await Promise.all([
        getMySubmissions(),
        getActiveChallenges(),
      ])

      setSubmissions(submissionData)
      setChallenges(challengeData)
    } catch (err) {
      console.error('Error loading submissions:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your submissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  const challengeMap = new Map(
    challenges.map((challenge) => [challenge.id, challenge])
  )

  const acceptedCount = submissions.filter(
    (submission) => submission.status === 'accepted'
  ).length

  const pendingCount = submissions.filter(
    (submission) => submission.status === 'pending'
  ).length

  const rejectedCount = submissions.filter(
    (submission) => submission.status === 'rejected'
  ).length

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Submissions
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Track your submitted solutions and their review status.
          </p>
        </div>

        <button
          onClick={loadSubmissions}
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

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Accepted
              </p>
              <p className="mt-2 text-3xl font-bold text-green-600">
                {acceptedCount}
              </p>
            </div>

            <CheckCircle2 size={25} className="text-green-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pending
              </p>
              <p className="mt-2 text-3xl font-bold text-yellow-600">
                {pendingCount}
              </p>
            </div>

            <Clock size={25} className="text-yellow-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Rejected
              </p>
              <p className="mt-2 text-3xl font-bold text-red-600">
                {rejectedCount}
              </p>
            </div>

            <XCircle size={25} className="text-red-500" />
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Loading your submissions...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          <p className="font-semibold">Unable to load submissions</p>
          <p className="mt-1 text-sm">{error}</p>

          <button
            onClick={loadSubmissions}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Submission list */}
      {!loading && !error && (
        <>
          {submissions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
              <FileCode2
                size={42}
                className="mx-auto text-gray-400"
              />

              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                No submissions yet
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Submit your first solution to start tracking your progress.
              </p>

              <Link
                to="/challenges"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
              >
                Explore Challenges
                <ArrowRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => {
                const challenge = challengeMap.get(submission.challenge_id)
                const status = getStatusDetails(submission.status)
                const StatusIcon = status.icon

                return (
                  <div
                    key={submission.id}
                    className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            {challenge?.title ?? 'Challenge submission'}
                          </h2>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                          >
                            <StatusIcon size={14} />
                            {status.label}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                          {challenge
                            ? `${challenge.category} • ${challenge.difficulty}`
                            : `Challenge ID: ${submission.challenge_id.slice(0, 8)}`}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <Clock size={15} />
                          Submitted: {formatDate(submission.submitted_at)}
                        </div>

                        {submission.notes && (
                          <div className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                            <p className="mb-1 font-semibold text-gray-700 dark:text-gray-200">
                              Your notes
                            </p>
                            {submission.notes}
                          </div>
                        )}

                        {submission.review_feedback && (
                          <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-sm text-indigo-800 dark:border-indigo-900 dark:bg-indigo-900/20 dark:text-indigo-300">
                            <p className="mb-1 font-semibold">
                              Review feedback
                            </p>
                            {submission.review_feedback}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={submission.submission_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                          View Submission
                          <ExternalLink size={15} />
                        </a>

                        <Link
                          to={`/challenges/${submission.challenge_id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                          Challenge
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default MySubmissionsPage