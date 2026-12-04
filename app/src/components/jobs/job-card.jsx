import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, CheckCircle2, Clock, MapPin } from 'lucide-react'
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

function MetaPill({ icon: Icon, children }) {
  return (
    <span className='inline-flex items-center gap-1.5 rounded-lg bg-sand px-2.5 py-1 text-[13px] font-medium text-ink/85'>
      <Icon className='size-3.5 shrink-0 text-ink-muted' strokeWidth={1.75} aria-hidden='true' />
      <span>{children}</span>
    </span>
  )
}

// One job in the feed: org, title, server match score, scannable meta pills, social actions, comments and apply form.
export function JobCard({ job, applicationStatus, open, onToggle, onApplied }) {
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const like = useOptimisticToggle(job.liked, job.likesCount, {
    on: useCallback(() => jobsApi.react(job.id, 'like'), [job.id]),
    off: useCallback(() => jobsApi.unreact(job.id), [job.id]),
    failMessage: 'تعذر تحديث الإعجاب',
  })
  const repost = useOptimisticToggle(job.reposted, job.repostsCount, {
    on: useCallback(() => jobsApi.repost(job.id, ''), [job.id]),
    off: useCallback(() => jobsApi.unrepost(job.id), [job.id]),
    failMessage: 'تعذر إعادة النشر',
    onChange: useCallback(
      active => toast(active ? 'تمت إعادة نشر الوظيفة' : 'أُلغيت إعادة النشر', 'info', { id: `repost-job-${job.id}` }),
      [toast, job.id],
    ),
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
  const workLabel = WORK_ARRANGEMENTS[job.workArrangement] || job.workArrangement
  const empLabel = EMPLOYMENT_TYPES[job.employmentType] || job.employmentType
  const applied = applicationStatus || (job.applied ? 'submitted' : null)
  const isLongDesc = (job.description || '').length > 210

  return (
    <article className='grid gap-4' aria-labelledby={titleId}>
      {/* Organization & Date Row */}
      <div className='flex items-center justify-between gap-3'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <InitialAvatar name={job.orgName} className='size-9 text-[13px]' />
          <div className='min-w-0'>
            <p className='truncate text-[14px] font-semibold leading-tight text-ink'>{job.orgName}</p>
            {job.publishedAt && (
              <p className='mt-0.5 text-[12px] text-ink-muted'>
                <span className='sr-only'>نُشرت في </span>
                {formatDay(job.publishedAt)}
              </p>
            )}
          </div>
        </div>

        <span className='inline-flex shrink-0 items-center rounded-lg bg-sand px-2.5 py-1 text-[12px] font-medium text-ink-muted'>
          فرصة عمل
        </span>
      </div>

      {/* Title, Scannable Meta Pills & Match Ring */}
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0 flex-1'>
          <h2 id={titleId} className='text-[19px] font-semibold leading-[1.4] text-ink'>
            {job.title}
          </h2>
          {(workLabel || empLabel || job.location) && (
            <div className='mt-2.5 flex flex-wrap gap-2'>
              {workLabel && <MetaPill icon={Briefcase}>{workLabel}</MetaPill>}
              {empLabel && <MetaPill icon={Clock}>{empLabel}</MetaPill>}
              {job.location && <MetaPill icon={MapPin}>{job.location}</MetaPill>}
            </div>
          )}
        </div>
        {job.score !== null && (
          <div className='flex shrink-0 flex-col items-center gap-1'>
            <MatchScore score={job.score} size={56} />
            <span className='text-[12px] font-medium text-ink-muted'>التوافق</span>
          </div>
        )}
      </div>

      {/* Description with clean expand/collapse */}
      {job.description && (
        <div>
          <p className={cn('whitespace-pre-line text-[15px] leading-[1.75] text-ink/90', !expanded && isLongDesc && 'line-clamp-3')}>
            {job.description}
          </p>
          {isLongDesc && (
            <button
              type='button'
              onClick={() => setExpanded(e => !e)}
              className='mt-1 text-[13px] font-medium text-brand underline-offset-4 hover:underline'
            >
              {expanded ? 'عرض أقل' : 'اقرأ المزيد'}
            </button>
          )}
        </div>
      )}

      <JobMatchDetails job={job} />

      {/* Footer: Social Activity + Apply CTA */}
      <div className='flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3'>
        <Activity
          className='max-w-[340px] flex-1'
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

        {applied ? (
          <Link
            to='/applications'
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-xl border border-brand/25 bg-mint/70 px-3.5 text-[14px] font-medium text-brand transition-colors hover:bg-mint',
              focusRing,
            )}
          >
            <CheckCircle2 className='size-4' aria-hidden='true' />
            <span>حالة طلبك: {APPLICATION_STATUS[applied] || applied}</span>
          </Link>
        ) : (
          <Button size='default' variant={open ? 'outline' : 'default'} onClick={onToggle} aria-expanded={open} className='h-10 rounded-xl px-4'>
            {open ? 'إغلاق نموذج التقديم' : 'تقديم الآن'}
          </Button>
        )}
      </div>

      {commentsOpen && <CommentThread comments={comments} inputLabel='أضف تعليقاً على الوظيفة' />}

      {open && !applied && <JobApplyForm job={job} onApplied={onApplied} />}
    </article>
  )
}
