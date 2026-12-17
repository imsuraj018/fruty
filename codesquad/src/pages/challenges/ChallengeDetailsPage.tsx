
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  AlertCircle,
  Loader2,
  Code2,
  Trophy,
  CalendarDays,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import {
  getChallengeById,
  type Challenge,
} from '../../lib/challengeService'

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

export default function ChallengeDetailsPage() {
  const { challengeId } = useParams<{ challengeId: string }>()
  const { user } = useAuth()

  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadChallenge() {
      if (!challengeId) {
        setError('Challenge ID is missing.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        const data = await getChallengeById(challengeId)

        if (!cancelled) {
          setChallenge(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load challenge details.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadChallenge()

    return () => {
      cancelled = true
    }
  }, [challengeId])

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

  const isCreator = Boolean(user && challenge.created_by === user.id)

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Link
        to="/challenges"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-indigo-600 dark:text-gray-400"
      >
        <ArrowLeft size={17} />
        Back to Challenges
      </Link>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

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

        <div className="mt-6 whitespace-pre-wrap leading-7 text-gray-600 dark:text-gray-300">
          {challenge.description || 'No description provided.'}
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 border-t border-gray-100 pt-6 dark:border-gray-800 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Trophy size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Reward
              </p>
              <p className="mt-1 font-bold text-gray-900 dark:text-white">
                {challenge.points} points
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <CalendarDays size={21} />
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
        </div>

        {isCreator && (
  <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30 sm:flex-row sm:items-center">
    <div>
      <p className="font-semibold text-indigo-800 dark:text-indigo-300">
        You created this challenge.
      </p>
      <p className="mt-1 text-sm text-indigo-700 dark:text-indigo-400">
        You can also solve and test it using the built-in CodeSquad editor.
      </p>
    </div>

    <Link
      to={`/editor/${challenge.id}`}
      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
    >
      Open Code Editor
      <Code2 size={17} />
    </Link>
  </div>
    )}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start gap-3">
          <Code2 className="mt-1 text-indigo-600" size={22} />
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white">
              CodeSquad Coding Environment
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Write your solution in the built-in editor, execute your code,
              and submit it for evaluation. Your challenge points are awarded
              according to the platform's scoring rules.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
