import { Tag, cardClass } from '@/components/kit'
import { prettyDateTime } from '@/lib/api/normalize'
import { useLookups } from '@/lib/lookups'
import { OfferForm } from './offer-form'
import { MODE_PHRASE, firstName, requestTitle } from './utils'

// One open request (HelpRequestDto) with the offer form
export function OpenRequestCard({ request: r, index, pending, onOffer }) {
  const { skillName } = useLookups()
  const when = r.scheduledAt ? `، ${prettyDateTime(r.scheduledAt)}` : ''

  return (
    <li className={`${cardClass} enter p-5 sm:p-6`} style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}>
      <div className='min-w-0'>
        <div className='flex flex-wrap items-center gap-2'>
          <h3 className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{requestTitle(r, skillName)}</h3>
          {r.urgency === 'urgent' && <Tag tone='warn'>عاجل</Tag>}
        </div>
        <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>
          من {firstName(r.requesterName)}، {MODE_PHRASE[r.helpMode] || 'مساعدة'}{r.approximateArea ? ` في ${r.approximateArea}` : ''}{when}
        </p>
      </div>
      {r.description && <p className='mt-3 text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>}
      <OfferForm requestId={r.requestId} offered={!!r.hasOffered} pending={pending} onSubmit={message => onOffer(r, message)} />
    </li>
  )
}
