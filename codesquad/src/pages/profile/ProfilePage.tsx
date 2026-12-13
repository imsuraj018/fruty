
import { useEffect, useState, type FormEvent } from 'react'
import {
  UserCircle,
  Mail,
  Code2,
  CalendarDays,
  Save,
  Loader2,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'
import {
  getProfile,
  updateProfile,
  type Profile,
  type ProfileUpdate,
} from '../../lib/profileService'

export default function ProfilePage() {
  const { user } = useAuth()

  const [profile, setProfile] = useState<Profile | null>(null)

  const [formData, setFormData] = useState<ProfileUpdate>({
    username: '',
    full_name: '',
    bio: '',
    leetcode_username: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user) return

    let active = true

    async function loadProfile() {
      try {
        setLoading(true)
        setError('')

        const data = await getProfile(user!.id)

        if (!active) return

        setProfile(data)

        setFormData({
          username: data.username ?? '',
          full_name: data.full_name ?? '',
          bio: data.bio ?? '',
          leetcode_username: data.leetcode_username ?? '',
        })
      } catch (err) {
        console.error('Profile loading error:', err)

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your profile.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [user])

  const handleChange = (
    field: keyof ProfileUpdate,
    value: string
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }))

    setSuccess('')
    setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!user) return

    if (formData.username.trim().length < 3) {
      setError('Username must contain at least 3 characters.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const updatedProfile = await updateProfile(
        user.id,
        formData
      )

      setProfile(updatedProfile)

      setFormData({
        username: updatedProfile.username,
        full_name: updatedProfile.full_name ?? '',
        bio: updatedProfile.bio ?? '',
        leetcode_username:
          updatedProfile.leetcode_username ?? '',
      })

      setSuccess('Profile updated successfully!')
    } catch (err) {
      console.error('Profile update error:', err)

      const message =
        err instanceof Error ? err.message : ''

      if (message.toLowerCase().includes('duplicate')) {
        setError('This username is already taken.')
      } else {
        setError(message || 'Unable to update your profile.')
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
        <h2 className="font-semibold">Unable to load profile</h2>
        <p className="mt-2">
          {error || 'Your profile record could not be found.'}
        </p>
        <p className="mt-2">
          Check that the profiles table contains a record for your account.
        </p>
      </div>
    )
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-500/20'

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your CodeSquad account and coding information.
        </p>
      </div>

      {/* Profile overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-4 sm:flex-row">

          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            <UserCircle size={48} />
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {profile.full_name || profile.username}
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              @{profile.username}
            </p>

            <span className="mt-2 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
              CodeSquad Member
            </span>
          </div>

        </div>
      </div>

      {/* Account information */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <Mail className="text-indigo-500" size={20} />

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Email address
              </p>

              <p className="mt-1 break-all text-sm font-semibold text-slate-900 dark:text-white">
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-indigo-500" size={20} />

            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Member since
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {new Date(profile.created_at).toLocaleDateString(
                  'en-IN',
                  {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }
                )}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Edit profile */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Edit Profile
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Update your personal and coding details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Full Name
            </label>

            <input
              type="text"
              required
              maxLength={100}
              value={formData.full_name}
              onChange={(e) =>
                handleChange('full_name', e.target.value)
              }
              className={inputClass}
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Username
            </label>

            <input
              type="text"
              required
              minLength={3}
              maxLength={30}
              value={formData.username}
              onChange={(e) =>
                handleChange(
                  'username',
                  e.target.value.replace(/[^a-zA-Z0-9_]/g, '')
                )
              }
              className={inputClass}
              placeholder="Choose a username"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Bio
            </label>

            <textarea
              rows={4}
              maxLength={300}
              value={formData.bio}
              onChange={(e) =>
                handleChange('bio', e.target.value)
              }
              className={inputClass}
              placeholder="Tell other developers about yourself..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Code2 size={17} />
              LeetCode Username
            </label>

            <input
              type="text"
              maxLength={100}
              value={formData.leetcode_username}
              onChange={(e) =>
                handleChange(
                  'leetcode_username',
                  e.target.value
                )
              }
              className={inputClass}
              placeholder="Enter your LeetCode username"
            />
          </div>

        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="rounded-xl bg-green-50 p-3 text-sm text-green-700 dark:bg-green-500/10 dark:text-green-400">
            {success}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

    </div>
  )
}
