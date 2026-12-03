import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { JOB_STATUS_LABELS, isOpenJob } from './utils'

function JobButton({ job, active, onSelect }) {
  const count = job.applicationsCount
  const terms = [EMPLOYMENT_TYPES[job.employmentType] || job.employmentType, WORK_ARRANGEMENTS[job.workArrangement] || job.workArrangement].filter(Boolean).join('، ')
  return (
    <button
      type='button'
      onClick={onSelect}
      aria-current={active}
      className={cn(
        'flex min-h-16 w-full items-center justify-between gap-3 border-b border-[#172B2C]/10 border-s-[3px] px-4 py-3 text-start transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-[#174B4E]/30',
        active ? 'border-s-[#174B4E] bg-[#E3EFEF]/60' : 'border-s-transparent hover:bg-[#E3EFEF]/30',
      )}
    >
      <span className='min-w-0'>
        <span className={cn('block text-[15px] font-medium', active ? 'text-[#174B4E]' : 'text-[#172B2C]')}>{job.title}</span>
        <span className='block text-[13px] text-[#595959]'>
          {terms}
          {!isOpenJob(job) && <>، {JOB_STATUS_LABELS[job.status] || job.status}</>}
        </span>
      </span>
      <span className='shrink-0 text-center'>
        <span className='block text-[17px] font-semibold leading-none tabular-nums text-[#172B2C]'>{count}</span>
        <span className='mt-1 block text-[12px] text-[#595959]'>{count === 1 ? 'متقدم' : 'متقدمين'}</span>
      </span>
    </button>
  )
}

// Side list of the company's jobs (GET /company/jobs)
export function CompanyJobList({ state, selectedId, onSelect }) {
  const count = state.data?.length
  return (
    <nav aria-label='وظائف الشركة'>
      <div className={`${cardClass} overflow-hidden`}>
        <h2 className='border-b border-[#172B2C]/10 px-4 py-3 text-[14px] font-medium text-[#595959]'>
          وظائفك المنشورة {count !== undefined && <span className='tabular-nums'>({count})</span>}
        </h2>
        <AsyncState
          state={state}
          rows={2}
          className='p-4'
          loadingLabel='جارٍ تحميل الوظائف'
          empty={<p className='p-5 text-[14px] leading-[1.7] text-[#595959]'>لم تنشر أي وظيفة بعد، اضغط «نشر وظيفة» لإضافة أول وظيفة</p>}
        >
          {jobs => jobs.map(j => (
            <JobButton key={j.id} job={j} active={selectedId === j.id} onSelect={() => onSelect(j.id)} />
          ))}
        </AsyncState>
      </div>
    </nav>
  )
}
