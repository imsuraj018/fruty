
import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import {
  getRecentLeaderboardActivity,
  type LeaderboardActivityRecord,
} from "../../lib/leaderboardActivityService";

import LeaderboardRecentActivity from "./LeaderboardRecentActivity";

export default function LeaderboardActivitySection() {
  const [activities, setActivities] = useState<
    LeaderboardActivityRecord[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadActivity() {
      try {
        setLoading(true);
        setError("");

        const data = await getRecentLeaderboardActivity(8);

        if (active) {
          setActivities(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load recent activity.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadActivity();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-gray-900">
        <Loader2 className="mr-3 animate-spin text-indigo-600" size={22} />
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Loading recent activity...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/20">
        <div className="flex items-center gap-2 text-red-700 dark:text-red-400">
          <AlertCircle size={19} />
          <p className="font-semibold">Activity unavailable</p>
        </div>
        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      </div>
    );
  }

  return <LeaderboardRecentActivity activities={activities} />;
}
