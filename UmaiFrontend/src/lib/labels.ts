import type { PriceRange, VegetarianType } from '../types/restaurant'

/**
 * Badge colours per diet type, in the same hue as the matching map pin: greens for
 * dedicated (専門) places, warm tints for accommodating ones. All pairs meet WCAG AA.
 */
export const VEGETARIAN_TYPE_STYLES: Record<VegetarianType, string> = {
  VEGAN_ONLY: 'bg-leaf-600 text-white',
  VEGETARIAN_ONLY: 'bg-leaf-200 text-leaf-800',
  VEGAN_FRIENDLY: 'bg-apricot-100 text-apricot-700',
  VEGETARIAN_FRIENDLY: 'bg-berry-100 text-berry-700',
  UNKNOWN: 'bg-cream-200 text-bark-600',
}

/** Diet types offered as filters, in the order they appear in the UI. */
export const FILTERABLE_VEGETARIAN_TYPES: VegetarianType[] = [
  'VEGAN_ONLY',
  'VEGETARIAN_ONLY',
  'VEGAN_FRIENDLY',
  'VEGETARIAN_FRIENDLY',
]

/** Compact form for cards, where the full range is too long. */
export const PRICE_RANGE_SYMBOLS: Record<PriceRange, string> = {
  BUDGET: '¥',
  MODERATE: '¥¥',
  EXPENSIVE: '¥¥¥',
}

export const PRICE_RANGES: PriceRange[] = ['BUDGET', 'MODERATE', 'EXPENSIVE']

/** Formats an average rating, or returns null when there are no reviews. */
export function formatRating(averageRating: number | null): string | null {
  return averageRating === null ? null : averageRating.toFixed(1)
}
