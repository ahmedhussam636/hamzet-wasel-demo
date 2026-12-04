import { Button } from '@/components/ui/button'
import { useLookups } from '@/lib/lookups'
import { firstName, requestTitle } from './utils'

// The requester picked this volunteer's offer; the volunteer confirms (chat opens) or declines
export function AwaitingCard({ item, pending, onRespond }) {
  const { skillName } = useLookups()
  const r = item.request
  return (
    <article className='grid gap-4 rounded-2xl border border-brand/30 bg-mint p-5 sm:p-6' aria-busy={!!pending}>
      <div>
        <p className='text-[17px] font-semibold text-ink'>اختار {firstName(r.requesterName)} عرضك: {requestTitle(r, skillName)}</p>
        {r.description && <p className='mt-1 text-[15px] leading-[1.7] text-ink'>{r.description}</p>}
        <p className='mt-1 text-[14px] text-ink-muted'>تُفتح المحادثة بينكما فور تأكيدك</p>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button size='lg' loading={pending === 'confirm'} disabled={!!pending} onClick={() => onRespond(r, true)}>تأكيد المشاركة</Button>
        <Button size='lg' variant='outline' loading={pending === 'decline'} disabled={!!pending} onClick={() => onRespond(r, false)}>الاعتذار عن الطلب</Button>
      </div>
    </article>
  )
}
