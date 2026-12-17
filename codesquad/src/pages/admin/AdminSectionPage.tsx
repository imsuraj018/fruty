
import {
  Users,
  Trophy,
  Code2,
  FileText,
  Construction,
} from 'lucide-react'
import AdminSidebar from '../../components/admin/AdminSidebar'

interface AdminSectionPageProps {
  title: string
  description: string
  type: 'users' | 'competitions' | 'challenges' | 'submissions'
}

const sectionIcons = {
  users: Users,
  competitions: Trophy,
  challenges: Code2,
  submissions: FileText,
}

export default function AdminSectionPage({
  title,
  description,
  type,
}: AdminSectionPageProps) {
  const Icon = sectionIcons[type]

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <AdminSidebar />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              <Icon size={17} />
              ADMINISTRATION
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {title}
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-500/10">
              <Construction
                size={30}
                className="text-indigo-600 dark:text-indigo-400"
              />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-gray-900 dark:text-white">
              {title} Management
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
              This section is registered successfully. Its management
              features and database integration will be implemented next.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
