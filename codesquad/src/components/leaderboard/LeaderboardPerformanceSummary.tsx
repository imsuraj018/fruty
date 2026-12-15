
import { Activity, Target, TrendingUp } from "lucide-react";

interface Props {
  totalParticipants: number;
  totalAccepted: number;
  averagePoints: number;
}

export default function LeaderboardPerformanceSummary({
  totalParticipants,
  totalAccepted,
  averagePoints,
}: Props) {
  const metrics = [
    {
      label: "Participants",
      value: totalParticipants,
      icon: Activity,
    },
    {
      label: "Accepted Solutions",
      value: totalAccepted,
      icon: Target,
    },
    {
      label: "Average Points",
      value: Math.round(averagePoints),
      icon: TrendingUp,
    },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="mb-5 text-lg font-bold text-gray-900 dark:text-white">
        Performance Overview
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800"
          >
            <Icon
              size={20}
              className="mb-3 text-indigo-600 dark:text-indigo-400"
            />

            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {value.toLocaleString()}
            </p>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
