import type { VegetarianType } from '../types/restaurant'

/**
 * A colour per diet type, so the map reads at a glance: green shades for dedicated
 * (専門) veg/vegan places, warm accent colours for merely accommodating ones, and a
 * muted neutral when it's unknown. Separate from leaflet.ts so badges can share the
 * colours without pulling in Leaflet. Kept in sync with the on-brand palette in index.css.
 */
export const VEGETARIAN_PIN_COLORS: Record<VegetarianType, string> = {
  VEGAN_ONLY: '#35712f', // leaf-600 — the strongest green
  VEGETARIAN_ONLY: '#6eb565', // leaf-400
  VEGAN_FRIENDLY: '#ec9a3c', // apricot-500
  VEGETARIAN_FRIENDLY: '#c4577a', // berry-500
  UNKNOWN: '#a89e8c', // bark-400
}
