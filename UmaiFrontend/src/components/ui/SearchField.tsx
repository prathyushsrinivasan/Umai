import { Icon } from './Icon'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  className?: string
}

/** The keyword search box shared by the map and the browse page. */
export function SearchField({ value, onChange, placeholder, label, className = '' }: SearchFieldProps) {
  return (
    <div className={`relative ${className}`}>
      <Icon
        name="search"
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-leaf-500"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        enterKeyHint="search"
        className="field pl-12 shadow-sticker"
      />
    </div>
  )
}
