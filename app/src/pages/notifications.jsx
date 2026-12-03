import { useState } from 'react'
import { useAction, useAsync } from '@/lib/async'
import { profile as profileApi } from '@/lib/api/endpoints'
import { items, total } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { Pagination } from '@/components/kit'
import { NotificationRow } from '@/components/notifications/notification-row'
import { notificationView } from '@/components/notifications/utils'

const PAGE_SIZE = 20

export default function Notifications() {
  const { run, isPending } = useAction()
  const [page, setPage] = useState(1)

  // GET /me/notifications: newest first, paged
  const state = useAsync(async () => {
    const res = await profileApi.notifications(page, PAGE_SIZE)
    return { list: items(res).map(notificationView), total: total(res) }
  }, [page])

  const setRead = (id, isRead) => state.setData(d => (d ? { ...d, list: d.list.map(n => (n.id === id ? { ...n, isRead } : n)) } : d))

  // Optimistic; PUT /me/notifications/{id}/read is idempotent
  const markRead = async notification => {
    const { id } = notification
    if (!id || isPending(id)) return
    setRead(id, true)
    const res = await run(id, () => profileApi.markNotificationRead(id))
    if (!res.ok) setRead(id, false)
  }

  const totalPages = Math.max(1, Math.ceil((state.data?.total || 0) / PAGE_SIZE))

  return (
    <div className='grid gap-5'>
      <header>
        <h1 className='text-[26px] font-semibold'>الإشعارات</h1>
        <p className='mt-1 text-[15px] text-[#595959]'>آخر تحديثات حسابك والطلبات والردود</p>
      </header>
      <AsyncState state={state} empty='لا توجد إشعارات جديدة' isEmpty={d => !d?.list.length} loadingLabel='جارٍ تحميل الإشعارات'>
        {data => (
          <>
            <ol className='grid gap-3'>
              {data.list.map((n, i) => (
                <NotificationRow key={n.id || i} notification={n} busy={isPending(n.id)} onMarkRead={markRead} />
              ))}
            </ol>
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </>
        )}
      </AsyncState>
    </div>
  )
}
