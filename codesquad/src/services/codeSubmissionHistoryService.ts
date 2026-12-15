
import { supabase } from "../lib/supabase";

const API_BASE_URL =
  import.meta.env.VITE_EXECUTION_API_URL || "http://127.0.0.1:8000";

export interface CodeSubmission {
  id: string;
  challenge_id: string;
  user_id: string;
  language: string;
  status: string;
  total_test_cases: number | null;
  passed_test_cases: number | null;
  earned_points: number | null;
  execution_time_seconds: number | null;
  memory_used_kb: number | null;
  error_message: string | null;
  submitted_at: string;
  evaluated_at: string | null;
}

export interface CodeSubmissionDetails extends CodeSubmission {
  source_code: string;
}

export interface SubmissionHistoryResponse {
  items: CodeSubmission[];
  limit: number;
  offset: number;
  count: number;
}

async function getAuthHeaders() {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session?.access_token) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${data.session.access_token}`,
  };
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to retrieve code submissions."
    );
  }

  return data as T;
}

export async function getCodeSubmissionHistory(
  limit = 20,
  offset = 0,
  challengeId?: string
): Promise<SubmissionHistoryResponse> {
  const headers = await getAuthHeaders();

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  if (challengeId?.trim()) {
    params.set("challenge_id", challengeId.trim());
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/submissions/history?${params.toString()}`,
    {
      method: "GET",
      headers,
    }
  );

  return handleResponse<SubmissionHistoryResponse>(response);
}

export async function getCodeSubmissionDetails(
  submissionId: string
): Promise<CodeSubmissionDetails> {
  const headers = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE_URL}/api/v1/submissions/${encodeURIComponent(submissionId)}`,
    {
      method: "GET",
      headers,
    }
  );

  return handleResponse<CodeSubmissionDetails>(response);
}
