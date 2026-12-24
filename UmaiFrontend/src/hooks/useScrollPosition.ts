import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Last scroll offset per history entry, for the lifetime of the tab. */
const positions = new Map<string, number>()

/** How long to wait for a page's data before giving up on restoring its position. */
const RESTORE_TIMEOUT_MS = 4000

/**
 * Opens new pages at the top, and returns to the same spot on back/forward.
 *
 * The browser's own restoration runs before our lists have loaded, when the page is still
 * too short to scroll. So we remember the offset ourselves and apply it once the page has
 * grown tall enough, unless the visitor has already started scrolling.
 */
export function useScrollPosition(): void {
  const { key, pathname } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    const samePage = previousPath.current === pathname
    previousPath.current = pathname

    if (navigationType !== 'POP') {
      // Changing a filter or page number stays put; only a different page starts over.
      if (!samePage) window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    const target = positions.get(key)
    if (!target) return

    const observer = new ResizeObserver(restore)
    const timer = setTimeout(stop, RESTORE_TIMEOUT_MS)
    function stop() {
      observer.disconnect()
      clearTimeout(timer)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
    function restore() {
      if (document.documentElement.scrollHeight < target! + window.innerHeight) return
      window.scrollTo({ top: target, behavior: 'instant' })
      stop()
    }

    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    observer.observe(document.body)
    return stop
  }, [key, pathname, navigationType])

  useEffect(() => {
    const save = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [key])
}
