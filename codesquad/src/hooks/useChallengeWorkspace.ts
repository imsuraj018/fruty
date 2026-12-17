
import { useEffect, useState } from 'react'
import {
  getChallengeById,
  type Challenge,
} from '../lib/challengeService'

interface UseChallengeWorkspaceResult {
  challenge: Challenge | null
  loading: boolean
  error: string | null
}

export function useChallengeWorkspace(
  challengeId: string | undefined
): UseChallengeWorkspaceResult {
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function loadChallenge() {
      if (!challengeId) {
        setChallenge(null)
        setError('Challenge ID is missing.')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        const data = await getChallengeById(challengeId)

        if (!cancelled) {
          setChallenge(data)
        }
      } catch (err) {
        if (!cancelled) {
          setChallenge(null)
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load this challenge.'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadChallenge()

    return () => {
      cancelled = true
    }
  }, [challengeId])

  return { challenge, loading, error }
}
