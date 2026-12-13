
import {
  Code2,
  Trophy,
  Users,
  Target,
  Flame,
  ArrowUpRight,
  Clock,
  CalendarDays,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

const weeklyActivity = [
  { day: 'Mon', solved: 3 },
  { day: 'Tue', solved: 5 },
  { day: 'Wed', solved: 2 },
  { day: 'Thu', solved: 7 },
  { day: 'Fri', solved: 4 },
  { day: 'Sat', solved: 8 },
  { day: 'Sun', solved: 6 },
]

const challenges = [
  {
    title: 'Array Master Challenge',
    category: 'Arrays',
    difficulty: 'Easy',
    participants: 124,
    deadline: '2 days left',
    color: 'green',
  },
  {
    title: 'Dynamic Programming Sprint',
    category: 'Dynamic Programming',
    difficulty: 'Hard',
    participants: 86,
    deadline: '4 days left',
    color: 'red',
  },
  {
    title: 'String Algorithms Battle',
    category: 'Strings',
    difficulty: 'Medium',
    participants: 102,
    deadline: '5 days left',
    color: 'yellow',
  },
]

const leaderboard = [
  { rank: 1, name: 'Alex Morgan', username: '@alexm', points: 2450 },
  { rank: 2, name: 'Sarah Chen', username: '@sarahc', points: 2180 },
  { rank: 3, name: 'David Kim', username: '@davidk', points: 1960 },
  { rank: 4, name: 'Jordan Lee', username: '@jordanl', points: 1840 },
]

const activities = [
  {
    title: 'New challenge available',
    description: 'Array Master Challenge is now open.',
    time: '20 minutes ago',
    icon: Code2,
  },
  {
    title: 'Leaderboard updated',
    description: 'Sarah Chen moved up to second place.',
    time: '2 hours ago',
    icon: Trophy,
  },
  {
    title: 'Team activity',
    description: 'Your team completed 12 problems this week.',
    time: 'Yesterday',
    icon: Users,
  },
]

const statCards = [
  {
    title: 'Problems Solved',
    value: '128',
    change: '+12 this week',
    icon: Code2,
    iconStyle: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
  },
  {
    title: 'Global Rank',
    value: '#42',
    change: 'Top 10%',
    icon: Trophy,
    iconStyle: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  },
  {
    title: 'Active Teams',
    value: '4',
    change: '2 challenges active',
    icon: Users,
    iconStyle: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  {
    title: 'Current Streak',
    value: '7 Days',
    change: 'Keep it going!',
    icon: Flame,
    iconStyle: 'bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  },
]

function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Sunday, December 13, 2026
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Track your progress, practice DSA, and compete with your squad.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <CalendarDays size={18} className="text-indigo-500" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Weekly Overview
          </span>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {stat.title}
                </p>

                <div className={`rounded-xl p-2.5 ${stat.iconStyle}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {stat.change}
              </p>
            </div>
          )
        })}
      </section>

      {/* Activity and Performance */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Coding Activity
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Problems solved over the last seven days
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              <TrendingUp size={17} />
              35 Problems
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity}>
                <defs>
                  <linearGradient
                    id="activityGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#6366f1"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="#6366f1"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#94a3b8"
                  opacity={0.2}
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                />

                <Tooltip />

                <Area
                  type="monotone"
                  dataKey="solved"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fill="url(#activityGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Goal */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Target size={20} className="text-indigo-500" />
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Weekly Goal
            </h2>
          </div>

          <p className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">
            35<span className="text-xl text-slate-400">/50</span>
          </p>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Problems solved this week
          </p>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{ width: '70%' }}
            />
          </div>

          <p className="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            70% completed
          </p>

          <div className="mt-8 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-500/10">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
              <Flame size={18} />
              <span className="text-sm font-semibold">
                Great progress!
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Solve 15 more problems to achieve your weekly target.
            </p>
          </div>
        </div>
      </section>

      {/* Challenges and Leaderboard */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Challenges */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Active Challenges
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Put your coding skills to the test
              </p>
            </div>

            <ArrowUpRight size={20} className="text-slate-400" />
          </div>

          <div className="space-y-4">
            {challenges.map((challenge) => (
              <div
                key={challenge.title}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-500/50"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {challenge.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {challenge.category}
                    </p>
                  </div>

                  <span
                    className={`
                      w-fit rounded-full px-3 py-1 text-xs font-semibold
                      ${
                        challenge.color === 'green'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : challenge.color === 'red'
                            ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                      }
                    `}
                  >
                    {challenge.difficulty}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Users size={15} />
                    {challenge.participants} participants
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Clock size={15} />
                    {challenge.deadline}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Top Performers
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Global leaderboard
              </p>
            </div>

            <Trophy size={20} className="text-amber-500" />
          </div>

          <div className="space-y-5">
            {leaderboard.map((person) => (
              <div
                key={person.rank}
                className="flex items-center gap-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {person.rank}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">
                    {person.name}
                  </p>

                  <p className="text-xs text-slate-400">
                    {person.username}
                  </p>
                </div>

                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                  {person.points.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/70">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your current rank
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              #42
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6">
          <h2 className="font-semibold text-slate-900 dark:text-white">
            Recent Activity
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Latest updates from your CodeSquad workspace
          </p>
        </div>

        <div className="space-y-5">
          {activities.map((activity) => {
            const Icon = activity.icon

            return (
              <div
                key={activity.title}
                className="flex items-start gap-3"
              >
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    {activity.title}
                  </p>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {activity.description}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {activity.time}
                  </p>
                </div>

                <CheckCircle2
                  size={17}
                  className="shrink-0 text-emerald-500"
                />
              </div>
            )
          })}
        </div>
      </section>

    </div>
  )
}

export default DashboardPage
