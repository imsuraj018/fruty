
import { Users, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { RegisteredTeam } from '../../pages/competitions/CompetitionDetailsPage'

interface Props {
  teams: RegisteredTeam[]
  onRefresh: () => void
}

export default function CompetitionTeams({
  teams,
  onRefresh,
}: Props) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Participating teams
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Teams and members registered for this competition.
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700">
          <Users className="mx-auto mb-3 text-gray-400" size={32} />

          <p className="font-semibold text-gray-800 dark:text-white">
            No teams registered yet
          </p>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Registered teams will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {teams.map((team) => (
            <article
              key={team.id}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {team.name}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {team.members.length} registered members
                  </p>
                </div>

                <Users className="text-indigo-500" size={20} />
              </div>

              <div className="mt-4 space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                {team.members.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No member records found.
                  </p>
                ) : (
                  team.members.map((member) => (
                    <div
                      key={member.user_id}
                      className="flex items-center gap-3 rounded-lg bg-gray-50 p-2.5 dark:bg-gray-800/60"
                    >
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                        {(member.full_name || member.username)
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                          {member.full_name || member.username}
                        </p>

                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          @{member.username}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Link
                to={`/teams/${team.id}`}
                className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                View team
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
