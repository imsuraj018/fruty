
import {
  BarChart3,
  Code2,
  LayoutDashboard,
  Trophy,
  Users,
  UserRound,
  FileCheck2,
  History,
  X,
  CodeXml,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navigation = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'My Teams',
    path: '/teams',
    icon: Users,
  },
  {
    label: 'Competitions',
    path: '/competitions',
    icon: Trophy,
  },
  {
    label: 'Challenges',
    path: '/challenges',
    icon: Code2,
  },
  {
    label: 'My Submissions',
    path: '/submissions',
    icon: FileCheck2,
  },
  {
    label: 'Code Submission History',
    path: '/code-submission-history',
    icon: CodeXml,
  },
  {
    label: 'Leaderboard',
    path: '/leaderboard',
    icon: BarChart3,
  },
  {
    label: 'Score History',
    path: '/score-history',
    icon: History,
  },
  {
    label: 'Profile',
    path: '/profile',
    icon: UserRound,
  },
]

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 dark:border-gray-800 dark:bg-gray-950 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Code2 size={21} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                CodeSquad
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Code. Compete. Grow.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-gray-200 p-4 dark:border-gray-800">
          <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-900">
            <div className="flex items-center gap-2">
              <Trophy size={17} className="text-indigo-500" />
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                Keep improving
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
              Practice together and climb the leaderboard.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
