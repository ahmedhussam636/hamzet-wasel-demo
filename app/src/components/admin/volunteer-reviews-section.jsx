import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { VolunteerReviewRow } from './volunteer-review-row'
import { matches, sectionTitle } from './utils'

// state.data is the list of undecided VolunteerReviewListItemDto
export function VolunteerReviewsSection({ state, query, pendingOf, onDecide }) {
  return (
    <section aria-labelledby='vols-h' className='grid gap-4'>
      <h2 id='vols-h' className={sectionTitle}>توثيق المتطوعين</h2>
      <AsyncState state={state} rows={2} loadingLabel='جاري تحميل طلبات التوثيق' isEmpty={() => false}>
        {list => {
          const visible = list.filter(v => matches(query, v.volunteerName, v.email))
          if (visible.length === 0) {
            return <p className='text-[15px] text-[#595959]'>{query ? 'لا يوجد متطوعون يطابقون البحث' : 'لا يوجد متطوعون ينتظرون التوثيق، وستظهر الطلبات الجديدة هنا'}</p>
          }
          return (
            <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
              {visible.map(v => <VolunteerReviewRow key={v.reviewId} review={v} pending={pendingOf(v.reviewId)} onDecide={onDecide} />)}
            </ul>
          )
        }}
      </AsyncState>
    </section>
  )
}
