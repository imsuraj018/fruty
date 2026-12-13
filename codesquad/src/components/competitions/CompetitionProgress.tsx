
import { Clock, CalendarDays, CheckCircle2 } from 'lucide-react'

interface Props {
  startAt: string
  endAt: string
}

export default function CompetitionProgress({
  startAt,
  endAt,
}: Props) {
  const start = new Date(startAt).getTime()
  const end = new Date(endAt).getTime()
  const now = Date.now()

  const validDates =
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    end > start

  const isUpcoming = validDates && now < start
  const isCompleted = validDates && now >= end
  const isActive = validDates && !isUpcoming && !isCompleted

  const progress = !validDates
    ? 0
    : isUpcoming
      ? 0
      : isCompleted
        ? 100
        : Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100))

  const status = isUpcoming
    ? 'Upcoming'
    : isCompleted
      ? 'Completed'
      : isActive
        ? 'In Progress'
        : 'Invalid dates'

  const statusColor = isUpcoming
    ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/40'
    : isCompleted
      ? 'text-gray-600 bg-gray-100 dark:bg-gray-800'
      : 'text-green-600 bg-green-50 dark:bg-green-950/40'

  function formatDate(value: string) {
    return new Date(value).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Competition Progress
        </h2>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor}`}>
          {status}
        </span>
      </div>

      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-gray-500">Timeline completed</span>
        <span className="font-semibold text-gray-900 dark:text-white">
          {Math.round(progress)}%
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <CalendarDays className="mt-1 h-5 w-5 text-indigo-500" />
          <div>
            <p className="text-xs text-gray-500">Start date</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {validDates ? formatDate(startAt) : 'Invalid date'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          {isCompleted ? (
            <CheckCircle2 className="mt-1 h-5 w-5 text-green-500" />
          ) : (
            <Clock className="mt-1 h-5 w-5 text-indigo-500" />
          )}
          <div>
            <p className="text-xs text-gray-500">End date</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {validDates ? formatDate(endAt) : 'Invalid date'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
