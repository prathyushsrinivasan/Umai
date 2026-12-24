import type { IconName } from '../components/ui/Icon'

/** Primary navigation, shared by the header and the mobile menu. */
export interface NavItem {
  to: string
  /** Key into the `nav` translations. */
  label: 'map' | 'browse'
  icon: IconName
}

/** The two ways to look for a restaurant: on the map, or as a filterable list. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'map', icon: 'map' },
  { to: '/restaurants', label: 'browse', icon: 'plate' },
]
