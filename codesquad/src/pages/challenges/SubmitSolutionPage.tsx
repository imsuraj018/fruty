
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  Send,
  Clock3,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

import {
  getChallengeById,
  type Challenge,
} from '../../lib/challengeService'

import {
  createSubmission,
  getMyChallengeSubmissions,
  type Submission,
  type SubmissionStatus,
} from '../../lib/submissionService'

const statusStyles: Record<SubmissionStatus, string> = {
  pending:
    'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  accepted:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  rejected:
    'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
}

export default function SubmitSolutionPage() {
  const { challengeId } = useParams<{ challengeId: string }>()
  const navigate = useNavigate()

  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>([])

  const [solutionUrl, setSolutionUrl] = useState('')
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadPage() {
    if (!challengeId) {
      setError('Challenge ID is missing.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const [challengeData, submissionData] = await Promise.all([
        getChallengeById(challengeId),
        getMyChallengeSubmissions(challengeId),
      ])

      setChallenge(challengeData)
      setSubmissions(submissionData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load challenge information.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadPage()
  }, [challengeId])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!challengeId) {
      setError('Challenge ID is missing.')
      return
    }

    let parsedUrl: URL

    try {
      parsedUrl = new URL(solutionUrl.trim())
    } catch {
      setError('Enter a valid LeetCode submission URL.')
      return
    }

    const isLeetCodeHost =
      parsedUrl.hostname === 'leetcode.com' ||
      parsedUrl.hostname.endsWith('.leetcode.com')

    if (parsedUrl.protocol !== 'https:' || !isLeetCodeHost) {
      setError('Enter a valid HTTPS URL from leetcode.com.')
      return
    }

    try {
      setSubmitting(true)

      await createSubmission({
        challenge_id: challengeId,
        submission_url: parsedUrl.toString(),
        notes: notes.trim(),
      })

      setSolutionUrl('')
      setNotes('')
      setSuccess('Your solution link has been submitted successfully.')

      const updatedSubmissions =
        await getMyChallengeSubmissions(challengeId)

      setSubmissions(updatedSubmissions)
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

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-slate-500">
        <RefreshCw size={19} className="animate-spin" />
        Loading challenge...
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="space-y-4">
        <button
          onClick={() => navigate('/challenges')}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to challenges
        </button>

        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error || 'Challenge not found.'}
        </div>
      </div>
    )
  }

  const pendingSubmission = submissions.some(
    (submission) => submission.status === 'pending'
  )

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        onClick={() => navigate('/challenges')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft size={17} />
        Back to challenges
      </button>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {challenge.category}
          </span>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {challenge.difficulty}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Submit solution: {challenge.title}
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          {challenge.description || 'No description provided.'}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">
            {challenge.points} available points
          </span>

          <a
            href={challenge.problem_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Open problem
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Submit your solution
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Paste your LeetCode submission link below.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
          >
            {success}
          </div>
        )}

        {pendingSubmission && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
            You already have a pending submission for this challenge. You can
            still submit another attempt.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label
              htmlFor="solutionUrl"
              className="text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              LeetCode submission URL *
            </label>

            <input
              id="solutionUrl"
              type="url"
              required
              value={solutionUrl}
              onChange={(event) => setSolutionUrl(event.target.value)}
              placeholder="https://leetcode.com/submissions/detail/..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-indigo-950"
            />
          </div>

          <div>
            <label
              htmlFor="notes"
              className="text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Notes (optional)
            </label>

            <textarea
              id="notes"
              rows={3}
              maxLength={1000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Mention your approach, time complexity or space complexity..."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-indigo-950"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Send size={17} />
            )}
            {submitting ? 'Submitting...' : 'Submit solution'}
          </button>
        </form>

        <p className="mt-4 text-xs leading-5 text-slate-400">
          Submissions are stored as pending. A reviewer workflow is required
          before points can be awarded. CodeSquad does not automatically
          verify the acceptance status of external LeetCode links.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Your submission history
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Previous attempts for this challenge.
          </p>
        </div>

        {submissions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            You have not submitted a solution yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <a
                    href={submission.submission_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-2 break-all text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    View submitted solution
                    <ExternalLink size={14} className="shrink-0" />
                  </a>

                  <p className="mt-1 text-xs text-slate-400">
                    Submitted{' '}
                    {new Date(submission.submitted_at).toLocaleString()}
                  </p>

                  {submission.notes && (
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      {submission.notes}
                    </p>
                  )}

                  {submission.review_feedback && (
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      Reviewer feedback: {submission.review_feedback}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[submission.status]}`}
                  >
                    {submission.status === 'pending' ? (
                      <Clock3 size={13} />
                    ) : submission.status === 'accepted' ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <XCircle size={13} />
                    )}
                    {submission.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
