import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { Tag, cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { useLookups } from '@/lib/lookups'
import { linkButton, requestTitle } from './utils'

// An accepted or in-progress request: start the help, open the chat
export function ActiveHelpCard({ item, pending, onStart }) {
  const { skillName } = useLookups()
  const r = item.request
  const started = r.status === 'in_progress'

  return (
    <div className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
      <div className='min-w-0'>
        <div className='flex flex-wrap items-center gap-2'>
          <p className='text-[17px] font-semibold text-[#172B2C]'>{requestTitle(r, skillName)}</p>
          <Tag tone={started ? 'ok' : 'warn'}>{started ? 'قيد التنفيذ' : 'لم تبدأ بعد'}</Tag>
        </div>
        <p className='mt-0.5 text-[14px] text-[#595959]'>مع {r.requesterName || 'صاحب الطلب'}</p>
      </div>
      <div className='flex flex-wrap gap-2'>
        {!started && (
          <Button size='lg' variant='outline' loading={pending === 'start'} disabled={!!pending} onClick={() => onStart(r)}>بدء المساعدة</Button>
        )}
        <Link to={`/chat/${encodeURIComponent(r.requestId)}`} className={linkButton}>
          <MessageCircle className='size-4.5' strokeWidth={1.75} aria-hidden='true' />
          فتح المحادثة
        </Link>
      </div>
    </div>
  )
}
