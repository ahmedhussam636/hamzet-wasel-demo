import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useStore } from '@/lib/store'
import { useAsync } from '@/lib/async'
import { chat as chatApi } from '@/lib/api/endpoints'
import { items } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { Alert, PageHeader, cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'
import { ConversationList } from '@/components/messages/conversation-list'
import { MessageComposer } from '@/components/messages/message-composer'
import { MessageThread } from '@/components/messages/message-thread'
import { NewConversationForm } from '@/components/messages/new-conversation-form'
import { MESSAGES_PAGE_SIZE, conversationView, isUuid, messageView } from '@/components/messages/utils'

// Routes: /messages (conversation list) and /messages/:conversationId (one thread)
export default function Messages() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { me } = useStore()
  const validId = !!conversationId && isUuid(conversationId)

  // Loaded on both routes: the thread view uses it for the other person's name
  const conversations = useAsync(
    async () => items(await chatApi.conversations()).map(conversationView),
    [conversationId],
  )

  // The API returns newest first; the thread shows oldest first
  const messages = useAsync(
    async () => items(await chatApi.messages(conversationId, 1, MESSAGES_PAGE_SIZE)).map(m => messageView(m, me?.user_id)).reverse(),
    [conversationId, me?.user_id],
    { enabled: validId },
  )

  useEffect(() => {
    if (validId) chatApi.markRead(conversationId).catch(() => { /* unread badge only; nothing to show */ })
  }, [validId, conversationId])

  const appendMessage = (dto, body) => {
    const msg = messageView({ sentAt: new Date().toISOString(), body, isMine: true, ...dto }, me?.user_id)
    messages.setData(list => [...(list || []), msg])
  }

  const active = (conversations.data || []).find(c => c.id === conversationId)

  return (
    <div className='grid gap-5'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <PageHeader
          title={active ? `الرسائل · ${active.title}` : 'الرسائل'}
          description='محادثاتك المباشرة على منصة همزة وصل'
        />
        {conversationId && (
          <Link
            to='/messages'
            className='inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#172B2C]/16 bg-white px-3.5 text-[14px] font-medium text-[#172B2C] hover:bg-[#FAF6F2]'
          >
            <ArrowRight className='size-4' aria-hidden='true' />
            كل المحادثات
          </Link>
        )}
      </div>

      {!conversationId ? (
        <div className='grid gap-5'>
          <NewConversationForm
            meId={me?.user_id}
            onOpened={id => (id ? navigate(`/messages/${encodeURIComponent(id)}`) : conversations.reload())}
          />
          <AsyncState state={conversations} empty='لا توجد محادثات بعد' isEmpty={d => !d?.length} loadingLabel='جارٍ تحميل المحادثات'>
            {list => <ConversationList conversations={list} />}
          </AsyncState>
        </div>
      ) : !validId ? (
        <Alert tone='error' title='رابط المحادثة غير صحيح'>
          ارجع إلى قائمة المحادثات واختر محادثة.
        </Alert>
      ) : (
        <div className={cn(cardClass, 'grid gap-4 p-4 sm:p-5')}>
          <AsyncState state={messages} empty='ابدأ المحادثة بإرسال رسالة' isEmpty={d => !d?.length} loadingLabel='جارٍ تحميل الرسائل'>
            {list => <MessageThread messages={list} />}
          </AsyncState>
          <MessageComposer conversationId={conversationId} onSent={appendMessage} />
        </div>
      )}
    </div>
  )
}
