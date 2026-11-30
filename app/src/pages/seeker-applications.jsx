import { Link } from 'react-router-dom'
import { Check, ChevronLeft, Lock } from 'lucide-react'
import { APPLICATION_STATUS, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Empty, PageHeader, Tag, cardClass, panelClass } from '@/components/kit'
import { cn } from '@/lib/utils'

const STEPS = ['submitted', 'under_review', 'interview', 'accepted']

// One track per application: done steps teal with a check, current step named, later steps grey
function StatusTrack({ at, title }) {
  return (
    <ol className='grid grid-cols-4 gap-2' aria-label={`مراحل طلب ${title}`}>
      {STEPS.map((s, i) => {
        const done = i < at
        const current = i === at
        return (
          <li key={s} aria-current={current ? 'step' : undefined} className='grid gap-2'>
            <span aria-hidden='true' className={cn('h-1.5 rounded-full', i <= at ? 'bg-[#174B4E]' : 'bg-[#172B2C]/10')} />
            <span className={cn('flex items-center gap-1 text-[13px] leading-[1.5]', current ? 'font-semibold text-[#174B4E]' : done ? 'text-[#172B2C]' : 'text-[#595959]')}>
              {done && <Check className='size-3.5 shrink-0 text-[#174B4E]' strokeWidth={2.4} aria-hidden='true' />}
              {APPLICATION_STATUS[s]}
              <span className='sr-only'>{done ? '، مكتملة' : current ? '، المرحلة الحالية' : '، لم تبدأ بعد'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default function SeekerApplications() {
  const { db, me } = useStore()
  const mine = db.applications.filter(a => a.applicant_id === me.user_id)

  return (
    <div className='grid gap-8'>
      <PageHeader title='طلبات التوظيف' description='تظهر هنا حالة كل طلب قدّمته كما تحدّثها الشركة.' />
      {mine.length === 0 && (
        <Empty>
          لم تقدّم على أي وظيفة بعد. ابدأ من الوظائف المرتبة حسب توافقها معك.
          <Link to='/jobs' className='mt-3 flex min-h-10 items-center justify-center gap-1 font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'>
            عرض الوظائف
            <ChevronLeft className='size-4' aria-hidden='true' />
          </Link>
        </Empty>
      )}
      <ul className='grid gap-5'>
        {mine.map(a => {
          const job = db.jobs.find(j => j.job_id === a.job_id)
          const org = db.organizations.find(o => o.organization_id === job.organization_id)
          const at = STEPS.indexOf(a.status)
          const rejected = a.status === 'rejected'
          return (
            <li key={a.application_id} className={`${cardClass} grid gap-6 p-5 sm:p-6`}>
              <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-2'>
                <div className='min-w-0'>
                  <h2 className='text-[20px] font-semibold leading-[1.45] text-[#172B2C]'>{job.title}</h2>
                  <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>
                    {org.name}، عمل {WORK_ARRANGEMENTS[job.work_arrangement]}، {EMPLOYMENT_TYPES[job.employment_type]}
                  </p>
                  <p className='text-[14px] leading-[1.6] text-[#595959]'>قدّمت في <bdi className='tabular-nums'>{a.submitted_at}</bdi></p>
                </div>
                <Tag tone={rejected ? 'plain' : 'ok'}>{APPLICATION_STATUS[a.status]}</Tag>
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
                <StatusTrack at={at} title={job.title} />
              )}

              <p className='flex items-start gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] leading-[1.7] text-[#595959]'>
                <Lock className='mt-1 size-4 shrink-0 text-[#8A3F24]' aria-hidden='true' />
                <span>
                  {a.voluntarily_shared_needs
                    ? <>شاركت مع الشركة طوعاً: <span className='text-[#172B2C]'>{a.voluntarily_shared_needs}</span></>
                    : 'لم تشارك أي احتياجات مع الشركة'}
                </span>
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
