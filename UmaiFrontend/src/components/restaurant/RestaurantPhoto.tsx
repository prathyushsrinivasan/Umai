import { useState } from 'react'

import type { Category } from '../../types/restaurant'
import { CuisineArt } from './CuisineArt'

interface RestaurantPhotoProps {
  imageUrl: string | null
  name: string
  categories?: Category[]
  className?: string
  /** Wide hero area: the fallback drawing fills the space instead of floating in it. */
  banner?: boolean
}

/**
 * A restaurant's photo, with an on-brand fallback.
 *
 * Real photos are rare in the source data (OpenStreetMap almost never has one), so the
 * common case is the fallback: a hand-drawn dish for the restaurant's cuisine. It is deliberately NOT a stock photo of some other restaurant —
 * that would misrepresent a real place. If a real image URL is present but fails to
 * load, we fall back to the same panel rather than showing a broken image.
 *
 * `className` fully controls sizing (width/height) — it is not merged with a
 * hardcoded `w-full` here, so callers can size this as a full-width banner, a
 * fixed-size thumbnail, or anything else without a class-conflict fight.
 */
export function RestaurantPhoto({ imageUrl, name, categories, className = 'h-48 w-full', banner = false }: RestaurantPhotoProps) {
  const [failed, setFailed] = useState(false)

  if (imageUrl && !imageUrl.startsWith('/api/v1/restaurants/') && !failed) {
    return (
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        // Centre-crop: photos now come from Google Places (food, interiors, storefronts),
        // so the subject sits in the middle of the frame rather than low like the old
        // street-level shots did.
        className={`object-cover object-center ${className}`}
      />
    )
  }

  return <CuisineArt cuisine={categories?.[0]?.slug} seed={name} banner={banner} className={className} />
}
