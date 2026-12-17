
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Trophy,
  Search,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  Users,
  ClipboardList,
} from 'lucide-react'
import { supabase } from '../../lib/supabase'
import AdminSidebar from '../../components/admin/AdminSidebar'

type CompetitionRecord = Record<string, unknown>

function getText(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'

  if (typeof value === 'object') return '—'

  return String(value)
}

function findField(
  record: CompetitionRecord,
  candidates: string[]
): unknown {
  const key = candidates.find((candidate) => candidate in record)
  return key ? record[key] : null
}

function formatDate(value: unknown): string {
  if (!value || typeof value !== 'string') return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function getStatus(record: CompetitionRecord): string {
  return getText(
    findField(record, ['status', 'competition_status', 'state'])
  )
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase()

  let style =
    'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'

  if (['active', 'ongoing', 'published', 'live'].includes(normalized)) {
    style =
      'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-300'
  } else if (
    ['completed', 'finished', 'closed'].includes(normalized)
  ) {
    style =
      'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300'
  } else if (
    ['draft', 'pending', 'upcoming'].includes(normalized)
  ) {
    style =
      'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
  } else if (
    ['cancelled', 'canceled', 'rejected'].includes(normalized)
  ) {
    style =
      'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300'
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {status}
    </span>
  )
}

export default function AdminCompetitionsPage() {
  const [competitions, setCompetitions] = useState<CompetitionRecord[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadCompetitions = useCallback(async () => {
    setError(null)

    try {
      const { data, error } = await supabase
        .from('competitions')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      setCompetitions((data ?? []) as CompetitionRecord[])
    } catch (err) {
      console.error('Failed to load competitions:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load competitions.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void loadCompetitions()
  }, [loadCompetitions])

  const filteredCompetitions = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return competitions

    return competitions.filter((competition) =>
      Object.values(competition).some((value) => {
        if (
          typeof value !== 'string' &&
          typeof value !== 'number' &&
          typeof value !== 'boolean'
        ) {
          return false
        }

        return String(value).toLowerCase().includes(query)
      })
    )
  }, [competitions, search])

  const activeCount = competitions.filter((item) =>
    ['active', 'ongoing', 'published', 'live'].includes(
      getStatus(item).toLowerCase()
    )
  ).length

  const handleRefresh = () => {
    setRefreshing(true)
    void loadCompetitions()
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <AdminSidebar />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                <Trophy size={17} />
                ADMINISTRATION
              </div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Competitions Management
              </h1>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                View and monitor all competitions created on CodeSquad.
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
              Refresh
            </button>
          </header>

          {/* Summary */}
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total Competitions
                </p>
                <Trophy className="text-indigo-500" size={22} />
              </div>

              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {competitions.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Active Competitions
                </p>
                <Users className="text-green-500" size={22} />
              </div>

              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {activeCount}
              </h2>
            </div>
          </section>

          {/* Search */}
          <div className="relative mb-5">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search competitions..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-800 dark:bg-gray-900 dark:text-white"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={20} className="shrink-0" />
              <div>
                <p className="font-semibold">
                  Unable to load competitions
                </p>
                <p className="mt-1 break-words">{error}</p>
              </div>
            </div>
          )}

          {/* Table */}
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                All Competitions
              </h2>

              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Showing {filteredCompetitions.length} of {competitions.length} competitions
              </p>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center">
                <RefreshCw
                  size={30}
                  className="animate-spin text-indigo-600"
                />
              </div>
            ) : filteredCompetitions.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <ClipboardList
                  size={36}
                  className="mx-auto text-gray-300 dark:text-gray-600"
                />

                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">
                  No competitions found
                </h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Try another search term or check whether competitions exist.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-gray-50 dark:bg-gray-800/60">
                    <tr>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Competition
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Status
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Start Date
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        End Date
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Created
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredCompetitions.map((competition, index) => {
                      const id = getText(competition.id)
                      const name = getText(
                        findField(competition, [
                          'name',
                          'title',
                          'competition_name',
                        ])
                      )

                      const status = getStatus(competition)

                      const startDate = findField(competition, [
                        'start_date',
                        'starts_at',
                        'start_time',
                      ])

                      const endDate = findField(competition, [
                        'end_date',
                        'ends_at',
                        'end_time',
                      ])

                      const createdDate = findField(competition, [
                        'created_at',
                      ])

                      return (
                        <tr
                          key={id !== '—' ? id : index}
                          className="transition hover:bg-gray-50 dark:hover:bg-gray-800/40"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                <Trophy size={19} />
                              </div>

                              <div className="min-w-0">
                                <p className="font-semibold text-gray-900 dark:text-white">
                                  {name}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                  ID: {id.slice(0, 12)}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            {status === '—' ? (
                              <span className="text-sm text-gray-400">—</span>
                            ) : (
                              <StatusBadge status={status} />
                            )}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                            <span className="flex items-center gap-2">
                              <CalendarDays size={15} className="text-gray-400" />
                              {formatDate(startDate)}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                            {formatDate(endDate)}
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                            {formatDate(createdDate)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
