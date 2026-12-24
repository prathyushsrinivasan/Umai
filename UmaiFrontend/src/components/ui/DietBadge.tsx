import { useLanguage } from '../../i18n/useLanguage'
import { VEGETARIAN_TYPE_STYLES } from '../../lib/labels'
import { VEGETARIAN_PIN_COLORS } from '../../lib/pinColors'
import type { VegetarianType } from '../../types/restaurant'

/**
 * The diet classification of a restaurant. Its dot matches the restaurant's map pin, so
 * a card and its pin can be paired at a glance.
 */
export function DietBadge({ type, size = 'sm', className = '' }: { type: VegetarianType; size?: 'sm' | 'md'; className?: string }) {
  const { t } = useLanguage()
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-pill font-medium ${
        size === 'md' ? 'px-3.5 py-1 text-sm' : 'px-2.5 py-0.5 text-xs'
      } ${VEGETARIAN_TYPE_STYLES[type]} ${className}`}
    >
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full ring-2 ring-white/80"
        style={{ backgroundColor: VEGETARIAN_PIN_COLORS[type] }}
      />
      {t.vegetarianType[type]}
    </span>
  )
}
