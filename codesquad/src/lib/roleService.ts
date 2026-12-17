
import { supabase } from './supabase'

export type AppRole = 'admin' | 'challenge_creator' | 'user'

export interface UserRole {
  id: string
  user_id: string
  role: AppRole
  created_at: string
}

export async function getUserRoles(
  userId: string
): Promise<AppRole[]> {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)

  if (error) {
    console.error('Error fetching user roles:', error)
    throw error
  }

  return (data ?? []).map((item) => item.role as AppRole)
}

export function hasRole(
  roles: AppRole[],
  requiredRole: AppRole
): boolean {
  return roles.includes(requiredRole)
}

export function isAdmin(roles: AppRole[]): boolean {
  return hasRole(roles, 'admin')
}

export function canManageChallenges(
  roles: AppRole[]
): boolean {
  return (
    isAdmin(roles) ||
    hasRole(roles, 'challenge_creator')
  )
}

export async function assignUserRole(
  userId: string,
  role: AppRole
): Promise<void> {
  const { error } = await supabase
    .from('user_roles')
    .insert({
      user_id: userId,
      role,
    })

  if (error) {
    throw error
  }
}

export async function removeUserRole(
  userId: string,
  role: AppRole
): Promise<void> {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId)
    .eq('role', role)

  if (error) {
    throw error
  }
}
