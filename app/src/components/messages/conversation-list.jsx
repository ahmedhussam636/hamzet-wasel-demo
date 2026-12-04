import { Link } from 'react-router-dom'
import { prettyDateTime } from '@/lib/api/normalize'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'

// One row per conversationView()
export function ConversationRow({ conversation }) {
  const { id, title, avatarUrl, preview, updatedAt, unread } = conversation
  return (
    <Link
      to={`/messages/${encodeURIComponent(id)}`}
      aria-label={unread > 0 ? `${title}، ${unread} رسائل غير مقروءة` : title}
      className={cn(cardClass, 'flex items-start justify-between gap-4 p-4 transition-colors hover:border-brand/40')}
    >
      <div className='flex min-w-0 items-center gap-3'>
        {avatarUrl ? (
          <img src={avatarUrl} alt='' aria-hidden='true' className='size-10 shrink-0 rounded-full border border-ink/12 object-cover' />
        ) : (
          <span aria-hidden='true' className='flex size-10 shrink-0 items-center justify-center rounded-full bg-mint font-semibold text-brand'>
            {title.slice(0, 1)}
          </span>
        )}
        <div className='min-w-0'>
          <p className='font-semibold text-ink'>{title}</p>
          {preview && <p className='mt-1 truncate text-[14px] text-ink-muted'>{preview}</p>}
        </div>
      </div>
      <div className='flex shrink-0 flex-col items-end gap-1.5'>
        {updatedAt && <span className='text-[12px] text-ink-muted'>{prettyDateTime(updatedAt)}</span>}
        {unread > 0 && (
          <span aria-hidden='true' className='rounded-full bg-copper-solid px-2 py-0.5 text-[12px] font-semibold text-white tabular-nums'>
            {unread}
          </span>
        )}
      </div>
    </Link>
  )
}

export function ConversationList({ conversations }) {
  return (
    <ul className='grid gap-3'>
      {conversations.map(c => (
        <li key={c.id}>
          <ConversationRow conversation={c} />
        </li>
      ))}
    </ul>
  )
}
