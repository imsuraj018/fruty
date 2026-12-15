
import {
  Code,
  Users,
  Trophy,
  Swords,
} from "lucide-react";
import { Link } from "react-router-dom";

const actions = [
  {
    title: "Explore Challenges",
    description: "Solve coding problems and earn points.",
    icon: Code,
    path: "/challenges",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "My Teams",
    description: "Collaborate with other developers.",
    icon: Users,
    path: "/teams",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Competitions",
    description: "Participate in team coding competitions.",
    icon: Swords,
    path: "/competitions",
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Leaderboard",
    description: "Check your ranking and performance.",
    icon: Trophy,
    path: "/leaderboard",
    color: "bg-amber-50 text-amber-600",
  },
];

export default function DashboardQuickActions() {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Quick Actions
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              to={action.path}
              className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`rounded-lg p-3 ${action.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-gray-900">
                  {action.title}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
