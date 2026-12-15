
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import type { WeeklyActivity } from '../../lib/dashboardActivityService'

interface Props {
  activity: WeeklyActivity[]
}

export default function DashboardWeeklyActivity({
  activity,
}: Props) {
  const totalSolved = activity.reduce(
    (total, item) => total + item.accepted,
    0
  )

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Coding Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Accepted submissions over the last seven days
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 px-4 py-2 dark:bg-indigo-500/10">
          <p className="text-xs text-indigo-600 dark:text-indigo-400">
            Last 7 days
          </p>

          <p className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
            {totalSolved}
          </p>
        </div>
      </div>

      {totalSolved === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            No accepted submissions this week.
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Keep solving challenges to build your activity.
          </p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={activity}>
              <defs>
                <linearGradient
                  id="weeklyActivityGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#6366f1"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="95%"
                    stopColor="#6366f1"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#94a3b8"
                opacity={0.2}
              />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
              />

              <Tooltip
                formatter={(value) => [
                  `${value ?? 0} accepted`,
                  'Activity',
                ]}
                labelFormatter={(label) => `Day: ${label}`}
              />

              <Area
                type="monotone"
                dataKey="accepted"
                stroke="#6366f1"
                strokeWidth={3}
                fill="url(#weeklyActivityGradient)"
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
