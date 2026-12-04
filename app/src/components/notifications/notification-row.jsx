import { prettyDateTime } from '@/lib/api/normalize'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function NotificationRow({ notification, busy, onMarkRead }) {
  const { title, body, createdAt, isRead } = notification
  return (
    <li className={cn('flex items-start justify-between gap-4 rounded-2xl border border-ink/10 bg-surface p-4', !isRead && 'border-brand/30')}>
      <div className='min-w-0'>
        <p className='font-medium text-ink'>
          {!isRead && <span className='sr-only'>غير مقروء: </span>}
          {title}
        </p>
        {body && <p className='mt-1 text-[14px] leading-[1.7] text-ink-muted'>{body}</p>}
        {createdAt && <p className='mt-1.5 text-[12px] text-ink-muted'>{prettyDateTime(createdAt)}</p>}
      </div>
      {!isRead && (
        <Button type='button' size='sm' variant='outline' disabled={busy} aria-label={`تعليم «${title}» كمقروء`} onClick={() => onMarkRead(notification)}>
          مقروء
        </Button>
      )}
    </li>
  )
}
