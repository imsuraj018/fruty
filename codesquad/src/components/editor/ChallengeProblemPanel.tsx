
import {
  BookOpen,
  Lightbulb,
  ListChecks,
  Tag,
} from 'lucide-react'

import type { Challenge } from '../../lib/challengeService'

interface ChallengeProblemPanelProps {
  challenge: Challenge
}

export default function ChallengeProblemPanel({
  challenge,
}: ChallengeProblemPanelProps) {
  const examples = challenge.examples ?? []
  const tags = challenge.tags ?? []

  return (
    <section className="space-y-5 rounded-xl border border-slate-700 bg-slate-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="text-emerald-400" size={21} />
          <h2 className="text-lg font-bold text-white">
            Problem Description
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-300">
            {challenge.difficulty}
          </span>

          <span className="rounded-full bg-indigo-950 px-3 py-1 text-xs font-semibold text-indigo-300">
            {challenge.points} points
          </span>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-bold text-white">
          {challenge.title}
        </h3>

        <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">
          {challenge.description || 'No problem description has been added yet.'}
        </p>
      </div>

      {challenge.concept && (
        <div className="rounded-lg border border-indigo-900/60 bg-indigo-950/30 p-4">
          <div className="mb-2 flex items-center gap-2 text-indigo-300">
            <Lightbulb size={17} />
            <h4 className="text-sm font-semibold">Concept</h4>
          </div>

          <p className="whitespace-pre-wrap text-sm text-slate-300">
            {challenge.concept}
          </p>
        </div>
      )}

      {(challenge.input_format || challenge.output_format) && (
        <div className="grid gap-4 md:grid-cols-2">
          {challenge.input_format && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-200">
                Input Format
              </h4>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-400">
                {challenge.input_format}
              </p>
            </div>
          )}

          {challenge.output_format && (
            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-200">
                Output Format
              </h4>

              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-400">
                {challenge.output_format}
              </p>
            </div>
          )}
        </div>
      )}

      {challenge.constraints_text && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ListChecks size={17} className="text-amber-400" />
            <h4 className="text-sm font-semibold text-slate-200">
              Constraints
            </h4>
          </div>

          <pre className="whitespace-pre-wrap rounded-lg bg-slate-950 p-4 text-sm leading-6 text-slate-300">
            {challenge.constraints_text}
          </pre>
        </div>
      )}

      {examples.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-200">
            Examples
          </h4>

          <div className="space-y-3">
            {examples.map((example, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-700 bg-slate-950 p-4"
              >
                <h5 className="mb-3 text-sm font-semibold text-slate-300">
                  Example {index + 1}
                </h5>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-500">
                      Input
                    </p>

                    <pre className="overflow-x-auto whitespace-pre-wrap rounded bg-slate-900 p-3 text-sm text-slate-200">
                      {example.input}
                    </pre>
                  </div>

                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-500">
                      Output
                    </p>

                    <pre className="overflow-x-auto whitespace-pre-wrap rounded bg-slate-900 p-3 text-sm text-emerald-300">
                      {example.output}
                    </pre>
                  </div>
                </div>

                {example.explanation && (
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                    Explanation: {example.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4">
          <Tag size={16} className="text-slate-500" />

          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
