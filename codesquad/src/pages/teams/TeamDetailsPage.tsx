
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Copy,
  Crown,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react'

import {
  getTeamById,
  getTeamMembers,
  leaveTeam,
} from '../../lib/teamService'

import type {
  Team,
  TeamMemberWithProfile,
} from '../../lib/teamService'

import { useAuth } from '../../contexts/AuthContext'

export default function TeamDetailsPage() {
  const { teamId } = useParams<{ teamId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [team, setTeam] = useState<Team | null>(null)
  const [members, setMembers] = useState<TeamMemberWithProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [leaving, setLeaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function loadTeamDetails() {
    if (!teamId) {
      setError('Invalid team ID.')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const [teamData, memberData] = await Promise.all([
        getTeamById(teamId),
        getTeamMembers(teamId),
      ])

      setTeam(teamData)
      setMembers(memberData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load team details.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadTeamDetails()
  }, [teamId])

  async function handleCopyInviteCode() {
    if (!team?.invite_code) return

    try {
      await navigator.clipboard.writeText(team.invite_code)
      setCopied(true)
      setNotice('Invite code copied.')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Could not copy the invite code. Copy it manually.')
    }
  }

  async function handleLeaveTeam() {
    if (!teamId) return

    const confirmed = window.confirm(
      'Are you sure you want to leave this team?'
    )

    if (!confirmed) return

    try {
      setLeaving(true)
      setError('')
      await leaveTeam(teamId)
      navigate('/teams', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to leave this team.'
      )
    } finally {
      setLeaving(false)
    }
  }

  const currentMember = members.find(
    (member) => member.user_id === user?.id
  )

  const isOwner = currentMember?.role === 'owner'

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <RefreshCw className="h-5 w-5 animate-spin" />
          <span>Loading team details...</span>
        </div>
      </div>
    )
  }

  if (error && !team) {
    return (
      <div className="space-y-5">
        <button
          onClick={() => navigate('/teams')}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to teams
        </button>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>

        <button
          onClick={() => void loadTeamDetails()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Try again
        </button>
      </div>
    )
  }

  if (!team) return null

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        onClick={() => navigate('/teams')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft size={17} />
        Back to teams
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Team header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              <Users size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {team.name}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {team.description || 'No team description provided.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users size={14} />
                  {members.length} members
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Created{' '}
                  {new Date(team.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {isOwner && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <Crown size={14} />
              Team Owner
            </span>
          )}
        </div>
      </section>

      {/* Invite code */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Team invite code
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Share this code with people you want to invite.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <code className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 font-mono text-sm font-bold tracking-widest text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300">
              {team.invite_code}
            </code>

            <button
              onClick={() => void handleCopyInviteCode()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Members */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Team members
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              People participating in this team.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {members.length}
          </span>
        </div>

        {members.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No team members found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {members.map((member) => {
              const displayName =
                member.full_name || member.username || 'Unknown user'

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {member.avatar_url ? (
                      <img
                        src={member.avatar_url}
                        alt={displayName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                        {displayName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {displayName}
                        {member.user_id === user?.id && (
                          <span className="ml-2 text-xs font-normal text-slate-400">
                            You
                          </span>
                        )}
                      </p>

                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        @{member.username}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {member.role === 'owner' ? (
                      <Crown size={13} />
                    ) : member.role === 'admin' ? (
                      <ShieldCheck size={13} />
                    ) : (
                      <Users size={13} />
                    )}
                    {member.role}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Leave team */}
      {!isOwner && currentMember && (
        <div className="flex justify-end">
          <button
            onClick={() => void handleLeaveTeam()}
            disabled={leaving}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
          >
            {leaving ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <LogOut size={16} />
            )}
            {leaving ? 'Leaving...' : 'Leave team'}
          </button>
        </div>
      )}

      {isOwner && (
        <p className="text-right text-xs text-slate-400">
          Team ownership must be transferred before the owner can leave.
        </p>
      )}
    </div>
  )
}
