
import { supabase } from "./supabase";

export interface WeeklyActivity {
  day: string;
  submissions: number;
  accepted: number;
}

interface SubmissionRow {
  submitted_at: string;
  status: string;
}

export async function getWeeklyActivity(
  userId: string
): Promise<WeeklyActivity[]> {
  const today = new Date();
  const startDate = new Date(today);

  startDate.setDate(today.getDate() - 6);
  startDate.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("submissions")
    .select("submitted_at, status")
    .eq("user_id", userId)
    .gte("submitted_at", startDate.toISOString())
    .order("submitted_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const submissions = (data ?? []) as SubmissionRow[];

  const weeklyData: WeeklyActivity[] = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    const dateKey = date.toLocaleDateString("en-CA");

    const daySubmissions = submissions.filter((submission) => {
      const submissionDate = new Date(
        submission.submitted_at
      ).toLocaleDateString("en-CA");

      return submissionDate === dateKey;
    });

    weeklyData.push({
      day: date.toLocaleDateString("en-US", {
        weekday: "short",
      }),
      submissions: daySubmissions.length,
      accepted: daySubmissions.filter(
        (submission) => submission.status === "accepted"
      ).length,
    });
  }

  return weeklyData;
}
