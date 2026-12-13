
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Users,
  Plus,
  UserPlus,
  Copy,
  RefreshCw,
  Loader2,
  ShieldCheck,
  Hash,
} from 'lucide-react'

import {
  getMyTeams,
  createTeam,
  joinTeam,
  type Team,
} from '../../lib/teamService'

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([])

  const [teamName, setTeamName] = useState('')
  const [description, setDescription] = useState('')
  const [inviteCode, setInviteCode] = useState('')

  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [joining, setJoining] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadTeams = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getMyTeams()
      setTeams(data)
    } catch (err) {
      console.error('Teams loading error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load teams.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadTeams()
  }, [loadTeams])

  const handleCreateTeam = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (teamName.trim().length < 3) {
      setError('Team name must contain at least 3 characters.')
      return
    }

    try {
      setCreating(true)
      setError('')
      setSuccess('')

      await createTeam({
        name: teamName,
        description,
      })

      setTeamName('')
      setDescription('')

      setSuccess('Your team was created successfully!')

      await loadTeams()
    } catch (err) {
      console.error('Team creation error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create team.'
      )
    } finally {
      setCreating(false)
    }
  }

  const handleJoinTeam = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (!inviteCode.trim()) {
      setError('Please enter an invite code.')
      return
    }

    try {
      setJoining(true)
      setError('')
      setSuccess('')

      await joinTeam(inviteCode)

      setInviteCode('')
      setSuccess('You joined the team successfully!')

      await loadTeams()
    } catch (err) {
      console.error('Join team error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to join team.'
      )
    } finally {
      setJoining(false)
    }
  }

  const copyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setSuccess('Invite code copied to clipboard!')
      setError('')
    } catch {
      setError('Unable to copy invite code.')
    }
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-indigo-500/20'

  return (
    <div className="mx-auto max-w-6xl space-y-7">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Teams
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Collaborate, solve problems, and compete together.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTeams()}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
        >
          {success}
        </div>
      )}

      {/* Create and Join */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Create Team */}
        <form
          onSubmit={handleCreateTeam}
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Plus size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Create a Team
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Start your own coding squad.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Team Name
              </label>

              <input
                type="text"
                required
                minLength={3}
                maxLength={60}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Example: Code Warriors"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Description
              </label>

              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is your team about?"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={creating || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}

              {creating ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>

        {/* Join Team */}
        <form
          onSubmit={handleJoinTeam}
          className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-600 dark:bg-green-500/15 dark:text-green-400">
              <UserPlus size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Join a Team
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter an invite code from your teammates.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Invite Code
              </label>

              <input
                type="text"
                required
                maxLength={12}
                value={inviteCode}
                onChange={(e) =>
                  setInviteCode(e.target.value.toUpperCase())
                }
                placeholder="Example: A1B2C3D4"
                className={`${inputClass} uppercase tracking-widest`}
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Ask your team owner for their invite code. Once you
              join, the team will appear in your team list.
            </div>

            <button
              type="submit"
              disabled={joining || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {joining ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <UserPlus size={17} />
              )}

              {joining ? 'Joining...' : 'Join Team'}
            </button>
          </div>
        </form>
      </div>

      {/* Teams list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Your Teams
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {teams.length} {teams.length === 1 ? 'team' : 'teams'} joined
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2
              size={30}
              className="animate-spin text-indigo-600"
            />
          </div>
        ) : teams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <Users
              size={40}
              className="mx-auto text-slate-400"
            />

            <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">
              You haven't joined any teams yet
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Create your first team or join an existing one.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {teams.map((team) => (
              <div
                key={team.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <Users size={23} />
                  </div>

                  <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                    <ShieldCheck size={13} />
                    Active
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {team.name}
                </h3>

                <p className="mt-2 min-h-10 text-sm text-slate-500 dark:text-slate-400">
                  {team.description || 'No team description added.'}
                </p>

                <div className="mt-5 flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Invite Code
                    </p>

                    <p className="mt-1 flex items-center gap-1 font-mono text-sm font-bold tracking-wider text-slate-800 dark:text-slate-200">
                      <Hash size={14} />
                      {team.invite_code}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void copyInviteCode(team.invite_code)
                    }
                    title="Copy invite code"
                    aria-label={`Copy invite code for ${team.name}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-700 dark:hover:text-indigo-400"
                  >
                    <Copy size={17} />
                  </button>
                </div>

                <p className="mt-4 text-xs text-slate-400">
                  Created{' '}
                  {new Date(team.created_at).toLocaleDateString(
                    'en-IN'
                  )}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
