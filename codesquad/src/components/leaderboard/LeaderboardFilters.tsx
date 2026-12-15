
import { Search, X } from "lucide-react";

export type LeaderboardSort = "rank" | "points" | "accepted";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: LeaderboardSort;
  onSortChange: (value: LeaderboardSort) => void;
}

export default function LeaderboardFilters({
  search,
  onSearchChange,
  sortBy,
  onSortChange,
}: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or username..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-10 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />

        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
          >
            <X size={17} />
          </button>
        )}
      </div>

      <select
        value={sortBy}
        onChange={(event) =>
          onSortChange(event.target.value as LeaderboardSort)
        }
        className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
      >
        <option value="rank">Sort by rank</option>
        <option value="points">Highest points</option>
        <option value="accepted">Most accepted submissions</option>
      </select>
    </div>
  );
}
