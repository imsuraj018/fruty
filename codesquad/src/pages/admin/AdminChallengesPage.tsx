
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { supabase } from "../../lib/supabase";

type ChallengeRecord = Record<string, unknown>;

function findField(
  record: ChallengeRecord,
  candidates: string[]
): string | undefined {
  return candidates.find((field) =>
    Object.prototype.hasOwnProperty.call(record, field)
  );
}

function getText(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function formatDate(value: unknown): string {
  if (!value) return "—";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return getText(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusClass(status: string): string {
  const value = status.toLowerCase();

  if (value === "active" || value === "published") {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
  }

  if (value === "draft" || value === "pending") {
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
  }

  if (value === "completed" || value === "archived") {
    return "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400";
  }

  if (value === "inactive" || value === "cancelled") {
    return "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400";
  }

  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}

export default function AdminChallengesPage() {
  const [challenges, setChallenges] = useState<ChallengeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchChallenges = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("challenges")
      .select("*");

    if (fetchError) {
      console.error("Challenges fetch error:", fetchError);
      setError(fetchError.message);
      setChallenges([]);
      setLoading(false);
      return;
    }

    setChallenges((data ?? []) as ChallengeRecord[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchChallenges();
  }, [fetchChallenges]);

  const sample = challenges[0] ?? {};

  const nameField = findField(sample, [
    "title",
    "name",
    "challenge_name",
    "problem_name",
  ]);

  const difficultyField = findField(sample, [
    "difficulty",
    "level",
  ]);

  const statusField = findField(sample, [
    "status",
    "is_active",
    "published",
  ]);

  const createdField = findField(sample, [
    "created_at",
    "createdAt",
  ]);

  const pointsField = findField(sample, [
    "points",
    "score",
    "total_points",
  ]);

  const sortedChallenges = useMemo(() => {
    if (!createdField) return challenges;

    return [...challenges].sort((a, b) => {
      const dateA = new Date(String(a[createdField] ?? "")).getTime();
      const dateB = new Date(String(b[createdField] ?? "")).getTime();

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      );
    });
  }, [challenges, createdField]);

  const filteredChallenges = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sortedChallenges;

    return sortedChallenges.filter((challenge) =>
      Object.values(challenge).some((value) =>
        getText(value).toLowerCase().includes(query)
      )
    );
  }, [sortedChallenges, search]);

  const activeCount = statusField
    ? challenges.filter((challenge) => {
        const value = challenge[statusField];

        if (typeof value === "boolean") return value;

        return ["active", "published", "true"].includes(
          String(value).toLowerCase()
        );
      }).length
    : null;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-white">
      <AdminSidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                Administration
              </p>

              <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                Challenges Management
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                View and monitor challenges created on CodeSquad.
              </p>
            </div>

            <button
              onClick={fetchChallenges}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Challenges
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {loading ? "—" : challenges.length}
              </p>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Challenges in the database
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Active Challenges
              </p>

              <p className="mt-2 text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                {loading || activeCount === null ? "—" : activeCount}
              </p>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {statusField
                  ? "Based on the available status field"
                  : "No recognized status field found"}
              </p>
            </div>
          </div>

          {/* Challenges Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  All Challenges
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {filteredChallenges.length} results
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search challenges..."
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:max-w-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/20"
              />
            </div>

            {error && (
              <div className="m-5 rounded-lg border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
                <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                  Failed to load challenges
                </p>

                <p className="mt-1 text-sm text-rose-600 dark:text-rose-300">
                  {error}
                </p>

                <p className="mt-2 text-xs text-rose-500 dark:text-rose-400">
                  Check the challenges table permissions and RLS policies in
                  Supabase.
                </p>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
                Loading challenges...
              </div>
            ) : !error && filteredChallenges.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-medium text-slate-700 dark:text-slate-200">
                  {search
                    ? "No matching challenges found."
                    : "No challenges found."}
                </p>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {search
                    ? "Try another search term."
                    : "Challenges will appear here once they are created."}
                </p>
              </div>
            ) : !error ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Challenge
                      </th>

                      {difficultyField && (
                        <th className="px-5 py-4 font-semibold">
                          Difficulty
                        </th>
                      )}

                      {statusField && (
                        <th className="px-5 py-4 font-semibold">
                          Status
                        </th>
                      )}

                      {pointsField && (
                        <th className="px-5 py-4 font-semibold">
                          Points
                        </th>
                      )}

                      {createdField && (
                        <th className="px-5 py-4 font-semibold">
                          Created
                        </th>
                      )}

                      <th className="px-5 py-4 font-semibold">
                        Record ID
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredChallenges.map((challenge, index) => {
                      const title = nameField
                        ? getText(challenge[nameField])
                        : `Challenge ${index + 1}`;

                      const status = statusField
                        ? getText(challenge[statusField])
                        : "";

                      const id = getText(
                        challenge.id ?? challenge.challenge_id ?? index
                      );

                      return (
                        <tr
                          key={id}
                          className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {title}
                            </p>
                          </td>

                          {difficultyField && (
                            <td className="px-5 py-4">
                              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-medium capitalize text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
                                {getText(challenge[difficultyField])}
                              </span>
                            </td>
                          )}

                          {statusField && (
                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(status)}`}
                              >
                                {status}
                              </span>
                            </td>
                          )}

                          {pointsField && (
                            <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-300">
                              {getText(challenge[pointsField])}
                            </td>
                          )}

                          {createdField && (
                            <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                              {formatDate(challenge[createdField])}
                            </td>
                          )}

                          <td className="px-5 py-4 font-mono text-xs text-slate-400 dark:text-slate-500">
                            {id.length > 12
                              ? `${id.slice(0, 8)}...`
                              : id}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
