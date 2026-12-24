import { Icon } from './Icon'

/** Five hand-drawn stars, `rating` of them filled. Purely visual: label it nearby. */
export function Stars({ rating, className = 'size-4' }: { rating: number; className?: string }) {
  return (
    <span aria-hidden="true" className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          name="star"
          className={`${className} ${star <= Math.round(rating) ? 'text-apricot-500' : 'text-cream-300'}`}
        />
      ))}
    </span>
  )
}
