import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Activity } from '@/components/ui/activity-with-number-flow'
import { MatchScore } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { jobs as jobsApi } from '@/lib/api/endpoints'
import { APPLICATION_STATUS, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { CommentThread } from './comment-thread'
import { useComments, useOptimisticToggle } from './hooks'
import { InitialAvatar } from './initial-avatar'
import { JobApplyForm } from './job-apply-form'
import { JobMatchDetails } from './job-match-details'
import { focusRing, formatDay } from './utils'

// One job in the feed: org, title, server match score, social actions, comments and the apply form.
// applicationStatus is the seeker's status for this job (null when they have not applied).
export function JobCard({ job, applicationStatus, open, onToggle, onApplied }) {
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)

  const like = useOptimisticToggle(job.liked, job.likesCount, {
    on: useCallback(() => jobsApi.react(job.id, 'like'), [job.id]),
    off: useCallback(() => jobsApi.unreact(job.id), [job.id]),
    failMessage: 'تعذر تحديث الإعجاب',
  })
  const repost = useOptimisticToggle(job.reposted, job.repostsCount, {
    on: useCallback(() => jobsApi.repost(job.id, ''), [job.id]),
    off: useCallback(() => jobsApi.unrepost(job.id), [job.id]),
    failMessage: 'تعذر إعادة النشر',
    onChange: useCallback(active => toast(active ? 'تمت إعادة نشر الوظيفة' : 'أُلغيت إعادة النشر', 'info', { id: `repost-job-${job.id}` }), [toast, job.id]),
  })
  const comments = useComments({
    open: commentsOpen,
    load: useCallback(() => jobsApi.comments(job.id), [job.id]),
    add: useCallback(body => jobsApi.addComment(job.id, body), [job.id]),
    initialCount: job.commentsCount,
  })

  const share = e => {
    const text = [job.title, job.orgName, job.location].filter(Boolean).join(' — ')
    toast.copy(text, e?.currentTarget || null, { success: 'تم نسخ تفاصيل الوظيفة للمشاركة' })
  }

  const titleId = `job-title-${job.id}`
  const meta = [WORK_ARRANGEMENTS[job.workArrangement] || job.workArrangement, EMPLOYMENT_TYPES[job.employmentType] || job.employmentType, job.location].filter(Boolean).join('، ')
  const applied = applicationStatus || (job.applied ? 'submitted' : null)

  return (
    <article className='grid gap-5' aria-labelledby={titleId}>
      <div className='flex items-center gap-3 text-[14px]'>
        <InitialAvatar name={job.orgName} className='size-8 text-[13px]' />
        <p className='min-w-0 flex-1 truncate font-medium text-[#172B2C]'>{job.orgName}</p>
        {job.publishedAt && <p className='shrink-0 text-[13px] text-[#595959]'><span className='sr-only'>نُشرت في </span>{formatDay(job.publishedAt)}</p>}
      </div>

      {/* Title and the match: the one thing that should read instantly */}
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h2 id={titleId} className='text-[20px] font-semibold leading-[1.45] text-[#172B2C]'>{job.title}</h2>
          {meta && <p className='mt-1 text-[14px] text-[#595959]'>{meta}</p>}
        </div>
        {job.score !== null && <MatchScore score={job.score} size={56} />}
      </div>

      {job.description && <p className='whitespace-pre-line text-[15px] leading-[1.8] text-[#172B2C]'>{job.description}</p>}

      <JobMatchDetails job={job} />

      <div className='flex flex-wrap items-center justify-between gap-4 border-t border-[#172B2C]/10 pt-2'>
        <Activity
          className='max-w-[360px] flex-1'
          likes={like.count}
          comments={comments.count}
          reposts={repost.count}
          liked={like.active}
          reposted={repost.active}
          commentsOpen={commentsOpen}
          disabled={like.pending || repost.pending}
          onLike={like.toggle}
          onComment={() => setCommentsOpen(o => !o)}
          onRepost={repost.toggle}
          onShare={share}
        />

        {applied
          ? (
            <Link
              to='/applications'
              className={cn('inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-[14px] font-medium text-[#174B4E] underline-offset-4 hover:underline', focusRing)}
            >
              <CheckCircle2 className='size-[18px]' aria-hidden='true' />
              حالة طلبك: {APPLICATION_STATUS[applied] || applied}
            </Link>
          )
          : (
            <Button size='lg' variant={open ? 'outline' : 'default'} onClick={onToggle} aria-expanded={open}>
              {open ? 'إغلاق نموذج التقديم' : 'تقديم الآن'}
            </Button>
          )}
      </div>

      {commentsOpen && <CommentThread comments={comments} inputLabel='أضف تعليقاً على الوظيفة' />}

      {open && !applied && <JobApplyForm job={job} onApplied={onApplied} />}
    </article>
  )
}
