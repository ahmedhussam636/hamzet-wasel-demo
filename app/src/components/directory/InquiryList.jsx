import { AsyncState } from '@/components/async-state'
import { items as listOf } from '@/lib/api/normalize'
import { InquiryCard } from './InquiryCard'
import { normInquiry } from './utils'

// Inquiries (sent or received) with loading / error / empty states
export function InquiryList({ id, title, state, side, meId, empty, isPending, onSend, hideWhenEmpty = false }) {
  const list = listOf(state.data).map(inq => normInquiry(inq, meId))
  if (hideWhenEmpty && state.data !== undefined && !state.error && list.length === 0) return null

  return (
    <section aria-labelledby={id} className='grid gap-4'>
      <h2 id={id} className='text-[20px] font-semibold text-[#172B2C]'>
        {title} {state.data !== undefined && <span className='font-normal tabular-nums text-[#595959]'>({list.length})</span>}
      </h2>
      <AsyncState state={state} loadingLabel='جاري تحميل الاستفسارات' rows={2} isEmpty={d => listOf(d).length === 0} empty={empty}>
        {() => (
          <ul className='grid gap-3'>
            {list.map(inq => (
              <li key={inq.id}>
                <InquiryCard inquiry={inq} side={side} pending={isPending(`msg:${inq.id}`)} onSend={body => onSend(inq, body)} />
              </li>
            ))}
          </ul>
        )}
      </AsyncState>
    </section>
  )
}
