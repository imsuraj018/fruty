
import { supabase } from "./supabase";

export interface LeaderboardEntry {
  userId: string;
  username: string;
  fullName: string | null;
  avatarUrl: string | null;
  totalPoints: number;
  acceptedSubmissions: number;
  rank: number;
}

interface ScoreEventRow {
  user_id: string;
  awarded_points: number;
}

interface ProfileRow {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

export async function getGlobalLeaderboard(
  limit = 100
): Promise<LeaderboardEntry[]> {
  const { data: scoreEvents, error: scoreError } = await supabase
    .from("score_events")
    .select("user_id, awarded_points");

  if (scoreError) {
    throw new Error(`Unable to load leaderboard scores: ${scoreError.message}`);
  }

  const totals = new Map<
    string,
    { totalPoints: number; acceptedSubmissions: number }
  >();

  (scoreEvents as ScoreEventRow[] | null)?.forEach((event) => {
    const current = totals.get(event.user_id) ?? {
      totalPoints: 0,
      acceptedSubmissions: 0,
    };

    current.totalPoints += Number(event.awarded_points) || 0;
    current.acceptedSubmissions += 1;

    totals.set(event.user_id, current);
  });

  const userIds = Array.from(totals.keys());

  if (userIds.length === 0) {
    return [];
  }

  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, username, full_name, avatar_url")
    .in("id", userIds);

  if (profileError) {
    throw new Error(`Unable to load leaderboard profiles: ${profileError.message}`);
  }

  const profileMap = new Map(
    (profiles as ProfileRow[] | null)?.map((profile) => [
      profile.id,
      profile,
    ]) ?? []
  );

  const entries = userIds
    .map((userId) => {
      const profile = profileMap.get(userId);
      const score = totals.get(userId);

      if (!profile || !score) {
        return null;
      }

      return {
        userId,
        username: profile.username,
        fullName: profile.full_name,
        avatarUrl: profile.avatar_url,
        totalPoints: score.totalPoints,
        acceptedSubmissions: score.acceptedSubmissions,
        rank: 0,
      };
    })
    .filter((entry): entry is LeaderboardEntry => entry !== null)
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) {
        return b.totalPoints - a.totalPoints;
      }

      return b.acceptedSubmissions - a.acceptedSubmissions;
    });

  return entries.slice(0, limit).map((entry, index) => ({
    ...entry,
    rank: index + 1,
  }));
}
