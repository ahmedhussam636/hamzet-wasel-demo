import { useEffect, useRef, useState } from 'react'
import { Empty } from '@/components/kit'
import { Skeleton } from '@/components/ui/skeleton'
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
      <div role='status' aria-busy='true' className='grid gap-4'>
        <span className='sr-only'>جارٍ تحميل الوظائف</span>
        {[0, 1].map(i => (
          <div key={i} className='grid gap-4 rounded-[14px] border border-ink/12 bg-surface p-5'>
            <div className='flex items-center justify-between gap-3'>
              <div className='flex items-center gap-2.5'>
                <Skeleton className='size-9 rounded-full' />
                <div className='grid gap-1.5'>
                  <Skeleton className='h-4 w-32' />
                  <Skeleton className='h-3 w-20' />
                </div>
              </div>
              <Skeleton className='h-6 w-16 rounded-lg' />
            </div>
            <div className='flex items-start justify-between gap-4'>
              <div className='grid flex-1 gap-2'>
                <Skeleton className='h-5 w-2/3' />
                <div className='flex gap-2'>
                  <Skeleton className='h-7 w-20 rounded-lg' />
                  <Skeleton className='h-7 w-24 rounded-lg' />
                </div>
              </div>
              <Skeleton className='size-14 rounded-full' />
            </div>
            <div className='grid gap-2'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-4/5' />
            </div>
          </div>
        ))}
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
    <div className='grid gap-4'>
      <ol className='grid gap-4' aria-busy={loading || loadingMore || undefined}>
        {jobs.map((job, i) => (
          <li
            key={job.id}
            style={{ contentVisibility: 'auto', animationDelay: `${Math.min(i, 6) * 25}ms` }}
            className='enter relative overflow-hidden rounded-[14px] border border-ink/12 bg-surface p-5 shadow-[0_1px_3px_rgba(23,43,44,0.04)] transition-[border-color,box-shadow] duration-200 hover:border-brand/30 hover:shadow-[0_6px_20px_rgba(23,43,44,0.06)]'
          >
            {job.score !== null && job.score >= 80 && (
              <div className='absolute inset-x-0 top-0 h-[2px] bg-brand-solid' aria-hidden='true' />
            )}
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
        <div role='status' className='flex items-center justify-center gap-2 py-3 text-[14px] text-ink-muted'>
          <Spinner className='text-brand' aria-hidden='true' />
          <span>جارٍ تحميل المزيد من الوظائف…</span>
        </div>
      )}

      {hasMore && !loadingMore && <div ref={sentinelRef} className='h-2' aria-hidden='true' />}
    </div>
  )
}
