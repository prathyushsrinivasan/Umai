/**
 * Loading, error and empty states.
 *
 * Every screen that fetches data renders all three, so a failure or an empty result
 * is always explained rather than shown as a blank area.
 */
import { useLanguage } from '../../i18n/useLanguage'
import { Mascot } from './Mascot'

interface LoadingStateProps {
  label?: string
}

export function LoadingState({ label }: LoadingStateProps) {
  const { t } = useLanguage()
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-bark-500">
      <Mascot mood="sleepy" size={56} className="animate-sway" />
      <p className="text-sm">{label ?? t.states.loading}</p>
    </div>
  )
}

/** Skeleton cards, used where the page shape is known before data arrives. */
export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  const { t } = useLanguage()
  return (
    <div role="status" aria-label={t.states.loading} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="card overflow-hidden"
        >
          <div className="h-36 bg-cream-100" />
          <div className="p-4">
            <div className="skeleton h-5 w-24" />
            <div className="skeleton mt-3 h-4 w-2/3" />
            <div className="skeleton mt-3 h-3 w-1/2" />
            <div className="skeleton mt-5 h-4 w-28" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Skeleton rows matching the map's result list. */
export function RowSkeletonList({ count = 5 }: { count?: number }) {
  const { t } = useLanguage()
  return (
    <div role="status" aria-label={t.states.loading} className="space-y-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card flex gap-3 p-2.5">
          <div className="hand-drawn size-24 shrink-0 bg-cream-100" />
          <div className="flex-1 py-1">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton mt-3 h-4 w-3/4" />
            <div className="skeleton mt-3 h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const { t } = useLanguage()
  return (
    <div role="alert" className="card border-apricot-300 bg-apricot-100/60 p-8 text-center">
      <Mascot mood="sad" size={72} className="mx-auto" />
      <p className="mt-3 text-bark-800">{message ?? t.states.error}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-primary mt-5"
        >
          {t.states.retry}
        </button>
      )}
    </div>
  )
}

interface EmptyStateProps {
  title?: string
  description?: string
  children?: React.ReactNode
}

export function EmptyState({ title, description, children }: EmptyStateProps) {
  const { t } = useLanguage()
  return (
    <div className="card px-6 py-10 text-center">
      <Mascot mood="crying" size={80} className="mx-auto" />
      <h2 className="font-display mt-4 text-xl text-bark-800">{title ?? t.states.emptyTitle}</h2>
      <p className="mt-2 text-sm text-bark-600">{description ?? t.states.emptyDescription}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
