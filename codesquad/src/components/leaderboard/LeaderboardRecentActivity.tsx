
import { Clock, Trophy } from "lucide-react";

export interface LeaderboardActivity {
  id: string;
  username: string;
  challengeTitle: string;
  points: number;
  createdAt: string;
}

interface Props {
  activities: LeaderboardActivity[];
}

export default function LeaderboardRecentActivity({
  activities,
}: Props) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          Recent Scoring Activity
        </h2>
        <Clock size={19} className="text-gray-400" />
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center">
          <Trophy size={28} className="mx-auto mb-2 text-gray-400" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No recent scoring activity.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between gap-3 border-b border-gray-100 pb-4 last:border-0 last:pb-0 dark:border-gray-800"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                  {activity.username}
                </p>

                <p className="mt-1 truncate text-sm text-gray-500 dark:text-gray-400">
                  {activity.challengeTitle}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {new Date(activity.createdAt).toLocaleString()}
                </p>
              </div>

              <span className="shrink-0 rounded-lg bg-green-50 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-950/40 dark:text-green-400">
                +{activity.points} pts
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
