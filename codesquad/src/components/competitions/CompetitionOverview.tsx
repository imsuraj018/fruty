
interface CompetitionOverviewProps {
  registeredTeams: number;
  maxTeams: number;
}

export default function CompetitionOverview({
  registeredTeams,
  maxTeams,
}: CompetitionOverviewProps) {
  const capacity = maxTeams > 0
    ? Math.min((registeredTeams / maxTeams) * 100, 100)
    : 0;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Registration Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Teams registered for this competition
          </p>
        </div>

        <div className="text-right">
          <p className="text-2xl font-bold text-indigo-600">
            {registeredTeams}
            <span className="text-base font-medium text-gray-400">
              {" "}/ {maxTeams}
            </span>
          </p>
          <p className="text-xs text-gray-500">Registered teams</p>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${capacity}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-gray-500">
        {Math.max(maxTeams - registeredTeams, 0)} team slots remaining
      </p>
    </section>
  );
}
