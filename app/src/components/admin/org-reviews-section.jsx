import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'
import { OrgReviewRow } from './org-review-row'
import { matches, orgTypeLabel, sectionTitle } from './utils'

const STATUS_TEXT = { approved: 'معتمدة', rejected: 'مرفوضة' }

// Organization approval queue (pending first) and the already-decided list.
// state.data is the list of OrganizationReviewListItemDto.
export function OrgReviewsSection({ state, query, pendingOf, onDecide }) {
  return (
    <section aria-labelledby='orgs-h' className='grid gap-4'>
      <h2 id='orgs-h' className={sectionTitle}>اعتماد الشركات والجمعيات</h2>
      <AsyncState state={state} rows={2} loadingLabel='جاري تحميل طلبات الاعتماد' isEmpty={() => false}>
        {list => {
          const visible = list.filter(o => matches(query, o.organizationName))
          const queued = visible.filter(o => o.approvalStatus === 'pending')
          const decided = visible.filter(o => o.approvalStatus && o.approvalStatus !== 'pending')
          return (
            <>
              {queued.length === 0
                ? <p className='text-[15px] text-[#595959]'>{query ? 'لا توجد طلبات اعتماد تطابق البحث' : 'لا توجد طلبات اعتماد جديدة'}</p>
                : (
                  <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
                    {queued.map(o => <OrgReviewRow key={o.reviewId} review={o} pending={pendingOf(o.reviewId)} onDecide={onDecide} />)}
                  </ul>
                )}

              {decided.length > 0 && (
                <div className='grid gap-2'>
                  <h3 className='text-[15px] font-medium text-[#595959]'>جهات تمت مراجعتها <span className='tabular-nums'>({decided.length})</span></h3>
                  <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
                    {decided.map(o => (
                      <li key={o.reviewId} className='grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-2.5 sm:grid-cols-[1fr_96px_80px] sm:px-6'>
                        <span className='truncate text-[15px] text-[#172B2C]'>{o.organizationName}</span>
                        <span className='hidden text-[14px] text-[#595959] sm:block'>{orgTypeLabel(o.organizationType)}</span>
                        <span className={cn('text-[14px]', o.approvalStatus === 'rejected' ? 'text-[#C8401A]' : 'text-[#174B4E]')}>
                          {STATUS_TEXT[o.approvalStatus] || o.approvalStatus}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )
        }}
      </AsyncState>
    </section>
  )
}
