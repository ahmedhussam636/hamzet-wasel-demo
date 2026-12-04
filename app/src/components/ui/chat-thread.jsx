import { useEffect, useRef } from 'react'
import { CheckCheck } from 'lucide-react'
import { prettyDateTime } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

// Threaded chat message list with consecutive-sender grouping, timestamps, and auto-scroll.
// Each message: { id, body, mine, senderName?, sentAt? }
function ChatThread({
  messages = [],
  emptyTitle = 'لا توجد رسائل بعد',
  emptyDescription = 'ابدأ المحادثة بكتابة رسالتك الأولى',
  className,
}) {
  const endRef = useRef(null)
  const lastKey = messages[messages.length - 1]?.id ?? messages.length

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [lastKey])

  if (messages.length === 0) {
    return (
      <div className={cn('flex flex-1 flex-col items-center justify-center px-4 py-12 text-center', className)}>
        <p className='text-[15px] font-semibold text-ink'>{emptyTitle}</p>
        {emptyDescription && (
          <p className='mt-1 max-w-[40ch] text-[14px] leading-relaxed text-ink-muted'>{emptyDescription}</p>
        )}
      </div>
    )
  }

  return (
    <ol
      data-slot='chat-thread'
      aria-label='الرسائل'
      aria-live='polite'
      className={cn('flex flex-col gap-1.5 overflow-y-auto px-1', className)}
    >
      {messages.map((msg, i) => {
        const prev = messages[i - 1]
        const next = messages[i + 1]
        const sameAsPrev = prev && prev.mine === msg.mine
        const sameAsNext = next && next.mine === msg.mine
        const isMine = !!msg.mine

        return (
          <li
            key={msg.id || i}
            className={cn(
              'flex flex-col',
              isMine ? 'items-end' : 'items-start',
              !sameAsPrev && i > 0 && 'mt-3',
            )}
          >
            {!sameAsPrev && !isMine && msg.senderName && (
              <span className='mb-1 px-1 text-[12px] font-medium text-ink-muted'>
                {msg.senderName}
              </span>
            )}

            <div
              className={cn(
                'max-w-[82%] px-4 py-2.5 text-[14px] leading-[1.65] shadow-[0_1px_2px_rgba(23,43,44,0.04)]',
                isMine
                  ? cn(
                      'bg-brand-solid text-white',
                      sameAsPrev && sameAsNext && 'rounded-2xl rounded-ee-md rounded-se-md',
                      sameAsPrev && !sameAsNext && 'rounded-2xl rounded-se-md',
                      !sameAsPrev && sameAsNext && 'rounded-2xl rounded-ee-md',
                      !sameAsPrev && !sameAsNext && 'rounded-2xl rounded-ee-sm',
                    )
                  : cn(
                      'border border-ink/10 bg-sand text-ink',
                      sameAsPrev && sameAsNext && 'rounded-2xl rounded-es-md rounded-ss-md',
                      sameAsPrev && !sameAsNext && 'rounded-2xl rounded-ss-md',
                      !sameAsPrev && sameAsNext && 'rounded-2xl rounded-es-md',
                      !sameAsPrev && !sameAsNext && 'rounded-2xl rounded-es-sm',
                    ),
              )}
            >
              <span className='sr-only'>{isMine ? 'أنت: ' : `${msg.senderName || 'الطرف الآخر'}: `}</span>
              <p className='whitespace-pre-wrap break-words'>{msg.body}</p>

              {!sameAsNext && msg.sentAt && (
                <div
                  className={cn(
                    'mt-1 flex items-center gap-1 text-[12px] tabular-nums',
                    isMine ? 'justify-end text-white/75' : 'justify-start text-ink-muted',
                  )}
                >
                  <span>{prettyDateTime(msg.sentAt)}</span>
                  {isMine && <CheckCheck className='size-3.5' aria-hidden='true' />}
                </div>
              )}
            </div>
          </li>
        )
      })}
      <li ref={endRef} aria-hidden='true' className='h-px' />
    </ol>
  )
}

export { ChatThread }
