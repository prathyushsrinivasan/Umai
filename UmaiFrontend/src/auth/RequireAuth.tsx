import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

import { Mascot } from '../components/ui/Mascot'
import { LoadingState } from '../components/ui/States'
import { useLanguage } from '../i18n/useLanguage'
import { useAuth } from './useAuth'

interface RequireAuthProps {
  children: ReactNode
  /** Also require an administrator account, for moderation screens. */
  requireAdmin?: boolean
}

/**
 * Gate for routes that need a signed-in user.
 *
 * Redirects to the login page, remembering where the user was heading so they land
 * back there after signing in rather than on the homepage.
 *
 * This is a convenience, not a security boundary — the API enforces the same rules
 * server-side, since anything in the browser can be bypassed.
 */
export function RequireAuth({ children, requireAdmin = false }: RequireAuthProps) {
  const { isAuthenticated, initialising, user } = useAuth()
  const location = useLocation()
  const { t } = useLanguage()

  // Waiting for the stored session avoids bouncing an authenticated user to login.
  if (initialising) return <LoadingState />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requireAdmin && user?.role !== 'ADMIN' && user?.role !== 'MODERATOR') {
    // Signed in but not permitted: say so rather than bouncing to login, which would
    // suggest the wrong remedy.
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <Mascot mood="sad" size={104} className="mx-auto" />
        <h1 className="font-display mt-4 text-3xl text-bark-800">{t.auth.forbiddenTitle}</h1>
        <p className="mt-3 text-bark-600">{t.auth.forbiddenBody}</p>
      </div>
    )
  }

  return <>{children}</>
}
