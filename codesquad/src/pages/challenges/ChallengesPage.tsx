import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ExternalLink,
  Filter,
  Plus,
  Search,
  Target,
  Trophy,
  RefreshCw,
} from 'lucide-react'

import {
  getActiveChallenges,
  type Challenge,
  type ChallengeDifficulty,
} from '../../lib/challengeService'

function getDifficultyStyle(difficulty: ChallengeDifficulty) {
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

function ChallengesPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState('All')

  const [successMessage, setSuccessMessage] = useState(
    (location.state as { successMessage?: string } | null)?.successMessage ?? ''
  )

  useEffect(() => {
    loadChallenges()
  }, [])

  useEffect(() => {
    if (!successMessage) return

    const timeout = window.setTimeout(() => {
      setSuccessMessage('')
      navigate(location.pathname, { replace: true, state: {} })
    }, 4000)

    return () => window.clearTimeout(timeout)
  }, [successMessage, navigate, location.pathname])

  async function loadChallenges() {
    try {
      setLoading(true)
      setError('')

      const data = await getActiveChallenges()
      setChallenges(data)
    } catch (err) {
      console.error('Error loading challenges:', err)
      setError(
        err instanceof Error ? err.message : 'Unable to load challenges.'
      )
    } finally {
      setLoading(false)
    }
  }

  const filteredChallenges = useMemo(() => {
    return challenges.filter((challenge) => {
      const matchesSearch =
        challenge.title.toLowerCase().includes(search.toLowerCase()) ||
        challenge.category.toLowerCase().includes(search.toLowerCase()) ||
        (challenge.description ?? '').toLowerCase().includes(search.toLowerCase())

      const matchesDifficulty =
        difficulty === 'All' || challenge.difficulty === difficulty

      return matchesSearch && matchesDifficulty
    })
  }, [challenges, search, difficulty])

  const totalPoints = challenges.reduce(
    (total, challenge) => total + challenge.points,
    0
  )

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Challenges
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Solve problems, submit your solutions, and earn points.
          </p>
        </div>

        <Link
          to="/challenges/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Challenge
        </Link>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700 dark:border-green-900 dark:bg-green-900/20 dark:text-green-400">
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Active Challenges
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {challenges.length}
              </p>
            </div>

            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              <Target size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Available Points
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {totalPoints}
              </p>
            </div>

            <div className="rounded-xl bg-yellow-100 p-3 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
              <Trophy size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search challenges..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-indigo-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
          />
        </div>

        <div className="relative sm:w-52">
          <Filter
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-gray-900 outline-none transition focus:border-indigo-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <button
          onClick={loadChallenges}
          disabled={loading}
          title="Refresh challenges"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
          <p className="mt-4 text-gray-500 dark:text-gray-400">
            Loading challenges...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
          <p className="font-semibold">Could not load challenges</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            onClick={loadChallenges}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Challenge cards */}
      {!loading && !error && (
        <>
          {filteredChallenges.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
              <Target
                size={38}
                className="mx-auto text-gray-400"
              />

              <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                No challenges found
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {challenges.length === 0
                  ? 'There are no active challenges yet. Create one to get started.'
                  : 'Try changing your search or difficulty filter.'}
              </p>

              {challenges.length === 0 && (
                <Link
                  to="/challenges/create"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus size={18} />
                  Create Challenge
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredChallenges.map((challenge) => (
                <div
                  key={challenge.id}
                  className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-indigo-700"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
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
                  </div>

                  <Link
                    to={`/challenges/${challenge.id}`}
                    className="mt-5 text-xl font-bold text-gray-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                  >
                    {challenge.title}
                  </Link>

                  <p className="mt-3 flex-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
                    {challenge.description || 'No description provided.'}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5 dark:border-gray-800">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Reward
                      </p>
                      <p className="mt-1 font-bold text-gray-900 dark:text-white">
                        {challenge.points} points
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={challenge.problem_url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        LeetCode
                        <ExternalLink size={15} />
                      </a>

                      <Link
                        to={`/challenges/${challenge.id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        View Details
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ChallengesPage