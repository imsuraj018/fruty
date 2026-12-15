
import { Users, Star, CheckCircle2 } from "lucide-react";
import type { LeaderboardEntry } from "../../lib/leaderboardAnalyticsService";

interface Props {
  entries: LeaderboardEntry[];
}

export default function LeaderboardStatsCards({ entries }: Props) {
  const totalPoints = entries.reduce(
    (sum, entry) => sum + entry.totalPoints,
    0
  );

  const totalAccepted = entries.reduce(
    (sum, entry) => sum + entry.acceptedSubmissions,
    0
  );

  const stats = [
    {
      label: "Participants",
      value: entries.length,
      icon: Users,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      label: "Total points",
      value: totalPoints.toLocaleString(),
      icon: Star,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      label: "Accepted submissions",
      value: totalAccepted.toLocaleString(),
      icon: CheckCircle2,
      color: "text-green-600",
      background: "bg-green-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <div className={`rounded-lg p-2 ${stat.background} ${stat.color}`}>
                <Icon size={20} />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-gray-900">
              {stat.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
