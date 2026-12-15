
import type {
  CodeLanguage,
} from "../types/editor";

export interface CodeExecutionRequest {
  language: CodeLanguage;
  source_code: string;
  stdin: string;
  cpu_time_limit?: number;
  memory_limit?: number;
}

export interface CodeExecutionResult {
  token: string;
  status: {
    id?: number;
    description: string;
  } | null;
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  time: string | null;
  memory: number | null;
  message: string | null;
}

const API_BASE_URL =
  import.meta.env.VITE_EXECUTION_API_URL ||
  "http://127.0.0.1:8000";

export async function executeCode(
  request: CodeExecutionRequest,
): Promise<CodeExecutionResult> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/execution/run-and-wait`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Code execution failed.",
    );
  }

  return data as CodeExecutionResult;
}
