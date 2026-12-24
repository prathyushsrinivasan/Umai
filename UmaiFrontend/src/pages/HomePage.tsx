import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Marker as LeafletMarker } from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'

import { fetchCategories, fetchRestaurantsInBounds, searchRestaurants } from '../api/restaurants'
import { MapBoundsWatcher } from '../components/map/MapBoundsWatcher'
import { CoverageNotice } from '../components/restaurant/CoverageNotice'
import { RestaurantPhoto } from '../components/restaurant/RestaurantPhoto'
import { Chip } from '../components/ui/Chip'
import { DietBadge } from '../components/ui/DietBadge'
import { Icon } from '../components/ui/Icon'
import { Mascot } from '../components/ui/Mascot'
import { Rating } from '../components/ui/Rating'
import { SearchField } from '../components/ui/SearchField'
import { EmptyState, ErrorState, RowSkeletonList } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { groupByName } from '../lib/chains'
import { matchKnownPlace } from '../lib/places'
import { areaLabel, categoryLabel } from '../i18n/dataLabels'
import { useLanguage } from '../i18n/useLanguage'
import { useRomanized } from '../i18n/useRomanized'
import {
  OSM_ATTRIBUTION,
  OSM_TILE_URL,
  TOKYO_CENTER,
  TOKYO_DEFAULT_ZOOM,
  markerIcon,
} from '../lib/leaflet'
import { FILTERABLE_VEGETARIAN_TYPES } from '../lib/labels'
import { VEGETARIAN_PIN_COLORS } from '../lib/pinColors'
import type { Category, MapBounds, RestaurantSummary, VegetarianType } from '../types/restaurant'

/** Keyword search results are capped here — plenty for a results list, no pagination UI. */
const SEARCH_RESULT_LIMIT = 60

/** Zoom used when focusing a single restaurant from the list or a marker click. */
const FOCUS_ZOOM = 16

/** Cards shown before "show more". On a phone the list is the page, so it must stay short. */
const LIST_STEP = 20

/** Below this zoom the whole city is in view, so pins are drawn smaller. */
const FULL_PIN_ZOOM = 14

/** Pixels to drop the focused pin below centre, leaving room for its popup above it. */
const POPUP_OFFSET = 120

/**
 * Home — a map-first view of live Tokyo restaurants. Everything is on one screen:
 * the map, a synchronised list, and inline filters (keyword, diet, cuisine).
 *
 * Three ways results are populated:
 * - No keyword: panning or zooming re-queries whatever's in the visible map bounds,
 *   and diet/cuisine filters narrow that set client-side.
 * - A neighbourhood name (e.g. 秋葉原): the map flies there and viewport mode takes over,
 *   so you see everything in that area — not just places with the word in their name.
 * - Any other keyword: search runs against the *whole* dataset and the map flies to fit
 *   the matches, so the map and list always agree.
 */
export function HomePage() {
  const { t } = useLanguage()
  const markerRefs = useRef(new Map<number, LeafletMarker>())
  const mapFrameRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  /** Set when a selection still has to be scrolled to in the list. */
  const pendingScroll = useRef(false)
  const scrolledGroups = useRef<unknown>(null)
  const [flyTarget, setFlyTarget] = useState<FlyTarget | null>(null)
  const [bounds, setBounds] = useState<MapBounds | null>(null)
  const [all, setAll] = useState<RestaurantSummary[]>([])
  const [total, setTotal] = useState(0)
  const [truncated, setTruncated] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  // Filters.
  const [keyword, setKeyword] = useState('')
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [diet, setDiet] = useState<VegetarianType | null>(null)
  const [category, setCategory] = useState<string | null>(null)

  const loadCategories = useCallback((signal: AbortSignal) => fetchCategories(signal), [])
  const categories = useAsync(loadCategories)

  const requestRef = useRef<AbortController | null>(null)
  const handleBoundsChange = useCallback((next: MapBounds) => setBounds(next), [])

  // Selecting a restaurant (from the list or a marker) centres the map on it and opens
  // its popup, so the list and the map always agree about what you're looking at. The
  // fly itself is done by <MapFlyer> (which holds the live map via useMap); we just set
  // the target. `offset` drops the pin below centre so the popup above it fits.
  const focusRestaurant = useCallback((restaurant: RestaurantSummary) => {
    setSelectedId(restaurant.id)
    pendingScroll.current = true
    markerRefs.current.get(restaurant.id)?.openPopup()
    setFlyTarget({ lat: restaurant.latitude, lng: restaurant.longitude, zoom: FOCUS_ZOOM, offset: true })
  }, [])

  // Choosing from the list. On a phone the map sits above the list, out of sight by the
  // time you tap a card, so bring it back into view.
  const selectFromList = useCallback((restaurant: RestaurantSummary) => {
    focusRestaurant(restaurant)
    const frame = mapFrameRef.current
    if (frame && frame.getBoundingClientRect().top < 0) {
      // Instant: a smooth scroll is cut short when the list below reloads mid-way.
      frame.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [focusRestaurant])

  // Hovering a card lifts its pin(s). Done on the DOM node: re-rendering a few hundred
  // markers per mouse move would be far too slow.
  const highlightPins = useCallback((members: RestaurantSummary[], on: boolean) => {
    for (const { id } of members) {
      const marker = markerRefs.current.get(id)
      marker?.getElement()?.classList.toggle('umai-marker-hover', on)
      marker?.setZIndexOffset(on ? 1000 : 0)
    }
  }, [])

  // The reset control: back to all of Tokyo, filters cleared.
  const resetView = useCallback(() => {
    setKeyword('')
    setDiet(null)
    setCategory(null)
    setSelectedId(null)
    setFlyTarget({ lat: TOKYO_CENTER[0], lng: TOKYO_CENTER[1], zoom: TOKYO_DEFAULT_ZOOM })
  }, [])

  // Debounced so every keystroke doesn't fire a request.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keyword.trim()), 350)
    return () => clearTimeout(timer)
  }, [keyword])

  // A neighbourhood name flies the map there; viewport mode then loads that area.
  const geoPlace = useMemo(() => matchKnownPlace(debouncedKeyword), [debouncedKeyword])
  useEffect(() => {
    if (geoPlace) setFlyTarget({ lat: geoPlace.center[0], lng: geoPlace.center[1], zoom: geoPlace.zoom })
  }, [geoPlace])

  const searching = debouncedKeyword.length > 0 && !geoPlace

  // Viewport-driven load — while there's no active keyword search (a neighbourhood match
  // counts as viewport mode, since it just moves the map).
  useEffect(() => {
    if (searching) return
    if (!bounds) return
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)

    fetchRestaurantsInBounds({ ...bounds, vegetarianTypes: diet ? [diet] : undefined, categories: category ? [category] : undefined }, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setAll(data.restaurants)
        setTotal(data.totalInBounds)
        setTruncated(data.truncated)
        setLoading(false)
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setError(cause instanceof Error ? cause : new Error(String(cause)))
        setLoading(false)
      })

    return () => controller.abort()
  }, [bounds, searching, diet, category])

  // Keyword-driven load — searches every restaurant, regardless of what the map
  // happens to be showing right now.
  useEffect(() => {
    if (!searching) return
    requestRef.current?.abort()
    const controller = new AbortController()
    requestRef.current = controller
    setLoading(true)
    setError(null)

    searchRestaurants(
      {
        keyword: debouncedKeyword,
        vegetarianTypes: diet ? [diet] : undefined,
        categories: category ? [category] : undefined,
        size: SEARCH_RESULT_LIMIT,
      },
      controller.signal,
    )
      .then((page) => {
        if (controller.signal.aborted) return
        setAll(page.content)
        setTotal(page.totalElements)
        setTruncated(page.totalElements > page.content.length)
        setLoading(false)
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setError(cause instanceof Error ? cause : new Error(String(cause)))
        setLoading(false)
      })

    return () => controller.abort()
  }, [searching, debouncedKeyword, diet, category])

  // Every filter is applied by the server before its viewport limit.
  const restaurants = all

  // Chains (same name, many branches) collapse to one entry in the list; the map still
  // shows every branch as its own pin.
  const groups = useMemo(() => groupByName(restaurants), [restaurants])

  const [listLimit, setListLimit] = useState(LIST_STEP)
  useEffect(() => setListLimit(LIST_STEP), [groups])
  // A pin picked on the map always has its card in the list, however far down it is.
  const selectedIndex = groups.findIndex((group) => group.members.some((m) => m.id === selectedId))
  const visibleGroups = groups.slice(0, Math.max(listLimit, selectedIndex + 1))

  // Picking a pin scrolls its card into view, now and again once the list for the new
  // map position has loaded. Only the list itself scrolls, never the page.
  useEffect(() => {
    const list = listRef.current
    const reloaded = scrolledGroups.current !== groups
    scrolledGroups.current = groups
    if (!pendingScroll.current || !list || loading) return
    // Moving the map to the pin reloads the list, so stay pending until that has arrived.
    if (reloaded) pendingScroll.current = false
    const card = list.querySelector<HTMLElement>('[data-selected=true]')
    if (!card) return
    const offset = card.getBoundingClientRect().top - list.getBoundingClientRect().top
    // After a reload, always place it directly: that also cancels a smooth scroll still
    // running towards where the card was in the old list.
    if (reloaded || offset < 0 || offset + card.offsetHeight > list.clientHeight) {
      list.scrollTo({ top: list.scrollTop + offset - 8, behavior: reloaded ? 'instant' : 'smooth' })
    }
  }, [groups, selectedId, loading])

  const activeFilters = Boolean(searching || diet || category)
  const browseParams = new URLSearchParams()
  if (debouncedKeyword) browseParams.set('keyword', debouncedKeyword)
  if (diet) browseParams.set('vegetarianTypes', diet)
  if (category) browseParams.set('categories', category)
  const browseUrl = `/restaurants?${browseParams}`

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-5 sm:pt-6">
      <header className="flex items-center gap-3">
        <Mascot mood="happy" size={56} className="shrink-0 -rotate-6" />
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight text-bark-800 sm:text-[2rem]">{t.home.title}</h1>
          <CoverageNotice />
        </div>
      </header>

      <FilterBar
        keyword={keyword}
        onKeyword={setKeyword}
        diet={diet}
        onDiet={setDiet}
        category={category}
        onCategory={setCategory}
        categories={categories.data ?? []}
      />

      {/* --map-h is shared so that, side by side, the list ends exactly where the map does. */}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-6 [--map-h:clamp(300px,48svh,460px)] lg:grid-cols-[minmax(0,1fr)_390px] lg:[--map-h:clamp(480px,calc(100svh-272px),820px)]">
        <div ref={mapFrameRef} className="hand-drawn crayon-frame relative scroll-mt-20 shadow-soft">
          <div className="hand-drawn relative isolate overflow-hidden">
            <MapContainer
              center={TOKYO_CENTER}
              zoom={TOKYO_DEFAULT_ZOOM}
              scrollWheelZoom
              style={{ height: 'var(--map-h)', width: '100%' }}
              aria-label={t.home.mapAriaLabel}
            >
              <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
              <MapFlyer target={flyTarget} />
              <MapBoundsWatcher onBoundsChange={handleBoundsChange} />
              <PinScaler />
              <MapSearchFitter searching={searching} restaurants={restaurants} />
              {restaurants.map((restaurant) => (
                <Marker
                  key={restaurant.id}
                  ref={(instance) => {
                    if (instance) markerRefs.current.set(restaurant.id, instance)
                    else markerRefs.current.delete(restaurant.id)
                  }}
                  position={[restaurant.latitude, restaurant.longitude]}
                  icon={markerIcon(restaurant.vegetarianType, selectedId === restaurant.id)}
                  title={restaurant.name}
                  eventHandlers={{ click: () => focusRestaurant(restaurant) }}
                >
                  <Popup autoPan={false}>
                    <MarkerPreview restaurant={restaurant} />
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            {/* Reset back to all of Tokyo — overlaid on the map, top-right. */}
            <button
              type="button"
              onClick={resetView}
              className="hand-drawn font-display absolute right-3 top-3 z-[1000] flex cursor-pointer items-center gap-1.5 border-2 border-bark-400 bg-cream-50 px-3 py-1 text-sm text-bark-800 shadow-sticker transition hover:bg-leaf-50 hover:text-leaf-700 active:scale-95"
            >
              <Icon name="map" className="size-4 text-leaf-600" />
              {t.home.resetMap}
            </button>
          </div>
        </div>

        <aside
          aria-label={t.home.resultsAriaLabel}
          aria-busy={loading}
          className="flex min-w-0 flex-col lg:h-[calc(var(--map-h)+16px)]"
        >
          <div className="flex items-center justify-between gap-3 pb-2">
            <h2 className="flex min-w-0 items-baseline gap-2">
              <span className="font-display truncate text-xl text-bark-800">
                {searching ? t.home.searchResultsHeading : t.home.resultsHeading}
              </span>
              <span className="shrink-0 text-sm font-normal text-bark-500">
                {loading ? t.home.updating : `${groups.length}${activeFilters ? ` / ${total}` : ''}`}
              </span>
            </h2>
            <Link to={browseUrl} className="text-link flex shrink-0 items-center gap-1 text-sm font-medium">
              {t.home.browseAllCta}
              <Icon name="arrow-right" className="size-3.5" />
            </Link>
          </div>

          {truncated && (
            <p className="hand-drawn mb-2 bg-apricot-100 px-4 py-2 text-xs text-bark-800">{t.home.truncatedNotice}</p>
          )}

          {error && <ErrorState onRetry={() => setBounds((current) => (current ? { ...current } : null))} />}

          {!error && loading && groups.length === 0 && (
            <div className="min-h-0 overflow-hidden px-1 pt-1">
              <RowSkeletonList />
            </div>
          )}

          {!error && !loading && groups.length === 0 && (
            <EmptyState
              title={searching ? t.home.noResultsSearch : activeFilters ? t.home.noResultsFiltered : t.home.noResultsInBounds}
            >
              <button type="button" onClick={resetView} className="btn btn-secondary btn-sm">
                <Icon name="map" className="size-4" />
                {t.home.resetMap}
              </button>
            </EmptyState>
          )}

          {/* `relative` matters: the cards contain visually-hidden (absolutely positioned)
              text, which otherwise escapes this scroll area and stretches the whole page. */}
          {!error && groups.length > 0 && (
            <ul
              ref={listRef}
              className={`thin-scrollbar relative min-h-0 space-y-3 transition-opacity lg:overflow-y-auto lg:overscroll-contain lg:px-1.5 lg:pb-3 lg:pt-1 ${
                loading ? 'opacity-60' : ''
              }`}
            >
              {visibleGroups.map((group, index) => (
                <ResultRow
                  key={group.representative.id}
                  restaurant={group.representative}
                  branchCount={group.members.length}
                  index={index}
                  selected={group.members.some((m) => m.id === selectedId)}
                  onSelect={() => selectFromList(group.representative)}
                  onHover={(on) => highlightPins(group.members, on)}
                />
              ))}
              {visibleGroups.length < groups.length && (
                <li>
                  <button
                    type="button"
                    onClick={() => setListLimit(visibleGroups.length + LIST_STEP)}
                    className="btn btn-secondary btn-sm w-full"
                  >
                    {t.home.showMore(groups.length - visibleGroups.length)}
                  </button>
                </li>
              )}
            </ul>
          )}
        </aside>
      </div>
    </div>
  )
}

/** Where the map should fly next. A fresh object each time re-triggers the fly. */
interface FlyTarget {
  lat: number
  lng: number
  zoom: number
  /** Drop the point below centre, leaving room above for a popup. */
  offset?: boolean
}

/**
 * Flies the map whenever `target` changes. Uses `useMap`, so it always drives the live
 * map instance — lifting the map into page state instead goes stale across this
 * react-leaflet version's remounts, silently no-oping every fly.
 */
function MapFlyer({ target }: { target: FlyTarget | null }) {
  const map = useMap()
  useEffect(() => {
    if (!target) return
    // setView, not flyTo: an instant move is what item 4 wants (no lag, no re-adjustment),
    // and the offset drops the pin below centre so its popup fits above without a re-pan.
    if (target.offset) {
      const point = map.project([target.lat, target.lng], target.zoom).subtract([0, POPUP_OFFSET])
      map.setView(map.unproject(point, target.zoom), target.zoom)
    } else {
      map.setView([target.lat, target.lng], target.zoom)
    }
  }, [target, map])
  return null
}

/** Marks the map as zoomed out, which shrinks the pins (see `.umai-map-far`). */
function PinScaler() {
  const map = useMap()
  useEffect(() => {
    const update = () => map.getContainer().classList.toggle('umai-map-far', map.getZoom() < FULL_PIN_ZOOM)
    update()
    map.on('zoomend', update)
    return () => {
      map.off('zoomend', update)
    }
  }, [map])
  return null
}

/**
 * While a keyword search is active, flies the map to fit whatever matched — search
 * results can be anywhere in Tokyo, not just the area the map already happened to be
 * showing, so without this the map and the list would silently disagree.
 */
function MapSearchFitter({ searching, restaurants }: { searching: boolean; restaurants: RestaurantSummary[] }) {
  const map = useMap()

  useEffect(() => {
    if (!searching || restaurants.length === 0) return

    const [only] = restaurants
    if (restaurants.length === 1 && only) {
      map.setView([only.latitude, only.longitude], 15)
      return
    }

    const points: [number, number][] = restaurants.map((r) => [r.latitude, r.longitude])
    map.fitBounds(points, { padding: [48, 48], maxZoom: 15 })
    // Re-fit only when the search itself changes the result set, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, restaurants])

  return null
}

interface FilterBarProps {
  keyword: string
  onKeyword: (value: string) => void
  diet: VegetarianType | null
  onDiet: (value: VegetarianType | null) => void
  category: string | null
  onCategory: (value: string | null) => void
  categories: Category[]
}

function FilterBar({ keyword, onKeyword, diet, onDiet, category, onCategory, categories }: FilterBarProps) {
  const { lang, t } = useLanguage()
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex w-full gap-2.5 lg:w-auto lg:flex-1">
        <SearchField
          value={keyword}
          onChange={onKeyword}
          placeholder={t.home.searchPlaceholder}
          label={t.home.searchAriaLabel}
          className="min-w-0 flex-1"
        />
        <select
          value={category ?? ''}
          onChange={(event) => onCategory(event.target.value || null)}
          aria-label={t.home.categoryAriaLabel}
          className="field w-auto shrink-0 shadow-sticker"
        >
          <option value="">{t.home.categoryAll}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {categoryLabel(c, lang)}
            </option>
          ))}
        </select>
      </div>

      {/* Diet chips carry the pin colour as a dot, so they double as the map's legend —
          no separate key needed. On a phone they scroll sideways in one row. */}
      <div className="no-scrollbar -mx-4 flex max-w-[100vw] items-center gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <Chip label={t.home.all} selected={diet === null} onClick={() => onDiet(null)} />
        {FILTERABLE_VEGETARIAN_TYPES.map((type) => (
          <Chip
            key={type}
            label={t.vegetarianType[type]}
            selected={diet === type}
            onClick={() => onDiet(diet === type ? null : type)}
            leading={
              <span
                aria-hidden="true"
                className="size-2.5 rounded-full ring-2 ring-white/70"
                style={{ backgroundColor: VEGETARIAN_PIN_COLORS[type] }}
              />
            }
          />
        ))}
      </div>
    </div>
  )
}

function ResultRow({
  restaurant,
  branchCount,
  index,
  selected,
  onSelect,
  onHover,
}: {
  restaurant: RestaurantSummary
  branchCount: number
  index: number
  selected: boolean
  onSelect: () => void
  onHover: (on: boolean) => void
}) {
  const { lang, t } = useLanguage()
  const name = useRomanized(restaurant.name)
  const meta = [
    restaurant.area && areaLabel(restaurant.area, lang),
    restaurant.categories.map((c) => categoryLabel(c, lang)).join('・'),
  ].filter(Boolean)

  return (
    <li
      data-selected={selected}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{ animationDelay: `${Math.min(index, 10) * 25}ms` }}
      className={`card card-interactive animate-rise relative flex gap-3 p-2.5 ${index % 2 ? 'hand-drawn-alt' : ''} ${
        selected ? 'border-leaf-500 bg-leaf-50 ring-4 ring-leaf-100' : ''
      }`}
    >
      <RestaurantPhoto
        imageUrl={restaurant.imageUrl}
        name={restaurant.name}
        categories={restaurant.categories}
        className="hand-drawn size-24 shrink-0"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <DietBadge type={restaurant.vegetarianType} />
          {branchCount > 1 && (
            <span className="text-xs text-bark-500">{t.home.branches(branchCount)}</span>
          )}
        </div>
        {/* The button's hit area covers the whole card; the details link sits above it. */}
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className="mt-1 cursor-pointer truncate text-left font-display text-base text-bark-800 after:absolute after:inset-0"
        >
          {name}
        </button>
        {meta.length > 0 && <p className="truncate text-xs text-bark-500">{meta.join(' · ')}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <Rating
            averageRating={restaurant.averageRating}
            reviewCount={restaurant.reviewCount}
            googleRating={restaurant.googleRating}
            googleRatingCount={restaurant.googleRatingCount}
          />
          <Link
            to={`/restaurants/${restaurant.id}`}
            aria-label={`${name} ${t.home.detailCta}`}
            className="relative z-10 flex shrink-0 items-center gap-1 rounded-pill bg-leaf-100 px-3 py-1 text-xs font-medium text-leaf-700 transition-colors hover:bg-leaf-500 hover:text-white"
          >
            {t.home.detailCta}
            <Icon name="arrow-right" className="size-3.5" />
          </Link>
        </div>
      </div>
    </li>
  )
}

function MarkerPreview({ restaurant }: { restaurant: RestaurantSummary }) {
  const { lang, t } = useLanguage()
  const name = useRomanized(restaurant.name)
  return (
    <div className="w-52">
      <RestaurantPhoto
        imageUrl={restaurant.imageUrl}
        name={restaurant.name}
        categories={restaurant.categories}
        className="hand-drawn h-26 w-full"
      />
      <DietBadge type={restaurant.vegetarianType} className="mt-2.5" />
      <p className="font-display mt-1 text-lg leading-snug text-bark-800">{name}</p>
      {restaurant.categories.length > 0 && (
        <p className="text-xs text-bark-500">
          {restaurant.categories.map((c) => categoryLabel(c, lang)).join('・')}
        </p>
      )}
      <div className="mt-1">
        <Rating
          averageRating={restaurant.averageRating}
          reviewCount={restaurant.reviewCount}
          googleRating={restaurant.googleRating}
          googleRatingCount={restaurant.googleRatingCount}
        />
      </div>
      <Link to={`/restaurants/${restaurant.id}`} className="btn btn-warm btn-sm mb-1 mt-3 w-full">
        {t.home.markerCta}
        <Icon name="arrow-right" className="size-4" />
      </Link>
    </div>
  )
}
