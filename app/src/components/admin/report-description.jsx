import { ErrorBlock } from '@/components/async-state'

// Report text from a useReportDetail() state
export function ReportDescription({ state, className = 'text-[15px] leading-[1.7] text-[#172B2C]' }) {
  if (state.error && !state.data) return <ErrorBlock error={state.error} onRetry={state.reload} title='تعذر تحميل نص البلاغ' />
  if (!state.data) return <p className='text-[14px] text-[#595959]' role='status'>جاري تحميل نص البلاغ…</p>
  return <p className={className}>{state.data.description || 'بدون وصف'}</p>
}
