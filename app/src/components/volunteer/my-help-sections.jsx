import { Clock } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { useLookups } from '@/lib/lookups'
import { ActiveHelpCard } from './active-help-card'
import { AwaitingCard } from './awaiting-card'
import { OFFER_STATUS_LABEL, requestTitle, sectionHeading } from './utils'

// Picks waiting for confirmation, help in progress and the offers still waiting for the requester.
// state.data = { awaiting, active, offers } from useMyHelp.
export function MyHelpSections({ state, pendingOf, onRespond, onStart }) {
  const { skillName } = useLookups()
  return (
    <AsyncState state={state} rows={1} loadingLabel='جاري تحميل عروضك' isEmpty={d => !d} empty={null}>
      {({ awaiting, active, offers }) => (
        <>
          {awaiting.length > 0 && (
            <section className='grid gap-3' aria-labelledby='awaiting-title'>
              <h2 id='awaiting-title' className={sectionHeading}>بانتظار تأكيدك</h2>
              {awaiting.map(item => <AwaitingCard key={item.request.requestId} item={item} pending={pendingOf(item.request.requestId)} onRespond={onRespond} />)}
            </section>
          )}

          {active.length > 0 && (
            <section className='grid gap-3' aria-labelledby='active-title'>
              <h2 id='active-title' className={sectionHeading}>مساعدات جارية</h2>
              {active.map(item => <ActiveHelpCard key={item.request.requestId} item={item} pending={pendingOf(item.request.requestId)} onStart={onStart} />)}
            </section>
          )}

          {offers.length > 0 && (
            <section className='grid gap-3' aria-labelledby='offers-title'>
              <h2 id='offers-title' className={sectionHeading}>عروضك المرسلة</h2>
              <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
                {offers.map(({ request: r, myOffer }) => (
                  <li key={r.requestId} className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3.5'>
                    <span className='text-[15px] font-medium text-[#172B2C]'>{requestTitle(r, skillName)}{r.approximateArea && <span className='font-normal text-[#595959]'> · {r.approximateArea}</span>}</span>
                    <span className='flex items-center gap-1.5 text-[14px] text-[#595959]'>
                      <Clock className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />
                      {OFFER_STATUS_LABEL[myOffer?.status] || OFFER_STATUS_LABEL.pending}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </AsyncState>
  )
}
