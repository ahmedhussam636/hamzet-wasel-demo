import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { prettyDate } from '@/lib/api/normalize'
import { useReportDetail } from './hooks'
import { ReportDescription } from './report-description'
import { DEFAULT_RESOLUTION, actionBtn } from './utils'

// An open safety report: description, resolution text, close or suspend the reported account
export function OpenReportCard({ report, pending, onResolve, onSuspend }) {
  const detail = useReportDetail(report.reportId)
  const [text, setText] = useState('')
  const id = report.reportId
  const reported = report.reportedUserName || 'مستخدم'

  return (
    <article className='grid gap-4 rounded-2xl border border-[#D93E39]/35 bg-white p-5 sm:p-6' aria-busy={!!pending}>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h3 className='text-[17px] font-semibold text-[#172B2C]'>بلاغ ضد {reported}</h3>
          <p className='text-[13px] text-[#595959]'>أرسله {report.reporterName || 'مستخدم'} في <bdi className='tabular-nums'>{prettyDate(report.createdAt)}</bdi></p>
        </div>
        <span className='inline-flex items-center rounded-md bg-[#D93E39]/10 px-2 py-0.5 text-[13px] font-medium text-[#D93E39]'>مفتوح</span>
      </div>
      <ReportDescription state={detail} />
      <Field className='border-t border-[#172B2C]/10 pt-4'>
        <FieldLabel htmlFor={`res-${id}`} className='text-[14px] font-medium text-[#172B2C]'>قرار المعالجة</FieldLabel>
        <div className='flex flex-wrap gap-2'>
          <Input
            id={`res-${id}`}
            placeholder='مثال: تحذير المتطوع وإغلاق البلاغ'
            value={text}
            maxLength={1000}
            onChange={e => setText(e.target.value)}
            className='w-auto min-w-50 flex-1'
          />
          <Button className={actionBtn} loading={pending === 'resolve'} disabled={!!pending} onClick={() => onResolve(report, text.trim() || DEFAULT_RESOLUTION)}>
            إغلاق البلاغ
          </Button>
          <Button variant='destructive' className={actionBtn} disabled={!!pending} onClick={() => onSuspend(report, text.trim())}>
            تعليق حساب {reported}
          </Button>
        </div>
        <FieldDescription>إذا تركت القرار فارغا يُسجل «{DEFAULT_RESOLUTION}»</FieldDescription>
      </Field>
    </article>
  )
}
