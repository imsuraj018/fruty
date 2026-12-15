
export type CodeSubmissionStatus =
  | "evaluating"
  | "accepted"
  | "rejected"
  | "compile_error"
  | "runtime_error"
  | "time_limit_exceeded"
  | "evaluation_error";

export interface TestCaseResult {
  test_case_id: string;
  passed: boolean;
  status: string;
  is_hidden: boolean;
  actual_output?: string | null;
  expected_output?: string | null;
}

export interface ChallengeEvaluation {
  challenge_id: string;
  total_test_cases: number;
  passed_test_cases: number;
  failed_test_cases: number;
  earned_points: number;
  total_points: number;
  all_passed: boolean;
  results: TestCaseResult[];
}

export interface SavedCodeSubmission {
  id: string;
  challenge_id: string;
  user_id: string;
  language: string;
  source_code: string;
  status: CodeSubmissionStatus;
  total_test_cases: number;
  passed_test_cases: number;
  earned_points: number;
  execution_time_seconds: number | null;
  memory_used_kb: number | null;
  error_message: string | null;
  submitted_at: string;
  evaluated_at: string | null;
}

export interface CodeSubmissionResponse {
  submission_id: string;
  status: CodeSubmissionStatus;
  evaluation: ChallengeEvaluation;
  submission: SavedCodeSubmission;
}

export interface SubmitCodeInput {
  challenge_id: string;
  language: "cpp" | "python" | "java" | "javascript";
  source_code: string;
}
