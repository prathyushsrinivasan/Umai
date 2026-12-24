import { useCallback, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { ApiError } from '../api/client'
import { createRestaurant, fetchAreas, fetchCategories } from '../api/restaurants'
import { Chip } from '../components/ui/Chip'
import { FieldShell, RequiredMark, TextField } from '../components/ui/Field'
import type { IconName } from '../components/ui/Icon'
import { SectionHeading } from '../components/ui/SectionHeading'
import { useAsync } from '../hooks/useAsync'
import { areaLabel, categoryLabel } from '../i18n/dataLabels'
import { useLanguage } from '../i18n/useLanguage'
import { FILTERABLE_VEGETARIAN_TYPES, PRICE_RANGES } from '../lib/labels'
import type { PriceRange, VegetarianType } from '../types/restaurant'

/**
 * レストラン追加 — submission form for signed-in users.
 *
 * Only name, coordinates and diet classification are required: a contributor rarely
 * knows every detail, and leaving a field blank is better than guessing.
 */
export function SubmitRestaurantPage() {
  const navigate = useNavigate()
  const { lang, t } = useLanguage()

  const loadCategories = useCallback((signal: AbortSignal) => fetchCategories(signal), [])
  const loadAreas = useCallback((signal: AbortSignal) => fetchAreas(signal), [])
  const categories = useAsync(loadCategories)
  const areas = useAsync(loadAreas)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [vegetarianType, setVegetarianType] = useState<VegetarianType | null>(null)
  const [priceRange, setPriceRange] = useState<PriceRange | null>(null)
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [phone, setPhone] = useState('')
  const [openingHours, setOpeningHours] = useState('')
  const [categorySlugs, setCategorySlugs] = useState<string[]>([])
  const [areaSlug, setAreaSlug] = useState('')

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function toggleCategory(slug: string) {
    setCategorySlugs((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})

    if (!vegetarianType) {
      setError(t.submitPage.dietRequired)
      return
    }

    const lat = Number(latitude)
    const lon = Number(longitude)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setError(t.submitPage.coordinatesInvalid)
      return
    }

    setSubmitting(true)

    try {
      const created = await createRestaurant({
        name: name.trim(),
        description: description.trim() || undefined,
        address: address.trim() || undefined,
        latitude: lat,
        longitude: lon,
        vegetarianType,
        priceRange: priceRange ?? undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        phone: phone.trim() || undefined,
        openingHours: openingHours.trim() || undefined,
        categorySlugs,
        areaSlug: areaSlug || undefined,
      })

      navigate(`/restaurants/${created.id}`)
    } catch (cause) {
      if (cause instanceof ApiError) {
        // Surface per-field messages from the backend next to their inputs.
        const errors = cause.body?.fieldErrors ?? []
        if (errors.length > 0) {
          setFieldErrors(Object.fromEntries(errors.map((item) => [item.field, item.message])))
          setError(t.submitPage.checkFields)
        } else {
          setError(cause.message)
        }
      } else {
        setError(t.submitPage.failed)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pt-8 sm:px-5">
      <header>
        <h1 className="font-display text-3xl text-bark-800">{t.submitPage.title}</h1>
        <p className="mt-1 text-sm text-bark-600">{t.submitPage.subtitle}</p>
      </header>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <Section title={t.submitPage.basics} icon="plate">
          <TextField
            id="name"
            label={t.submitPage.name}
            required
            markRequired
            value={name}
            onChange={setName}
            maxLength={200}
            error={fieldErrors.name}
          />

          <FieldShell
            id="description"
            label={t.submitPage.description}
            hint={t.submitPage.descriptionHint}
            error={fieldErrors.description}
          >
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={4}
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={fieldErrors.description ? 'description-error' : 'description-hint'}
              className="field"
            />
          </FieldShell>

          <fieldset>
            <legend className="text-sm font-medium text-bark-600">
              {t.submitPage.diet} <RequiredMark />
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {FILTERABLE_VEGETARIAN_TYPES.map((type) => (
                <Chip
                  key={type}
                  label={t.vegetarianType[type]}
                  selected={vegetarianType === type}
                  onClick={() => setVegetarianType(type)}
                />
              ))}
            </div>
          </fieldset>

          {categories.data && (
            <fieldset>
              <legend className="text-sm font-medium text-bark-600">{t.submitPage.categories}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {categories.data.map((category) => (
                  <Chip
                    key={category.id}
                    label={categoryLabel(category, lang)}
                    selected={categorySlugs.includes(category.slug)}
                    onClick={() => toggleCategory(category.slug)}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </Section>

        <Section title={t.submitPage.location} icon="pin">
          <TextField
            id="address"
            label={t.submitPage.address}
            value={address}
            onChange={setAddress}
            maxLength={500}
            error={fieldErrors.address}
          />

          {areas.data && (
            <FieldShell id="area" label={t.submitPage.area}>
              <select
                id="area"
                value={areaSlug}
                onChange={(event) => setAreaSlug(event.target.value)}
                className="field"
              >
                <option value="">{t.submitPage.areaNone}</option>
                {areas.data.map((area) => (
                  <option key={area.id} value={area.slug}>
                    {areaLabel(area, lang)}
                  </option>
                ))}
              </select>
            </FieldShell>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="latitude"
              label={t.submitPage.latitude}
              required
              markRequired
              value={latitude}
              onChange={setLatitude}
              placeholder="35.6896"
              inputMode="decimal"
              error={fieldErrors.latitude}
            />
            <TextField
              id="longitude"
              label={t.submitPage.longitude}
              required
              markRequired
              value={longitude}
              onChange={setLongitude}
              placeholder="139.7006"
              inputMode="decimal"
              error={fieldErrors.longitude}
            />
          </div>
        </Section>

        <Section title={t.submitPage.details} icon="info">
          <fieldset>
            <legend className="text-sm font-medium text-bark-600">{t.submitPage.price}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => (
                <Chip
                  key={range}
                  label={t.priceRange[range]}
                  selected={priceRange === range}
                  onClick={() => setPriceRange(priceRange === range ? null : range)}
                />
              ))}
            </div>
          </fieldset>

          <TextField
            id="openingHours"
            label={t.submitPage.hours}
            value={openingHours}
            onChange={setOpeningHours}
            maxLength={500}
            placeholder={t.submitPage.hoursPlaceholder}
            error={fieldErrors.openingHours}
          />

          <TextField
            id="websiteUrl"
            label={t.submitPage.website}
            type="url"
            value={websiteUrl}
            onChange={setWebsiteUrl}
            placeholder="https://example.com"
            error={fieldErrors.websiteUrl}
          />

          <TextField
            id="phone"
            label={t.submitPage.phone}
            type="tel"
            value={phone}
            onChange={setPhone}
            placeholder="03-0000-0000"
            error={fieldErrors.phone}
          />
        </Section>

        {error && (
          <p role="alert" className="hand-drawn bg-apricot-100 px-4 py-3 text-sm text-bark-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full py-3 text-lg"
        >
          {submitting ? t.submitPage.submitting : t.submitPage.submit}
        </button>
      </form>
    </div>
  )
}

function Section({ title, icon, children }: { title: string; icon: IconName; children: React.ReactNode }) {
  return (
    <section className="card space-y-5 p-5 sm:p-6">
      <SectionHeading icon={icon}>{title}</SectionHeading>
      {children}
    </section>
  )
}
