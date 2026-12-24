import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink, useLocation } from 'react-router-dom'

import { NAV_ITEMS } from '../../lib/navigation'
import { useAuth } from '../../auth/useAuth'
import { useLanguage } from '../../i18n/useLanguage'
import { Icon } from '../ui/Icon'
import { Mascot } from '../ui/Mascot'

/**
 * Site header with responsive navigation: inline links on desktop, a disclosure
 * menu on mobile.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const canModerate = user?.role === 'ADMIN' || user?.role === 'MODERATOR'

  // Navigating from within the mobile menu should close it.
  useEffect(() => setMenuOpen(false), [location.pathname])

  return (
    <header className="sticky top-0 z-[1000] border-b-2 border-cream-200 bg-cream-50/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-5">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2 rounded-pill pr-2 transition-colors hover:text-leaf-600"
          >
            <Mascot
              size={42}
              className="shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110"
            />
            <span className="font-display text-[1.7rem] leading-none tracking-wide">Umai</span>
          </Link>

          <nav aria-label={t.nav.mainLabel} className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-pill px-3.5 py-1.5 text-sm transition-colors ${
                    isActive ? 'bg-leaf-100 font-medium text-leaf-700' : 'text-bark-600 hover:bg-cream-200/70 hover:text-bark-800'
                  }`
                }
              >
                <Icon name={item.icon} className="size-4.5" />
                {t.nav[item.label]}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageToggle className="hidden sm:flex" />

          <Link to="/restaurants/new" className="btn btn-primary btn-sm hidden md:inline-flex">
            <Icon name="plus" className="size-4" strokeWidth={2.4} />
            {t.nav.add}
          </Link>

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              {canModerate && (
                <Link to="/moderation" className="btn btn-secondary btn-sm">
                  {t.nav.moderation}
                </Link>
              )}
              <span className="flex max-w-40 items-center gap-1.5 rounded-pill bg-leaf-100 px-3.5 py-1.5 text-sm font-medium text-leaf-700">
                <Icon name="person" className="size-4 shrink-0" />
                <span className="truncate">{user.username}</span>
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label={t.nav.logout}
                title={t.nav.logout}
                className="btn btn-quiet p-2"
              >
                <Icon name="logout" className="size-4.5" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary btn-sm hidden md:inline-flex">
              <Icon name="person" className="size-4" />
              {t.nav.login}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={t.nav.toggleMenu}
            className="-mr-2 cursor-pointer rounded-pill p-2.5 text-bark-600 transition-colors hover:bg-cream-200/70 md:hidden"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="size-6" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label={t.nav.mobileLabel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden border-t-2 border-cream-200 bg-cream-50 md:hidden"
          >
            <ul className="mx-auto max-w-7xl space-y-1 px-4 py-3">
              {[
                ...NAV_ITEMS.map((item) => ({ to: item.to, icon: item.icon, label: t.nav[item.label] })),
                { to: '/restaurants/new', label: t.nav.add, icon: 'plus' as const },
                ...(canModerate ? [{ to: '/moderation', label: t.nav.moderation, icon: 'check' as const }] : []),
                // Signed-in users get a logout action instead of a login link.
                ...(user ? [] : [{ to: '/login', label: t.nav.login, icon: 'person' as const }]),
              ].map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      `hand-drawn flex items-center gap-3 px-3 py-2.5 transition-colors ${
                        isActive ? 'bg-leaf-100 font-medium text-leaf-700' : 'text-bark-600 hover:bg-cream-100'
                      }`
                    }
                  >
                    <Icon name={item.icon} className="size-5" />
                    {item.label}
                  </NavLink>
                </li>
              ))}

              {user && (
                <li>
                  <button
                    type="button"
                    onClick={logout}
                    className="hand-drawn flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left text-bark-600 transition-colors hover:bg-cream-100"
                  >
                    <Icon name="logout" className="size-5" />
                    {t.nav.logout}
                    <span className="ml-auto max-w-40 truncate text-sm text-bark-500">{user.username}</span>
                  </button>
                </li>
              )}

              <li className="border-t-2 border-cream-200 px-3 pb-1 pt-3 sm:hidden">
                <LanguageToggle className="flex w-fit" />
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

// Track/thumb geometry, shared between the JSX below and the drag-distance math —
// kept as constants (not measured at runtime) so the two never drift out of sync.
// Sized to fit the full "日本語" label (not an abbreviation) inside the thumb.
const TRACK_PADDING = 3
const THUMB_WIDTH = 54
const THUMB_HEIGHT = 26
const TRACK_WIDTH = THUMB_WIDTH * 2 + TRACK_PADDING * 2
const THUMB_TRAVEL = TRACK_WIDTH - TRACK_PADDING * 2 - THUMB_WIDTH

/**
 * A tiny sliding switch: click anywhere, or grab the thumb and drag it to the other
 * side. Both gestures live on the same element — Framer Motion's tap and drag
 * recognizers already disambiguate a real drag (movement past a few px) from a plain
 * click, so there is no risk of a drag-release also firing a click-to-toggle.
 */
function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLanguage()
  const isEn = lang === 'en'

  function settleAfterDrag(offsetX: number) {
    const finalX = (isEn ? THUMB_TRAVEL : 0) + offsetX
    setLang(finalX > THUMB_TRAVEL / 2 ? 'en' : 'ja')
  }

  return (
    <div
      onClick={() => setLang(isEn ? 'ja' : 'en')}
      style={{ width: TRACK_WIDTH, padding: TRACK_PADDING }}
      className={`relative cursor-pointer items-center box-content rounded-pill border-2 border-cream-300 transition-colors duration-300 ${
        isEn ? 'bg-leaf-50' : 'bg-cream-100'
      } ${className}`}
    >
      <span
        style={{ width: THUMB_WIDTH }}
        className={`pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-center text-[11px] font-bold text-bark-500 transition-opacity ${
          isEn ? 'opacity-100' : 'opacity-0'
        }`}
      >
        日本語
      </span>
      <span
        style={{ width: THUMB_WIDTH }}
        className={`pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-center text-[11px] font-bold text-bark-500 transition-opacity ${
          isEn ? 'opacity-0' : 'opacity-100'
        }`}
      >
        EN
      </span>

      <motion.div
        role="switch"
        aria-checked={isEn}
        aria-label={isEn ? t.languageToggle.switchToJa : t.languageToggle.switchToEn}
        tabIndex={0}
        drag="x"
        dragConstraints={{ left: 0, right: THUMB_TRAVEL }}
        dragElastic={0.1}
        dragMomentum={false}
        animate={{ x: isEn ? THUMB_TRAVEL : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        onDragEnd={(_, info) => settleAfterDrag(info.offset.x)}
        onClick={(event) => {
          // The track's own onClick already toggles; stop this from bubbling into
          // it and firing a second (harmless but redundant) update.
          event.stopPropagation()
          setLang(isEn ? 'ja' : 'en')
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setLang(isEn ? 'ja' : 'en')
          }
        }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.92 }}
        style={{ width: THUMB_WIDTH, height: THUMB_HEIGHT }}
        className="relative z-10 flex cursor-grab items-center justify-center rounded-pill bg-leaf-500 text-[11px] font-bold text-white shadow-sticker active:cursor-grabbing"
      >
        {isEn ? 'EN' : '日本語'}
      </motion.div>
    </div>
  )
}
