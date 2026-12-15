
import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Medal } from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import {
  getLeaderboard,
  type LeaderboardEntry,
} from "../../lib/leaderboardService";
import type { LeaderboardEntry as AnalyticsLeaderboardEntry } from "../../lib/leaderboardAnalyticsService";

import LeaderboardFilters, {
  type LeaderboardSort,
} from "../../components/leaderboard/LeaderboardFilters";

import LeaderboardPagination from "../../components/leaderboard/LeaderboardPagination";
import LeaderboardPodium from "../../components/leaderboard/LeaderboardPodium";
import LeaderboardTable from "../../components/leaderboard/LeaderboardTable";
import LeaderboardYourRankCard from "../../components/leaderboard/LeaderboardYourRankCard";
import LeaderboardStatsCards from "../../components/leaderboard/LeaderboardStatsCards";
import LeaderboardEmptyState from "../../components/leaderboard/LeaderboardEmptyState";
import LeaderboardLoadingSkeleton from "../../components/leaderboard/LeaderboardLoadingSkeleton";
import LeaderboardAchievementBadges from "../../components/leaderboard/LeaderboardAchievementBadges";
import LeaderboardRulesCard from "../../components/leaderboard/LeaderboardRulesCard";
import LeaderboardActivitySection from "../../components/leaderboard/LeaderboardActivitySection";
import LeaderboardRankDistribution from "../../components/leaderboard/LeaderboardRankDistribution";
import LeaderboardTopScorers from "../../components/leaderboard/LeaderboardTopScorers";
import LeaderboardPerformanceSummary from "../../components/leaderboard/LeaderboardPerformanceSummary";

const PAGE_SIZE = 10;

function LeaderboardPage() {
  const { user } = useAuth();

  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<LeaderboardSort>("rank");
  const [currentPage, setCurrentPage] = useState(1);

  const loadLeaderboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getLeaderboard();
      setEntries(data);
    } catch (err) {
      console.error("Leaderboard error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load leaderboard.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLeaderboard();
  }, [loadLeaderboard]);

  const analyticsEntries = useMemo<AnalyticsLeaderboardEntry[]>(
    () =>
      entries.map((entry) => ({
        userId: entry.user_id,
        username: entry.username,
        fullName: entry.full_name,
        avatarUrl: entry.avatar_url,
        totalPoints: entry.total_points,
        acceptedSubmissions: entry.accepted_submissions,
        rank: entry.rank,
      })),
    [entries],
  );

  const myEntry =
    entries.find((entry) => entry.user_id === user?.id) ?? null;

  const filteredEntries = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
      const name = entry.full_name || "";
      const username = entry.username || "";

      return (
        name.toLowerCase().includes(normalizedSearch) ||
        username.toLowerCase().includes(normalizedSearch)
      );
    });

    const sorted = [...filtered];

    if (sortBy === "points") {
      sorted.sort(
        (a, b) => b.total_points - a.total_points || a.rank - b.rank,
      );
    } else if (sortBy === "accepted") {
      sorted.sort(
        (a, b) =>
          b.accepted_submissions - a.accepted_submissions ||
          a.rank - b.rank,
      );
    } else {
      sorted.sort((a, b) => a.rank - b.rank);
    }

    return sorted;
  }, [entries, search, sortBy]);

  const totalPages = Math.ceil(filteredEntries.length / PAGE_SIZE);

  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const paginatedAnalyticsEntries = useMemo(
    () =>
      paginatedEntries.map((entry) => ({
        userId: entry.user_id,
        username: entry.username,
        fullName: entry.full_name,
        avatarUrl: entry.avatar_url,
        totalPoints: entry.total_points,
        acceptedSubmissions: entry.accepted_submissions,
        rank: entry.rank,
      })),
    [paginatedEntries],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sortBy]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const totalParticipants = entries.length;

  const totalPoints = entries.reduce(
    (sum, entry) => sum + entry.total_points,
    0,
  );

  const totalAccepted = entries.reduce(
    (sum, entry) => sum + entry.accepted_submissions,
    0,
  );

  const top10 = entries.filter((entry) => entry.rank <= 10).length;
  const top25 = entries.filter(
    (entry) => entry.rank > 10 && entry.rank <= 25,
  ).length;
  const remaining = entries.filter((entry) => entry.rank > 25).length;

  const averagePoints =
    totalParticipants > 0 ? totalPoints / totalParticipants : 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Leaderboard
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            See how you rank against other CodeSquad participants.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadLeaderboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {loading && <LeaderboardLoadingSkeleton rows={5} />}

      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400">
          <p className="font-semibold">Unable to load leaderboard</p>
          <p className="mt-1 text-sm">{error}</p>

          <button
            type="button"
            onClick={() => void loadLeaderboard()}
            className="mt-3 text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {entries.length === 0 ? (
            <LeaderboardEmptyState />
          ) : (
            <>
              <LeaderboardStatsCards entries={analyticsEntries} />

              <LeaderboardYourRankCard
                entries={analyticsEntries}
                currentUserId={user?.id ?? ""}
              />

              <LeaderboardPodium entries={entries} />

              <LeaderboardAchievementBadges
                acceptedSubmissions={myEntry?.accepted_submissions ?? 0}
                totalPoints={myEntry?.total_points ?? 0}
                rank={myEntry?.rank ?? 0}
              />

              <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-gray-800">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      Individual Rankings
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Rankings based on awarded challenge points.
                    </p>
                  </div>

                  <Medal size={25} className="text-yellow-500" />
                </div>

                <div className="p-5">
                  <LeaderboardFilters
                    search={search}
                    onSearchChange={setSearch}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                  />
                </div>

                {filteredEntries.length === 0 ? (
                  <div className="p-5">
                    <LeaderboardEmptyState
                      title="No participants found"
                      description="Try searching with another name or username."
                      isSearchResult
                    />
                  </div>
                ) : (
                  <>
                    <LeaderboardTable
                      entries={paginatedAnalyticsEntries}
                      currentUserId={user?.id}
                    />

                    <LeaderboardPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />

                    <p className="px-5 pb-4 text-xs text-gray-500 dark:text-gray-400">
                      Showing {(currentPage - 1) * PAGE_SIZE + 1}–
                      {Math.min(
                        currentPage * PAGE_SIZE,
                        filteredEntries.length,
                      )}{" "}
                      of {filteredEntries.length} participants
                    </p>
                  </>
                )}
              </section>

              <LeaderboardPerformanceSummary
                totalParticipants={totalParticipants}
                totalAccepted={totalAccepted}
                averagePoints={averagePoints}
              />

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <LeaderboardRankDistribution
                  top10={top10}
                  top25={top25}
                  remaining={remaining}
                  totalUsers={totalParticipants}
                />

                <LeaderboardTopScorers entries={entries} />
              </div>

              <LeaderboardActivitySection />
              <LeaderboardRulesCard />
            </>
          )}
        </>
      )}
    </div>
  );
}

export default LeaderboardPage;
