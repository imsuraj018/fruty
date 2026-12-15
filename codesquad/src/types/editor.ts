
export type CodeLanguage = "cpp" | "python" | "java" | "javascript";

export interface LanguageOption {
  id: CodeLanguage;
  name: string;
  monacoLanguage: string;
  extension: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    id: "cpp",
    name: "C++17",
    monacoLanguage: "cpp",
    extension: "cpp",
  },
  {
    id: "python",
    name: "Python 3",
    monacoLanguage: "python",
    extension: "py",
  },
  {
    id: "java",
    name: "Java",
    monacoLanguage: "java",
    extension: "java",
  },
  {
    id: "javascript",
    name: "JavaScript",
    monacoLanguage: "javascript",
    extension: "js",
  },
];

export const DEFAULT_CODE: Record<CodeLanguage, string> = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    cout << "Hello, CodeSquad!" << endl;
    return 0;
}`,
  python: `def main():
    print("Hello, CodeSquad!")

if __name__ == "__main__":
    main()
`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodeSquad!");
    }
}`,
  javascript: `function main() {
    console.log("Hello, CodeSquad!");
}

main();`,
};
