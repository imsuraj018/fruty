
import { Users, RefreshCw } from "lucide-react";

interface RegisteredMember {
  user_id: string;
  username: string;
  full_name: string | null;
}

interface RegisteredTeam {
  id: string;
  name: string;
  members: RegisteredMember[];
}

interface CompetitionTeamsProps {
  teams: RegisteredTeam[];
  onRefresh: () => void | Promise<void>;
}

export default function CompetitionTeams({
  teams,
  onRefresh,
}: CompetitionTeamsProps) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Registered Teams
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Teams participating in this competition
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRefresh()}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {teams.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center">
          <Users className="mx-auto mb-3 text-gray-400" size={32} />
          <h3 className="font-medium text-gray-800">
            No teams registered yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Registered teams will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {teams.map((team) => (
            <div
              key={team.id}
              className="rounded-lg border border-gray-100 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-900">
                  {team.name}
                </h3>
                <span className="text-xs text-gray-500">
                  {team.members.length} members
                </span>
              </div>

              {team.members.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {team.members.map((member) => (
                    <span
                      key={member.user_id}
                      className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                    >
                      {member.full_name || member.username}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-gray-500">
                  No member details available.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
