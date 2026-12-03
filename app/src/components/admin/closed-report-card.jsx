import { useState } from 'react'
import { cardClass } from '@/components/kit'
import { prettyDate } from '@/lib/api/normalize'
import { useReportDetail } from './hooks'
import { ReportDescription } from './report-description'

const STATUS_TEXT = { resolved: 'عولج', dismissed: 'رُفض' }

function ClosedReportDetail({ reportId }) {
  const detail = useReportDetail(reportId)
  const resolution = detail.data?.resolution
  return (
    <>
      <ReportDescription state={detail} className='text-[14px] text-[#595959]' />
      {resolution && <p className='text-[14px] text-[#172B2C]'>القرار: {resolution}</p>}
    </>
  )
}

// A closed report; its text and resolution load only when expanded
export function ClosedReportCard({ report }) {
  const [open, setOpen] = useState(false)
  const detailsId = `report-${report.reportId}`

  return (
    <article className={`${cardClass} grid gap-1 px-5 py-4 sm:px-6`}>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h3 className='text-[15px] font-medium text-[#172B2C]'>بلاغ ضد {report.reportedUserName || 'مستخدم'}</h3>
        <span className='text-[13px] text-[#174B4E]'>
          {STATUS_TEXT[report.status] || 'أُغلق'}{report.resolvedAt && <> في <bdi className='tabular-nums'>{prettyDate(report.resolvedAt)}</bdi></>}
        </span>
      </div>
      <button
        type='button'
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen(o => !o)}
        className='justify-self-start text-[14px] font-medium text-[#174B4E] underline underline-offset-4'
      >
        {open ? 'إخفاء التفاصيل' : 'عرض نص البلاغ والقرار'}
      </button>
      {open && <div id={detailsId} className='grid gap-1'><ClosedReportDetail reportId={report.reportId} /></div>}
    </article>
  )
}
