
import { Info, Trophy, CheckCircle, Users } from "lucide-react";

const rules = [
  {
    icon: CheckCircle,
    title: "Accepted submissions",
    description: "Points are awarded when a submission is accepted.",
  },
  {
    icon: Trophy,
    title: "Leaderboard ranking",
    description: "Users are ranked by their total awarded points.",
  },
  {
    icon: Users,
    title: "Fair participation",
    description: "Each user's score is calculated from their recorded scoring events.",
  },
];

export default function LeaderboardRulesCard() {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-2">
        <Info size={20} className="text-indigo-600 dark:text-indigo-400" />
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          How the leaderboard works
        </h2>
      </div>

      <div className="mt-5 space-y-5">
        {rules.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 dark:bg-indigo-950">
              <Icon size={19} className="text-indigo-600 dark:text-indigo-400" />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
