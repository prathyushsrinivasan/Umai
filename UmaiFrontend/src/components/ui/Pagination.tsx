import { useLanguage } from '../../i18n/useLanguage'
import { Icon } from './Icon'

interface PaginationProps {
  /** Zero-based. */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const { t } = useLanguage()
  if (totalPages <= 1) return null
  return (
    <div className="mt-8 flex items-center justify-center gap-4">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)} className="btn btn-secondary btn-sm">
        <Icon name="arrow-right" className="size-3.5 rotate-180" />
        {t.browsePage.previous}
      </button>
      <span className="text-sm text-bark-600">{t.browsePage.pageOf(page + 1, totalPages)}</span>
      <button
        type="button"
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className="btn btn-secondary btn-sm"
      >
        {t.browsePage.next}
        <Icon name="arrow-right" className="size-3.5" />
      </button>
    </div>
  )
}
