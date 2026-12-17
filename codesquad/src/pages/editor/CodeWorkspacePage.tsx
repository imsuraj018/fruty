
import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  Code2,
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import CodeEditor from '../../components/editor/CodeEditor'
import LanguageSelector from '../../components/editor/LanguageSelector'
import CodeInputPanel from '../../components/editor/CodeInputPanel'
import ExecutionToolbar from '../../components/editor/ExecutionToolbar'
import ExecutionResultPanel from '../../components/editor/ExecutionResultPanel'
import ChallengeProblemPanel from '../../components/editor/ChallengeProblemPanel'

import { DEFAULT_CODE } from '../../types/editor'
import type { CodeLanguage } from '../../types/editor'

import { useCodeExecution } from '../../hooks/useCodeExecution'
import { useCodeSubmission } from '../../hooks/useCodeSubmission'
import { useChallengeWorkspace } from '../../hooks/useChallengeWorkspace'

export default function CodeWorkspacePage() {
  const { challengeId } = useParams<{ challengeId: string }>()

  const {
    challenge,
    loading: challengeLoading,
    error: challengeError,
  } = useChallengeWorkspace(challengeId)

  const [language, setLanguage] = useState<CodeLanguage>('cpp')
  const [code, setCode] = useState<string>(DEFAULT_CODE.cpp)
  const [customInput, setCustomInput] = useState('')

  const {
    result,
    error,
    isRunning,
    runCode,
    resetExecution,
  } = useCodeExecution()

  const {
    result: submissionResult,
    error: submissionError,
    isSubmitting,
    submitCode,
    resetSubmission,
  } = useCodeSubmission()

  const isBusy = isRunning || isSubmitting

  // Load the selected challenge's C++ starter code when it arrives.
  useEffect(() => {
    if (!challenge) return

    setLanguage('cpp')
    setCode(
      challenge.starter_code?.cpp?.trim() || DEFAULT_CODE.cpp
    )
  }, [challenge])

  const getStarterCode = (selectedLanguage: CodeLanguage) => {
    return (
      challenge?.starter_code?.[selectedLanguage]?.trim() ||
      DEFAULT_CODE[selectedLanguage]
    )
  }

  const handleLanguageChange = (newLanguage: CodeLanguage) => {
    setLanguage(newLanguage)
    setCode(getStarterCode(newLanguage))
    resetExecution()
    resetSubmission()
  }

  const handleRunCode = async () => {
    try {
      await runCode({
        language,
        source_code: code,
        stdin: customInput,
        cpu_time_limit: 2,
        memory_limit: 128000,
      })
    } catch {
      // Execution errors are displayed by the execution panel.
    }
  }

  const handleSubmitCode = async () => {
    if (!challengeId || !code.trim() || !challenge) return

    resetExecution()

    try {
      await submitCode({
        challenge_id: challengeId,
        language,
        source_code: code,
      })
    } catch {
      // Submission errors are displayed below the button.
    }
  }

  if (challengeLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-400">
        <Loader2 size={22} className="animate-spin" />
        Loading challenge workspace...
      </div>
    )
  }

  if (!challenge) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 p-6">
        <div className="rounded-xl border border-red-800 bg-red-950/30 p-5 text-sm text-red-300">
          {challengeError || 'Unable to find this challenge.'}
        </div>

        <Link
          to="/challenges"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-500 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to Challenges
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 text-white md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="h-6 w-6 text-emerald-400" />

              <h1 className="text-2xl font-bold">
                Code Workspace
              </h1>
            </div>

            <p className="mt-1 text-sm text-slate-400">
              Solve the challenge using the built-in editor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/challenges/${challenge.id}`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              <ArrowLeft size={15} />
              Challenge Details
            </Link>

            <LanguageSelector
              language={language}
              onChange={handleLanguageChange}
              disabled={isBusy}
            />
          </div>
        </div>

        <ChallengeProblemPanel challenge={challenge} />

        <div className="overflow-hidden rounded-xl border border-slate-700">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3">
            <span className="text-sm font-medium text-slate-300">
              Source Code
            </span>

            <span className="text-xs text-slate-500">
              {language.toUpperCase()}
            </span>
          </div>

          <CodeEditor
            language={language}
            value={code}
            onChange={(value) => {
              setCode(value)
              resetExecution()
              resetSubmission()
            }}
            height="450px"
            readOnly={isBusy}
          />
        </div>

        <CodeInputPanel
          value={customInput}
          onChange={setCustomInput}
        />

        <ExecutionToolbar
          onRun={handleRunCode}
          isRunning={isRunning}
          disabled={!code.trim() || isBusy}
        />

        <ExecutionResultPanel
          result={result}
          error={error}
          isRunning={isRunning}
        />

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-white">
                Submit Solution
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Evaluate your code against the challenge's official test cases.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSubmitCode}
              disabled={!challengeId || !code.trim() || isBusy}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Evaluating...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Submit Solution
                </>
              )}
            </button>
          </div>

          {submissionError && (
            <div className="mt-4 rounded-lg border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">
              {submissionError}
            </div>
          )}
        </div>

        {submissionResult && (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {submissionResult.status === 'accepted' ? (
                  <CheckCircle2 className="text-emerald-400" size={23} />
                ) : (
                  <XCircle className="text-red-400" size={23} />
                )}

                <h2 className="text-lg font-semibold">
                  {submissionResult.status === 'accepted'
                    ? 'All Test Cases Passed'
                    : 'Submission Rejected'}
                </h2>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  submissionResult.status === 'accepted'
                    ? 'bg-emerald-950 text-emerald-300'
                    : 'bg-red-950 text-red-300'
                }`}
              >
                {submissionResult.status.toUpperCase()}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                {
                  label: 'Total Tests',
                  value: submissionResult.evaluation.total_test_cases,
                },
                {
                  label: 'Passed',
                  value: submissionResult.evaluation.passed_test_cases,
                },
                {
                  label: 'Failed',
                  value: submissionResult.evaluation.failed_test_cases,
                },
                {
                  label: 'Points',
                  value: `${submissionResult.evaluation.earned_points} / ${submissionResult.evaluation.total_points}`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg bg-slate-800 p-4"
                >
                  <p className="text-xs text-slate-400">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-xl font-bold text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="mb-3 font-semibold text-slate-200">
                Test Case Results
              </h3>

              <div className="space-y-2">
                {submissionResult.evaluation.results.map(
                  (testCase, index) => (
                    <div
                      key={testCase.test_case_id}
                      className="rounded-lg border border-slate-700 bg-slate-800 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          {testCase.passed ? (
                            <CheckCircle2 size={17} className="text-emerald-400" />
                          ) : (
                            <XCircle size={17} className="text-red-400" />
                          )}

                          <span className="text-sm font-medium">
                            Test Case {index + 1}
                          </span>

                          {testCase.is_hidden && (
                            <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
                              Hidden
                            </span>
                          )}
                        </div>

                        <span
                          className={`text-xs font-semibold ${
                            testCase.passed
                              ? 'text-emerald-400'
                              : 'text-red-400'
                          }`}
                        >
                          {testCase.status}
                        </span>
                      </div>

                      {!testCase.is_hidden && (
                        <div className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                          <div>
                            <p className="mb-1 text-slate-400">
                              Expected Output
                            </p>

                            <pre className="overflow-x-auto rounded bg-slate-950 p-2 text-slate-200">
                              {testCase.expected_output ?? 'Not available'}
                            </pre>
                          </div>

                          <div>
                            <p className="mb-1 text-slate-400">
                              Actual Output
                            </p>

                            <pre className="overflow-x-auto rounded bg-slate-950 p-2 text-slate-200">
                              {testCase.actual_output ?? 'Not available'}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>

            <p className="mt-4 break-all text-xs text-slate-500">
              Submission ID: {submissionResult.submission_id}
            </p>
          </div>
        )}

        <div className="flex items-start gap-3 rounded-xl border border-emerald-900/50 bg-emerald-950/20 p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />

          <div>
            <h3 className="text-sm font-semibold text-emerald-300">
              Isolated Code Execution
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Your code is executed through the Judge0 environment.
              Official submissions are evaluated against backend-managed
              test cases. Hidden test-case details are not exposed.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
