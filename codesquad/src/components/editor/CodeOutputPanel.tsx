
import { Terminal, CircleAlert, Clock } from "lucide-react";

export type ExecutionStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";

interface CodeOutputPanelProps {
  output: string;
  error: string;
  status: ExecutionStatus;
  executionTime?: number | null;
}

export default function CodeOutputPanel({
  output,
  error,
  status,
  executionTime,
}: CodeOutputPanelProps) {
  const statusLabel: Record<ExecutionStatus, string> = {
    idle: "Not executed",
    processing: "Processing...",
    success: "Execution completed",
    error: "Execution failed",
  };

  return (
    <section className="flex min-h-[220px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Terminal
            size={17}
            className="text-gray-500 dark:text-gray-400"
          />
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
            Output
          </h3>
        </div>

        <div className="flex items-center gap-3">
          {executionTime != null && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <Clock size={13} />
              {executionTime} ms
            </span>
          )}

          <span
            className={`rounded-full px-2 py-1 text-xs font-medium ${
              status === "success"
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : status === "error"
                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  : status === "processing"
                    ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            {statusLabel[status]}
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-3 p-4">
        {status === "idle" && !output && !error && (
          <p className="text-sm text-gray-400">
            Your program output will appear here after execution.
          </p>
        )}

        {status === "processing" && (
          <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Executing your code...
          </div>
        )}

        {output && (
          <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-6 text-gray-800 dark:text-gray-200">
            {output}
          </pre>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
            <CircleAlert size={17} className="mt-0.5 shrink-0" />
            <pre className="whitespace-pre-wrap break-words font-mono">
              {error}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
