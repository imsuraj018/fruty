
import { useState } from 'react'
import { Menu, Moon, Sun, Bell } from 'lucide-react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/layout/Sidebar'
import UserMenu from '../components/layout/UserMenu'
import { useTheme } from '../contexts/ThemeContext'

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main application area */}
      <div className="min-h-screen lg:pl-64">

        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90">

          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

            {/* Left section */}
            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={22} />
              </button>

              <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                  CodeSquad
                </h1>

                <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
                  Learn. Solve. Compete.
                </p>
              </div>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2 sm:gap-4">

              {/* Theme toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === 'dark'
                    ? 'Switch to light mode'
                    : 'Switch to dark mode'
                }
                aria-label="Toggle theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <Sun size={19} />
                ) : (
                  <Moon size={19} />
                )}
              </button>

              {/* Notifications */}
              <button
                type="button"
                title="Notifications"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell size={19} />

                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              {/* Authenticated user */}
              <div className="border-l border-slate-200 pl-3 dark:border-slate-700 sm:pl-4">
                <UserMenu />
              </div>

            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}
