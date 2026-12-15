
import { Trophy, Target, Flame, Star } from "lucide-react";

interface Props {
  acceptedSubmissions: number;
  totalPoints: number;
  rank: number;
}

export default function LeaderboardAchievementBadges({
  acceptedSubmissions,
  totalPoints,
  rank,
}: Props) {
  const achievements = [
    {
      title: "First Solution",
      description: "Accepted your first submission",
      unlocked: acceptedSubmissions >= 1,
      icon: Target,
    },
    {
      title: "Problem Solver",
      description: "Accepted 25 submissions",
      unlocked: acceptedSubmissions >= 25,
      icon: Star,
    },
    {
      title: "Point Collector",
      description: "Earned 500 points",
      unlocked: totalPoints >= 500,
      icon: Flame,
    },
    {
      title: "Top Performer",
      description: "Reached the top 3",
      unlocked: rank > 0 && rank <= 3,
      icon: Trophy,
    },
  ];

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">
        Achievements
      </h2>

      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Milestones earned through coding challenges.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {achievements.map(({ title, description, unlocked, icon: Icon }) => (
          <div
            key={title}
            className={`flex items-center gap-3 rounded-lg border p-4 ${
              unlocked
                ? "border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950/30"
                : "border-gray-200 bg-gray-50 opacity-60 dark:border-gray-800 dark:bg-gray-800/40"
            }`}
          >
            <div className="rounded-full bg-white p-3 dark:bg-gray-900">
              <Icon
                size={21}
                className={
                  unlocked
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-gray-400"
                }
              />
            </div>

            <div>
              <p className="font-semibold text-gray-900 dark:text-white">
                {title}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {description}
              </p>
              <p className="mt-1 text-xs font-medium">
                {unlocked ? "Unlocked" : "Locked"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
