
import { Trophy } from "lucide-react";
import type { LeaderboardEntry } from "../../lib/leaderboardService";

interface Props {
  entries: LeaderboardEntry[];
}

export default function LeaderboardTopScorers({ entries }: Props) {
  const topScorers = [...entries]
    .sort((a, b) => b.total_points - a.total_points)
    .slice(0, 5);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-5 flex items-center gap-2">
        <Trophy size={20} className="text-yellow-500" />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Top Scorers
        </h2>
      </div>

      {topScorers.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          No scoring data available.
        </p>
      ) : (
        <div className="space-y-4">
          {topScorers.map((entry, index) => {
            const name =
              entry.full_name || entry.username || "User";

            return (
              <div
                key={entry.user_id}
                className="flex items-center gap-3"
              >
                <span className="w-6 text-sm font-bold text-gray-500">
                  #{index + 1}
                </span>

                {entry.avatar_url ? (
                  <img
                    src={entry.avatar_url}
                    alt={name}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.accepted_submissions} accepted solutions
                  </p>
                </div>

                <span className="whitespace-nowrap text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {entry.total_points} pts
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
