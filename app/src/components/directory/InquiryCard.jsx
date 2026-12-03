import { cardClass } from '@/components/kit'
import { InquiryStatus } from './Badges'
import { MessageForm } from './MessageForm'
import { Thread } from './Thread'

// One inquiry with its thread and a reply box.
// side='sender' for the seeker's own inquiries, side='receiver' for the association inbox.
export function InquiryCard({ inquiry, side, pending, onSend }) {
  const sender = side === 'sender'
  const other = sender ? inquiry.orgName : inquiry.senderName
  const Title = sender ? 'p' : 'h3'

  return (
    <article className={`${cardClass} grid gap-3 p-5`}>
      <div className='flex flex-wrap items-start justify-between gap-2'>
        <div>
          <Title className='text-[17px] font-semibold text-[#172B2C]'>{inquiry.subject}</Title>
          <p className='text-[13px] text-[#595959]'>
            {sender ? `إلى ${other}` : `من ${other}`}
            {inquiry.itemTitle && <> · عن «{inquiry.itemTitle}»</>}
          </p>
        </div>
        <InquiryStatus replied={inquiry.replied} waitingLabel={sender ? 'بانتظار الرد' : 'بانتظار ردك'} attention={!sender} />
      </div>
      <Thread messages={inquiry.messages} otherLabel={other} />
      <MessageForm
        id={`msg-${inquiry.id}`}
        label={sender ? `رسالة إضافية بخصوص ${inquiry.subject}` : `ردك على ${inquiry.subject}`}
        placeholder={sender ? 'أضف سؤالاً أو توضيحاً' : 'اكتب ردك'}
        submitLabel={sender ? 'إرسال' : 'إرسال الرد'}
        pending={pending}
        onSend={onSend}
      />
    </article>
  )
}
