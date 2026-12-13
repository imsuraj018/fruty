
import { Users } from 'lucide-react'

interface Props {
  registeredTeams: number
  maxTeams: number
}

export default function CompetitionOverview({
  registeredTeams,
  maxTeams,
}: Props) {
  const remaining = Math.max(0, maxTeams - registeredTeams)
  const percentage =
    maxTeams > 0
      ? Math.min(100, (registeredTeams / maxTeams) * 100)
      : 0

  return (
    <div>
      <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <Users size={16} />
        Registered teams
      </p>

      <div className="mt-2 flex items-baseline gap-2">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">
          {registeredTeams} / {maxTeams}
        </p>
        <span className="text-xs text-gray-500">
          {remaining} spots left
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
