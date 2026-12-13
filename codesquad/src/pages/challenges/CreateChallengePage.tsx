
import { useState, type FormEvent } from 'react'
import { ArrowLeft, Save, RefreshCw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  createChallenge,
  type ChallengeDifficulty,
  type CreateChallengeInput,
} from '../../lib/challengeService'

const initialForm = {
  title: '',
  description: '',
  difficulty: 'Easy' as ChallengeDifficulty,
  category: '',
  problem_url: '',
  points: '10',
  start_at: '',
  end_at: '',
}

export default function CreateChallengePage() {
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function updateField(
    field: keyof typeof initialForm,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const title = form.title.trim()
    const category = form.category.trim()
    const problemUrl = form.problem_url.trim()
    const points = Number(form.points)

    if (!title || !category || !problemUrl) {
      setError('Please complete all required fields.')
      return
    }

    let parsedUrl: URL

    try {
      parsedUrl = new URL(problemUrl)
    } catch {
      setError('Enter a valid problem URL.')
      return
    }

    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      setError('The problem URL must use HTTP or HTTPS.')
      return
    }

    if (!Number.isInteger(points) || points < 1 || points > 10000) {
      setError('Points must be a whole number between 1 and 10,000.')
      return
    }

    const startDate = form.start_at
      ? new Date(form.start_at)
      : null

    const endDate = form.end_at
      ? new Date(form.end_at)
      : null

    if (
      startDate &&
      endDate &&
      endDate.getTime() <= startDate.getTime()
    ) {
      setError('The end date must be later than the start date.')
      return
    }

    const payload: CreateChallengeInput = {
      title,
      description: form.description.trim(),
      difficulty: form.difficulty,
      category,
      problem_url: parsedUrl.toString(),
      points,
      start_at: startDate?.toISOString() ?? null,
      end_at: endDate?.toISOString() ?? null,
    }

    try {
      setSaving(true)

      await createChallenge(payload)

      navigate('/challenges', {
        replace: true,
        state: { message: 'Challenge created successfully.' },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create the challenge.'
      )
    } finally {
      setSaving(false)
    }
  }

  const fieldClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-indigo-950'

  const labelClass =
    'text-sm font-semibold text-slate-700 dark:text-slate-200'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate('/challenges')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft size={17} />
        Back to challenges
      </button>

      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Create a challenge
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Add a coding problem for the CodeSquad community.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div>
          <label className={labelClass} htmlFor="title">
            Challenge title *
          </label>
          <input
            id="title"
            required
            maxLength={150}
            value={form.title}
            onChange={(event) =>
              updateField('title', event.target.value)
            }
            placeholder="e.g. Two Sum"
            className={fieldClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            placeholder="Describe the problem or add instructions..."
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="difficulty">
              Difficulty *
            </label>
            <select
              id="difficulty"
              value={form.difficulty}
              onChange={(event) =>
                updateField('difficulty', event.target.value)
              }
              className={fieldClass}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="category">
              Category *
            </label>
            <input
              id="category"
              required
              maxLength={80}
              value={form.category}
              onChange={(event) =>
                updateField('category', event.target.value)
              }
              placeholder="e.g. Arrays"
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass} htmlFor="problem_url">
            Problem URL *
          </label>
          <input
            id="problem_url"
            type="url"
            required
            value={form.problem_url}
            onChange={(event) =>
              updateField('problem_url', event.target.value)
            }
            placeholder="https://leetcode.com/problems/two-sum/"
            className={fieldClass}
          />
          <p className="mt-2 text-xs text-slate-400">
            Paste the public problem link. CodeSquad does not automatically
            verify LeetCode submissions at this stage.
          </p>
        </div>

        <div>
          <label className={labelClass} htmlFor="points">
            Points *
          </label>
          <input
            id="points"
            type="number"
            min="1"
            max="10000"
            step="1"
            required
            value={form.points}
            onChange={(event) =>
              updateField('points', event.target.value)
            }
            className={fieldClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="start_at">
              Start date (optional)
            </label>
            <input
              id="start_at"
              type="datetime-local"
              value={form.start_at}
              onChange={(event) =>
                updateField('start_at', event.target.value)
              }
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="end_at">
              End date (optional)
            </label>
            <input
              id="end_at"
              type="datetime-local"
              value={form.end_at}
              onChange={(event) =>
                updateField('end_at', event.target.value)
              }
              className={fieldClass}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/challenges')}
            disabled={saving}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? 'Publishing...' : 'Publish challenge'}
          </button>
        </div>
      </form>
    </div>
  )
}
