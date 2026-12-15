
import { supabase } from "./supabase";

export interface LeaderboardActivityRecord {
  id: string;
  username: string;
  challengeTitle: string;
  points: number;
  createdAt: string;
}

interface ScoreEventRecord {
  id: string;
  user_id: string;
  challenge_id: string;
  awarded_points: number;
  created_at: string;
}

interface ProfileRecord {
  id: string;
  username: string | null;
  full_name: string | null;
}

interface ChallengeRecord {
  id: string;
  title: string;
}

export async function getRecentLeaderboardActivity(
  limit = 8
): Promise<LeaderboardActivityRecord[]> {
  const { data: scoreData, error: scoreError } = await supabase
    .from("score_events")
    .select("id, user_id, challenge_id, awarded_points, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (scoreError) {
    throw new Error(scoreError.message);
  }

  const scoreEvents = (scoreData ?? []) as ScoreEventRecord[];

  if (scoreEvents.length === 0) {
    return [];
  }

  const userIds = [...new Set(scoreEvents.map((event) => event.user_id))];
  const challengeIds = [
    ...new Set(scoreEvents.map((event) => event.challenge_id)),
  ];

  const [profileResult, challengeResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, full_name")
      .in("id", userIds),

    supabase
      .from("challenges")
      .select("id, title")
      .in("id", challengeIds),
  ]);

  if (profileResult.error) {
    throw new Error(profileResult.error.message);
  }

  if (challengeResult.error) {
    throw new Error(challengeResult.error.message);
  }

  const profiles = (profileResult.data ?? []) as ProfileRecord[];
  const challenges = (challengeResult.data ?? []) as ChallengeRecord[];

  const profileMap = new Map(profiles.map((profile) => [profile.id, profile]));
  const challengeMap = new Map(
    challenges.map((challenge) => [challenge.id, challenge])
  );

  return scoreEvents.map((event) => {
    const profile = profileMap.get(event.user_id);
    const challenge = challengeMap.get(event.challenge_id);

    return {
      id: event.id,
      username:
        profile?.full_name || profile?.username || "Unknown User",
      challengeTitle: challenge?.title || "Unknown Challenge",
      points: event.awarded_points,
      createdAt: event.created_at,
    };
  });
}
