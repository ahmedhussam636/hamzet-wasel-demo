import { ChatThread } from '@/components/ui/chat-thread'

// Chronological list of messageView() items rendered with ChatThread
export function MessageThread({ messages }) {
  return (
    <ChatThread
      messages={messages}
      emptyTitle='لا توجد رسائل في هذه المحادثة بعد'
      emptyDescription='اكتب رسالتك الأولى في الأسفل لبدء التواصل'
      className='max-h-[480px] pe-1'
    />
  )
}
