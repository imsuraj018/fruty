
import { Play, LoaderCircle } from "lucide-react";

interface ExecutionToolbarProps {
  onRun: () => void;
  isRunning: boolean;
  disabled?: boolean;
}

export default function ExecutionToolbar({
  onRun,
  isRunning,
  disabled = false,
}: ExecutionToolbarProps) {
  return (
    <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900 px-4 py-3">
      <div>
        <h3 className="text-sm font-semibold text-white">
          Code Execution
        </h3>
        <p className="text-xs text-slate-400">
          Powered by Judge0
        </p>
      </div>

      <button
        type="button"
        onClick={onRun}
        disabled={disabled || isRunning}
        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isRunning ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Running...
          </>
        ) : (
          <>
            <Play className="h-4 w-4" />
            Run Code
          </>
        )}
      </button>
    </div>
  );
}
