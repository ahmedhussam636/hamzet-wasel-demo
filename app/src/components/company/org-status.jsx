import { Link } from 'react-router-dom'
import { BadgeCheck, Clock, XCircle } from 'lucide-react'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

const COPY = {
  approved: 'حساب معتمد، يمكنك نشر الوظائف ومراجعة المتقدمين',
  pending: 'حسابك قيد مراجعة الإدارة، ولا يمكن نشر الوظائف قبل الاعتماد',
  rejected: 'لم تُعتمد الجهة بعد المراجعة، ولا يمكن نشر الوظائف حتى تستكمل البيانات وتعيد الإرسال',
}

// Approval line under the company name, from GET /company/me (+ GET /me/organization/review-status
// for the admin's notes and missing documents when the company is not approved yet)
export function OrgStatus({ status, review }) {
  const approved = status === 'approved'
  const rejected = status === 'rejected'
  const Icon = approved ? BadgeCheck : rejected ? XCircle : Clock
  const notes = pick(review, 'decisionNotes', 'decision_notes')
  const missing = Array.isArray(review?.missingDocuments) ? review.missingDocuments.length : 0

  return (
    <span className='grid gap-1'>
      <span className={cn('flex items-center gap-2', !approved && 'text-[#C8401A]')}>
        <Icon className={cn('size-4 shrink-0', approved && 'text-[#174B4E]')} strokeWidth={1.75} aria-hidden='true' />
        {COPY[status] || COPY.pending}
      </span>
      {!approved && notes && <span className='text-[14px] text-[#595959]'>ملاحظات الإدارة: {notes}</span>}
      {!approved && missing > 0 && (
        <span className='text-[14px] text-[#595959]'>
          ينقص ملفك <bdi className='tabular-nums'>{missing}</bdi> من المستندات.{' '}
          <Link to='/settings' className='font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'>استكمال الملف</Link>
        </span>
      )}
    </span>
  )
}
