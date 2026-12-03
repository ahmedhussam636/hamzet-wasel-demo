import { cn } from '@/lib/utils'
import { time } from './utils'

export function MessageBubble({ message, mine, otherName }) {
  return (
    <li
      className={cn(
        'max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[75%]',
        mine ? 'self-end rounded-ee-md bg-[#174B4E] text-white' : 'self-start rounded-es-md border border-[#172B2C]/12 bg-white text-[#172B2C]',
      )}
    >
      <span className='sr-only'>{mine ? 'أنت: ' : `${message.senderName || otherName}: `}</span>
      <p className='whitespace-pre-wrap break-words text-[16px] leading-[1.7]'>{message.text}</p>
      <p className={cn('mt-0.5 text-[13px] tabular-nums', mine ? 'text-white/80' : 'text-[#595959]')}>{time(message.sentAt)}</p>
    </li>
  )
}
