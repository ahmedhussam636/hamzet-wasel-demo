import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Lock, Send } from 'lucide-react'
import { SKILLS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const time = iso => new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' }).format(new Date(iso))

export default function Conversation() {
  const { requestId } = useParams()
  const { db, me, sendMessage } = useStore()
  const [text, setText] = useState('')
  const req = db.helpRequests.find(r => r.request_id === requestId)
  const asg = db.assignments[requestId]
  const convo = db.conversations[requestId]
  const volunteerId = asg && db.offers.find(o => o.offer_id === asg.offer_id).volunteer_id

  // Only the mutually accepted pair can open the conversation.
  if (!req || !convo || ![req.requester_id, volunteerId].includes(me.user_id)) return <Navigate to='/' replace />

  const other = db.users.find(u => u.user_id === (me.user_id === volunteerId ? req.requester_id : volunteerId))
  const back = me.role === 'volunteer' ? '/volunteer' : '/help'

  return (
    <div className='mx-auto grid max-w-3xl gap-4'>
      <Link
        to={back}
        className='inline-flex min-h-10 w-fit items-center gap-2 rounded-lg text-[14px] font-medium text-[#174B4E] hover:text-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
      >
        <ArrowRight className='size-4' strokeWidth={1.75} aria-hidden='true' />العودة إلى طلبات المساعدة
      </Link>
      <section className={`${cardClass} flex min-h-[65vh] flex-col overflow-hidden`} aria-labelledby='chat-title'>
        <header className='border-b border-[#172B2C]/10 px-5 py-4 sm:px-6'>
          <h1 id='chat-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{other.display_name}</h1>
          <p className='mt-0.5 text-[14px] font-medium text-[#174B4E]'>{SKILLS.find(s => s.skill_id === req.skill_id).name}</p>
          <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>{req.description}</p>
        </header>

        <ol className='flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 sm:px-6' aria-live='polite' aria-label='الرسائل'>
          {convo.messages.length === 0 && (
            <li className='m-auto max-w-[44ch] py-10 text-center'>
              <p className='text-[15px] font-medium text-[#172B2C]'>المحادثة مفتوحة لكما فقط</p>
              <p className='mt-1 text-[14px] leading-[1.7] text-[#595959]'>ابدأ برسالة تتفقان فيها على موعد المساعدة وطريقتها</p>
            </li>
          )}
          {convo.messages.map(m => {
            const mine = m.sender_id === me.user_id
            return (
              <li
                key={m.message_id}
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[75%]',
                  mine ? 'self-end rounded-ee-md bg-[#174B4E] text-white' : 'self-start rounded-es-md border border-[#172B2C]/12 bg-white text-[#172B2C]',
                )}
              >
                <span className='sr-only'>{mine ? 'أنت: ' : `${other.display_name}: `}</span>
                <p className='text-[16px] leading-[1.7]'>{m.text_body}</p>
                <p className={cn('mt-0.5 text-[13px] tabular-nums', mine ? 'text-white/80' : 'text-[#595959]')}>{time(m.sent_at)}</p>
              </li>
            )
          })}
        </ol>

        <div className='border-t border-[#172B2C]/10 p-4 sm:px-6'>
          <form
            className='flex gap-2'
            onSubmit={e => { e.preventDefault(); if (text.trim()) { sendMessage(requestId, me.user_id, text.trim()); setText('') } }}
          >
            <input
              aria-label='اكتب رسالتك'
              placeholder='اكتب رسالتك'
              value={text}
              onChange={e => setText(e.target.value)}
              className={cn(fieldClass, 'min-h-12 min-w-0 flex-1 text-[16px]')}
            />
            <Button type='submit' size='lg' className='h-12 px-5'>
              <Send className='size-[18px] -scale-x-100' strokeWidth={1.75} aria-hidden='true' />
              إرسال
            </Button>
          </form>
          <p className='mt-2.5 flex items-start gap-2 text-[13px] leading-[1.6] text-[#595959]'>
            <Lock className='mt-0.5 size-3.5 shrink-0 text-[#C8401A]' aria-hidden='true' />
            لا تشارك رقم هاتفك أو عنوانك الدقيق في المحادثة
          </p>
        </div>
      </section>
    </div>
  )
}
