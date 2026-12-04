import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Mail } from 'lucide-react'
import { notificationView } from '@/components/notifications/utils'
import { Popover, PopoverPopup, PopoverTrigger } from '@/components/ui/popover'
import { Spinner } from '@/components/ui/spinner'
import { UserAvatar } from '@/components/user-avatar'
import { chat as chatApi, profile as profileApi } from '@/lib/api/endpoints'
import { items, pick } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'
import { cn } from '@/lib/utils'

function chatPreview(raw) {
  const peer = pick(raw, 'otherUser', 'peer', 'participant') || {}
  const last = pick(raw, 'lastMessage', 'last_message') || {}
  return {
    id: String(pick(raw, 'conversationId', 'id') ?? ''),
    peerId: String(pick(peer, 'userId', 'id') ?? ''),
    name: pick(peer, 'displayName', 'name') || pick(raw, 'peerName', 'title') || 'محادثة',
    avatar: pick(peer, 'avatarUrl', 'avatar') || '',
    message: (typeof last === 'string' ? last : pick(last, 'body', 'text')) || 'ابدأ المحادثة',
    unread: Number(pick(raw, 'unreadCount', 'unread_count') ?? 0),
    time: pick(raw, 'updatedAt', 'lastMessageAt') || '',
  }
}

function shortTime(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
  } catch {
    return ''
  }
}

export function NotificationsDropdown({ unread = 0 }) {
  const navigate = useNavigate()
  const [notifOpen, setNotifOpen] = useState(false)
  const [msgOpen, setMsgOpen] = useState(false)
  const [localRead, setLocalRead] = useState(() => new Set())
  const [localSeenChats, setLocalSeenChats] = useState(() => new Set())

  const notifState = useAsync(
    async () => items(await profileApi.notifications(1, 8)).map(notificationView),
    [notifOpen],
    { enabled: notifOpen },
  )

  const chatState = useAsync(
    async () => items(await chatApi.conversations()).map(chatPreview).filter(c => c.id).slice(0, 8),
    [msgOpen],
    { enabled: msgOpen },
  )

  const notifications = notifState.data || []
  const chats = chatState.data || []

  const unreadNotifCount = notifState.data
    ? notifications.filter(n => !n.isRead && !localRead.has(n.id)).length
    : unread

  const unreadChatCount = chats.reduce(
    (sum, c) => sum + (localSeenChats.has(c.id) ? 0 : c.unread),
    0,
  )

  const markOneRead = n => {
    if (!n.id) return
    setLocalRead(prev => new Set(prev).add(n.id))
    if (!n.isRead) profileApi.markNotificationRead(n.id).catch(() => {})
    setNotifOpen(false)
    navigate('/notifications')
  }

  const markAllRead = () => {
    const unreadItems = notifications.filter(n => !n.isRead && !localRead.has(n.id))
    if (!unreadItems.length) return
    setLocalRead(prev => {
      const next = new Set(prev)
      unreadItems.forEach(n => next.add(n.id))
      return next
    })
    unreadItems.forEach(n => profileApi.markNotificationRead(n.id).catch(() => {}))
  }

  const openChat = c => {
    setLocalSeenChats(prev => new Set(prev).add(c.id))
    if (c.unread > 0) chatApi.markRead(c.id).catch(() => {})
    setMsgOpen(false)
    navigate(`/messages/${encodeURIComponent(c.id)}`)
  }

  return (
    <div className='flex items-center gap-1 rounded-full border border-ink/14 bg-surface p-1'>
      {/* Messages Dropdown */}
      <Popover open={msgOpen} onOpenChange={setMsgOpen}>
        <PopoverTrigger
          aria-label={unreadChatCount > 0 ? `الرسائل (${unreadChatCount} غير مقروءة)` : 'الرسائل'}
          title='الرسائل'
          className={cn(
            'relative flex size-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
            msgOpen && 'bg-mint text-brand',
          )}
        >
          <Mail className='size-4' strokeWidth={1.8} aria-hidden='true' />
          {unreadChatCount > 0 && (
            <span className='absolute end-1.5 top-1.5 size-2 rounded-full bg-copper-solid ring-2 ring-surface' />
          )}
        </PopoverTrigger>

        <PopoverPopup align='end' side='bottom' sideOffset={10} className='w-80 max-w-[calc(100vw-2rem)] overflow-hidden p-0'>
          <div className='flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3'>
            <span className='flex items-center gap-2 text-[14px] font-semibold text-ink'>
              الرسائل
              {unreadChatCount > 0 && (
                <span className='rounded-full bg-mint px-2 py-0.5 text-[12px] font-medium text-brand tabular-nums'>
                  {unreadChatCount} غير مقروء
                </span>
              )}
            </span>
            <Link
              to='/messages'
              onClick={() => setMsgOpen(false)}
              className='text-[12px] text-ink-muted underline underline-offset-2 transition-colors hover:text-brand'
            >
              عرض الكل
            </Link>
          </div>

          <div className='max-h-[300px] overflow-y-auto p-1.5'>
            {chatState.loading ? (
              <div className='flex items-center justify-center gap-2 py-8 text-[13px] text-ink-muted'>
                <Spinner className='size-4 text-brand' />
                <span>جارٍ التحميل…</span>
              </div>
            ) : chats.length === 0 ? (
              <p className='py-8 text-center text-[13px] text-ink-muted'>لا توجد محادثات حالياً</p>
            ) : (
              chats.map(c => {
                const count = localSeenChats.has(c.id) ? 0 : c.unread
                return (
                  <button
                    key={c.id}
                    type='button'
                    onClick={() => openChat(c)}
                    className='flex w-full items-start gap-3 rounded-xl p-2 text-start transition-colors hover:bg-sand'
                  >
                    <UserAvatar userId={c.peerId} src={c.avatar} name={c.name} size={36} className='shrink-0' />
                    <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                      <span className='flex items-baseline justify-between gap-2'>
                        <span className={cn('truncate text-[13px] text-ink', count ? 'font-semibold' : 'font-medium')}>
                          {c.name}
                        </span>
                        {c.time && <span className='shrink-0 text-[12px] text-ink-muted tabular-nums'>{shortTime(c.time)}</span>}
                      </span>
                      <span className='line-clamp-1 text-[12px] text-ink-muted'>{c.message}</span>
                    </span>
                    {count > 0 && (
                      <span className='mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-solid text-[12px] font-medium text-white tabular-nums'>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </div>
        </PopoverPopup>
      </Popover>

      {/* Notifications Dropdown */}
      <Popover open={notifOpen} onOpenChange={setNotifOpen}>
        <PopoverTrigger
          aria-label={unreadNotifCount > 0 ? `الإشعارات (${unreadNotifCount} غير مقروء)` : 'الإشعارات'}
          title='الإشعارات'
          className={cn(
            'relative flex size-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
            notifOpen && 'bg-mint text-brand',
          )}
        >
          <Bell className='size-4' strokeWidth={1.8} aria-hidden='true' />
          {unreadNotifCount > 0 && (
            <span className='absolute end-1.5 top-1.5 size-2 rounded-full bg-copper-solid ring-2 ring-surface' />
          )}
        </PopoverTrigger>

        <PopoverPopup align='end' side='bottom' sideOffset={10} className='w-80 max-w-[calc(100vw-2rem)] overflow-hidden p-0'>
          <div className='flex items-center justify-between gap-3 border-b border-ink/10 px-4 py-3'>
            <span className='flex items-center gap-2 text-[14px] font-semibold text-ink'>
              الإشعارات
              {unreadNotifCount > 0 && (
                <span className='rounded-full bg-peach px-2 py-0.5 text-[12px] font-medium text-clay tabular-nums'>
                  {unreadNotifCount} جديد
                </span>
              )}
            </span>
            <button
              type='button'
              onClick={markAllRead}
              className='cursor-pointer whitespace-nowrap text-[12px] text-ink-muted transition-colors hover:text-brand'
            >
              تحديد الكل كمقروء
            </button>
          </div>

          <div className='max-h-[300px] overflow-y-auto p-1.5'>
            {notifState.loading ? (
              <div className='flex items-center justify-center gap-2 py-8 text-[13px] text-ink-muted'>
                <Spinner className='size-4 text-brand' />
                <span>جارٍ التحميل…</span>
              </div>
            ) : notifications.length === 0 ? (
              <p className='py-8 text-center text-[13px] text-ink-muted'>لا توجد إشعارات جديدة</p>
            ) : (
              notifications.map(n => {
                const isUnread = !n.isRead && !localRead.has(n.id)
                return (
                  <button
                    key={n.id}
                    type='button'
                    onClick={() => markOneRead(n)}
                    className='flex w-full items-start gap-3 rounded-xl p-2 text-start transition-colors hover:bg-sand'
                  >
                    <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-brand'>
                      <Bell className='size-4' aria-hidden='true' />
                    </span>
                    <span className='min-w-0 flex-1'>
                      <span className={cn('block text-[13px] leading-snug text-ink', isUnread ? 'font-semibold' : 'font-medium')}>
                        {n.title || n.body || 'إشعار جديد'}
                      </span>
                      {n.body && n.title && (
                        <span className='mt-0.5 line-clamp-1 block text-[12px] text-ink-muted'>{n.body}</span>
                      )}
                      {n.time && (
                        <span className='mt-0.5 block text-[12px] text-ink-muted/80'>{n.time}</span>
                      )}
                    </span>
                    {isUnread && <span className='mt-1.5 size-2 shrink-0 rounded-full bg-copper-solid' aria-label='غير مقروء' />}
                  </button>
                )
              })
            )}
          </div>

          <div className='border-t border-ink/10 px-4 py-2.5 text-center'>
            <Link
              to='/notifications'
              onClick={() => setNotifOpen(false)}
              className='text-[12px] text-ink-muted underline underline-offset-2 transition-colors hover:text-brand'
            >
              عرض كل الإشعارات
            </Link>
          </div>
        </PopoverPopup>
      </Popover>
    </div>
  )
}
