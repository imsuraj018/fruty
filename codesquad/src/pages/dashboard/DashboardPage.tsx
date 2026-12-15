
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Trophy,
  Users,
  Target,
  CalendarDays,
  Loader2,
  RefreshCw,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Zap,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

import {
  getDashboardData,
  type DashboardData,
} from '../../lib/dashboardService'

import {
  getWeeklyActivity,
  type WeeklyActivity,
} from '../../lib/dashboardActivityService'

import {
  getActiveChallenges,
  type Challenge,
} from '../../lib/challengeService'

import DashboardStatCard from '../../components/dashboard/DashboardStatCard'
import DashboardQuickActions from '../../components/dashboard/DashboardQuickActions'
import DashboardProgress from '../../components/dashboard/DashboardProgress'
import DashboardRecentActivity from '../../components/dashboard/DashboardRecentActivity'
import DashboardWeeklyActivity from '../../components/dashboard/DashboardWeeklyActivity'

export default function DashboardPage() {
  const { user } = useAuth()

  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [weeklyActivity, setWeeklyActivity] = useState<WeeklyActivity[]>([])
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return

    setLoading(true)
    setError('')

    try {
      const [
        dashboardData,
        weeklyData,
        challengeData,
      ] = await Promise.all([
        getDashboardData(user.id),
        getWeeklyActivity(user.id),
        getActiveChallenges(),
      ])

      setDashboard(dashboardData)
      setWeeklyActivity(weeklyData)
      setChallenges(challengeData)
    } catch (err) {
      console.error('Dashboard loading error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data.'
      )
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const formatDeadline = (endAt: string | null) => {
    if (!endAt) return 'No deadline'

    const difference = new Date(endAt).getTime() - Date.now()

    if (difference <= 0) return 'Deadline passed'

    const days = Math.ceil(
      difference / (1000 * 60 * 60 * 24)
    )

    return days === 1 ? '1 day left' : `${days} days left`
  }

  const getDifficultyStyle = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'

      case 'hard':
        return 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'

      default:
        return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
    }
  }

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-indigo-500"
            size={36}
          />

          <p className="mt-3 text-sm text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    )
  }

  if (error && !dashboard) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900 dark:bg-slate-900">
        <AlertCircle className="mx-auto text-red-500" size={36} />

        <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    )
  }

  const stats = dashboard?.stats

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const firstName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Developer'

  const totalChallengePoints = challenges.reduce(
    (total, challenge) => total + challenge.points,
    0
  )

  const latestChallenges = challenges.slice(0, 3)

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            {today}
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Track your progress, practice DSA, and compete with your squad.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-300 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          Refresh Dashboard
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-300">
          Some dashboard information could not be refreshed: {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardStatCard
          title="Total Points"
          value={stats?.totalPoints ?? 0}
          description="Points earned from accepted submissions"
          icon={Trophy}
          iconColor="text-amber-500"
        />

        <DashboardStatCard
          title="Total Submissions"
          value={stats?.totalSubmissions ?? 0}
          description="All your submitted solutions"
          icon={Zap}
          iconColor="text-indigo-500"
        />

        <DashboardStatCard
          title="Accepted Submissions"
          value={stats?.acceptedSubmissions ?? 0}
          description="Successfully reviewed solutions"
          icon={CheckCircle2}
          iconColor="text-emerald-500"
        />

        <DashboardStatCard
          title="Pending Submissions"
          value={stats?.pendingSubmissions ?? 0}
          description="Solutions awaiting review"
          icon={Clock}
          iconColor="text-amber-500"
        />

        <DashboardStatCard
          title="Active Teams"
          value={stats?.teamCount ?? 0}
          description="Teams you are a member of"
          icon={Users}
          iconColor="text-blue-500"
        />

        <DashboardStatCard
          title="Active Challenges"
          value={challenges.length}
          description="Questions in the shared question bank"
          icon={Target}
          iconColor="text-purple-500"
        />
      </section>

      {/* Quick Actions */}
      <DashboardQuickActions />

      {/* Weekly Activity and Progress */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardWeeklyActivity activity={weeklyActivity} />
        </div>

        <DashboardProgress
          totalSubmissions={stats?.totalSubmissions ?? 0}
          acceptedSubmissions={stats?.acceptedSubmissions ?? 0}
        />
      </section>

      {/* Coding Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Zap className="text-indigo-500" size={21} />

          <h2 className="font-semibold text-slate-900 dark:text-white">
            Your Coding Summary
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Acceptance rate
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.totalSubmissions
                ? `${Math.round(
                    (stats.acceptedSubmissions /
                      stats.totalSubmissions) * 100
                  )}%`
                : '0%'}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Total points
            </p>

            <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {stats?.totalPoints ?? 0}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pending reviews
            </p>

            <p className="mt-2 text-2xl font-bold text-amber-600">
              {stats?.pendingSubmissions ?? 0}
            </p>
          </div>
        </div>

        <Link
          to="/submissions"
          className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/20"
        >
          View My Submissions
          <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Active DSA Challenges */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Target className="text-indigo-500" size={21} />

              <h2 className="font-semibold text-slate-900 dark:text-white">
                DSA Question Bank
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Practice problems and improve your problem-solving skills.
            </p>
          </div>

          <Link
            to="/challenges"
            className="flex items-center gap-1 self-start text-sm font-medium text-indigo-600 dark:text-indigo-400"
          >
            View All Challenges
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* Challenge Summary */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-indigo-50 p-4 dark:bg-indigo-500/10">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Available Questions
            </p>

            <p className="mt-1 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {challenges.length}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-500/10">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total Available Points
            </p>

            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {totalChallengePoints}
            </p>
          </div>
        </div>

        {challenges.length === 0 ? (
          <div className="py-10 text-center">
            <Target className="mx-auto text-slate-400" size={32} />

            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              No active questions are available right now.
            </p>

            <p className="mt-1 text-xs text-slate-400">
              New questions will appear here when they are added.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {latestChallenges.map(challenge => (
              <Link
                key={challenge.id}
                to={`/challenges/${challenge.id}`}
                className="block rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800/50"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {challenge.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {challenge.category || 'General'}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyStyle(
                      challenge.difficulty
                    )}`}
                  >
                    {challenge.difficulty}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Trophy size={15} />
                    {challenge.points} points
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock size={15} />
                    {formatDeadline(challenge.end_at)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Link
          to="/challenges"
          className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Start Practicing
          <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Recent Activity */}
      <DashboardRecentActivity
        activities={dashboard?.recentActivity ?? []}
      />

      <section className="flex items-center gap-2 text-xs text-slate-400">
        <CalendarDays size={14} />
        Dashboard information is based on your CodeSquad account data.
      </section>

    </div>
  )
}
