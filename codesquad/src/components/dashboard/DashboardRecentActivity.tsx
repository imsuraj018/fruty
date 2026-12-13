
import {
  CheckCircle2,
  Clock3,
  XCircle,
  Code2
} from 'lucide-react'
import type { DashboardActivity } from '../../lib/dashboardService'

interface Props {
  activities: DashboardActivity[]
}

export default function DashboardRecentActivity({
  activities
}: Props) {
  const statusConfig = {
    accepted: {
      label: 'Accepted',
      icon: CheckCircle2,
      style: 'text-green-600 bg-green-100 dark:bg-green-900/30'
    },
    pending: {
      label: 'Pending',
      icon: Clock3,
      style: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30'
    },
    rejected: {
      label: 'Rejected',
      icon: XCircle,
      style: 'text-red-600 bg-red-100 dark:bg-red-900/30'
    }
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Recent Activity
        </h2>

        <div className="py-10 text-center">
          <Code2 className="mx-auto mb-3 text-gray-400" size={32} />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No submissions yet. Start solving challenges!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-5 text-lg font-semibold text-gray-900 dark:text-white">
        Recent Activity
      </h2>

      <div className="space-y-4">
        {activities.map(activity => {
          const config = statusConfig[activity.status]
          const StatusIcon = config.icon

          return (
            <div
              key={activity.id}
              className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-gray-800"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  <Code2 size={19} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                    {activity.challengeTitle}
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {new Date(activity.submittedAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${config.style}`}>
                  <StatusIcon size={13} />
                  {config.label}
                </span>

                {activity.points > 0 && (
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    +{activity.points} points
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
