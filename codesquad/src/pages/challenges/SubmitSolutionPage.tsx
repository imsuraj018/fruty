
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Code2, RefreshCw } from 'lucide-react'

export default function SubmitSolutionPage() {
  const { challengeId } = useParams<{ challengeId: string }>()
  const navigate = useNavigate()

  useEffect(() => {
    if (challengeId) {
      navigate(`/editor/${challengeId}`, { replace: true })
    } else {
      navigate('/challenges', { replace: true })
    }
  }, [challengeId, navigate])

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <div className="rounded-2xl bg-indigo-100 p-4 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
        <Code2 size={32} />
      </div>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        Opening Code Workspace
      </h2>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        Redirecting you to the built-in coding editor...
      </p>

      <RefreshCw
        size={20}
        className="animate-spin text-indigo-600"
      />
    </div>
  )
}
