import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ClipboardCheck,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

import {
  getChallengeById,
  type Challenge,
} from '../../lib/challengeService'

import {
  createSubmission,
  getChallengeSubmissions,
  getMyChallengeSubmissions,
  reviewSubmission,
  type Submission,
  type SubmissionStatus,
} from '../../lib/submissionService'

function getStatusStyle(status: SubmissionStatus) {
  switch (status) {
    case 'accepted':
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'

    case 'rejected':
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'

    default:
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
  }
}

function getDifficultyStyle(difficulty: string) {
  switch (difficulty) {
    case 'Easy':
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'

    case 'Medium':
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'

    case 'Hard':
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'

    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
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

function ChallengeDetailsPage() {
  const { challengeId } = useParams<{ challengeId: string }>()
  const { user } = useAuth()

  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  const [submissionUrl, setSubmissionUrl] = useState('')
  const [notes, setNotes] = useState('')

  const [feedback, setFeedback] = useState<Record<string, string>>({})

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isCreator = Boolean(
    challenge && user && challenge.created_by === user.id
  )

  const loadData = useCallback(async () => {
    if (!challengeId || !user?.id) return

    try {
      setLoading(true)
      setError('')

      const challengeData = await getChallengeById(challengeId)

      setChallenge(challengeData)

      const submissionData =
        challengeData.created_by === user.id
          ? await getChallengeSubmissions(challengeId)
          : await getMyChallengeSubmissions(challengeId)

      setSubmissions(submissionData)
    } catch (err) {
      console.error('Error loading challenge:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load challenge details.'
      )
    } finally {
      setLoading(false)
    }
  }, [challengeId, user?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!challengeId) return

    try {
      setSubmitting(true)
      setError('')
      setSuccess('')

      await createSubmission({
        challenge_id: challengeId,
        submission_url: submissionUrl,
        notes,
      })

      setSubmissionUrl('')
      setNotes('')

      setSuccess('Your solution has been submitted successfully.')

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your solution.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReview(
    submissionId: string,
    status: 'accepted' | 'rejected'
  ) {
    try {
      setReviewingId(submissionId)
      setError('')
      setSuccess('')

      await reviewSubmission({
        submission_id: submissionId,
        status,
        feedback: feedback[submissionId] ?? '',
      })

      setSuccess(
        status === 'accepted'
          ? 'Submission accepted successfully.'
          : 'Submission rejected successfully.'
      )

      setFeedback((previous) => ({
        ...previous,
        [submissionId]: '',
      }))

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to review this submission.'
      )
    } finally {
      setReviewingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={35} />
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-800 dark:bg-gray-900">
        <AlertCircle className="mx-auto text-red-500" size={35} />

        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Challenge not found
        </h2>

        <p className="text-gray-500 dark:text-gray-400">
          {error || 'This challenge may have been removed or is unavailable.'}
        </p>

        <Link
          to="/challenges"
          className="inline-flex items-center gap-2 text-indigo-600 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Challenges
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      {/* Back navigation */}
      <Link
        to="/challenges"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-indigo-600 dark:text-gray-400"
      >
        <ArrowLeft size={17} />
        Back to Challenges
      </Link>

      {/* Messages */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-900/20 dark:text-green-400">
          {success}
        </div>
      )}

      {/* Challenge information */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyStyle(
              challenge.difficulty
            )}`}
          >
            {challenge.difficulty}
          </span>

          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
            {challenge.category}
          </span>

          {isCreator && (
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
              Challenge Creator
            </span>
          )}
        </div>

        <h1 className="mt-5 text-3xl font-bold text-gray-900 dark:text-white">
          {challenge.title}
        </h1>

        <p className="mt-4 whitespace-pre-wrap leading-7 text-gray-600 dark:text-gray-300">
          {challenge.description || 'No description provided.'}
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-gray-100 pt-5 dark:border-gray-800">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Reward
            </p>
            <p className="mt-1 text-lg font-bold text-indigo-600">
              {challenge.points} points
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Created
            </p>
            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
              {formatDate(challenge.created_at)}
            </p>
          </div>
        </div>

        <a
          href={challenge.problem_url}
          target="_blank"
          rel="noreferrer"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
        >
          Open LeetCode Problem
          <ExternalLink size={17} />
        </a>
      </section>

      {/* Submission form - participants only */}
      {!isCreator && (
        <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Submit Your Solution
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Paste your LeetCode submission URL below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                LeetCode Submission URL
              </label>

              <input
                type="url"
                required
                value={submissionUrl}
                onChange={(event) => setSubmissionUrl(event.target.value)}
                placeholder="https://leetcode.com/submissions/detail/..."
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Notes (Optional)
              </label>

              <textarea
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Add any notes about your solution..."
                className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Send size={18} />
              )}

              {submitting ? 'Submitting...' : 'Submit Solution'}
            </button>
          </form>
        </section>
      )}

      {/* Submission history / review panel */}
      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="text-indigo-600" size={24} />

          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {isCreator ? 'Submission Review' : 'My Submission History'}
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isCreator
                ? 'Review solutions submitted by participants.'
                : 'Track the status of your solutions.'}
            </p>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-900">
            <Clock className="mx-auto text-gray-400" size={35} />

            <p className="mt-3 font-semibold text-gray-800 dark:text-white">
              No submissions yet
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Submissions will appear here when users submit their solutions.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {isCreator
                        ? `Participant: ${submission.user_id.slice(0, 8)}`
                        : 'Your submission'}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Submitted {formatDate(submission.submitted_at)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                      submission.status
                    )}`}
                  >
                    {submission.status === 'pending'
                      ? 'Pending Review'
                      : submission.status}
                  </span>
                </div>

                <a
                  href={submission.submission_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 break-all text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Open Submitted Solution
                  <ExternalLink size={15} />
                </a>

                {submission.notes && (
                  <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                    Notes: {submission.notes}
                  </p>
                )}

                {submission.review_feedback && (
                  <div className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    <p className="mb-1 font-semibold">Review feedback</p>
                    {submission.review_feedback}
                  </div>
                )}

                {/* Creator-only review controls */}
                {isCreator && submission.status === 'pending' && (
                  <div className="mt-5 border-t border-gray-100 pt-5 dark:border-gray-800">
                    <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Feedback for participant
                    </label>

                    <textarea
                      rows={2}
                      value={feedback[submission.id] ?? ''}
                      onChange={(event) =>
                        setFeedback((previous) => ({
                          ...previous,
                          [submission.id]: event.target.value,
                        }))
                      }
                      placeholder="Write feedback (optional)..."
                      className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                    />

                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={reviewingId === submission.id}
                        onClick={() =>
                          handleReview(submission.id, 'accepted')
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                      >
                        {reviewingId === submission.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                        Accept
                      </button>

                      <button
                        type="button"
                        disabled={reviewingId === submission.id}
                        onClick={() =>
                          handleReview(submission.id, 'rejected')
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ChallengeDetailsPage