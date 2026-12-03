import { AsyncState } from '@/components/async-state'
import { ClosedReportCard } from './closed-report-card'
import { OpenReportCard } from './open-report-card'
import { sectionTitle } from './utils'

// state.data is the list of SafetyReportListItemDto (open ones first)
export function SafetyReportsSection({ state, pendingOf, onResolve, onSuspend }) {
  return (
    <section aria-labelledby='reports-h' className='grid gap-4'>
      <h2 id='reports-h' className={sectionTitle}>بلاغات السلامة</h2>
      <AsyncState
        state={state}
        rows={2}
        loadingLabel='جاري تحميل بلاغات السلامة'
        empty='لا توجد بلاغات سلامة، وستظهر هنا البلاغات التي يرسلها المستخدمون'
      >
        {list => list.map(r => (r.status === 'open'
          ? <OpenReportCard key={r.reportId} report={r} pending={pendingOf(r.reportId)} onResolve={onResolve} onSuspend={onSuspend} />
          : <ClosedReportCard key={r.reportId} report={r} />))}
      </AsyncState>
    </section>
  )
}
