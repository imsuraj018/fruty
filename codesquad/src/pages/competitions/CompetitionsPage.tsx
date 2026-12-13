
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, Plus, Users, Trophy, RefreshCw } from 'lucide-react'
import {
  createCompetition,
  getCompetitions,
  getMyCompetitionTeamIds,
  registerTeamForCompetition,
  type Competition,
} from '../../lib/competitionService'
import { getMyTeams, type Team } from '../../lib/teamService'

function formatDate(value: string) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function statusClasses(status: Competition['status']) {
  if (status === 'active') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
  if (status === 'completed') return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
  return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
}

export default function CompetitionsPage() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [registeredTeamIds, setRegisteredTeamIds] = useState<Record<string, string[]>>({})
  const [selectedTeams, setSelectedTeams] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [registeringId, setRegisteringId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startAt, setStartAt] = useState('')
  const [endAt, setEndAt] = useState('')
  const [maxTeams, setMaxTeams] = useState('20')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [competitionData, teamData] = await Promise.all([
        getCompetitions(),
        getMyTeams(),
      ])

      setCompetitions(competitionData)
      setTeams(teamData)

      const teamIds = teamData.map((team) => team.id)
      const registrationResults = await Promise.all(
        competitionData.map(async (competition) => ({
          competitionId: competition.id,
          teamIds: await getMyCompetitionTeamIds(competition.id, teamIds),
        }))
      )

      const registrationMap: Record<string, string[]> = {}

      for (const result of registrationResults) {
        registrationMap[result.competitionId] = result.teamIds
      }

      setRegisteredTeamIds(registrationMap)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load competitions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  async function handleCreateCompetition(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!title.trim()) {
      setError('Enter a competition title.')
      return
    }

    if (!startAt || !endAt) {
      setError('Select both the start and end dates.')
      return
    }

    setCreating(true)

    try {
      await createCompetition({
        title,
        description,
        start_at: startAt,
        end_at: endAt,
        max_teams: Number(maxTeams),
      })

      setTitle('')
      setDescription('')
      setStartAt('')
      setEndAt('')
      setMaxTeams('20')
      setShowForm(false)
      setSuccess('Competition created successfully.')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create competition.')
    } finally {
      setCreating(false)
    }
  }

  async function handleRegister(competition: Competition) {
    const teamId = selectedTeams[competition.id]

    if (!teamId) {
      setError('Select a team before registering.')
      return
    }

    setError('')
    setSuccess('')
    setRegisteringId(competition.id)

    try {
      await registerTeamForCompetition(competition.id, teamId)
      setSuccess('Your team has been registered successfully.')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Team registration failed.')
    } finally {
      setRegisteringId(null)
    }
  }

  const now = Date.now()

  const openCompetitions = competitions.filter(
    (competition) =>
      competition.status === 'upcoming' &&
      new Date(competition.start_at).getTime() > now
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Team Competitions
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create coding competitions and compete with other teams.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => {
              setShowForm((current) => !current)
              setError('')
              setSuccess('')
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={17} />
            Create competition
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleCreateCompetition}
          className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Create a competition
          </h2>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Competition title
            </label>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              placeholder="e.g. CodeSquad Winter Challenge"
              className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Describe the competition rules and objectives..."
              className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Start date and time
              </label>
              <input
                type="datetime-local"
                value={startAt}
                onChange={(event) => setStartAt(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                End date and time
              </label>
              <input
                type="datetime-local"
                value={endAt}
                onChange={(event) => setEndAt(event.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div className="max-w-xs">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Maximum teams
            </label>
            <input
              type="number"
              min="1"
              max="500"
              value={maxTeams}
              onChange={(event) => setMaxTeams(event.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 dark:border-gray-700 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={creating}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create competition'}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Trophy size={17} />
            Total competitions
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {competitions.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <CalendarDays size={17} />
            Upcoming competitions
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {openCompetitions.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Users size={17} />
            My teams
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
            {teams.length}
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
          Available competitions
        </h2>

        {loading ? (
          <div className="rounded-xl border border-gray-200 p-8 text-center text-gray-500 dark:border-gray-800">
            Loading competitions...
          </div>
        ) : competitions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
            <Trophy className="mx-auto mb-3 text-gray-400" size={32} />
            <p className="font-medium text-gray-800 dark:text-white">
              No competitions yet
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Create the first competition to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {competitions.map((competition) => {
              const alreadyRegistered =
                (registeredTeamIds[competition.id] ?? []).length > 0
              const isFull =
                competition.registered_teams >= competition.max_teams
              const canRegister =
                competition.status === 'upcoming' &&
                new Date(competition.start_at).getTime() > now &&
                !alreadyRegistered &&
                !isFull

              return (
                <article
                  key={competition.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {competition.title}
                    </h3>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusClasses(competition.status)}`}
                    >
                      {competition.status}
                    </span>
                  </div>

                  <p className="mt-2 min-h-10 text-sm text-gray-600 dark:text-gray-400">
                    {competition.description || 'No description provided.'}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      Starts: {formatDate(competition.start_at)}
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      Ends: {formatDate(competition.end_at)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users size={16} />
                      {competition.registered_teams} / {competition.max_teams} teams registered
                    </p>
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                    {alreadyRegistered ? (
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">
                        Your team is registered for this competition.
                      </p>
                    ) : canRegister ? (
                      teams.length > 0 ? (
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <select
                            value={selectedTeams[competition.id] ?? ''}
                            onChange={(event) =>
                              setSelectedTeams((current) => ({
                                ...current,
                                [competition.id]: event.target.value,
                              }))
                            }
                            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                          >
                            <option value="">Select your team</option>
                            {teams.map((team) => (
                              <option key={team.id} value={team.id}>
                                {team.name}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => void handleRegister(competition)}
                            disabled={registeringId === competition.id}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            {registeringId === competition.id
                              ? 'Registering...'
                              : 'Register team'}
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Create or join a team before registering.
                        </p>
                      )
                    ) : isFull ? (
                      <p className="text-sm text-amber-600 dark:text-amber-400">
                        This competition has reached its team limit.
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Registration is closed.
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
