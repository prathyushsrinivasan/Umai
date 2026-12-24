import { useState } from 'react'

import { useLanguage } from '../../i18n/useLanguage'
import { Icon } from './Icon'

interface StarRatingInputProps {
  value: number
  onChange: (value: number) => void
}

const RATINGS = [1, 2, 3, 4, 5]

/**
 * 1–5 star picker.
 *
 * Built from radio inputs rather than clickable icons, so it is keyboard operable
 * and announced as a single-choice group by screen readers. The visible stars are a
 * label for each radio; the inputs themselves are visually hidden.
 */
export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const { t } = useLanguage()
  const shown = hovered ?? value

  return (
    <div className="relative flex items-center gap-0.5" onMouseLeave={() => setHovered(null)}>
      {RATINGS.map((rating) => (
        <label
          key={rating}
          onMouseEnter={() => setHovered(rating)}
          className="cursor-pointer rounded-full p-0.5 transition-transform duration-150 hover:-rotate-6 hover:scale-115 active:scale-95 has-focus-visible:outline-3 has-focus-visible:outline-leaf-400"
        >
          <input
            type="radio"
            name="rating"
            value={rating}
            checked={value === rating}
            onChange={() => onChange(rating)}
            className="sr-only"
          />
          <Icon
            name="star"
            className={`size-8 transition-colors ${rating <= shown ? 'text-apricot-500' : 'text-cream-300'}`}
          />
          <span className="sr-only">{t.reviews.points(rating)}</span>
        </label>
      ))}

      <span className="ml-2 text-sm text-bark-500">
        {value > 0 ? `${value} / 5` : t.reviews.notSelected}
      </span>
    </div>
  )
}
