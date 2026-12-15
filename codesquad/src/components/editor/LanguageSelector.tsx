
import {
  SUPPORTED_LANGUAGES,
  type CodeLanguage,
} from "../../types/editor";

interface LanguageSelectorProps {
  language: CodeLanguage;
  onChange: (language: CodeLanguage) => void;
  disabled?: boolean;
}

export default function LanguageSelector({
  language,
  onChange,
  disabled = false,
}: LanguageSelectorProps) {
  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor="code-language"
        className="text-sm font-medium text-gray-600 dark:text-gray-300"
      >
        Language
      </label>

      <select
        id="code-language"
        value={language}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value as CodeLanguage)
        }
        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
      >
        {SUPPORTED_LANGUAGES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}
