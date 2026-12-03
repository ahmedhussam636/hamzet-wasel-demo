import { AsyncState } from '@/components/async-state'
import { Chip } from '@/components/kit'
import { items } from '@/lib/api/normalize'
import { OpenRequestCard } from './open-request-card'
import { sectionHeading } from './utils'

// Open requests from GET /help/requests/open; "matching my profile" uses the server filter
export function OpenRequestsSection({ state, matchOnly, onMatchOnlyChange, isOfferPending, onOffer }) {
  return (
    <section className='grid gap-4' aria-labelledby='open-title'>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <div>
          <h2 id='open-title' className={sectionHeading}>{matchOnly ? 'طلبات تناسب مهاراتك' : 'كل الطلبات المفتوحة'}</h2>
          <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>لا يظهر من موقع صاحب الطلب إلا المنطقة التقريبية</p>
        </div>
        <div className='flex gap-2' role='group' aria-label='تصفية الطلبات'>
          <Chip pressed={matchOnly} onClick={() => onMatchOnlyChange(true)}>تناسب ملفي</Chip>
          <Chip pressed={!matchOnly} onClick={() => onMatchOnlyChange(false)}>كل الطلبات</Chip>
        </div>
      </div>
      <AsyncState
        state={state}
        loadingLabel='جاري تحميل الطلبات المفتوحة'
        isEmpty={d => items(d).length === 0}
        empty={matchOnly
          ? 'لا توجد طلبات مفتوحة تناسب مهاراتك ومنطقتك الآن. جرّب عرض كل الطلبات، أو عد لاحقاً'
          : 'لا توجد طلبات مفتوحة الآن. ستظهر هنا الطلبات الجديدة فور نشرها'}
      >
        {data => (
          <ol className='grid gap-4' aria-busy={state.loading}>
            {items(data).map((r, i) => (
              <OpenRequestCard key={r.requestId} request={r} index={i} pending={isOfferPending(r.requestId)} onOffer={onOffer} />
            ))}
          </ol>
        )}
      </AsyncState>
    </section>
  )
}
