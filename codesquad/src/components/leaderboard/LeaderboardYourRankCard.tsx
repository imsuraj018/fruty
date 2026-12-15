
import { Award, CheckCircle2, Trophy } from "lucide-react";
import type { LeaderboardEntry } from "../../lib/leaderboardAnalyticsService";

interface Props {
  entries: LeaderboardEntry[];
  currentUserId: string;
}

export default function LeaderboardYourRankCard({
  entries,
  currentUserId,
}: Props) {
  const currentUser = entries.find(
    (entry) => entry.userId === currentUserId
  );

  if (!currentUser) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-5">
        <h3 className="font-semibold text-gray-900">Your leaderboard position</h3>
        <p className="mt-2 text-sm text-gray-500">
          You haven't earned any leaderboard points yet. Submit a challenge and
          get accepted to appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-indigo-700">
            Your leaderboard position
          </p>
          <h3 className="mt-1 text-3xl font-bold text-gray-900">
            #{currentUser.rank}
          </h3>
        </div>

        <div className="rounded-xl bg-white p-3 text-indigo-600">
          <Trophy size={28} />
        </div>
      </div>

      <p className="mt-2 truncate text-sm font-medium text-gray-700">
        {currentUser.fullName || currentUser.username}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-white p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <Award size={16} />
            <span className="text-xs">Total points</span>
          </div>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {currentUser.totalPoints.toLocaleString()}
          </p>
        </div>

        <div className="rounded-lg bg-white p-3">
          <div className="flex items-center gap-2 text-gray-500">
            <CheckCircle2 size={16} />
            <span className="text-xs">Accepted</span>
          </div>
          <p className="mt-1 text-xl font-bold text-gray-900">
            {currentUser.acceptedSubmissions}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs text-indigo-700">
        Ranked among {entries.length} displayed participants.
      </p>
    </div>
  );
}
