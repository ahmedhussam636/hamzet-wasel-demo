import { Link } from 'react-router-dom'
import { ChevronLeft, Lock } from 'lucide-react'
import { Tag, cardClass, panelClass } from '@/components/kit'
import { jobs as jobsApi } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { APPLICATION_STATUS, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { StatusTrack } from './status-track'
import { formatDay, normalizeJob } from './utils'

// Organization and work terms come from GET /jobs/{id}; the card still renders if that call fails
function JobMeta({ jobId }) {
  const job = useAsync(async () => normalizeJob(await jobsApi.get(jobId)), [jobId], { enabled: !!jobId })
  if (!job.data) return null
  const { orgName, workArrangement, employmentType } = job.data
  const parts = [orgName, workArrangement && `عمل ${WORK_ARRANGEMENTS[workArrangement] || workArrangement}`, EMPLOYMENT_TYPES[employmentType] || employmentType].filter(Boolean)
  return <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>{parts.join('، ')}</p>
}

// One application from GET /applications/me with its status track
export function ApplicationCard({ application: a }) {
  const rejected = a.status === 'rejected'
  return (
    <li className={`${cardClass} grid gap-6 p-5 sm:p-6`}>
      <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-2'>
        <div className='min-w-0'>
          <h2 className='text-[20px] font-semibold leading-[1.45] text-[#172B2C]'>{a.jobTitle}</h2>
          <JobMeta jobId={a.jobId} />
          {a.submittedAt && <p className='text-[14px] leading-[1.6] text-[#595959]'>قدّمت في <bdi className='tabular-nums'>{formatDay(a.submittedAt)}</bdi></p>}
        </div>
        <Tag tone={rejected ? 'plain' : 'ok'}>{APPLICATION_STATUS[a.status] || a.status}</Tag>
      </div>

      {rejected ? (
        <div className={`${panelClass} grid gap-1 p-4`} role='status'>
          <p className='text-[15px] font-semibold text-[#172B2C]'>تم إغلاق الطلب</p>
          <p className='text-[14px] leading-[1.7] text-[#595959]'>لم يتم اختيار الطلب لهذه المرحلة. يمكنك التقديم على فرص أخرى تناسب ملفك.</p>
          <Link to='/jobs' className='mt-1 inline-flex min-h-10 w-fit items-center gap-1 text-[14px] font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'>
            عرض وظائف أخرى
            <ChevronLeft className='size-4' aria-hidden='true' />
          </Link>
        </div>
      ) : (
        <StatusTrack status={a.status} title={a.jobTitle} />
      )}

      <p className='flex items-start gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] leading-[1.7] text-[#595959]'>
        <Lock className='mt-1 size-4 shrink-0 text-[#C8401A]' aria-hidden='true' />
        <span>
          {a.sharedNeeds
            ? <>شاركت مع الشركة طوعاً: <span className='text-[#172B2C]'>{a.sharedNeeds}</span></>
            : 'لم تشارك أي احتياجات مع الشركة'}
        </span>
      </p>
    </li>
  )
}
