import { useEffect, useRef } from 'react'
import { prettyDateTime } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

// Chronological list of messageView() items; scrolls to the latest message when the list grows
export function MessageThread({ messages }) {
  const endRef = useRef(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages.length])

  return (
    <ol className='grid max-h-[480px] gap-3 overflow-auto pe-1' aria-label='الرسائل' aria-live='polite'>
      {messages.map((message, index) => (
        <li
          key={message.id || index}
          className={cn(
            'max-w-[80%] rounded-2xl px-4 py-3 text-[15px] leading-[1.7]',
            message.mine
              ? 'justify-self-end bg-[#174B4E] text-white'
              : 'justify-self-start bg-[#F4F9F9] text-[#172B2C]',
          )}
        >
          <span className='sr-only'>{message.mine ? 'أنت: ' : 'الطرف الآخر: '}</span>
          <p className='whitespace-pre-wrap break-words'>{message.body}</p>
          {message.sentAt && (
            <p className={cn('mt-1 text-[12px]', message.mine ? 'text-white/75' : 'text-[#595959]')}>
              {prettyDateTime(message.sentAt)}
            </p>
          )}
        </li>
      ))}
      <li ref={endRef} aria-hidden='true' className='h-px' />
    </ol>
  )
}
