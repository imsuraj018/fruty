
import { Trophy, Medal } from "lucide-react";
import type { LeaderboardEntry } from "../../lib/leaderboardService";

interface Props {
  entries: LeaderboardEntry[];
}

export default function LeaderboardPodium({ entries }: Props) {
  const topThree = [...entries]
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3);

  const first = topThree.find((entry) => entry.rank === 1);
  const second = topThree.find((entry) => entry.rank === 2);
  const third = topThree.find((entry) => entry.rank === 3);

  const podium = [
    { entry: second, height: "h-28", position: "2nd", icon: Medal },
    { entry: first, height: "h-36", position: "1st", icon: Trophy },
    { entry: third, height: "h-24", position: "3rd", icon: Medal },
  ];

  if (topThree.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Top Performers
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Leading the CodeSquad leaderboard
        </p>
      </div>

      <div className="flex items-end justify-center gap-3 sm:gap-8">
        {podium.map(({ entry, height, position, icon: Icon }) => {
          if (!entry) return <div key={position} className="flex-1" />;

          const name =
            entry.full_name || entry.username || "User";

          return (
            <div
              key={position}
              className="flex min-w-0 flex-1 flex-col items-center"
            >
              <div className="mb-3 flex flex-col items-center">
                <div className="relative mb-2">
                  {entry.avatar_url ? (
                    <img
                      src={entry.avatar_url}
                      alt={name}
                      className={`h-14 w-14 rounded-full border-2 object-cover ${
                        position === "1st"
                          ? "border-yellow-400"
                          : "border-gray-300"
                      }`}
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                    {entry.rank}
                  </span>
                </div>

                <p className="max-w-full truncate text-sm font-semibold text-gray-900 dark:text-white">
                  {name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {entry.total_points} points
                </p>
              </div>

              <div
                className={`flex w-full flex-col items-center justify-center rounded-t-xl ${height} ${
                  position === "1st"
                    ? "bg-yellow-100 dark:bg-yellow-950"
                    : "bg-gray-100 dark:bg-gray-800"
                }`}
              >
                <Icon
                  size={position === "1st" ? 30 : 24}
                  className={
                    position === "1st"
                      ? "text-yellow-600"
                      : "text-gray-500 dark:text-gray-300"
                  }
                />
                <span className="mt-1 text-sm font-bold text-gray-700 dark:text-gray-200">
                  {position}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
