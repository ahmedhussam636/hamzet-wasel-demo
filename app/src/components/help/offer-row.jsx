import { MatchScore, Reasons, Tag } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { reasons as toReasons } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { CLOSED_OFFER, OFFER_STATUS } from './utils'

// One ranked offer from GET /help/requests/{id}/matches
export function OfferRow({ match, awaiting, pending, disabled, onSelect }) {
  const { offer, score, reasons } = match
  const closed = CLOSED_OFFER.has(offer.status)
  const list = toReasons(reasons)
  return (
    <li
      className={cn(
        'grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 rounded-xl border p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:p-5',
        awaiting ? 'border-[#174B4E]/60' : closed ? 'border-[#172B2C]/10' : 'border-[#174B4E]/30',
      )}
    >
      <MatchScore score={score} size={56} />
      <div className='min-w-0'>
        <div className='flex flex-wrap items-center gap-2'>
          <p className='text-[17px] font-semibold text-[#172B2C]'>{offer.volunteerName}</p>
          {awaiting && <Tag tone='info'>بانتظار تأكيده</Tag>}
          {!awaiting && closed && <Tag>{OFFER_STATUS[offer.status] || offer.status}</Tag>}
        </div>
        <p className='mt-0.5 text-[14px] text-[#595959]'>
          {offer.rating !== null
            ? <span className='whitespace-nowrap'>التقييم <bdi className='tabular-nums'>{offer.rating}</bdi> من 5 (<bdi className='tabular-nums'>{offer.ratingsCount}</bdi> تقييم)</span>
            : 'لا توجد تقييمات بعد'}
        </p>
        {list.length > 0 && <div className='mt-3'><Reasons reasons={list} /></div>}
        {offer.message && (
          <blockquote className='mt-3 border-s-2 border-[#174B4E]/40 ps-3 text-[15px] leading-[1.7] text-[#172B2C]'>
            <span className='block text-[13px] text-[#595959]'>رسالة العرض</span>
            {offer.message}
          </blockquote>
        )}
      </div>
      <div className='col-span-2 sm:col-span-1'>
        {awaiting
          ? <p className='text-[13px] text-[#595959] sm:pt-2'>يمكنك اختيار عرض آخر قبل تأكيده</p>
          : closed
            ? null
            : (
              <Button size='lg' className='w-full sm:w-auto' disabled={disabled} loading={pending} onClick={() => onSelect(offer)}>
                {pending ? 'جارٍ الاختيار…' : 'اختيار العرض'}
              </Button>
            )}
      </div>
    </li>
  )
}
