
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  Trophy,
  Code2,
  FileCode,
  ClipboardList,
  UsersRound,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Activity,
  Database,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import AdminSidebar from '../../components/admin/AdminSidebar'

interface DashboardStats {
  users: number
  competitions: number
  challenges: number
  codeSubmissions: number
  challengeSubmissions: number
  legacySubmissions: number
  teams: number
  competitionMembers: number
  competitionTeams: number
  roles: number
}

const initialStats: DashboardStats = {
  users: 0,
  competitions: 0,
  challenges: 0,
  codeSubmissions: 0,
  challengeSubmissions: 0,
  legacySubmissions: 0,
  teams: 0,
  competitionMembers: 0,
  competitionTeams: 0,
  roles: 0,
}

interface StatCardProps {
  title: string
  value: number
  description: string
  icon: React.ElementType
  iconStyle: string
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
}: StatCardProps) {
  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value.toLocaleString()}
          </h3>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${iconStyle}`}>
          <Icon size={23} />
        </div>
      </div>

      <div className="mt-5 border-t border-gray-100 pt-3 dark:border-gray-800">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(initialStats)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchCount = async (table: string): Promise<number> => {
    const { count, error } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true })

    if (error) throw new Error(`${table}: ${error.message}`)

    return count ?? 0
  }

  const loadDashboard = useCallback(async () => {
    setErrors([])

    const tables = [
      'profiles',
      'competitions',
      'challenges',
      'code_submissions',
      'challenge_submissions',
      'submissions',
      'teams',
      'competition_members',
      'competition_teams',
      'user_roles',
    ] as const

    const results = await Promise.allSettled(
      tables.map((table) => fetchCount(table))
    )

    const counts: Record<string, number> = {}
    const failed: string[] = []

    results.forEach((result, index) => {
      const table = tables[index]

      if (result.status === 'fulfilled') {
        counts[table] = result.value
      } else {
        console.error(`Dashboard query failed: ${table}`, result.reason)
        counts[table] = 0
        failed.push(
          result.reason instanceof Error
            ? result.reason.message
            : `${table}: Unknown error`
        )
      }
    })

    setStats({
      users: counts.profiles,
      competitions: counts.competitions,
      challenges: counts.challenges,
      codeSubmissions: counts.code_submissions,
      challengeSubmissions: counts.challenge_submissions,
      legacySubmissions: counts.submissions,
      teams: counts.teams,
      competitionMembers: counts.competition_members,
      competitionTeams: counts.competition_teams,
      roles: counts.user_roles,
    })

    setErrors(failed)
    setLastUpdated(new Date())
    setLoading(false)
    setRefreshing(false)
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const handleRefresh = () => {
    setRefreshing(true)
    void loadDashboard()
  }

  const overviewCards: StatCardProps[] = [
    {
      title: 'Total Users',
      value: stats.users,
      description: 'Registered user profiles',
      icon: Users,
      iconStyle: 'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
    },
    {
      title: 'Competitions',
      value: stats.competitions,
      description: 'Total competitions created',
      icon: Trophy,
      iconStyle: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    },
    {
      title: 'Challenges',
      value: stats.challenges,
      description: 'Available coding challenges',
      icon: Code2,
      iconStyle: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    },
    {
      title: 'Code Submissions',
      value: stats.codeSubmissions,
      description: 'Submissions from the code editor',
      icon: FileCode,
      iconStyle: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    },
  ]

  const activityCards: StatCardProps[] = [
    {
      title: 'Challenge Submissions',
      value: stats.challengeSubmissions,
      description: 'Challenge-related submissions',
      icon: ClipboardList,
      iconStyle: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    },
    {
      title: 'Legacy Submissions',
      value: stats.legacySubmissions,
      description: 'External problem submissions',
      icon: FileCode,
      iconStyle: 'bg-pink-50 text-pink-600 dark:bg-pink-500/10 dark:text-pink-400',
    },
    {
      title: 'Teams',
      value: stats.teams,
      description: 'Total teams created',
      icon: UsersRound,
      iconStyle: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400',
    },
    {
      title: 'Competition Members',
      value: stats.competitionMembers,
      description: 'Competition member records',
      icon: Users,
      iconStyle: 'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400',
    },
    {
      title: 'Competition Teams',
      value: stats.competitionTeams,
      description: 'Teams registered in competitions',
      icon: Trophy,
      iconStyle: 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
    },
    {
      title: 'User Role Records',
      value: stats.roles,
      description: 'Records in the user_roles table',
      icon: ShieldCheck,
      iconStyle: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    },
  ]

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <AdminSidebar />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <header className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                <Activity size={16} />
                ADMINISTRATION
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Dashboard Overview
              </h1>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Monitor your platform, users and coding activity.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs text-gray-400">Last updated</p>
                <p className="mt-1 text-sm font-medium text-gray-600 dark:text-gray-300">
                  {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Loading...'}
                </p>
              </div>

              <button
                onClick={handleRefresh}
                disabled={loading || refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>
          </header>

          {/* Error */}
          {errors.length > 0 && (
            <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
              <AlertCircle className="mt-0.5 shrink-0 text-amber-600" size={20} />
              <div className="min-w-0">
                <p className="font-semibold text-amber-900 dark:text-amber-300">
                  Some statistics could not be loaded
                </p>
                {errors.map((message) => (
                  <p
                    key={message}
                    className="mt-1 break-words text-sm text-amber-800 dark:text-amber-400"
                  >
                    {message}
                  </p>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-72 items-center justify-center">
              <div className="text-center">
                <RefreshCw className="mx-auto animate-spin text-indigo-600" size={32} />
                <p className="mt-4 text-sm text-gray-500">
                  Loading dashboard...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Overview */}
              <section>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      Platform Overview
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Key statistics about your platform
                    </p>
                  </div>
                  <Database size={20} className="text-gray-400" />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  {overviewCards.map((card) => (
                    <StatCard key={card.title} {...card} />
                  ))}
                </div>
              </section>

              {/* Activity */}
              <section className="mt-10">
                <div className="mb-5">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Platform Activity
                  </h2>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Participation and submission statistics
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {activityCards.map((card) => (
                    <StatCard key={card.title} {...card} />
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
