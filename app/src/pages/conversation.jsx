import { useCallback, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { help } from '@/lib/api/endpoints'
import { useAction, useAsync } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { items } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { ErrorBlock, LoadingBlock } from '@/components/async-state'
import { Alert, cardClass } from '@/components/kit'
import { ChatActions } from '@/components/help/chat-actions'
import { ChatHeader } from '@/components/help/chat-header'
import { MessageComposer } from '@/components/help/message-composer'
import { MessageList } from '@/components/help/message-list'
import { CATEGORIES, CHAT_STATUSES, LIVE_CHAT_STATUSES, toDetail, toMessage } from '@/components/help/utils'

const POLL_MS = 5000

// Chat of a help request between the requester and the confirmed volunteer.
// GET /help/requests/{id} for the header, GET/POST /help/requests/{id}/messages for the chat.
export default function Conversation() {
  const { requestId } = useParams()
  const { me } = useStore()
  const lookups = useLookups()
  const { run, isPending } = useAction()
  const detailState = useAsync(async () => toDetail(await help.get(requestId)), [requestId])
  const detail = detailState.data
  const req = detail?.request
  const canRead = !!detail && (detail.chatOpen || CHAT_STATUSES.has(req?.status))
  const live = !!detail && detail.chatOpen !== false && LIVE_CHAT_STATUSES.has(req?.status)
  const messagesState = useAsync(async () => items(await help.messages(requestId)).map(toMessage), [requestId], { enabled: canRead })
  const { reload: reloadMessages, setData: setMessages } = messagesState

  // Poll for the other party's messages while the chat is live and the tab is visible
  useEffect(() => {
    if (!live) return undefined
    const id = setInterval(() => { if (document.visibilityState === 'visible') reloadMessages() }, POLL_MS)
    return () => clearInterval(id)
  }, [live, reloadMessages])

  const send = useCallback(async text => {
    const res = await run('send', () => help.sendMessage(requestId, text))
    if (!res.ok) return false
    if (res.data) setMessages(list => [...(list || []), toMessage(res.data, (list || []).length)])
    reloadMessages()
    return true
  }, [run, requestId, setMessages, reloadMessages])

  const back = me?.role === 'volunteer' ? '/volunteer' : '/help'
  const iAmRequester = req && String(req.requesterId) === String(me?.user_id)
  const otherName = (iAmRequester ? detail?.assignedVolunteerName : req?.requesterName) || (iAmRequester ? 'المتطوع' : 'صاحب الطلب')
  const skill = (lookups?.skills || []).find(s => s.id === req?.skillId)
  const topic = skill?.name || CATEGORIES[req?.category] || req?.category

  return (
    <div className='mx-auto grid max-w-3xl gap-4'>
      <Link
        to={back}
        className='inline-flex min-h-10 w-fit items-center gap-2 rounded-lg text-[14px] font-medium text-[#174B4E] hover:text-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
      >
        <ArrowRight className='size-4' strokeWidth={1.75} aria-hidden='true' />العودة إلى طلبات المساعدة
      </Link>

      {!detail && detailState.loading && <LoadingBlock label='جاري تحميل المحادثة' rows={2} />}
      {!detail && detailState.error && <ErrorBlock error={detailState.error} onRetry={detailState.reload} title='تعذر فتح المحادثة' />}
      {detail && !canRead && (
        <Alert tone='info' title='المحادثة غير متاحة بعد'>تُفتح المحادثة بعد أن يؤكد المتطوع المختار مشاركته في الطلب</Alert>
      )}

      {canRead && (
        <>
          <section className={`${cardClass} flex min-h-[65vh] flex-col overflow-hidden`} aria-labelledby='chat-title'>
            <ChatHeader otherName={otherName} topic={topic} description={req?.description} status={req?.status} />
            <MessageList state={messagesState} myId={me?.user_id} otherName={otherName} />
            {live
              ? <MessageComposer sending={isPending('send')} onSend={send} />
              : <p className='border-t border-[#172B2C]/10 p-4 text-[14px] text-[#595959] sm:px-6'>انتهت هذه المساعدة، ولا يمكن إرسال رسائل جديدة</p>}
          </section>
          <ChatActions requestId={requestId} completed={req?.status === 'completed'} />
        </>
      )}
    </div>
  )
}
