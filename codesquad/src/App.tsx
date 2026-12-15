
import { Link, Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

import DashboardPage from "./pages/dashboard/DashboardPage";
import ProfilePage from "./pages/profile/ProfilePage";

import TeamsPage from "./pages/teams/TeamsPage";
import TeamDetailsPage from "./pages/teams/TeamDetailsPage";

import ChallengesPage from "./pages/challenges/ChallengesPage";
import CreateChallengePage from "./pages/challenges/CreateChallengePage";
import ChallengeDetailsPage from "./pages/challenges/ChallengeDetailsPage";

import MySubmissionsPage from "./pages/submissions/MySubmissionsPage";
import CodeSubmissionHistoryPage from "./pages/submissions/CodeSubmissionHistoryPage";

import LeaderboardPage from "./pages/leaderboard/LeaderboardPage";
import ScoreHistoryPage from "./pages/leaderboard/ScoreHistoryPage";

import CompetitionsPage from "./pages/competitions/CompetitionsPage";
import CompetitionLeaderboardPage from "./pages/competitions/CompetitionLeaderboardPage";

import CodeWorkspacePage from "./pages/editor/CodeWorkspacePage";

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center dark:bg-gray-950">
      <h1 className="text-7xl font-bold text-indigo-600">404</h1>
      <h2 className="mt-4 text-2xl font-semibold text-gray-900 dark:text-white">
        Page not found
      </h2>
      <p className="mt-2 text-gray-500 dark:text-gray-400">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
      >
        Back to dashboard
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/teams" element={<TeamsPage />} />
          <Route path="/teams/:teamId" element={<TeamDetailsPage />} />

          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/challenges/create" element={<CreateChallengePage />} />
          <Route
            path="/challenges/:challengeId"
            element={<ChallengeDetailsPage />}
          />

          <Route
            path="/editor/:challengeId"
            element={<CodeWorkspacePage />}
          />

          <Route path="/submissions" element={<MySubmissionsPage />} />
          <Route
            path="/code-submission-history"
            element={<CodeSubmissionHistoryPage />}
          />

          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/score-history" element={<ScoreHistoryPage />} />

          <Route path="/competitions" element={<CompetitionsPage />} />
          <Route
            path="/competitions/:competitionId/leaderboard"
            element={<CompetitionLeaderboardPage />}
          />
        </Route>
      </Route>

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
