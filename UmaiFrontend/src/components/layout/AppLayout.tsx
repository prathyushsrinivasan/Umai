import { MotionConfig } from 'motion/react'
import { Outlet, useLocation } from 'react-router-dom'

import { useScrollPosition } from '../../hooks/useScrollPosition'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/**
 * Shared page frame: header, routed page content, footer.
 *
 * Each route eases in as it mounts. There is deliberately no exit animation: `Outlet`
 * always renders the *current* route, so animating the old wrapper out would mount the new
 * page twice (and fetch its data twice) while it faded.
 */
export function AppLayout() {
  const { pathname } = useLocation()
  useScrollPosition()

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-svh flex-col">
        <SiteHeader />
        <main className="flex-1">
          <div key={pathname} className="animate-rise">
            <Outlet />
          </div>
        </main>
        <SiteFooter />
      </div>
    </MotionConfig>
  )
}
