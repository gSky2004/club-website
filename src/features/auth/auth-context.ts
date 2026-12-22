import { createContext, useContext } from 'react'

import type { Permission } from '@/lib/permissions'
import type { Role, Session, User } from '@/types/user'

export interface AuthContextValue {
  session: Session | null
  user: User | null
  /** True while the initial session lookup is in flight. */
  loading: boolean
  isAuthenticated: boolean
  isActiveMember: boolean
  roles: Role[]
  hasRole: (role: Role) => boolean
  can: (permission: Permission) => boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
  setSession: (session: Session | null) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
