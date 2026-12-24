import { Link } from 'react-router-dom'

import { Mascot } from '../components/ui/Mascot'
import { useLanguage } from '../i18n/useLanguage'

export function NotFoundPage() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-xl px-5 pt-20 text-center">
      <Mascot mood="crying" size={112} className="mx-auto" />
      <h1 className="font-display mt-4 text-3xl text-bark-800">{t.notFoundPage.title}</h1>
      <Link
        to="/"
        className="btn btn-primary mt-8"
      >
        {t.notFoundPage.cta}
      </Link>
    </div>
  )
}
