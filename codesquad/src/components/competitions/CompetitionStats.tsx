
import {
  Trophy,
  Users,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react'

import type {
  CompetitionLeaderboardEntry,
} from '../../lib/competitionLeaderboardService'

interface Props {
  entries: CompetitionLeaderboardEntry[]
}

export default function CompetitionStats({ entries }: Props) {
  const totalTeams = entries.length

  const totalMembers = entries.reduce(
    (sum, entry) => sum + entry.member_count,
    0
  )

  const totalPoints = entries.reduce(
    (sum, entry) => sum + entry.total_points,
    0
  )

  const totalAccepted = entries.reduce(
    (sum, entry) => sum + entry.accepted_submissions,
    0
  )

  const stats = [
    {
      label: 'Registered Teams',
      value: totalTeams,
      icon: Users,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40',
    },
    {
      label: 'Total Members',
      value: totalMembers,
      icon: Users,
      color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/40',
    },
    {
      label: 'Accepted Submissions',
      value: totalAccepted,
      icon: CheckCircle2,
      color: 'text-green-600 bg-green-50 dark:bg-green-950/40',
    },
    {
      label: 'Total Points',
      value: totalPoints,
      icon: Trophy,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value.toLocaleString('en-IN')}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}
