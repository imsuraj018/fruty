
import { Trash2 } from "lucide-react";

interface CodeInputPanelProps {
  value: string;
  onChange: (value: string) => void;
}

export default function CodeInputPanel({
  value,
  onChange,
}: CodeInputPanelProps) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
        <div>
          <h3 className="text-sm font-semibold text-gray-800 dark:text-white">
            Custom Input
          </h3>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Provide standard input for your program.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange("")}
          disabled={!value}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-gray-800"
        >
          <Trash2 size={14} />
          Clear
        </button>
      </div>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={"Enter your input here...\nExample:\n5\n1 2 3 4 5"}
        spellCheck={false}
        className="min-h-[150px] flex-1 resize-y bg-transparent p-4 font-mono text-sm leading-6 text-gray-800 outline-none placeholder:text-gray-400 dark:text-gray-200"
      />
    </section>
  );
}
