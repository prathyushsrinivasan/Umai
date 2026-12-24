import { useCallback, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { ApiError } from '../api/client'
import {
  approveRestaurant,
  fetchModerationQueue,
  rejectRestaurant,
  type RestaurantStatus,
} from '../api/moderation'
import { ReportsModeration, RestaurantEditor } from '../components/restaurant/ReportsModeration'
import { Chip } from '../components/ui/Chip'
import { DietBadge } from '../components/ui/DietBadge'
import { Icon } from '../components/ui/Icon'
import { Pagination } from '../components/ui/Pagination'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { useLanguage } from '../i18n/useLanguage'

const TABS: Array<{ status: RestaurantStatus; ja: string; en: string }> = [
  { status: 'PENDING', ja: '承認待ち', en: 'Pending' },
  { status: 'PUBLISHED', ja: '公開中', en: 'Published' },
  { status: 'REJECTED', ja: '却下', en: 'Rejected' },
]

/**
 * Moderation queue for submitted restaurants.
 *
 * Without this screen, holding submissions as PENDING would make them invisible to
 * everyone including their author — so `SUBMISSIONS_AUTO_PUBLISH=false` would be an
 * unusable setting rather than a safer one.
 */
export function ModerationPage() {
  const { lang, t } = useLanguage()
  const ja = lang === 'ja'
  const [editingId, setEditingId] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const [status, setStatus] = useState<RestaurantStatus>('PENDING')
  const [reloadToken, setReloadToken] = useState(0)
  const [actioningId, setActioningId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    (signal: AbortSignal) => fetchModerationQueue(status, page, signal),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [status, reloadToken, page],
  )
  const queue = useAsync(load)

  async function act(id: number, action: 'approve' | 'reject') {
    setActioningId(id)
    setError(null)

    try {
      await (action === 'approve' ? approveRestaurant(id) : rejectRestaurant(id))
      setReloadToken((token) => token + 1)
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : (ja ? '操作に失敗しました。' : 'That did not work. Please try again.'))
    } finally {
      setActioningId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-5">
      <header>
        <h1 className="font-display text-3xl text-bark-800">{t.nav.moderation}</h1>
      </header>

      <div role="group" aria-label={ja ? '状態で絞り込み' : 'Filter by status'} className="mt-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Chip
            key={tab.status}
            label={ja ? tab.ja : tab.en}
            selected={status === tab.status}
            onClick={() => { setStatus(tab.status); setPage(0) }}
          />
        ))}
      </div>

      {error && (
        <p role="alert" className="hand-drawn mt-4 bg-apricot-100 px-4 py-3 text-sm text-bark-800">
          {error}
        </p>
      )}

      <div className="mt-6">
        {queue.loading && <LoadingState />}
        {queue.error && <ErrorState onRetry={queue.reload} />}

        {queue.data && queue.data.totalElements === 0 && (
          <EmptyState
            title={
              status === 'PENDING'
                ? ja ? '承認待ちのお店はありません' : 'Nothing is waiting for approval'
                : ja ? '該当するお店はありません' : 'No restaurants here'
            }
            description={
              status === 'PENDING'
                ? ja ? '新しい投稿があるとここに表示されます。' : 'New submissions will show up here.'
                : ja ? '別の状態を選択してみてください。' : 'Try another status.'
            }
          />
        )}

        <ul className="space-y-4">
          <AnimatePresence initial={false}>
            {queue.data?.content.map((restaurant) => (
              <motion.li
                key={restaurant.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <DietBadge type={restaurant.vegetarianType} />
                    <h2 className="mt-1.5 font-display text-lg leading-snug text-bark-800">
                      <Link
                        to={`/restaurants/${restaurant.id}`}
                        className="transition-colors hover:text-leaf-600"
                      >
                        {restaurant.name}
                      </Link>
                    </h2>

                    {restaurant.address && (
                      <p className="mt-1 text-sm text-bark-600">{restaurant.address}</p>
                    )}
                    {restaurant.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-bark-600">
                        {restaurant.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditingId(editingId === restaurant.id ? null : restaurant.id)}>
                      <Icon name="edit" className="size-4" />
                      {ja ? '編集' : 'Edit'}
                    </button>
                    {status !== 'PUBLISHED' && (
                      <button
                        type="button"
                        disabled={actioningId === restaurant.id}
                        onClick={() => act(restaurant.id, 'approve')}
                        className="btn btn-primary btn-sm"
                      >
                        {ja ? '公開する' : 'Publish'}
                      </button>
                    )}
                    {status !== 'REJECTED' && (
                      <button
                        type="button"
                        disabled={actioningId === restaurant.id}
                        onClick={() => act(restaurant.id, 'reject')}
                        className="btn btn-secondary btn-danger btn-sm"
                      >
                        {ja ? '却下する' : 'Reject'}
                      </button>
                    )}
                  </div>
                </div>
                {editingId === restaurant.id && (
                  <RestaurantEditor id={editingId} onSaved={() => { setEditingId(null); setReloadToken(t => t + 1) }} onCancel={() => setEditingId(null)} />
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {queue.data && <Pagination page={page} totalPages={queue.data.totalPages} onChange={setPage} />}
      <ReportsModeration />
    </div>
  )
}
