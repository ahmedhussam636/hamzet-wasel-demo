import { ErrorBlock, LoadingBlock } from '@/components/async-state'
import { ChatThread } from '@/components/ui/chat-thread'

// Messages of the help chat rendered with ChatThread
export function MessageList({ state, myId, otherName }) {
  const list = (state.data || []).map(m => ({
    id: m.id,
    body: m.body,
    mine: String(m.senderId) === String(myId),
    senderName: String(m.senderId) === String(myId) ? 'أنت' : (m.senderName || otherName),
    sentAt: m.createdAt || m.sentAt,
  }))

  return (
    <div className='flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6'>
      {state.data === undefined && state.loading && <LoadingBlock label='جاري تحميل الرسائل' rows={2} />}
      {state.error && (
        <ErrorBlock
          error={state.error}
          onRetry={state.reload}
          title={state.data ? 'تعذر تحديث الرسائل' : 'تعذر تحميل الرسائل'}
        />
      )}
      {state.data !== undefined && (
        <ChatThread
          messages={list}
          emptyTitle='المحادثة مفتوحة لكما فقط'
          emptyDescription='ابدأ برسالة تتفقان فيها على موعد المساعدة وطريقتها'
          className='flex-1'
        />
      )}
    </div>
  )
}
