import { help } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { OfferRow } from './offer-row'
import { CLOSED_OFFER, toMatch } from './utils'

// Offers on an open request, ranked by the server (GET /help/requests/{id}/matches)
export function OffersSection({ requestId, titleId, awaitingOfferId, offersCount, selecting, onSelect }) {
  const state = useAsync(async () => items(await help.matches(requestId)).map(toMatch), [requestId, offersCount, awaitingOfferId])
  const list = state.data || []
  const openCount = list.filter(m => !CLOSED_OFFER.has(m.offer.status)).length

  return (
    <section className='border-t border-[#172B2C]/10 pt-5' aria-labelledby={`${titleId}-vols`}>
      <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
        <h3 id={`${titleId}-vols`} className='text-[17px] font-semibold text-[#172B2C]'>المتطوعون الأنسب لطلبك</h3>
        <p className='text-[14px] text-[#595959]'>العروض المستلمة: <bdi className='font-semibold tabular-nums text-[#172B2C]'>{state.data ? openCount : offersCount}</bdi></p>
      </div>
      <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>
        {awaitingOfferId ? 'اخترت عرضاً، وستُفتح المحادثة فور تأكيد المتطوع' : 'اختر عرضاً لترسل للمتطوع طلب تأكيد'}
      </p>
      <div className='mt-4'>
        <AsyncState
          state={state}
          rows={2}
          loadingLabel='جاري تحميل العروض'
          empty='لم تصلك عروض بعد. ستظهر هنا عروض المتطوعين مرتبة حسب توافقها مع طلبك'
        >
          {data => (
            <ol className='grid gap-3'>
              {data.map(m => (
                <OfferRow
                  key={m.offer.id}
                  match={m}
                  awaiting={!!awaitingOfferId && String(awaitingOfferId) === m.offer.id}
                  pending={selecting === m.offer.id}
                  disabled={!!selecting}
                  onSelect={onSelect}
                />
              ))}
            </ol>
          )}
        </AsyncState>
      </div>
    </section>
  )
}
