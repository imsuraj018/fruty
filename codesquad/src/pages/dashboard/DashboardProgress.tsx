
import {
  Target,
  CheckCircle2,
  Clock,
  TrendingUp,
} from 'lucide-react'

interface Props {
  totalSubmissions: number
  acceptedSubmissions: number
}

export default function DashboardProgress({
  totalSubmissions,
  acceptedSubmissions,
}: Props) {
  const rejectedSubmissions = Math.max(
    0,
    totalSubmissions - acceptedSubmissions
  )

  const acceptanceRate =
    totalSubmissions > 0
      ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
      : 0

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <Target size={21} className="text-indigo-500" />

        <h2 className="font-semibold text-slate-900 dark:text-white">
          Submission Progress
        </h2>
      </div>

      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Overview of your submitted coding solutions.
      </p>

      <div className="mt-7 flex items-end justify-between">
        <div>
          <p className="text-4xl font-bold text-slate-900 dark:text-white">
            {acceptanceRate}%
          </p>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Acceptance rate
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <TrendingUp size={25} />
        </div>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500"
          style={{ width: `${acceptanceRate}%` }}
        />
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} className="text-emerald-500" />

            <span className="text-sm text-slate-600 dark:text-slate-300">
              Accepted
            </span>
          </div>

          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            {acceptedSubmissions}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock size={17} className="text-amber-500" />

            <span className="text-sm text-slate-600 dark:text-slate-300">
              Other submissions
            </span>
          </div>

          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            {rejectedSubmissions}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Total submissions
          </span>

          <span className="text-sm font-bold text-slate-900 dark:text-white">
            {totalSubmissions}
          </span>
        </div>
      </div>
    </div>
  )
}
