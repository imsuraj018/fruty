
import { useState } from 'react'
import { LogOut, UserCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const fullName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'User'

  const email = user?.email || ''

  const initial = fullName.charAt(0).toUpperCase()

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      setError('')

      await signOut()

      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log out. Please try again.'
      )
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {fullName}
        </p>

        <p className="max-w-[180px] truncate text-xs text-slate-500 dark:text-slate-400">
          {email}
        </p>
      </div>

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
        {initial}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        title="Logout"
        className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-red-500/10 dark:hover:text-red-400"
      >
        <LogOut size={17} />

        <span className="hidden md:inline">
          {loggingOut ? 'Logging out...' : 'Logout'}
        </span>
      </button>

      {error && (
        <span className="sr-only" role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
