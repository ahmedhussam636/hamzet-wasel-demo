import { cardClass } from '@/components/kit'
import { AsyncState } from '@/components/async-state'
import { items as listOf } from '@/lib/api/normalize'
import { ItemSummary } from './ItemSummary'
import { OrgHeader } from './OrgHeader'
import { normItem } from './utils'

const STATUS_LABELS = { draft: 'مسودة', hidden: 'مخفية', archived: 'مؤرشفة', unpublished: 'غير منشورة' }

// "What you show in the directory": the association's own items as seekers see them
export function AssociationListing({ state, org, approved }) {
  const count = listOf(state.data).length
  return (
    <section aria-labelledby='listing-h' className='grid gap-4'>
      <div>
        <h2 id='listing-h' className='text-[20px] font-semibold text-[#172B2C]'>
          ما تعرضه في الدليل {state.data !== undefined && <span className='font-normal tabular-nums text-[#595959]'>({count})</span>}
        </h2>
        <p className='mt-1 text-[14px] text-[#595959]'>هكذا يرى الباحثون خدماتك وبرامجك وفعالياتك</p>
      </div>
      <AsyncState
        state={state}
        loadingLabel='جاري تحميل خدماتك'
        rows={2}
        isEmpty={d => listOf(d).length === 0}
        empty={approved ? 'لم تنشر أي خدمة بعد، اضغط «إضافة إلى الدليل» لتظهر جمعيتك للباحثين' : 'يمكنك نشر خدماتك بعد اعتماد الإدارة للجمعية'}
      >
        {data => (
          <div className={`${cardClass} overflow-hidden`}>
            <OrgHeader id='listing-org' org={org} approved={approved} as='h3' />
            <ul className='divide-y divide-[#172B2C]/10'>
              {listOf(data).map(normItem).map(it => (
                <li key={it.id} className='grid gap-1.5 p-5 sm:px-6'>
                  <ItemSummary
                    item={it}
                    extra={STATUS_LABELS[String(it.status).toLowerCase()] && (
                      <span className='text-[13px] text-[#C8401A]'>{STATUS_LABELS[String(it.status).toLowerCase()]}</span>
                    )}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </AsyncState>
    </section>
  )
}
