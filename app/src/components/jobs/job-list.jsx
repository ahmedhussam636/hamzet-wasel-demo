import { useEffect, useRef, useState } from 'react'
import { Empty, cardClass } from '@/components/kit'
import { Spinner } from '@/components/ui/spinner'
import { JobCard } from './job-card'

// Continuous single-page ranked job list with IntersectionObserver infinite scroll (no pagination buttons).
export function JobList({
  jobs = [],
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  statusByJob,
  filtered,
  onApplied,
}) {
  const [openJob, setOpenJob] = useState(null)
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (!hasMore || loadingMore || !onLoadMore || !sentinelRef.current) return undefined
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) onLoadMore()
      },
      { rootMargin: '350px' },
    )
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, onLoadMore])

  if (loading && jobs.length === 0) {
    return (
      <div role='status' className='flex items-center justify-center gap-2 py-8 text-[14px] text-[#595959]'>
        <Spinner className='size-5 text-[#174B4E]' aria-hidden='true' />
        <span>جارٍ تحميل الوظائف…</span>
      </div>
    )
  }

  if (!loading && jobs.length === 0) {
    return (
      <Empty>
        لا توجد وظائف تطابق البحث أو التصفية الحالية.
        {filtered ? ' جرّب إزالة التصفية أو اختيار مدينة أخرى.' : ' جرّب كلمة بحث أخرى.'}
      </Empty>
    )
  }

  return (
    <div className='grid gap-5'>
      <ol className='grid gap-5' aria-busy={loading || loadingMore || undefined}>
        {jobs.map((job, i) => (
          <li
            key={job.id}
            style={{ contentVisibility: 'auto', animationDelay: `${Math.min(i, 6) * 25}ms` }}
            className={`${cardClass} enter p-5 sm:p-6`}
          >
            <JobCard
              job={job}
              applicationStatus={statusByJob.get(job.id) || null}
              open={openJob === job.id}
              onToggle={() => setOpenJob(id => (id === job.id ? null : job.id))}
              onApplied={() => { setOpenJob(null); onApplied() }}
            />
          </li>
        ))}
      </ol>

      {loadingMore && (
        <div role='status' className='flex items-center justify-center gap-2 py-3 text-[14px] text-[#595959]'>
          <Spinner className='text-[#174B4E]' aria-hidden='true' />
          <span>جارٍ تحميل المزيد من الوظائف…</span>
        </div>
      )}

      {hasMore && !loadingMore && <div ref={sentinelRef} className='h-2' aria-hidden='true' />}
    </div>
  )
}
