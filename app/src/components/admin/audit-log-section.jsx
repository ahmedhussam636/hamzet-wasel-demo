import { AsyncState } from '@/components/async-state'
import { Empty, Pagination, cardClass } from '@/components/kit'
import { items, prettyDate, total } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { AUDIT_PER_PAGE, OUTCOME_LABEL, actionLabel, matches, sectionTitle, shortId, targetLabel } from './utils'

// Server-paged audit log (AdminAuditDto). The search box filters the page on screen.
export function AuditLogSection({ state, page, onPageChange, query, myId }) {
  return (
    <section aria-labelledby='audit-h' className='grid gap-4'>
      <h2 id='audit-h' className={sectionTitle}>سجل الإجراءات الإدارية</h2>
      <AsyncState state={state} rows={2} loadingLabel='جاري تحميل سجل الإجراءات' isEmpty={() => false}>
        {data => {
          const list = items(data).filter(a => matches(query, actionLabel(a.action), targetLabel(a.targetType, a.targetId)))
          const totalPages = Math.max(1, Math.ceil(total(data) / AUDIT_PER_PAGE))
          if (list.length === 0 && totalPages <= 1) {
            return <Empty>{query ? 'لا توجد إجراءات تطابق البحث، جرّب كلمة أخرى' : 'لم تُسجل أي إجراءات بعد، وسيظهر هنا كل قرار تتخذه'}</Empty>
          }
          return (
            <div className={`${cardClass} overflow-hidden`} aria-busy={state.loading}>
              <div className='hidden grid-cols-[110px_1fr_1fr_140px_80px] gap-4 border-b border-[#172B2C]/10 px-6 py-3 text-[13px] text-[#595959] md:grid' aria-hidden='true'>
                <span>التاريخ</span><span>الإجراء</span><span>على</span><span>بواسطة</span><span>النتيجة</span>
              </div>
              {list.length === 0
                ? <p className='px-6 py-5 text-[15px] text-[#595959]'>لا توجد إجراءات تطابق البحث في هذه الصفحة</p>
                : (
                  <ol className='divide-y divide-[#172B2C]/10'>
                    {list.map(a => {
                      const isWarn = a.outcome === 'failure' || /suspend|ban|reject|delete/.test(a.action || '')
                      return (
                        <li key={a.auditId} className='grid gap-1 px-5 py-3.5 md:grid-cols-[110px_1fr_1fr_140px_80px] md:items-center md:gap-4 md:px-6'>
                          <time dateTime={a.occurredAt} className='text-[13px] tabular-nums text-[#595959]'>{prettyDate(a.occurredAt)}</time>
                          <span className='text-[15px] font-medium text-[#172B2C]'>{actionLabel(a.action)}</span>
                          <span className='text-[14px] text-[#172B2C]'>{targetLabel(a.targetType, a.targetId)}</span>
                          <span className='text-[14px] text-[#595959]'>
                            <span className='md:hidden'>بواسطة </span>
                            {a.actorUserId && a.actorUserId === myId ? 'أنت' : <bdi dir='ltr'>{shortId(a.actorUserId)}</bdi>}
                          </span>
                          <span className={cn('text-[14px] font-medium', isWarn ? 'text-[#D93E39]' : 'text-[#174B4E]')}>
                            {OUTCOME_LABEL[a.outcome] || a.outcome}
                          </span>
                        </li>
                      )
                    })}
                  </ol>
                )}
              {totalPages > 1 && <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onChange={onPageChange} className='border-t border-[#172B2C]/10 px-6 py-4' />}
            </div>
          )
        }}
      </AsyncState>
    </section>
  )
}
