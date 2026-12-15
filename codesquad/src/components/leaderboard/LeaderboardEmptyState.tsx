
import { Trophy, Search } from "lucide-react";

interface Props {
  title?: string;
  description?: string;
  isSearchResult?: boolean;
}

export default function LeaderboardEmptyState({
  title = "No leaderboard data yet",
  description = "Complete challenges and earn points to appear on the leaderboard.",
  isSearchResult = false,
}: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-4 rounded-full bg-indigo-50 p-4 dark:bg-indigo-950">
        {isSearchResult ? (
          <Search size={30} className="text-indigo-600 dark:text-indigo-400" />
        ) : (
          <Trophy size={30} className="text-indigo-600 dark:text-indigo-400" />
        )}
      </div>

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}
