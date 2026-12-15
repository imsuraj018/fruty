
import { Trophy } from "lucide-react";
import type { LeaderboardEntry } from "../../lib/leaderboardAnalyticsService";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}

export default function LeaderboardTable({
  entries,
  currentUserId,
}: LeaderboardTableProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <Trophy className="mx-auto mb-3 text-gray-400" size={32} />
        <h3 className="font-semibold text-gray-800">
          No rankings available
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Accepted challenge submissions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-5 py-4">Rank</th>
              <th className="px-5 py-4">Participant</th>
              <th className="px-5 py-4 text-right">Accepted</th>
              <th className="px-5 py-4 text-right">Total Points</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {entries.map((entry) => {
              const isCurrentUser = entry.userId === currentUserId;

              return (
                <tr
                  key={entry.userId}
                  className={
                    isCurrentUser
                      ? "bg-indigo-50/70"
                      : "transition-colors hover:bg-gray-50"
                  }
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-gray-700">
                      #{entry.rank}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                        {entry.avatarUrl ? (
                          <img
                            src={entry.avatarUrl}
                            alt={entry.username}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-semibold text-gray-600">
                            {entry.username.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {entry.fullName || entry.username}
                          {isCurrentUser && (
                            <span className="ml-2 text-xs font-medium text-indigo-600">
                              You
                            </span>
                          )}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          @{entry.username}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-right text-sm text-gray-700">
                    {entry.acceptedSubmissions}
                  </td>

                  <td className="px-5 py-4 text-right">
                    <span className="font-semibold text-indigo-700">
                      {entry.totalPoints.toLocaleString()}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
