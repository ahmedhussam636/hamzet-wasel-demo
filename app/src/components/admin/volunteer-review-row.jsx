import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { prettyDateTime } from '@/lib/api/normalize'
import { VolunteerReviewDetails } from './volunteer-review-details'
import { WaitingBadge } from './waiting-badge'
import { actionBtn, queueRow } from './utils'

export function VolunteerReviewRow({ review, pending, onDecide }) {
  const [open, setOpen] = useState(false)
  const id = review.reviewId
  const passed = !!review.quiz?.passed
  const detailsId = `vol-details-${id}`

  return (
    <li className={queueRow}>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-4'>
        <div className='grid min-w-0 gap-1'>
          <div className='flex flex-wrap items-center gap-2'>
            <p className='text-[17px] font-semibold text-[#172B2C]'>{review.volunteerName || 'متطوع'}</p>
            <WaitingBadge>ينتظر التوثيق</WaitingBadge>
          </div>
          <p className='text-[14px] text-[#595959]'>
            {review.email && <><bdi dir='ltr'>{review.email}</bdi>، </>}
            <span className={passed ? 'text-[#174B4E]' : 'font-medium text-[#C8401A]'}>
              {passed ? 'اجتاز الاختبار التوعوي' : 'لم يكمل الاختبار التوعوي'}
            </span>
            {review.interviewAt && <>، المقابلة {prettyDateTime(review.interviewAt)}</>}
          </p>
          <button
            type='button'
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={() => setOpen(o => !o)}
            className='justify-self-start text-[14px] font-medium text-[#174B4E] underline underline-offset-4'
          >
            {open ? 'إخفاء ملف المتطوع' : 'عرض ملف المتطوع والمستندات'}
          </button>
        </div>
        <div className='flex gap-2'>
          <Button className={actionBtn} loading={pending === 'approve'} disabled={!!pending} onClick={() => onDecide(review, true)}>توثيق المتطوع</Button>
          <Button variant='outline' className={actionBtn} loading={pending === 'reject'} disabled={!!pending} onClick={() => onDecide(review, false)}>رفض التوثيق</Button>
        </div>
      </div>
      {open && <div id={detailsId}><VolunteerReviewDetails reviewId={id} /></div>}
    </li>
  )
}
