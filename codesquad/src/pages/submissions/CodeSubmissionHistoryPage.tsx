
import { useState, type ReactNode } from "react";

import {
  CheckCircle2,
  XCircle,
  Clock,
  Code2,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  AlertCircle,
  Trophy,
  CalendarDays,
} from "lucide-react";

import { useCodeSubmissionHistory } from "../../hooks/useCodeSubmissionHistory";

import type {
  CodeSubmission,
  CodeSubmissionDetails,
} from "../../services/codeSubmissionHistoryService";

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  const styles: Record<string, string> = {
    accepted:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    rejected:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    evaluating:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    evaluation_error:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    compile_error:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    runtime_error:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    time_limit_exceeded:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  };

  const icons: Record<string, ReactNode> = {
    accepted: <CheckCircle2 size={14} />,
    rejected: <XCircle size={14} />,
    evaluating: <Clock size={14} />,
    evaluation_error: <AlertCircle size={14} />,
    compile_error: <AlertCircle size={14} />,
    runtime_error: <AlertCircle size={14} />,
    time_limit_exceeded: <Clock size={14} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] ||
        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
      }`}
    >
      {icons[normalized] || <Clock size={14} />}
      {normalized.replaceAll("_", " ")}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <span className="text-indigo-500">{icon}</span>
      </div>

      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </h3>
    </div>
  );
}

function SubmissionDetailsModal({
  submissionId,
  details,
  onClose,
  isLoading,
  error,
}: {
  submissionId: string;
  details: CodeSubmissionDetails | null;
  onClose: () => void;
  isLoading: boolean;
  error: string | null;
}) {
  const matchingDetails =
    details?.id === submissionId ? details : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Submission Details
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              ID: {submissionId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission details"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {isLoading && (
            <div className="flex justify-center py-10">
              <Loader2
                className="animate-spin text-indigo-500"
                size={28}
              />
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          {matchingDetails && !isLoading && (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={matchingDetails.status} />

                <span className="text-sm text-gray-500">
                  {matchingDetails.language.toUpperCase()}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p className="text-xs text-gray-500">Test cases passed</p>
                  <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                    {matchingDetails.passed_test_cases ?? 0}/
                    {matchingDetails.total_test_cases ?? 0}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p className="text-xs text-gray-500">Points earned</p>
                  <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                    {matchingDetails.earned_points ?? 0}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                  <p className="text-xs text-gray-500">Execution time</p>
                  <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                    {matchingDetails.execution_time_seconds != null
                      ? `${matchingDetails.execution_time_seconds}s`
                      : "—"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-semibold text-gray-800 dark:text-gray-200">
                  Source Code
                </h3>

                <pre className="max-h-[400px] overflow-auto rounded-xl bg-gray-950 p-4 text-sm text-green-300">
                  <code>{matchingDetails.source_code}</code>
                </pre>
              </div>

              {matchingDetails.error_message && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
                  {matchingDetails.error_message}
                </div>
              )}

              <p className="text-xs text-gray-500">
                Submitted: {formatDate(matchingDetails.submitted_at)}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CodeSubmissionHistoryPage() {
  const {
    submissions,
    selectedSubmission,
    isLoading,
    isLoadingDetails,
    error,
    detailsError,
    offset,
    hasMore,
    fetchSubmissionDetails,
    closeDetails,
    goToNextPage,
    goToPreviousPage,
    refresh,
  } = useCodeSubmissionHistory();

  const [activeSubmissionId, setActiveSubmissionId] =
    useState<string | null>(null);

  const acceptedCount = submissions.filter(
    (submission) => submission.status === "accepted"
  ).length;

  const rejectedCount = submissions.filter(
    (submission) => submission.status === "rejected"
  ).length;

  const totalPoints = submissions.reduce(
    (total, submission) => total + (submission.earned_points || 0),
    0
  );

  const openDetails = (id: string) => {
    setActiveSubmissionId(id);
    void fetchSubmissionDetails(id);
  };

  const closeModal = () => {
    setActiveSubmissionId(null);
    closeDetails();
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Code Submission History
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Track your coding attempts and evaluation results.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Submissions on this page"
          value={submissions.length}
          icon={<Code2 size={20} />}
        />

        <SummaryCard
          label="Accepted on this page"
          value={acceptedCount}
          icon={<CheckCircle2 size={20} />}
        />

        <SummaryCard
          label="Rejected on this page"
          value={rejectedCount}
          icon={<XCircle size={20} />}
        />

        <SummaryCard
          label="Points on this page"
          value={totalPoints}
          icon={<Trophy size={20} />}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-5 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Your Submissions
          </h2>
        </div>

        {error && (
          <div className="m-5 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2
              className="mb-3 animate-spin text-indigo-500"
              size={32}
            />
            <p className="text-sm text-gray-500">
              Loading submissions...
            </p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-full bg-gray-100 p-4 dark:bg-gray-800">
              <Code2 size={30} className="text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white">
              No code submissions yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Your evaluated coding solutions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-4">Challenge</th>
                  <th className="px-5 py-4">Language</th>
                  <th className="px-5 py-4">Result</th>
                  <th className="px-5 py-4">Test Cases</th>
                  <th className="px-5 py-4">Points</th>
                  <th className="px-5 py-4">Submitted</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {submissions.map((submission: CodeSubmission) => (
                  <tr
                    key={submission.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                  >
                    <td className="px-5 py-4">
                      <span className="font-medium text-gray-800 dark:text-gray-200">
                        {submission.challenge_id.slice(0, 8)}...
                      </span>
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-600 dark:text-gray-300">
                      {submission.language.toUpperCase()}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={submission.status} />
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {submission.passed_test_cases ?? 0}/
                      {submission.total_test_cases ?? 0}
                    </td>

                    <td className="px-5 py-4 font-semibold text-indigo-600 dark:text-indigo-400">
                      {submission.earned_points ?? 0}
                    </td>

                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(submission.submitted_at)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openDetails(submission.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/20"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4 dark:border-gray-800">
          <p className="text-xs text-gray-500">
            Showing {submissions.length} submissions
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={goToPreviousPage}
              disabled={offset === 0 || isLoading}
              aria-label="Previous page"
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={goToNextPage}
              disabled={!hasMore || isLoading}
              aria-label="Next page"
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {activeSubmissionId && (
        <SubmissionDetailsModal
          submissionId={activeSubmissionId}
          details={selectedSubmission}
          onClose={closeModal}
          isLoading={isLoadingDetails}
          error={detailsError}
        />
      )}
    </div>
  );
}
