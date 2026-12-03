import { prettyDateTime } from '@/lib/api/normalize'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function NotificationRow({ notification, busy, onMarkRead }) {
  const { title, body, createdAt, isRead } = notification
  return (
    <li className={cn('flex items-start justify-between gap-4 rounded-2xl border border-[#172B2C]/10 bg-white p-4', !isRead && 'border-[#174B4E]/30')}>
      <div className='min-w-0'>
        <p className='font-medium text-[#172B2C]'>
          {!isRead && <span className='sr-only'>غير مقروء: </span>}
          {title}
        </p>
        {body && <p className='mt-1 text-[14px] leading-[1.7] text-[#595959]'>{body}</p>}
        {createdAt && <p className='mt-1.5 text-[12px] text-[#595959]'>{prettyDateTime(createdAt)}</p>}
      </div>
      {!isRead && (
        <Button type='button' size='sm' variant='outline' disabled={busy} aria-label={`تعليم «${title}» كمقروء`} onClick={() => onMarkRead(notification)}>
          مقروء
        </Button>
      )}
    </li>
  )
}
