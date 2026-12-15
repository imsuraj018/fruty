
import Editor from "@monaco-editor/react";
import type { CodeLanguage } from "../../types/editor";

interface CodeEditorProps {
  language: CodeLanguage;
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
}

export default function CodeEditor({
  language,
  value,
  onChange,
  height = "520px",
  readOnly = false,
}: CodeEditorProps) {
  const handleEditorChange = (newValue: string | undefined) => {
    onChange(newValue ?? "");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-700 bg-[#1e1e1e]">
      <Editor
        height={height}
        language={language}
        value={value}
        theme="vs-dark"
        onChange={handleEditorChange}
        loading={
          <div className="flex h-[520px] items-center justify-center bg-[#1e1e1e] text-sm text-gray-400">
            Loading CodeSquad Editor...
          </div>
        }
        options={{
          readOnly,
          automaticLayout: true,
          minimap: {
            enabled: true,
          },
          fontSize: 14,
          fontFamily: "Consolas, 'Courier New', monospace",
          lineNumbers: "on",
          roundedSelection: true,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 4,
          insertSpaces: true,
          autoClosingBrackets: "always",
          autoClosingQuotes: "always",
          formatOnPaste: true,
          formatOnType: true,
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          padding: {
            top: 16,
            bottom: 16,
          },
        }}
      />
    </div>
  );
}
