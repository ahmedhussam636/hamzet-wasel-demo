import { useEffect, useRef } from 'react'
import { ErrorBlock, LoadingBlock } from '@/components/async-state'
import { MessageBubble } from './message-bubble'

// Messages of the help chat; keeps the newest message in view
export function MessageList({ state, myId, otherName }) {
  const endRef = useRef(null)
  const list = state.data || []
  const last = list[list.length - 1]?.id

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' })
  }, [last])

  return (
    <div className='flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6'>
      {state.data === undefined && state.loading && <LoadingBlock label='جاري تحميل الرسائل' rows={2} />}
      {state.error && <ErrorBlock error={state.error} onRetry={state.reload} title={state.data ? 'تعذر تحديث الرسائل' : 'تعذر تحميل الرسائل'} />}
      {state.data !== undefined && (
        <ol className='flex flex-1 flex-col gap-3' aria-live='polite' aria-label='الرسائل'>
          {list.length === 0 && (
            <li className='m-auto max-w-[44ch] py-10 text-center'>
              <p className='text-[15px] font-medium text-[#172B2C]'>المحادثة مفتوحة لكما فقط</p>
              <p className='mt-1 text-[14px] leading-[1.7] text-[#595959]'>ابدأ برسالة تتفقان فيها على موعد المساعدة وطريقتها</p>
            </li>
          )}
          {list.map(m => (
            <MessageBubble key={m.id} message={m} mine={String(m.senderId) === String(myId)} otherName={otherName} />
          ))}
        </ol>
      )}
      <div ref={endRef} />
    </div>
  )
}
