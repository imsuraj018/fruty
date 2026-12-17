
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Trophy,
  Code2,
  FileText,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react'

const adminLinks = [
  {
    label: 'Overview',
    path: '/admin',
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: 'Users',
    path: '/admin/users',
    icon: Users,
  },
  {
    label: 'Competitions',
    path: '/admin/competitions',
    icon: Trophy,
  },
  {
    label: 'Challenges',
    path: '/admin/challenges',
    icon: Code2,
  },
  {
    label: 'Submissions',
    path: '/admin/submissions',
    icon: FileText,
  },
]

export default function AdminSidebar() {
  return (
    <aside className="sticky top-0 flex h-screen w-64 min-w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

      {/* Brand */}
      <div className="border-b border-slate-200 px-6 py-6 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck size={24} />
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              CodeSquad
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Administration
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Management
        </p>

        {adminLinks.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon size={19} className="shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      {/* Back to application */}
      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={18} className="shrink-0" />
          <span>Back to CodeSquad</span>
        </NavLink>
      </div>
    </aside>
  )
}
