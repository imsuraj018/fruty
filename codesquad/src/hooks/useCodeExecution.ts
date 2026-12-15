
import { useCallback, useState } from "react";

import {
  executeCode,
} from "../services/executionService";

import type {
  CodeExecutionRequest,
  CodeExecutionResult,
} from "../services/executionService";

export function useCodeExecution() {
  const [result, setResult] =
    useState<CodeExecutionResult | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [isRunning, setIsRunning] =
    useState(false);

  const runCode = useCallback(
    async (request: CodeExecutionRequest) => {
      setIsRunning(true);
      setError(null);
      setResult(null);

      try {
        const response = await executeCode(request);

        setResult(response);

        return response;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "An unexpected code execution error occurred.";

        setError(message);

        throw err;
      } finally {
        setIsRunning(false);
      }
    },
    []
  );

  const resetExecution = useCallback(() => {
    setResult(null);
    setError(null);
    setIsRunning(false);
  }, []);

  return {
    result,
    error,
    isRunning,
    runCode,
    resetExecution,
  };
}
