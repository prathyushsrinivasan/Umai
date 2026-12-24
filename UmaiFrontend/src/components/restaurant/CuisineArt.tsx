import type { ReactNode, SVGProps } from 'react'

/**
 * Hand-drawn dishes standing in for a missing photo, one per cuisine.
 *
 * Almost no listing has a photo, so this is what most cards show. Drawings are clearly
 * illustrations of a *cuisine*, never a picture of the restaurant's own food. The colour
 * fills sit slightly off their outlines, like a crayon drawing coloured in by hand.
 */
const INK = '#4a4338'

interface Dish {
  /** Two background tints; a card picks one so neighbours do not look identical. */
  tints: [string, string]
  art: ReactNode
}

const steam = (
  <path d="M46 25c-4-5 4-8 0-14M60 23c-4-5 4-8 0-14M74 25c-4-5 4-8 0-14" stroke="#a89e8c" strokeWidth="2.2" opacity="0.75" />
)

const DISHES: Record<string, Dish> = {
  washoku: {
    tints: ['#e6f2e0', '#f3efdf'],
    art: (
      <>
        {steam}
        <path d="M32 46c2-14 14-19 29-19s28 6 29 19Z" fill="#fffdf6" stroke="none" />
        <path d="M30 45c1-13 14-18 30-18s29 6 30 18" />
        <path d="M44 38l3-1M57 34l3 1M70 37l3 1M52 42l3-1M66 42l3 0" strokeWidth="1.8" opacity="0.45" />
        <path d="M27 47h70c-1 20-14 33-34 33S29 67 27 47Z" fill="#5f8fa8" stroke="none" />
        <path d="M25 45h70c-1 21-14 34-35 34S26 66 25 45Z" />
        <path d="M33 55c5 4 9-4 14 0s9-4 14 0 9-4 14 0 7-3 11-1" stroke="#fffdf6" strokeWidth="2.2" />
        <path d="M46 79h28" strokeWidth="4" />
        <path d="M84 40 111 12M90 43l25-26" stroke="#b5623c" strokeWidth="3.2" />
      </>
    ),
  },
  indian: {
    tints: ['#fdeccf', '#fbe3cc'],
    art: (
      <>
        <ellipse cx="62" cy="57" rx="47" ry="22" fill="#fffdf6" stroke="none" />
        <ellipse cx="60" cy="55" rx="47" ry="22" />
        <path d="M58 42c17-5 37 2 36 13S75 71 60 68c-8-3-10-22-2-26Z" fill="#e2923a" stroke="none" />
        <path d="M57 41c17-5 36 2 36 12S74 69 59 66" />
        <path d="M22 54c0-14 13-22 25-19 10 2 13 9 12 18-1 10-9 15-19 14-10 0-18-5-18-13Z" fill="#fff6dc" stroke="none" />
        <path d="M21 52c0-14 13-21 25-18 10 2 13 9 12 18-1 10-9 14-19 13-10 0-18-5-18-13Z" />
        <circle cx="70" cy="52" r="4" fill="#f6cf7a" />
        <path d="M80 57l6-3M66 61c2-2 5-2 7 0" />
        <path d="M80 45c3-4 8-4 10-1-3 3-7 4-10 1Z" fill="#6eb565" strokeWidth="1.8" />
        <path d="M33 45l2-1M42 42l2 1M36 54l2 0M46 52l2-1" strokeWidth="1.8" opacity="0.5" />
        <path d="M40 24c-3-4 3-7 0-12M54 22c-3-4 3-7 0-12" stroke="#a89e8c" strokeWidth="2.2" opacity="0.75" />
      </>
    ),
  },
  cafe: {
    tints: ['#f4e8d8', '#e9f1e0'],
    art: (
      <>
        {steam}
        <ellipse cx="60" cy="76" rx="40" ry="7" fill="#fffdf6" />
        <path d="M32 34h58c0 24-7 39-29 39S32 58 32 34Z" fill="#f1b98a" stroke="none" />
        <path d="M30 33h58c0 24-7 39-29 39S30 57 30 33Z" />
        <path d="M88 39c12-3 18 3 16 11-2 9-11 12-20 11" />
        <ellipse cx="59" cy="33" rx="29" ry="6.5" fill="#8a5a3a" />
        <path d="M59 37c-5-2-8-4-6-6 2-1.5 5 0 6 1.5 1-1.5 4-3 6-1.5 2 2-1 4-6 6Z" fill="#fff6e6" stroke="none" />
        <path d="M44 52c4 5 7 7 11 8" stroke="#fffdf6" strokeWidth="3" />
      </>
    ),
  },
  ramen: {
    tints: ['#fde4d3', '#fbeccb'],
    art: (
      <>
        <path d="M22 45h78c0 21-15 35-39 35S22 66 22 45Z" fill="#cf5b45" stroke="none" />
        <ellipse cx="60" cy="43" rx="39" ry="11" fill="#f3c777" />
        <path d="M32 43c4-5 8 4 12-1s8 5 12 0 8 4 12 0 7 3 10-1M38 48c5-3 8 3 13 0s9 2 13 0" stroke="#fff3d0" strokeWidth="2.6" />
        <path d="M20 43c0 22 15 36 40 36s40-14 40-36" />
        <circle cx="77" cy="40" r="7.5" fill="#fffdf6" />
        <path d="M77 40c0-3 4-2 3.5 1s-6 3-6.5-1 5-6 8-3" stroke="#e0788f" strokeWidth="1.9" />
        <path d="M39 33l-3-14 14-3 3 15Z" fill="#3f5b45" />
        <circle cx="62" cy="38" r="3" stroke="#4c9a45" strokeWidth="2.4" />
        <circle cx="55" cy="44" r="2.6" stroke="#4c9a45" strokeWidth="2.4" />
        <path d="M31 60h9v7h-5v-3M84 60h-9v7h5v-3" stroke="#fde4d3" strokeWidth="2.2" />
        <path d="M46 80h28" strokeWidth="4" />
        <path d="M64 21c-3-4 3-7 0-12M78 23c-3-4 3-7 0-12" stroke="#a89e8c" strokeWidth="2.2" opacity="0.75" />
      </>
    ),
  },
  yoshoku: {
    tints: ['#fcf0c9', '#fbe5d2'],
    art: (
      <>
        <path d="M28 40c1-18 15-25 34-25s33 8 34 25Z" fill="#eaa553" stroke="none" />
        <path d="M26 38c1-17 15-24 34-24s33 7 34 24Z" />
        <path d="M45 24l3-1M58 20l3 1M72 25l3 1M52 31l3-1M67 32l3 0" stroke="#fff3d0" strokeWidth="2.6" />
        <path d="M22 45c6-6 11 3 17-1s11 4 17 0 11 4 17 0 11 4 25-1c1 6-4 8-8 7H28c-5 0-7-2-6-5Z" fill="#7dbf72" />
        <path d="M27 53h66l-10 7-9-5-13 5H29c-4 0-5-6-2-7Z" fill="#f7cf5e" />
        <path d="M27 60h66c4 0 4 8 0 8H27c-4 0-4-8 0-8Z" fill="#a5673f" />
        <path d="M27 70h68c0 9-6 12-13 12H40c-7 0-13-3-13-12Z" fill="#eaa553" stroke="none" />
        <path d="M26 68h68c0 9-6 12-13 12H39c-7 0-13-3-13-12Z" />
      </>
    ),
  },
  chuka: {
    tints: ['#fbe2dc', '#f6ecd9'],
    art: (
      <>
        {steam}
        <path d="M24 49c0-10 7-16 17-16s16 6 16 16ZM64 49c0-10 7-16 17-16s16 6 16 16Z" fill="#fffdf6" />
        <path d="M43 46c0-13 7-19 17-19s18 6 18 19Z" fill="#fffdf6" />
        <path d="M60 27c-1 5-4 8-8 10M60 27c0 5 0 8 0 11M60 27c1 5 4 8 8 10M41 33c-1 4-3 6-6 8M41 33c1 4 3 6 5 7M81 33c-1 4-3 6-5 7M81 33c1 4 3 6 6 8" strokeWidth="1.9" />
        <path d="M20 49h84v24c0 5-3 7-7 7H27c-4 0-7-2-7-7Z" fill="#e3b878" stroke="none" />
        <path d="M18 47h84v24c0 5-3 7-7 7H25c-4 0-7-2-7-7Z" />
        <path d="M18 57h84M18 68h84" strokeWidth="2" />
        <path d="M32 58v9M46 58v9M60 58v9M74 58v9M88 58v9" strokeWidth="1.8" opacity="0.55" />
      </>
    ),
  },
  other: {
    tints: ['#e6f2e0', '#fdeed8'],
    art: (
      <>
        <path d="M33 45c-8-12 3-22 13-17 3-12 19-13 24-3 11-5 23 5 17 17Z" fill="#8fca86" stroke="none" />
        <path d="M31 44c-7-12 4-21 14-16 3-12 19-13 24-3 11-5 22 5 17 18" />
        <path d="M45 28c4 3 6 8 6 14M69 25c-4 4-6 9-6 16" strokeWidth="2" stroke="#35712f" />
        <circle cx="40" cy="43" r="6.5" fill="#e2684f" />
        <circle cx="77" cy="42" r="7" fill="#e2684f" />
        <path d="M54 46 72 14l7 4-15 29Z" fill="#f0933f" />
        <path d="M72 14c-1-6 2-9 6-10M75 15c2-5 5-7 10-6M78 17c4-3 8-3 11 0" stroke="#4c9a45" strokeWidth="2.6" />
        <path d="M63 34l4 2M68 25l4 2" strokeWidth="1.8" />
        <path d="M22 49h80c-2 20-16 32-40 32S24 69 22 49Z" fill="#fffdf6" stroke="none" />
        <path d="M20 47h80c-2 20-16 32-40 32S22 67 20 47Z" />
        <path d="M30 58c5 3 8-3 13 0s9-3 13 0 9-3 13 0 9-3 13 0 6-2 9-1" stroke="#6eb565" strokeWidth="2.4" />
      </>
    ),
  },
}

/** Stable small number from a string, so a restaurant always gets the same variation. */
function hash(text: string): number {
  let value = 0
  for (const char of text) value = (value * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  return value
}

interface CuisineArtProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  /** Category slug; anything unknown gets the generic salad bowl. */
  cuisine?: string
  /** Usually the restaurant name — picks the tint and tilt. */
  seed: string
  /** `banner` scatters extra small drawings, for wide hero areas. */
  banner?: boolean
}

export function CuisineArt({ cuisine, seed, banner = false, className = '' }: CuisineArtProps) {
  const dish = DISHES[cuisine ?? 'other'] ?? DISHES.other!
  const variant = hash(seed)
  const tilt = (variant % 9) - 4

  return (
    <div
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: dish.tints[variant % 2] }}
    >
      {/* A loose crayon scribble behind the dish, as if the background were coloured in. */}
      <svg
        viewBox="0 0 200 120"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        fill="none"
        stroke="#ffffff"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.42"
      >
        <path
          d="M-10 30 40-10 0 60 90-10 10 100 140-10 40 130 180 0 90 130 210 30 140 130 215 75"
          strokeWidth="7"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {banner && (
        <>
          <DishDrawing art={dish.art} className="absolute -left-6 -bottom-6 h-3/5 -rotate-12 opacity-30" />
          <DishDrawing art={dish.art} className="absolute -right-4 -top-4 h-3/5 rotate-12 opacity-30" />
        </>
      )}

      <DishDrawing art={dish.art} className="relative h-[72%] max-h-52 max-w-[86%]" tilt={tilt} />
    </div>
  )
}

function DishDrawing({ art, className, tilt }: { art: ReactNode; className: string; tilt?: number }) {
  return (
    <svg
      viewBox="0 0 120 90"
      fill="none"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={tilt === undefined ? undefined : { rotate: `${tilt}deg` }}
    >
      {art}
    </svg>
  )
}
