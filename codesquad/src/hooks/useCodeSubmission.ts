
import { useCallback, useState } from "react";
import type { CodeLanguage } from "../types/editor";
import { supabase } from "../lib/supabase";

const API_BASE_URL =
  import.meta.env.VITE_EXECUTION_API_URL ||
  "http://127.0.0.1:8000";

export interface CodeTestCaseResult {
  test_case_id: string;
  passed: boolean;
  status: string;
  is_hidden: boolean;
  actual_output: string | null;
  expected_output: string | null;
}

export interface CodeEvaluation {
  challenge_id: string;
  total_test_cases: number;
  passed_test_cases: number;
  failed_test_cases: number;
  earned_points: number;
  total_points: number;
  all_passed: boolean;
  results: CodeTestCaseResult[];
}

export interface CodeSubmissionResponse {
  submission_id: string;
  status: "accepted" | "rejected";
  evaluation: CodeEvaluation;
  submission: {
    id: string;
    challenge_id: string;
    user_id: string;
    language: CodeLanguage;
    status: string;
    earned_points: number;
    submitted_at: string;
  };
}

export interface CodeSubmissionRequest {
  challenge_id: string;
  language: CodeLanguage;
  source_code: string;
}

export function useCodeSubmission() {
  const [result, setResult] =
    useState<CodeSubmissionResponse | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const submitCode = useCallback(
    async (request: CodeSubmissionRequest) => {
      setIsSubmitting(true);
      setError(null);
      setResult(null);

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session?.access_token) {
          throw new Error("Please log in before submitting your solution.");
        }

        const response = await fetch(
          `${API_BASE_URL}/api/v1/submissions/evaluate`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify(request),
          }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          const detail = data?.detail;

          const message =
            typeof detail === "string"
              ? detail
              : Array.isArray(detail)
                ? detail.map((item: { msg?: string }) => item.msg).join(", ")
                : "Solution submission failed.";

          throw new Error(message);
        }

        const submissionResult =
          data as CodeSubmissionResponse;

        setResult(submissionResult);

        return submissionResult;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "An unexpected submission error occurred.";

        setError(message);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const resetSubmission = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    result,
    error,
    isSubmitting,
    submitCode,
    resetSubmission,
  };
}
