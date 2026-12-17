
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  RefreshCw,
  ShieldCheck,
  UserRound,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import AdminSidebar from '../../components/admin/AdminSidebar'

interface UserProfile {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  leetcode_username: string | null
  created_at: string
}

interface UserRole {
  user_id: string
  role: string
}

interface AdminUser extends UserProfile {
  roles: string[]
}

type RoleFilter = 'all' | 'admin' | 'challenge_creator' | 'user'

const roleLabels: Record<string, string> = {
  admin: 'Admin',
  challenge_creator: 'Challenge Creator',
  user: 'User',
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    admin:
      'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300',
    challenge_creator:
      'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
    user:
      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[role] ??
        'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
      }`}
    >
      {roleLabels[role] ?? role}
    </span>
  )
}

function formatDate(date: string) {
  if (!date) return 'Not available'

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadUsers = useCallback(async () => {
    setError(null)

    try {
      const [profileResult, roleResult] = await Promise.all([
        supabase
          .from('profiles')
          .select(
            'id, username, full_name, avatar_url, leetcode_username, created_at'
          )
          .order('created_at', { ascending: false }),

        supabase.from('user_roles').select('user_id, role'),
      ])

      if (profileResult.error) {
        throw new Error(`Profiles: ${profileResult.error.message}`)
      }

      if (roleResult.error) {
        throw new Error(`User roles: ${roleResult.error.message}`)
      }

      const rolesByUser = new Map<string, string[]>()

      ;(roleResult.data ?? []).forEach((item: UserRole) => {
        const existing = rolesByUser.get(item.user_id) ?? []
        existing.push(item.role)
        rolesByUser.set(item.user_id, existing)
      })

      const formattedUsers: AdminUser[] = (
        profileResult.data ?? []
      ).map((profile: UserProfile) => ({
        ...profile,
        roles: rolesByUser.get(profile.id) ?? ['user'],
      }))

      setUsers(formattedUsers)
    } catch (err) {
      console.error('Failed to load admin users:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load users.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadUsers()
  }, [loadUsers])

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !normalizedSearch ||
        (user.username ?? '').toLowerCase().includes(normalizedSearch) ||
        (user.full_name ?? '').toLowerCase().includes(normalizedSearch) ||
        (user.leetcode_username ?? '')
          .toLowerCase()
          .includes(normalizedSearch) ||
        user.id.toLowerCase().includes(normalizedSearch)

      const matchesRole =
        roleFilter === 'all' ||
        user.roles.includes(roleFilter)

      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const adminCount = users.filter((user) =>
    user.roles.includes('admin')
  ).length

  const creatorCount = users.filter((user) =>
    user.roles.includes('challenge_creator')
  ).length

  const handleRefresh = () => {
    setRefreshing(true)
    void loadUsers()
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <AdminSidebar />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">

          {/* Page header */}
          <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                <Users size={17} />
                ADMINISTRATION
              </div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Users Management
              </h1>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                View registered members and their application roles.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh Users
            </button>
          </header>

          {/* Summary cards */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Users
                </p>
                <Users className="text-indigo-500" size={21} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {users.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Administrators
                </p>
                <ShieldCheck className="text-purple-500" size={21} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {adminCount}
              </h2>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Challenge Creators
                </p>
                <UserRound className="text-blue-500" size={21} />
              </div>
              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {creatorCount}
              </h2>
            </div>
          </section>

          {/* Search and filters */}
          <section className="mb-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, username or user ID..."
                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as RoleFilter)
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-500 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
            >
              <option value="all">All Roles</option>
              <option value="admin">Administrators</option>
              <option value="challenge_creator">Challenge Creators</option>
              <option value="user">Users</option>
            </select>
          </section>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={20} className="shrink-0" />
              <div>
                <p className="font-semibold">Unable to load users</p>
                <p className="mt-1 break-words">{error}</p>
              </div>
            </div>
          )}

          {/* Users table */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-col justify-between gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center dark:border-gray-800">
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  Registered Users
                </h2>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Showing {filteredUsers.length} of {users.length} users
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <RefreshCw
                  className="animate-spin text-indigo-600"
                  size={30}
                />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Users
                  size={35}
                  className="mx-auto text-gray-300 dark:text-gray-600"
                />
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                  No users found
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Try changing your search or role filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        User
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        LeetCode
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Application Role
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Registered
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        User ID
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-gray-50 dark:hover:bg-gray-800/40"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {user.avatar_url ? (
                              <img
                                src={user.avatar_url}
                                alt=""
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                {(user.full_name || user.username || 'U')
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {user.full_name || 'Unnamed User'}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                @{user.username || 'no-username'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {user.leetcode_username || '—'}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {user.roles.map((role) => (
                              <RoleBadge key={role} role={role} />
                            ))}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-gray-400"
                            />
                            {formatDate(user.created_at)}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            title={user.id}
                            className="font-mono text-xs text-gray-500"
                          >
                            {user.id.slice(0, 8)}...
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="mt-4 text-xs text-gray-400">
            User information is retrieved from the profiles and user_roles tables.
          </p>
        </div>
      </main>
    </div>
  )
}
