
import { Link } from 'react-router-dom'
import {
  Code2,
  Users,
  Trophy,
  Target,
  ArrowUpRight,
} from 'lucide-react'

const actions = [
  {
    title: 'Explore Challenges',
    description: 'Find your next DSA problem.',
    icon: Code2,
    path: '/challenges',
    color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/15',
  },
  {
    title: 'Manage Teams',
    description: 'Connect and collaborate.',
    icon: Users,
    path: '/teams',
    color: 'text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/15',
  },
  {
    title: 'Competitions',
    description: 'Compete with other teams.',
    icon: Trophy,
    path: '/competitions',
    color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-500/15',
  },
  {
    title: 'Leaderboard',
    description: 'Check your ranking.',
    icon: Target,
    path: '/leaderboard',
    color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-500/15',
  },
]

export default function DashboardQuickActions() {
  return (
    <section>
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900 dark:text-white">
          Quick Actions
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Quickly access your CodeSquad workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(action => {
          const Icon = action.icon

          return (
            <Link
              key={action.title}
              to={action.path}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${action.color}`}>
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-slate-400 transition group-hover:text-indigo-500"
                />
              </div>

              <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
                {action.title}
              </h3>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {action.description}
              </p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
