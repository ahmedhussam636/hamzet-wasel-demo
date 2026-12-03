import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { prettyDate } from '@/lib/api/normalize'
import { OrgReviewDetails } from './org-review-details'
import { WaitingBadge } from './waiting-badge'
import { actionBtn, orgTypeLabel, queueRow } from './utils'

// A pending organization: summary, expandable file, approve / reject
export function OrgReviewRow({ review, pending, onDecide }) {
  const [open, setOpen] = useState(false)
  const id = review.reviewId
  const name = review.organizationName || 'جهة بدون اسم'
  const detailsId = `org-details-${id}`

  return (
    <li className={queueRow}>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
        <div className='grid min-w-0 gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='text-[17px] font-semibold text-[#172B2C]'>{name}</p>
            <WaitingBadge>تنتظر الاعتماد</WaitingBadge>
          </div>
          <p className='text-[14px] text-[#595959]'>
            {orgTypeLabel(review.organizationType)}
            {review.requestedAt && <>، قُدم الطلب في <bdi className='tabular-nums'>{prettyDate(review.requestedAt)}</bdi></>}
          </p>
          <button
            type='button'
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen(o => !o)}
            className='justify-self-start text-[14px] font-medium text-[#174B4E] underline underline-offset-4'
          >
            {open ? 'إخفاء ملف الجهة' : 'عرض ملف الجهة والمستندات'}
          </button>
        </div>
        <div className='flex gap-2'>
          <Button className={actionBtn} loading={pending === 'approve'} disabled={!!pending} onClick={() => onDecide(review, true)}>اعتماد الجهة</Button>
          <Button variant='outline' className={actionBtn} loading={pending === 'reject'} disabled={!!pending} onClick={() => onDecide(review, false)}>رفض الطلب</Button>
        </div>
      </div>
      {open && <div id={detailsId}><OrgReviewDetails reviewId={id} /></div>}
    </li>
  )
}
