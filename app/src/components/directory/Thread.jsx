import { panelClass } from '@/components/kit'
import { prettyDateTime } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

// Messages of one inquiry; the viewer's own messages are tinted
export function Thread({ messages, otherLabel }) {
  if (!messages.length) return null
  return (
    <ul className='grid gap-2'>
      {messages.map(m => (
        <li key={m.id} className={cn('rounded-xl px-4 py-2.5', m.mine ? 'bg-mint/60' : panelClass)}>
          <p className='flex flex-wrap items-baseline justify-between gap-2 text-[13px] text-ink-muted'>
            <span>{m.mine ? 'أنت' : (m.senderName || otherLabel)}</span>
            {m.sentAt && <time dateTime={m.sentAt} className='tabular-nums'>{prettyDateTime(m.sentAt)}</time>}
          </p>
          <p className='whitespace-pre-line text-[15px] leading-[1.7] text-ink'>{m.body}</p>
        </li>
      ))}
    </ul>
  )
}
