import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchRestaurant, searchRestaurants } from '../api/restaurants'
import { ApiError } from '../api/client'
import { RestaurantMiniMap } from '../components/map/RestaurantMiniMap'
import { RestaurantPhoto } from '../components/restaurant/RestaurantPhoto'
import { ReviewSection } from '../components/restaurant/ReviewSection'
import { RestaurantDataInfo } from '../components/restaurant/RestaurantDataInfo'
import { Chip } from '../components/ui/Chip'
import { DietBadge } from '../components/ui/DietBadge'
import { Icon, type IconName } from '../components/ui/Icon'
import { Mascot } from '../components/ui/Mascot'
import { Rating } from '../components/ui/Rating'
import { SectionHeading } from '../components/ui/SectionHeading'
import { ErrorState, LoadingState } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { areaLabel, categoryLabel, tagLabel } from '../i18n/dataLabels'
import { useLanguage } from '../i18n/useLanguage'
import { useRomanized } from '../i18n/useRomanized'
import { formatDistance } from '../lib/geo'
import { formatOpeningHours } from '../lib/openingHours'

/**
 * 店舗詳細 — everything known about one restaurant.
 *
 * Sections for data we do not have are omitted rather than shown empty, and a short
 * note tells the user the information is simply missing.
 */
export function RestaurantDetailPage() {
  const { lang, t } = useLanguage()
  const { id } = useParams<{ id: string }>()
  const restaurantId = Number(id)

  const load = useCallback(
    (signal: AbortSignal) => fetchRestaurant(restaurantId, signal),
    [restaurantId],
  )
  const { data, loading, error, reload } = useAsync(load)
  // Moving between branches keeps this page mounted; never show the previous one's facts.
  const restaurant = data?.id === restaurantId ? data : null

  // Other branches of the same-named chain, so a chain's page can point to its other
  // locations. Runs once the restaurant (and thus its name) is known.
  const loadBranches = useCallback(
    (signal: AbortSignal) => {
      if (!restaurant) return Promise.resolve([])
      return searchRestaurants({ keyword: restaurant.name, size: 60 }, signal).then((page) =>
        page.content.filter((r) => r.name === restaurant.name && r.id !== restaurant.id),
      )
    },
    [restaurant],
  )
  const branches = useAsync(loadBranches)

  // Hooks must run unconditionally (before the early returns below), so these read
  // from `restaurant?.` and fall back to null while it's still loading.
  const name = useRomanized(restaurant?.name ?? null)
  const address = useRomanized(restaurant?.address ?? null)
  const description = useRomanized(restaurant?.description ?? null)
  const readableHours = restaurant?.openingHours ? formatOpeningHours(restaurant.openingHours, lang) : null
  const romanizedHours = useRomanized(readableHours ? null : (restaurant?.openingHours ?? null))
  const openingHours = readableHours ?? romanizedHours

  if (!Number.isFinite(restaurantId)) {
    return <NotFound />
  }

  // Only the first load replaces the page. A reload after posting a review refreshes the
  // rating in place instead of tearing down the form the visitor is looking at.
  if (loading && !restaurant) return <LoadingState label={t.detailPage.loadingLabel} />

  if (error && !restaurant) {
    if (error instanceof ApiError && error.status === 404) return <NotFound />
    return (
      <div className="mx-auto max-w-3xl px-5 py-16">
        <ErrorState onRetry={reload} />
      </div>
    )
  }

  if (!restaurant) return null

  const hasContactInfo = Boolean(restaurant.phone || restaurant.websiteUrl || restaurant.openingHours)
  const hasInfo = Boolean(hasContactInfo || restaurant.area || address || restaurant.priceRange)

  return (
    <article className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
      <nav aria-label={t.detailPage.breadcrumbAriaLabel} className="flex items-center gap-2 text-sm text-bark-500">
        <Link to="/" className="shrink-0 transition-colors hover:text-leaf-600">
          {t.detailPage.breadcrumbHome}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-bark-600">{name}</span>
      </nav>

      <div className="hand-drawn crayon-border mt-4 overflow-hidden shadow-soft">
        <RestaurantPhoto
          imageUrl={restaurant.imageUrl}
          name={restaurant.name}
          categories={restaurant.categories}
          banner
          className={`w-full ${restaurant.imageUrl ? 'h-56 sm:h-80' : 'h-44 sm:h-60'}`}
        />
      </div>

      {/* Reading order is title, facts, map, reviews. On a wide screen the facts move to a
          side column that stays in view while the reviews scroll. */}
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr]">
        <header>
          <DietBadge type={restaurant.vegetarianType} size="md" />
          <div className="mt-2 flex items-center gap-3">
            <Mascot mood="happy" size={56} className="shrink-0 -rotate-6" />
            <h1 className="font-display min-w-0 text-3xl leading-tight break-words text-bark-800 sm:text-4xl">{name}</h1>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Rating
              averageRating={restaurant.averageRating}
              reviewCount={restaurant.reviewCount}
              googleRating={restaurant.googleRating}
              googleRatingCount={restaurant.googleRatingCount}
              size="md"
            />
            {restaurant.categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {restaurant.categories.map((category) => (
                  <Chip key={category.id} label={categoryLabel(category, lang)} readOnly />
                ))}
              </div>
            )}
          </div>

          {description && <p className="mt-5 max-w-[65ch] text-bark-600">{description}</p>}

          {restaurant.tags.length > 0 && (
            <section className="mt-5" aria-labelledby="tags-heading">
              <h2 id="tags-heading" className="sr-only">
                {t.detailPage.tagsHeading}
              </h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-bark-600">
                {restaurant.tags.map((tag) => (
                  <li key={tag.id} className="flex items-center gap-1.5">
                    <Icon name="check" className="size-4 text-leaf-500" strokeWidth={2.6} />
                    {tagLabel(tag, lang)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {restaurant.googlePlaceId && (
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.name)}&query_place_id=${restaurant.googlePlaceId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-warm mt-6 text-sm"
            >
              <Icon name="plate" className="size-4.5" />
              {t.detailPage.menuOnGoogle}
              <Icon name="arrow-right" className="size-4" />
            </a>
          )}
        </header>

        <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-24">
            <section aria-labelledby="info-heading">
              <SectionHeading id="info-heading" icon="info">{t.detailPage.info}</SectionHeading>

              {hasInfo && (
                <dl className="card mt-4 divide-y-2 divide-cream-100 px-5 py-1">
                  {restaurant.area && <InfoRow icon="map" label={t.detailPage.area} value={areaLabel(restaurant.area, lang)} />}
                  {address && <InfoRow icon="pin" label={t.detailPage.address} value={address} />}
                  {openingHours && <InfoRow icon="clock" label={t.detailPage.hours} value={openingHours} />}
                  {restaurant.priceRange && (
                    <InfoRow icon="yen" label={t.detailPage.price} value={t.priceRange[restaurant.priceRange]} />
                  )}
                  {restaurant.phone && (
                    <InfoRow
                      icon="phone"
                      label={t.detailPage.phone}
                      value={
                        <a href={`tel:${restaurant.phone}`} className="text-link">
                          {restaurant.phone}
                        </a>
                      }
                    />
                  )}
                  {restaurant.websiteUrl && (
                    <InfoRow
                      icon="globe"
                      label={t.detailPage.website}
                      value={
                        <a
                          href={restaurant.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-link break-all"
                        >
                          {restaurant.websiteUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                        </a>
                      }
                    />
                  )}
                </dl>
              )}

              {!hasContactInfo && (
                <p className="mt-3 text-sm text-bark-500">{t.detailPage.noContactInfo}</p>
              )}
            </section>

            <RestaurantDataInfo key={restaurant.id} restaurant={restaurant} />

            {restaurant.source === 'SEED' && (
              <p className="hand-drawn mt-4 bg-apricot-100 px-4 py-3 text-xs text-bark-600">
                {t.detailPage.seedNotice}
              </p>
            )}
          </div>
        </aside>

        <div className="min-w-0 space-y-10">
          <section aria-labelledby="map-heading">
            <SectionHeading id="map-heading" icon="pin">{t.detailPage.mapHeading}</SectionHeading>
            <div className="hand-drawn-alt crayon-border relative isolate mt-4 overflow-hidden shadow-soft">
              <RestaurantMiniMap
                latitude={restaurant.latitude}
                longitude={restaurant.longitude}
                name={name ?? restaurant.name}
                vegetarianType={restaurant.vegetarianType}
                height={320}
                branches={(branches.data ?? []).map((b) => ({
                  id: b.id,
                  latitude: b.latitude,
                  longitude: b.longitude,
                  name: b.name,
                  vegetarianType: b.vegetarianType,
                }))}
              />
            </div>

            {branches.data && branches.data.length > 0 && (
              <div className="mt-5">
                <h3 className="font-display text-lg text-bark-800">
                  {t.detailPage.branchesHeading(branches.data.length)}
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2.5">
                  {branches.data.map((branch) => (
                    <li key={branch.id} className="max-w-full">
                      <Link
                        to={`/restaurants/${branch.id}`}
                        className="card card-interactive flex items-center gap-1.5 px-3 py-1.5 text-sm text-bark-600 hover:text-leaf-700"
                      >
                        <Icon name="pin" className="size-4 shrink-0 text-berry-500" />
                        <span className="truncate">
                          {branch.area ? areaLabel(branch.area, lang) : (branch.address ?? branch.name)}
                        </span>
                        <span className="shrink-0 text-xs text-bark-500">{formatDistance(restaurant, branch)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Reloading the restaurant after a review change refreshes the aggregate
              rating in the header, which is derived from review data. */}
          <ReviewSection restaurantId={restaurant.id} onChanged={reload} />
        </div>
      </div>
    </article>
  )
}

interface InfoRowProps {
  icon: IconName
  label: string
  value: React.ReactNode
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <div className="grid grid-cols-[1.25rem_1fr] gap-x-3 py-3">
      <Icon name={icon} className="mt-0.5 size-5 text-leaf-500" />
      <div className="min-w-0">
        <dt className="text-xs text-bark-500">{label}</dt>
        <dd className="whitespace-pre-line break-words text-sm text-bark-800">{value}</dd>
      </div>
    </div>
  )
}

function NotFound() {
  const { t } = useLanguage()
  return (
    <div className="mx-auto max-w-xl px-5 pt-20 text-center">
      <Mascot mood="crying" size={104} className="mx-auto" />
      <h1 className="font-display mt-4 text-3xl text-bark-800">{t.detailPage.notFoundTitle}</h1>
      <p className="mt-3 text-bark-600">{t.detailPage.notFoundBody}</p>
      <Link
        to="/"
        className="btn btn-primary mt-8"
      >
        {t.detailPage.notFoundCta}
      </Link>
    </div>
  )
}
