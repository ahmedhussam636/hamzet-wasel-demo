import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Send } from 'lucide-react'
import { SKILLS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Empty, cardClass, fieldClass } from '@/components/kit'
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
      <Link to={back} className='flex w-fit items-center gap-2 text-[14px] text-muted-foreground hover:text-foreground'>
        <ArrowRight className='size-4' strokeWidth={1.5} />رجوع
      </Link>
      <section className={`${cardClass} flex min-h-[60vh] flex-col`}>
        <header className='border-b border-line px-6 py-4'>
          <h1 className='text-lg font-medium'>{other.display_name}</h1>
          <p className='text-[14px] text-muted-foreground'>{SKILLS.find(s => s.skill_id === req.skill_id).name} · {req.description}</p>
        </header>
        <ol className='flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-5' aria-live='polite'>
          {convo.messages.length === 0 && <Empty>المحادثة مفتوحة لكما فقط. لا تشارك رقم هاتفك أو عنوانك الدقيق هنا</Empty>}
          {convo.messages.map(m => {
            const mine = m.sender_id === me.user_id
            return (
              <li key={m.message_id} className={cn('max-w-[75%] rounded-2xl px-4 py-2', mine ? 'self-start bg-[#174B4E] text-white' : 'self-end border border-[#172B2C]/14 bg-white text-[#172B2C]')}>
                <p className='text-[15px]'>{m.text_body}</p>
                <p className={cn('text-[12px] tabular-nums', mine ? 'text-white/75' : 'text-[#595959]')}>{time(m.sent_at)}</p>
              </li>
            )
          })}
        </ol>
        <form
          className='flex gap-2 border-t border-line p-4'
          onSubmit={e => { e.preventDefault(); if (text.trim()) { sendMessage(requestId, me.user_id, text.trim()); setText('') } }}
        >
          <input aria-label='اكتب رسالة' placeholder='اكتب رسالة' value={text} onChange={e => setText(e.target.value)} className={cn(fieldClass, 'min-w-0 flex-1')} />
          <Button type='submit' size='lg' className='h-10 px-4' aria-label='إرسال'>
            <Send className='size-4 -scale-x-100' strokeWidth={1.5} />
          </Button>
        </form>
      </section>
    </div>
  )
}
