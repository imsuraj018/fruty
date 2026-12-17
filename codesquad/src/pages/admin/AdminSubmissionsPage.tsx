
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { supabase } from "../../lib/supabase";

type SubmissionRecord = Record<string, unknown>;

function findField(
  record: SubmissionRecord,
  candidates: string[]
): string | undefined {
  return candidates.find((field) =>
    Object.prototype.hasOwnProperty.call(record, field)
  );
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatDate(value: unknown): string {
  if (!value) return "—";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return displayValue(value);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusClass(status: string): string {
  const value = status.toLowerCase();

  if (["accepted", "success", "passed"].includes(value)) {
    return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
  }

  if (
    ["wrong_answer", "wrong answer", "failed", "error"].includes(value)
  ) {
    return "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400";
  }

  if (["pending", "queued", "processing"].includes(value)) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400";
  }

  if (["running", "in_progress"].includes(value)) {
    return "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400";
  }

  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("code_submissions")
      .select("*");

    if (fetchError) {
      console.error("Submissions fetch error:", fetchError);
      setError(fetchError.message);
      setSubmissions([]);
      setLoading(false);
      return;
    }

    setSubmissions((data ?? []) as SubmissionRecord[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const sample = submissions[0] ?? {};

  const userField = findField(sample, [
    "user_id",
    "submitted_by",
    "author_id",
  ]);

  const challengeField = findField(sample, [
    "challenge_id",
    "problem_id",
  ]);

  const languageField = findField(sample, [
    "language",
    "programming_language",
  ]);

  const statusField = findField(sample, [
    "status",
    "verdict",
    "result",
  ]);

  const timeField = findField(sample, [
    "submitted_at",
    "created_at",
    "submission_time",
  ]);

  const runtimeField = findField(sample, [
    "execution_time",
    "runtime",
    "time_taken",
  ]);

  const memoryField = findField(sample, [
    "memory_used",
    "memory",
  ]);

  const statusOptions = useMemo(() => {
    if (!statusField) return [];

    return Array.from(
      new Set(
        submissions
          .map((submission) => displayValue(submission[statusField]))
          .filter((value) => value !== "—")
      )
    );
  }, [submissions, statusField]);

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const matchesSearch =
        !search.trim() ||
        Object.values(submission).some((value) =>
          displayValue(value)
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        );

      const status = statusField
        ? displayValue(submission[statusField])
        : "";

      const matchesStatus =
        statusFilter === "all" ||
        status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [submissions, search, statusFilter, statusField]);

  const acceptedCount = statusField
    ? submissions.filter((submission) =>
        ["accepted", "success", "passed"].includes(
          displayValue(submission[statusField]).toLowerCase()
        )
      ).length
    : null;

  const failedCount = statusField
    ? submissions.filter((submission) =>
        ["wrong_answer", "wrong answer", "failed", "error"].includes(
          displayValue(submission[statusField]).toLowerCase()
        )
      ).length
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
                Submissions Management
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Monitor code submissions made by CodeSquad users.
              </p>
            </div>

            <button
              onClick={fetchSubmissions}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Submissions
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {loading ? "—" : submissions.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Accepted
              </p>

              <p className="mt-2 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {loading || acceptedCount === null ? "—" : acceptedCount}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Failed
              </p>

              <p className="mt-2 text-3xl font-bold text-rose-600 dark:text-rose-400">
                {loading || failedCount === null ? "—" : failedCount}
              </p>
            </div>
          </div>

          {/* Submissions Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  All Submissions
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Showing {filteredSubmissions.length} of{" "}
                  {submissions.length} submissions
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search submissions..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-indigo-500/20"
                />

                {statusField && (
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  >
                    <option value="all">All statuses</option>

                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {error && (
              <div className="m-5 rounded-lg border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
                <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                  Failed to load submissions
                </p>

                <p className="mt-1 text-sm text-rose-600 dark:text-rose-300">
                  {error}
                </p>

                <p className="mt-2 text-xs text-rose-500 dark:text-rose-400">
                  Check the code_submissions table permissions and RLS policies
                  in Supabase.
                </p>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
                Loading submissions...
              </div>
            ) : !error && filteredSubmissions.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-medium text-slate-700 dark:text-slate-200">
                  No submissions found.
                </p>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Try changing your search or status filter.
                </p>
              </div>
            ) : !error ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Submission ID
                      </th>

                      {userField && (
                        <th className="px-5 py-4 font-semibold">User</th>
                      )}

                      {challengeField && (
                        <th className="px-5 py-4 font-semibold">Challenge</th>
                      )}

                      {languageField && (
                        <th className="px-5 py-4 font-semibold">Language</th>
                      )}

                      {statusField && (
                        <th className="px-5 py-4 font-semibold">Status</th>
                      )}

                      {timeField && (
                        <th className="px-5 py-4 font-semibold">Submitted At</th>
                      )}

                      {runtimeField && (
                        <th className="px-5 py-4 font-semibold">Runtime</th>
                      )}

                      {memoryField && (
                        <th className="px-5 py-4 font-semibold">Memory</th>
                      )}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSubmissions.map((submission, index) => {
                      const id = displayValue(
                        submission.id ?? submission.submission_id ?? index
                      );

                      const status = statusField
                        ? displayValue(submission[statusField])
                        : "";

                      return (
                        <tr
                          key={id}
                          className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-5 py-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {id.length > 12 ? `${id.slice(0, 8)}...` : id}
                          </td>

                          {userField && (
                            <td className="px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                              {displayValue(submission[userField])}
                            </td>
                          )}

                          {challengeField && (
                            <td className="px-5 py-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                              {displayValue(submission[challengeField])}
                            </td>
                          )}

                          {languageField && (
                            <td className="px-5 py-4">
                              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
                                {displayValue(submission[languageField])}
                              </span>
                            </td>
                          )}

                          {statusField && (
                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(status)}`}
                              >
                                {status.replaceAll("_", " ")}
                              </span>
                            </td>
                          )}

                          {timeField && (
                            <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                              {formatDate(submission[timeField])}
                            </td>
                          )}

                          {runtimeField && (
                            <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                              {displayValue(submission[runtimeField])}
                            </td>
                          )}

                          {memoryField && (
                            <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                              {displayValue(submission[memoryField])}
                            </td>
                          )}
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
