
import { supabase } from "../lib/supabase";

import type {
  CodeSubmissionResponse,
  SubmitCodeInput,
} from "../types/submission";

const API_URL = (
  import.meta.env.VITE_EXECUTION_API_URL ||
  "http://127.0.0.1:8000"
).replace(/\/+$/, "");

export async function submitCode(
  input: SubmitCodeInput
): Promise<CodeSubmissionResponse> {
  if (!input.challenge_id) {
    throw new Error("Challenge ID is missing.");
  }

  if (!input.source_code.trim()) {
    throw new Error("Write some code before submitting.");
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session?.access_token) {
    throw new Error("Please log in before submitting code.");
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_URL}/api/v1/submissions/evaluate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          challenge_id: input.challenge_id,
          language: input.language,
          source_code: input.source_code,
        }),
      }
    );
  } catch {
    throw new Error(
      "Unable to connect to the CodeSquad execution server."
    );
  }

  const responseData = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof responseData?.detail === "string"
        ? responseData.detail
        : `Submission failed with status ${response.status}.`;

    throw new Error(message);
  }

  return responseData as CodeSubmissionResponse;
}
