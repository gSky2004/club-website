import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, type ReactNode } from 'react'

import { AuthContext, type AuthContextValue } from '@/features/auth/auth-context'
import { hasPermission, type Permission } from '@/lib/permissions'
import { platform } from '@/config/platform'
import { authService } from '@/services/auth.service'
import { queryKeys } from '@/services/query-keys'
import type { Role, Session } from '@/types/user'

/**
 * Resolves the session before any route guard can act on it.
 *
 * Development only: ?demo=<account id> signs in as that demonstration account, so a demo
 * link can point straight at a workspace and browser tests are deterministic. It is
 * resolved here rather than in the demo panel because a guard would otherwise redirect to
 * the sign-in page first (FR-108).
 */
async function resolveSession(): Promise<Session | null> {
  if (platform.enableDemoSession) {
    const params = new URLSearchParams(window.location.search)
    const demoId = params.get('demo')

    if (demoId) {
      params.delete('demo')
      const query = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : ''))

      try {
        return await authService.switchDemoUser(demoId)
      } catch {
        // An unknown id simply leaves the visitor signed out.
      }
    }
  }

  return authService.session()
}

/**
 * Holds the session.
 *
 * The session is server state, so it lives in the query cache rather than in component
 * state with an effect to fetch it: one source of truth, and a mutation can write to it
 * directly after signing in. The context exists so components read it without knowing
 * which key it is under.
 *
 * It never holds a password or a token. The backend will issue an httpOnly cookie, and
 * the mock service holds only a user id (BR-103).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: queryKeys.session,
    queryFn: () => resolveSession(),
    staleTime: Number.POSITIVE_INFINITY,
    // A failed session lookup means signed out, not an error worth retrying.
    retry: false,
  })

  const session = data ?? null

  const setSession = useCallback(
    (next: Session | null) => {
      queryClient.setQueryData(queryKeys.session, next)
    },
    [queryClient],
  )

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.session })
  }, [queryClient])

  const signOut = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      // Clear cached data so the next user never sees the previous one's, then seed the
      // session key as signed out rather than leaving it to refetch.
      queryClient.clear()
      queryClient.setQueryData(queryKeys.session, null)
    }
  }, [queryClient])

  const value = useMemo<AuthContextValue>(() => {
    const roles: Role[] = session?.roles ?? []
    const permissions = session?.permissions ?? []

    return {
      session,
      user: session?.user ?? null,
      loading: isPending,
      isAuthenticated: Boolean(session),
      isActiveMember: session?.user.membershipStatus === 'active',
      roles,
      hasRole: (role: Role) => roles.includes(role),
      can: (permission: Permission) => hasPermission(permissions, permission),
      refresh,
      signOut,
      setSession,
    }
  }, [session, isPending, refresh, signOut, setSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
