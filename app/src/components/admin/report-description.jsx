import { ErrorBlock } from '@/components/async-state'
import { Spinner } from '@/components/ui/spinner'

// Report text from a useReportDetail() state
export function ReportDescription({ state, className = 'text-[15px] leading-[1.7] text-ink' }) {
  if (state.error && !state.data) return <ErrorBlock error={state.error} onRetry={state.reload} title='تعذر تحميل نص البلاغ' />
  if (!state.data) return (
    <p className='flex items-center gap-2 text-[14px] text-ink-muted' role='status'>
      <Spinner className='size-4 text-brand' aria-hidden='true' />
      جاري تحميل نص البلاغ…
    </p>
  )
  return <p className={className}>{state.data.description || 'بدون وصف'}</p>
}
