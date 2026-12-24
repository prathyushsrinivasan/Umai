import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { SetStateAction } from 'react'

import { fetchAreas, fetchCategories, searchRestaurants } from '../api/restaurants'
import { RestaurantPhoto } from '../components/restaurant/RestaurantPhoto'
import { Chip } from '../components/ui/Chip'
import { DietBadge } from '../components/ui/DietBadge'
import { Icon } from '../components/ui/Icon'
import { Pagination } from '../components/ui/Pagination'
import { Rating } from '../components/ui/Rating'
import { SearchField } from '../components/ui/SearchField'
import { CardSkeletonGrid, EmptyState, ErrorState } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { areaLabel, categoryLabel } from '../i18n/dataLabels'
import { useLanguage } from '../i18n/useLanguage'
import { useRomanized } from '../i18n/useRomanized'
import { FILTERABLE_VEGETARIAN_TYPES, PRICE_RANGES, PRICE_RANGE_SYMBOLS } from '../lib/labels'
import { VEGETARIAN_PIN_COLORS } from '../lib/pinColors'
import type { PriceRange, RestaurantSummary, VegetarianType } from '../types/restaurant'

const PAGE_SIZE = 24
// The server groups matching branches before paginating.
const FETCH_LIMIT = PAGE_SIZE
const RATING_OPTIONS = [4, 4.5] as const

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

/**
 * The full browse experience: every restaurant, filterable and paginated, for anyone
 * who wants to dig further than the home map's "what's currently on screen" view.
 */
export function RestaurantsPage() {
  const { lang, t } = useLanguage()
  const resultsRef = useRef<HTMLDivElement>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [params, setParams] = useSearchParams()
  const debouncedKeyword = params.get('keyword') ?? ''
  const [keyword, setKeyword] = useState(debouncedKeyword)
  const dietTypes = useMemo(() => params.getAll('vegetarianTypes').filter((value): value is VegetarianType => FILTERABLE_VEGETARIAN_TYPES.includes(value as VegetarianType)), [params])
  const categorySlugs = useMemo(() => params.getAll('categories'), [params])
  const areaSlugs = useMemo(() => params.getAll('areas'), [params])
  const priceRanges = useMemo(() => params.getAll('priceRanges').filter((value): value is PriceRange => PRICE_RANGES.includes(value as PriceRange)), [params])
  const rating = Number(params.get('minRating'))
  const minRating = rating >= 1 && rating <= 5 ? rating : null
  const rawPage = Number(params.get('page'))
  const page = Number.isInteger(rawPage) && rawPage >= 0 && rawPage <= 100_000 ? rawPage : 0

  useEffect(() => setKeyword(debouncedKeyword), [debouncedKeyword])
  useEffect(() => {
    if (keyword.trim() === debouncedKeyword) return
    const timer = setTimeout(() => setParams(current => {
      const next = new URLSearchParams(current)
      if (keyword.trim()) next.set('keyword', keyword.trim()); else next.delete('keyword')
      next.delete('page')
      return next
    }, { replace: true }), 350)
    return () => clearTimeout(timer)
  }, [keyword, debouncedKeyword, setParams])

  function setList<T extends string>(key: string, change: SetStateAction<T[]>) {
    setParams(current => {
      const next = new URLSearchParams(current)
      const values = typeof change === 'function' ? change(current.getAll(key) as T[]) : change
      next.delete(key); next.delete('page')
      values.forEach(value => next.append(key, value))
      return next
    })
  }
  const setDietTypes = (value: SetStateAction<VegetarianType[]>) => setList('vegetarianTypes', value)
  const setCategorySlugs = (value: SetStateAction<string[]>) => setList('categories', value)
  const setAreaSlugs = (value: SetStateAction<string[]>) => setList('areas', value)
  const setPriceRanges = (value: SetStateAction<PriceRange[]>) => setList('priceRanges', value)
  function setMinRating(value: number | null) {
    setParams(current => { const next = new URLSearchParams(current); next.delete('page'); if (value === null) next.delete('minRating'); else next.set('minRating', String(value)); return next })
  }
  function setPage(value: number) {
    setParams(current => { const next = new URLSearchParams(current); next.set('page', String(value)); return next })
    // The pager sits below the grid, so the new page would otherwise open at its end.
    resultsRef.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
  }

  const loadCategories = useCallback((signal: AbortSignal) => fetchCategories(signal), [])
  const categories = useAsync(loadCategories)
  const loadAreas = useCallback((signal: AbortSignal) => fetchAreas(signal), [])
  const areas = useAsync(loadAreas)

  const loadResults = useCallback(
    (signal: AbortSignal) =>
      searchRestaurants(
        {
          keyword: debouncedKeyword || undefined,
          vegetarianTypes: dietTypes.length ? dietTypes : undefined,
          categories: categorySlugs.length ? categorySlugs : undefined,
          areas: areaSlugs.length ? areaSlugs : undefined,
          priceRanges: priceRanges.length ? priceRanges : undefined,
          minRating: minRating ?? undefined,
          size: FETCH_LIMIT,
          page,
          groupByName: true,
        },
        signal,
      ),
    [debouncedKeyword, dietTypes, categorySlugs, areaSlugs, priceRanges, minRating, page],
  )
  const results = useAsync(loadResults)

  // Each item represents a chain group already selected and counted by the server.
  const groups = useMemo(() => (results.data?.content ?? []).map((restaurant) => ({
    representative: restaurant, branchCount: restaurant.branchCount ?? 1,
  })), [results.data])
  const totalPages = Math.max(1, results.data?.totalPages ?? 1)

  // One removable pill per active filter, so what is applied stays visible even when the
  // filter panel is closed or scrolled away.
  const activeFilters = [
    ...(debouncedKeyword ? [{ key: 'keyword', label: debouncedKeyword, remove: () => setKeyword('') }] : []),
    ...dietTypes.map((type) => ({
      key: type,
      label: t.vegetarianType[type],
      remove: () => setDietTypes((current) => toggle(current, type)),
    })),
    ...categorySlugs.map((slug) => {
      const category = categories.data?.find((c) => c.slug === slug)
      return {
        key: `category-${slug}`,
        label: category ? categoryLabel(category, lang) : slug,
        remove: () => setCategorySlugs((current) => toggle(current, slug)),
      }
    }),
    ...areaSlugs.map((slug) => {
      const area = areas.data?.find((a) => a.slug === slug)
      return {
        key: `area-${slug}`,
        label: area ? areaLabel(area, lang) : slug,
        remove: () => setAreaSlugs((current) => toggle(current, slug)),
      }
    }),
    ...priceRanges.map((range) => ({
      key: range,
      label: t.priceRange[range],
      remove: () => setPriceRanges((current) => toggle(current, range)),
    })),
    ...(minRating ? [{ key: 'rating', label: t.browsePage.ratingAtLeast(minRating), remove: () => setMinRating(null) }] : []),
  ]

  function clearFilters() { setKeyword(''); setParams({}) }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-5 sm:pt-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-bark-500 transition-colors hover:text-leaf-600"
      >
        <Icon name="arrow-right" className="size-3.5 rotate-180" />
        {t.browsePage.backToMap}
      </Link>

      <header className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="font-display crayon-underline text-3xl text-bark-800">{t.browsePage.title}</h1>
        <p className="text-sm text-bark-500">{t.browsePage.subtitle}</p>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        <div className="card p-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:p-5 thin-scrollbar">
          <div className="flex gap-2.5">
            <SearchField
              value={keyword}
              onChange={setKeyword}
              placeholder={t.browsePage.searchPlaceholder}
              label={t.browsePage.searchAriaLabel}
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls="browse-filters"
              className="btn btn-secondary shrink-0 px-4 lg:hidden"
            >
              <Icon name="filter" className="size-4.5" />
              <span className="max-sm:sr-only">{t.browsePage.filters}</span>
            </button>
          </div>

          <div id="browse-filters" className={`mt-5 space-y-5 lg:block ${filtersOpen ? '' : 'hidden'}`}>
            <FilterGroup heading={t.browsePage.dietHeading}>
              {FILTERABLE_VEGETARIAN_TYPES.map((type) => (
                <Chip
                  key={type}
                  label={t.vegetarianType[type]}
                  selected={dietTypes.includes(type)}
                  onClick={() => setDietTypes((current) => toggle(current, type))}
                  leading={
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full ring-2 ring-white/70"
                      style={{ backgroundColor: VEGETARIAN_PIN_COLORS[type] }}
                    />
                  }
                />
              ))}
            </FilterGroup>

            {categories.data && categories.data.length > 0 && (
              <FilterGroup heading={t.browsePage.categoryHeading}>
                {categories.data.map((c) => (
                  <Chip
                    key={c.id}
                    label={categoryLabel(c, lang)}
                    selected={categorySlugs.includes(c.slug)}
                    onClick={() => setCategorySlugs((current) => toggle(current, c.slug))}
                  />
                ))}
              </FilterGroup>
            )}

            {areas.data && areas.data.length > 0 && (
              <FilterGroup heading={t.browsePage.areaHeading}>
                {areas.data.map((a) => (
                  <Chip
                    key={a.id}
                    label={areaLabel(a, lang)}
                    selected={areaSlugs.includes(a.slug)}
                    onClick={() => setAreaSlugs((current) => toggle(current, a.slug))}
                  />
                ))}
              </FilterGroup>
            )}

            <FilterGroup heading={t.browsePage.priceHeading}>
              {PRICE_RANGES.map((range) => (
                <Chip
                  key={range}
                  label={t.priceRange[range]}
                  selected={priceRanges.includes(range)}
                  onClick={() => setPriceRanges((current) => toggle(current, range))}
                />
              ))}
            </FilterGroup>

            <FilterGroup heading={t.browsePage.ratingHeading}>
              <Chip label={t.browsePage.ratingAny} selected={minRating === null} onClick={() => setMinRating(null)} />
              {RATING_OPTIONS.map((stars) => (
                <Chip
                  key={stars}
                  label={t.browsePage.ratingAtLeast(stars)}
                  selected={minRating === stars}
                  onClick={() => setMinRating(stars)}
                />
              ))}
            </FilterGroup>
          </div>
        </div>

        <div ref={resultsRef} aria-busy={results.loading} className="min-w-0 scroll-mt-20">
          <div className="mb-4 flex min-h-8 flex-wrap items-center gap-2">
            {results.data && !results.error && (
              <p role="status" className="mr-2 font-display text-lg text-bark-800">
                {t.browsePage.resultCount(results.data.totalElements)}
              </p>
            )}
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                onClick={filter.remove}
                aria-label={t.browsePage.removeFilter(filter.label)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-pill bg-leaf-100 py-1 pl-3 pr-2 text-xs font-medium text-leaf-700 transition-colors hover:bg-leaf-200"
              >
                {filter.label}
                <Icon name="close" className="size-3.5" />
              </button>
            ))}
            {activeFilters.length > 0 && (
              <button type="button" onClick={clearFilters} className="text-link text-xs">
                {t.browsePage.clearFilters}
              </button>
            )}
          </div>

          {results.error && <ErrorState onRetry={results.reload} />}
          {results.loading && !results.data && <CardSkeletonGrid count={9} />}

          {/* While a new query loads, the previous cards stay put and dim, so changing a
              filter does not flash the page empty. */}
          {results.data && !results.error && (
            <div className={`transition-opacity duration-200 ${results.loading ? 'pointer-events-none opacity-50' : ''}`}>
              {groups.length === 0 ? (
                <EmptyState title={t.browsePage.noResults}>
                  {activeFilters.length > 0 && (
                    <button type="button" onClick={clearFilters} className="btn btn-secondary btn-sm">
                      {t.browsePage.clearFilters}
                    </button>
                  )}
                </EmptyState>
              ) : (
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {groups.map((group, index) => (
                    <li
                      key={group.representative.id}
                      className="animate-rise"
                      style={{ animationDelay: `${Math.min(index, 11) * 30}ms` }}
                    >
                      <BrowseCard restaurant={group.representative} branchCount={group.branchCount} index={index} />
                    </li>
                  ))}
                </ul>
              )}
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterGroup({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xs font-medium text-bark-500">{heading}</h2>
      <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
    </section>
  )
}

function BrowseCard({ restaurant, branchCount, index }: { restaurant: RestaurantSummary; branchCount: number; index: number }) {
  const { lang, t } = useLanguage()
  const name = useRomanized(restaurant.name)
  const cuisines = restaurant.categories.map((c) => categoryLabel(c, lang)).join('・')

  return (
    <Link
      to={`/restaurants/${restaurant.id}`}
      className={`card card-interactive group flex h-full flex-col overflow-hidden ${index % 2 ? 'hand-drawn-alt' : ''}`}
    >
      <div className="overflow-hidden border-b-2 border-cream-200">
        <RestaurantPhoto
          imageUrl={restaurant.imageUrl}
          name={restaurant.name}
          categories={restaurant.categories}
          className="h-40 w-full transition-transform duration-300 ease-out group-hover:scale-104"
        />
      </div>
      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <DietBadge type={restaurant.vegetarianType} />
          {branchCount > 1 && <span className="text-xs text-bark-500">{t.home.branches(branchCount)}</span>}
        </div>
        <span className="mt-2 line-clamp-2 font-display text-lg leading-snug text-bark-800 transition-colors group-hover:text-leaf-600">
          {name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-bark-500">
          {restaurant.area && (
            <span className="flex items-center gap-1">
              <Icon name="pin" className="size-3.5 shrink-0" />
              {areaLabel(restaurant.area, lang)}
            </span>
          )}
          {cuisines && <span>{cuisines}</span>}
          {restaurant.priceRange && (
            <span title={t.priceRange[restaurant.priceRange]}>
              <span aria-hidden="true">{PRICE_RANGE_SYMBOLS[restaurant.priceRange]}</span>
              <span className="sr-only">{t.priceRange[restaurant.priceRange]}</span>
            </span>
          )}
        </span>
        <div className="mt-auto pt-3">
          <Rating
            averageRating={restaurant.averageRating}
            reviewCount={restaurant.reviewCount}
            googleRating={restaurant.googleRating}
            googleRatingCount={restaurant.googleRatingCount}
          />
        </div>
      </div>
    </Link>
  )
}
