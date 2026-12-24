import type { ReactNode } from 'react'

interface ChipProps {
  label: string
  selected?: boolean
  onClick?: () => void
  /** Renders as a static label rather than a control. */
  readOnly?: boolean
  /** Decoration before the label, e.g. a map-pin colour dot. */
  leading?: ReactNode
  className?: string
}

/**
 * Pill-shaped label, used both as a filter toggle and as a static badge on cards.
 *
 * Selected state is conveyed by colour *and* `aria-pressed`, so it is not
 * colour-only information.
 */
export function Chip({ label, selected = false, onClick, readOnly = false, leading, className = '' }: ChipProps) {
  const base = 'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill px-3.5 py-1 text-sm'

  if (readOnly) {
    return <span className={`${base} ${className || 'bg-cream-200 text-bark-600'}`}>{label}</span>
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`${base} cursor-pointer border-2 transition duration-150 active:scale-95 ${
        selected
          ? 'border-leaf-700 bg-leaf-500 text-white shadow-sticker'
          : 'border-cream-300 bg-white text-bark-600 hover:border-leaf-400 hover:bg-leaf-50 hover:text-leaf-700'
      } ${className}`}
    >
      {leading}
      {label}
    </button>
  )
}
