
import type { LucideIcon } from 'lucide-react'

interface DashboardStatCardProps {
  title: string
  value: string | number
  description: string
  icon: LucideIcon
  iconColor?: string
}

export default function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = 'text-indigo-500'
}: DashboardStatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        <div className={`rounded-lg bg-gray-100 p-2 dark:bg-gray-800 ${iconColor}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">
        {value}
      </h3>

      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  )
}
