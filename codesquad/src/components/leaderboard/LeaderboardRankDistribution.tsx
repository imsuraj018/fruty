
interface Props {
  top10: number;
  top25: number;
  remaining: number;
  totalUsers: number;
}

export default function LeaderboardRankDistribution({
  top10,
  top25,
  remaining,
  totalUsers,
}: Props) {
  const groups = [
    { label: "Top 10", count: top10 },
    { label: "Ranks 11–25", count: top25 },
    { label: "Remaining", count: remaining },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">
        Rank Distribution
      </h2>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Participants across leaderboard positions.
      </p>

      <div className="mt-5 space-y-5">
        {groups.map((group) => {
          const percentage =
            totalUsers > 0
              ? Math.min(100, (group.count / totalUsers) * 100)
              : 0;

          return (
            <div key={group.label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {group.label}
                </span>
                <span className="text-gray-500 dark:text-gray-400">
                  {group.count}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-xs text-gray-500 dark:text-gray-400">
        Total participants: {totalUsers}
      </p>
    </section>
  );
}
