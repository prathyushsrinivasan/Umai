import type { SVGProps } from 'react'

/**
 * The app's single icon set. Custom, hand-drawn line icons on a 24×24 grid, in the
 * same stroke style as the brand mark — no emoji, no icon-font dependency, and every
 * glyph inherits `currentColor` so it takes the surrounding text colour.
 *
 * Usage: <Icon name="search" className="size-5" />. Size and colour come from
 * className (e.g. `size-5 text-leaf-600`); decorative by default (aria-hidden), pass
 * a `title` for the rare standalone icon that must be announced.
 */
export type IconName =
  | 'search'
  | 'map'
  | 'pin'
  | 'leaf'
  | 'sprout'
  | 'plate'
  | 'arrow-right'
  | 'plus'
  | 'person'
  | 'logout'
  | 'menu'
  | 'close'
  | 'globe'
  | 'phone'
  | 'clock'
  | 'filter'
  | 'star'
  | 'check'
  | 'chevron-down'
  | 'edit'
  | 'yen'
  | 'info'

/** Path/shape markup per icon. Stroke icons inherit the shared attrs below; the leaf
 *  and sprout mix fill and stroke, so they set their own. */
const ICONS: Record<IconName, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  map: (
    <>
      <path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21c4.5-4.2 7-7.6 7-11a7 7 0 1 0-14 0c0 3.4 2.5 6.8 7 11Z" />
      <circle cx="12" cy="10" r="2.6" />
    </>
  ),
  leaf: (
    <path
      d="M20 4c0 9-5.5 14-12 14-1 0-2-.2-2.8-.5C6 11 11 6.5 20 4Z M4 20c1-4.5 3.5-8 7.5-10"
      fill="currentColor"
      fillOpacity="0.15"
    />
  ),
  sprout: (
    <>
      <path d="M12 20v-7" />
      <path d="M12 13c0-3 2.4-5.4 5.5-5.4C17.5 10.6 15 13 12 13Z" fill="currentColor" fillOpacity="0.15" />
      <path d="M12 13c0-2.6-2.1-4.7-4.8-4.7C7.2 11 9.3 13 12 13Z" fill="currentColor" fillOpacity="0.15" />
    </>
  ),
  plate: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.4" />
    </>
  ),
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  person: (
    <>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 20c1.2-4 4-6 7-6s5.8 2 7 6" />
    </>
  ),
  logout: <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17" />
    </>
  ),
  phone: (
    <path d="M5.2 4.5h3.3l1.7 4.3-2.1 1.5a11.5 11.5 0 0 0 5.6 5.6l1.5-2.1 4.3 1.7v3.3a1.5 1.5 0 0 1-1.6 1.5C10.5 19.8 4.2 13.5 3.7 6.1a1.5 1.5 0 0 1 1.5-1.6Z" />
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  star: (
    <path
      d="M12 3.6c.8 0 2.3 4.7 3 5.2s5.5.4 5.7 1.2-3.9 3.5-4.2 4.3 1.5 5.3.8 5.8-4.5-2.5-5.3-2.5-4.7 3-5.3 2.5 1.1-5 .8-5.8-4.4-3.5-4.2-4.3 5-.7 5.7-1.2 2.2-5.2 3-5.2Z"
      fill="currentColor"
    />
  ),
  check: <path d="M5 12.5c1.6 1.3 3 2.9 4.2 4.7C11.5 12.5 14.7 9 19 6.5" />,
  'chevron-down': <path d="M6 9.5c2 2.3 4 4.2 6 5.5 2-1.5 4-3.4 6-5.5" />,
  edit: <path d="M4.5 19.5l1-4.3L16 4.7a1.9 1.9 0 0 1 2.7 0l.6.6a1.9 1.9 0 0 1 0 2.7L8.8 18.5l-4.3 1ZM14 6.7l3.3 3.3" />,
  yen: <path d="M6.5 4.5 12 12l5.5-7.5M12 12v8M7.5 12.5h9M7.5 16h9" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11.2v5M12 7.8v.1" />
    </>
  ),
}

interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  /** When set, the icon is announced to assistive tech with this label. */
  title?: string
}

export function Icon({ name, title, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      {...rest}
    >
      {ICONS[name]}
    </svg>
  )
}
