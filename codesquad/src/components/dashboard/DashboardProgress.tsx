
import { Target } from "lucide-react";

interface DashboardProgressProps {
  totalSubmissions: number;
  acceptedSubmissions: number;
}

export default function DashboardProgress({
  totalSubmissions,
  acceptedSubmissions,
}: DashboardProgressProps) {
  const acceptanceRate =
    totalSubmissions > 0
      ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
      : 0;

  const otherSubmissions = Math.max(
    0,
    totalSubmissions - acceptedSubmissions
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-900">
            Submission Progress
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Your accepted submission rate
          </p>
        </div>

        <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
          <Target size={22} />
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Acceptance rate
          </span>

          <span className="text-lg font-bold text-indigo-600">
            {acceptanceRate}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${acceptanceRate}%` }}
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-2xl font-bold text-gray-900">
            {acceptedSubmissions}
          </p>
          <p className="text-xs text-gray-500">
            Accepted
          </p>
        </div>

        <div>
          <p className="text-2xl font-bold text-gray-900">
            {otherSubmissions}
          </p>
          <p className="text-xs text-gray-500">
            Other submissions
          </p>
        </div>
      </div>
    </div>
  );
}
