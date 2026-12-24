import { Link } from 'react-router-dom'

import { useLanguage } from '../../i18n/useLanguage'
import { Mascot } from '../ui/Mascot'

export function SiteFooter() {
  const { t } = useLanguage()
  return (
    <footer className="mt-20">
      {/* A hand-drawn grassy edge, with Mochi standing on it. */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-5" aria-hidden="true">
        <Mascot size={52} className="absolute -bottom-4.5 right-8 sm:right-12" />
      </div>
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="relative block h-5 w-full text-leaf-100"
      >
        <path
          d="M0 14c60-10 110-9 170-3s120 9 190 0 120-10 190-2 130 9 200 0 120-8 190 0 160 8 260-2v18H0Z"
          fill="currentColor"
        />
        <path
          d="M0 14c60-10 110-9 170-3s120 9 190 0 120-10 190-2 130 9 200 0 120-8 190 0 160 8 260-2"
          fill="none"
          stroke="var(--color-leaf-400)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="bg-leaf-100 pb-8 pt-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 text-sm text-leaf-800 sm:px-5">
          <nav aria-label={t.footer.navLabel} className="flex flex-wrap gap-x-6 gap-y-1">
            <Link to="/" className="underline-offset-4 hover:underline">{t.nav.map}</Link>
            <Link to="/restaurants" className="underline-offset-4 hover:underline">{t.nav.browse}</Link>
            <Link to="/restaurants/new" className="underline-offset-4 hover:underline">{t.nav.add}</Link>
          </nav>
          <p className="text-xs">
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              {t.footer.mapCredit}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
