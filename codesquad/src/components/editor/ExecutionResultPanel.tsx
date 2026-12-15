
import {
  CheckCircle2,
  XCircle,
  Clock,
  MemoryStick,
  Terminal,
  LoaderCircle,
} from "lucide-react";

import type {
  CodeExecutionResult,
} from "../../services/executionService";

interface ExecutionResultPanelProps {
  result: CodeExecutionResult | null;
  error: string | null;
  isRunning: boolean;
}

export default function ExecutionResultPanel({
  result,
  error,
  isRunning,
}: ExecutionResultPanelProps) {
  const status = result?.status?.description ?? "";

  const isAccepted = status === "Accepted";

  const isPending =
    status === "In Queue" || status === "Processing";

  const output =
    result?.compile_output ||
    result?.stderr ||
    result?.stdout ||
    result?.message ||
    "Program executed without producing output.";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-slate-400" />

          <h3 className="text-sm font-semibold text-white">
            Execution Results
          </h3>
        </div>

        {isRunning ? (
          <span className="flex items-center gap-2 text-xs text-amber-400">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Running
          </span>
        ) : result?.status ? (
          <span
            className={`flex items-center gap-1 text-xs font-medium ${
              isAccepted
                ? "text-emerald-400"
                : isPending
                  ? "text-amber-400"
                  : "text-red-400"
            }`}
          >
            {isAccepted ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}

            {status}
          </span>
        ) : null}
      </div>

      <div className="min-h-32 p-4">
        {isRunning && (
          <p className="text-sm text-amber-400">
            Sending code to Judge0...
          </p>
        )}

        {!isRunning && error && (
          <pre className="whitespace-pre-wrap text-sm text-red-400">
            {error}
          </pre>
        )}

        {!isRunning && !error && (
          <pre className="whitespace-pre-wrap font-mono text-sm text-slate-200">
            {result ? output : "Run your code to see output here."}
          </pre>
        )}
      </div>

      {result && !isRunning && (
        <div className="flex flex-wrap gap-5 border-t border-slate-700 px-4 py-3 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {result.time ?? "N/A"} sec
          </span>

          <span className="flex items-center gap-1">
            <MemoryStick className="h-3.5 w-3.5" />
            {result.memory != null
              ? `${result.memory} KB`
              : "N/A"}
          </span>
        </div>
      )}
    </div>
  );
}
