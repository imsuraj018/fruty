
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type {
  Session,
  User,
} from '@supabase/supabase-js'

import { supabase } from '../lib/supabase'
import {
  getUserRoles,
  type AppRole,
} from '../lib/roleService'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  roles: AppRole[]
  roleLoading: boolean
  isAdmin: boolean
  isChallengeCreator: boolean
  refreshRoles: () => Promise<void>
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ user: User | null; session: Session | null }>
  signIn: (
    email: string,
    password: string
  ) => Promise<{ user: User | null; session: Session | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  const [roles, setRoles] = useState<AppRole[]>([])
  const [roleLoading, setRoleLoading] = useState(false)

  const loadRoles = async (userId: string | null) => {
    if (!userId) {
      setRoles([])
      setRoleLoading(false)
      return
    }

    setRoleLoading(true)

    try {
      const userRoles = await getUserRoles(userId)
      setRoles(userRoles)
    } catch (error) {
      console.error('Role loading failed:', error)
      setRoles([])
    } finally {
      setRoleLoading(false)
    }
  }

  const refreshRoles = async () => {
    await loadRoles(user?.id ?? null)
  }

  useEffect(() => {
    let mounted = true

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Session initialization error:', error)
      }

      if (!mounted) return

      const currentSession = data.session
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      setLoading(false)

      await loadRoles(currentSession?.user.id ?? null)
    }

    void initializeAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (!mounted) return

        setSession(currentSession)
        setUser(currentSession?.user ?? null)

        if (!currentSession?.user) {
          setRoles([])
          setRoleLoading(false)
        } else {
          // Load roles after the auth event callback completes.
          Promise.resolve().then(() => {
            if (mounted) {
              void loadRoles(currentSession.user.id)
            }
          })
        }

        setLoading(false)
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })

    if (error) throw error

    return {
      user: data.user,
      session: data.session,
    }
  }

  const signIn = async (
    email: string,
    password: string
  ) => {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (error) throw error

    return {
      user: data.user,
      session: data.session,
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) throw error

    setUser(null)
    setSession(null)
    setRoles([])
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    roles,
    roleLoading,
    isAdmin: roles.includes('admin'),
    isChallengeCreator: roles.includes('challenge_creator'),
    refreshRoles,
    signUp,
    signIn,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside an AuthProvider'
    )
  }

  return context
}
