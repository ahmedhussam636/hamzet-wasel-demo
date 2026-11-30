import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, CheckCircle2, ChevronDown, ChevronLeft, Minus, FileText, Image, Lock, MessageSquare, Plus, Repeat2, Share2, ThumbsUp, Video } from 'lucide-react'
import { ACCOMMODATIONS, APPLICATION_STATUS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { matchJob, neededAccommodations } from '@/lib/match'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, Empty, MatchScore, Pagination, Reasons, Tag, cardClass, fieldClass, panelClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const accName = id => ACCOMMODATIONS.find(a => a.accommodation_id === id).name
const PER_PAGE = 4

const FEED_SUGGESTIONS = [
  { id: 'nti', badge: 'NTI', name: 'المعهد القومي للاتصالات (NTI)', sub: 'منح وتدريب تقني في مصر' },
  { id: 'iti', badge: 'ITI', name: 'معهد تكنولوجيا المعلومات (ITI)', sub: 'مسارات برمجة وتصميم في مصر' },
  { id: 'mansoura', badge: 'MU', name: 'جامعة المنصورة', sub: 'الخدمات الطلابية والدمج في المنصورة' },
]

const POST_KINDS = [
  { id: 'text', label: 'نص', icon: FileText },
  { id: 'photo', label: 'صورة', icon: Image },
  { id: 'video', label: 'فيديو', icon: Video },
]

const focusRing = 'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'

// Quiet social action: grey text, mist fill only when pressed
const actionClass = on => cn(
  'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium transition-colors',
  focusRing,
  on ? 'bg-[#E3EFEF] text-[#174B4E]' : 'text-[#595959] hover:bg-[#172B2C]/5 hover:text-[#172B2C]',
)

function Count({ n }) {
  return n > 0 ? <span className='tabular-nums'>{n}</span> : null
}

function Avatar({ name, className }) {
  return (
    <span aria-hidden='true' className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]', className)}>
      {name?.slice(0, 1)}
    </span>
  )
}

function JobPostBanner({ job, org }) {
  return (
    <div className='overflow-hidden rounded-xl border border-[#172B2C]/12 bg-white'>
      <img
        src={`${import.meta.env.BASE_URL}1920x1080_Placeholder.png`}
        alt={`صورة إعلان وظيفة ${job.title} في ${org.name}، ${WORK_ARRANGEMENTS[job.work_arrangement]}، ${EMPLOYMENT_TYPES[job.employment_type]}`}
        className='aspect-video w-full object-cover'
      />
    </div>
  )
}

export default function SeekerJobs() {
  const { db, me, searchQuery, addUserPost, toggleFollow } = useStore()
  const { toast } = useToast()
  const profile = db.seekerProfiles[me.user_id]
  const [openJob, setOpenJob] = useState(null)
  const [page, setPage] = useState(1)
  const [workFilter, setWorkFilter] = useState('all')
  const [cityFilter, setCityFilter] = useState('all')

  // Start a post state (Text / Photo / Video)
  const [kind, setKind] = useState('text')
  const [postBody, setPostBody] = useState('')
  const [mediaAlt, setMediaAlt] = useState('')
  const [transcript, setTranscript] = useState('')

  const following = db.following?.[me.user_id] ?? []

  const ranked = useMemo(() => db.jobs
    .filter(j =>
      j.status === 'published'
      && (j.title + j.description).includes(searchQuery.trim())
      && (workFilter === 'all' || j.work_arrangement === workFilter)
      && (cityFilter === 'all' || j.location === cityFilter),
    )
    .map(j => {
      const org = db.organizations.find(o => o.organization_id === j.organization_id)
      const owner = db.users.find(u => u.user_id === org.owner_user_id)
      return { job: j, org, owner, match: matchJob(j, profile, me.city) }
    })
    .sort((a, b) => b.match.score - a.match.score), [db.jobs, db.organizations, db.users, profile, me.city, searchQuery, workFilter, cityFilter])

  const totalPages = Math.max(1, Math.ceil(ranked.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pagedJobs = ranked.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const userPosts = (db.userPosts ?? []).filter(p => p.body.includes(searchQuery.trim()))
  const filtered = workFilter !== 'all' || cityFilter !== 'all'

  const submitPost = e => {
    e.preventDefault()
    if (!postBody.trim()) return
    addUserPost(me.user_id, { kind, body: postBody.trim(), mediaAlt: mediaAlt.trim(), transcript: transcript.trim() })
    setPostBody('')
    setMediaAlt('')
    setTranscript('')
    setKind('text')
    toast('تم نشر المنشور')
  }

  return (
    <div className='grid gap-8 xl:grid-cols-[minmax(0,1fr)_288px]'>
      {/* Center Feed */}
      <section className='grid min-w-0 content-start gap-5' aria-label='الموجز والوظائف'>
        {/* Start a Post Box */}
        <form onSubmit={submitPost} className={`${cardClass} grid gap-4 p-4 sm:p-5`}>
          <div className='flex items-start gap-3'>
            <Avatar name={me.display_name} />
            <textarea
              rows={2}
              aria-label='نص المنشور'
              placeholder='اكتب منشوراً يراه متابعوك'
              value={postBody}
              onChange={e => setPostBody(e.target.value)}
              className={cn(fieldClass, 'min-h-12 leading-[1.7]')}
            />
          </div>

          {kind === 'photo' && (
            <div className='grid gap-2 sm:ps-[52px]'>
              <label htmlFor='post-alt' className='text-[14px] font-medium text-[#172B2C]'>وصف نصي للصورة</label>
              <input
                id='post-alt'
                aria-describedby='post-alt-hint'
                value={mediaAlt}
                onChange={e => setMediaAlt(e.target.value)}
                className={cn(fieldClass, 'min-h-10')}
              />
              <p id='post-alt-hint' className='text-[13px] text-[#595959]'>يقرؤه مستخدمو قارئ الشاشة بدلاً من الصورة</p>
            </div>
          )}

          {kind === 'video' && (
            <div className='grid gap-2 sm:ps-[52px]'>
              <label htmlFor='post-transcript' className='text-[14px] font-medium text-[#172B2C]'>نص الترجمة أو التفريغ للفيديو</label>
              <input
                id='post-transcript'
                aria-describedby='post-transcript-hint'
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
                className={cn(fieldClass, 'min-h-10')}
              />
              <p id='post-transcript-hint' className='text-[13px] text-[#595959]'>يتيح المحتوى للصم وضعاف السمع</p>
            </div>
          )}

          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/10 pt-4'>
            <div className='flex flex-wrap items-center gap-1' role='group' aria-label='نوع المنشور'>
              {POST_KINDS.map(t => {
                const Icon = t.icon
                return (
                  <button key={t.id} type='button' aria-pressed={kind === t.id} onClick={() => setKind(t.id)} className={actionClass(kind === t.id)}>
                    <Icon className='size-4' aria-hidden='true' /> {t.label}
                  </button>
                )
              })}
            </div>
            <Button type='submit' disabled={!postBody.trim()} className='h-10 px-5'>نشر</Button>
          </div>
        </form>

        {/* Quick Job Filters */}
        <div className='grid gap-4 pt-3' role='region' aria-label='تصفية الوظائف'>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
            <h2 className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>وظائف مرتبة حسب توافقها معك</h2>
            <p className='text-[14px] text-[#595959]' aria-live='polite'>
              {ranked.length === 0 ? 'لا توجد وظائف' : ranked.length === 1 ? 'وظيفة واحدة' : ranked.length === 2 ? 'وظيفتان' : <><bdi className='tabular-nums'>{ranked.length}</bdi> {ranked.length <= 10 ? 'وظائف' : 'وظيفة'}</>}
            </p>
          </div>

          <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-wrap items-center gap-2' role='group' aria-label='نظام العمل'>
              {[
                { id: 'all', label: 'كل الأنظمة' },
                ...Object.entries(WORK_ARRANGEMENTS).map(([id, label]) => ({ id, label })),
              ].map(opt => (
                <Chip key={opt.id} pressed={workFilter === opt.id} onClick={() => { setWorkFilter(opt.id); setPage(1) }}>
                  {opt.label}
                </Chip>
              ))}
            </div>

            <div className='flex items-center gap-3'>
              <select
                aria-label='تصفية حسب المدينة'
                value={cityFilter}
                onChange={e => { setCityFilter(e.target.value); setPage(1) }}
                className={cn(fieldClass, 'min-h-10 w-40')}
              >
                <option value='all'>كل المدن</option>
                {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {filtered && (
                <button
                  type='button'
                  onClick={() => { setWorkFilter('all'); setCityFilter('all'); setPage(1) }}
                  className={cn('min-h-10 rounded-lg px-2 text-[14px] font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]', focusRing)}
                >
                  إزالة التصفية
                </button>
              )}
            </div>
          </div>
        </div>

        {/* User-created Posts */}
        {safePage === 1 && userPosts.map(p => <UserPostCard key={p.post_id} post={p} />)}

        {/* Matched Job Posts */}
        <ol className='grid gap-5'>
          {ranked.length === 0 && userPosts.length === 0 && (
            <Empty>
              لا توجد وظائف تطابق البحث أو التصفية الحالية.
              {filtered ? ' جرّب إزالة التصفية أو اختيار مدينة أخرى.' : ' جرّب كلمة بحث أخرى.'}
            </Empty>
          )}
          {pagedJobs.map(({ job, org, match }, i) => (
            <li key={job.job_id} className={`${cardClass} enter p-5 sm:p-6`} style={{ animationDelay: `${i * 30}ms` }}>
              <JobPostCard
                job={job}
                org={org}
                match={match}
                profile={profile}
                open={openJob === job.job_id}
                onToggle={() => setOpenJob(openJob === job.job_id ? null : job.job_id)}
              />
            </li>
          ))}
        </ol>

        <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
      </section>

      {/* Side rail: Add to your feed */}
      <aside className={`${panelClass} h-fit p-5 xl:sticky xl:top-22`} aria-labelledby='feed-suggestions-title'>
        <h2 id='feed-suggestions-title' className='text-[17px] font-semibold text-[#172B2C]'>أضف إلى موجزك</h2>
        <p className='mt-1 text-[14px] text-[#595959]'>
          تتابع <bdi className='tabular-nums'>{following.length}</bdi> من <bdi className='tabular-nums'>{FEED_SUGGESTIONS.length}</bdi> جهات مقترحة
        </p>

        <ul className='mt-5 grid gap-5'>
          {FEED_SUGGESTIONS.map(s => {
            const added = following.includes(s.id)
            return (
              <li key={s.id} className='flex items-start gap-3'>
                <span aria-hidden='true' className='flex size-10 shrink-0 items-center justify-center rounded-full border border-[#172B2C]/12 bg-white text-[12px] font-semibold text-[#174B4E]'>
                  <bdi dir='ltr'>{s.badge}</bdi>
                </span>
                <div className='grid min-w-0 flex-1 gap-2'>
                  <div>
                    <p className='text-[14px] font-semibold leading-[1.5] text-[#172B2C]'>{s.name}</p>
                    <p className='text-[13px] leading-[1.6] text-[#595959]'>{s.sub}</p>
                  </div>
                  <button
                    type='button'
                    aria-pressed={added}
                    aria-label={added ? `إلغاء متابعة ${s.name}` : `إضافة ${s.name} إلى موجزك`}
                    onClick={() => {
                      toggleFollow(me.user_id, s.id)
                      toast(added ? `تمت إزالة ${s.badge} من موجزك` : `تمت إضافة ${s.badge} إلى موجزك`, 'info')
                    }}
                    className={cn(
                      'inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border px-3.5 text-[14px] font-medium transition-colors',
                      focusRing,
                      added
                        ? 'border-[#174B4E]/30 bg-[#E3EFEF] text-[#174B4E]'
                        : 'border-[#172B2C]/18 bg-white text-[#172B2C] hover:border-[#174B4E] hover:text-[#174B4E]',
                    )}
                  >
                    {added ? <><Check className='size-4' aria-hidden='true' /> في موجزك</> : <><Plus className='size-4' aria-hidden='true' /> إضافة</>}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <Link
          to='/directory'
          className={cn('mt-5 flex min-h-10 items-center justify-between gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] font-medium text-[#174B4E] underline-offset-4 hover:underline', focusRing)}
        >
          دليل الجمعيات والمؤسسات
          <ChevronLeft className='size-4' aria-hidden='true' />
        </Link>
      </aside>
    </div>
  )
}

function CommentThread({ comments, users, inputLabel, onSubmit, value, onChange }) {
  return (
    <div className='grid gap-3 border-t border-[#172B2C]/10 pt-4'>
      {comments.length > 0 && (
        <ul className='grid gap-3'>
          {comments.map(c => (
            <li key={c.comment_id} className='flex items-start gap-3'>
              <Avatar name={users.find(u => u.user_id === c.author_id)?.display_name} className='size-8 text-[13px]' />
              <div className='min-w-0 flex-1 rounded-xl bg-[#172B2C]/[0.04] px-3.5 py-2.5'>
                <p className='text-[14px] font-semibold text-[#172B2C]'>{users.find(u => u.user_id === c.author_id)?.display_name}</p>
                <p className='text-[14px] leading-[1.7] text-[#172B2C]'>{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <form className='flex gap-2' onSubmit={onSubmit}>
        <input aria-label={inputLabel} placeholder='اكتب تعليقك' value={value} onChange={e => onChange(e.target.value)} className={cn(fieldClass, 'min-h-10 min-w-0 flex-1')} />
        <Button type='submit' className='h-10 px-4'>نشر التعليق</Button>
      </form>
    </div>
  )
}

function UserPostCard({ post }) {
  const { db, me, toggleUserPostAction, addUserPostComment } = useStore()
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [text, setText] = useState('')
  const author = db.users.find(u => u.user_id === post.author_id)
  const liked = post.likes.includes(me.user_id)
  const reposted = post.reposts.includes(me.user_id)

  return (
    <article className={`${cardClass} grid gap-4 p-5 sm:p-6`}>
      <div className='flex items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <Avatar name={author?.display_name} />
          <div>
            <p className='text-[15px] font-semibold leading-[1.4] text-[#172B2C]'>{author?.display_name}</p>
            <p className='text-[13px] text-[#595959]'><bdi className='tabular-nums'>{post.created_at}</bdi></p>
          </div>
        </div>
        <Tag>{post.kind === 'photo' ? 'صورة' : post.kind === 'video' ? 'فيديو' : 'منشور'}</Tag>
      </div>

      <p className='text-[15px] leading-[1.8] text-[#172B2C]'>{post.body}</p>

      {post.kind === 'photo' && (
        <div className='overflow-hidden rounded-xl border border-[#172B2C]/12 bg-white'>
          <img src={`${import.meta.env.BASE_URL}1920x1080_Placeholder.png`} alt={post.mediaAlt || 'صورة مرفقة مع المنشور'} className='aspect-video w-full object-cover' />
        </div>
      )}
      {post.kind === 'video' && (
        <Alert tone='info' title='فيديو مرفق'>{post.transcript || 'لم يُرفق نص تفريغ لهذا الفيديو'}</Alert>
      )}

      <div className='flex flex-wrap items-center gap-1 border-t border-[#172B2C]/10 pt-3'>
        <button type='button' aria-pressed={liked} onClick={() => toggleUserPostAction(post.post_id, me.user_id, 'likes')} className={actionClass(liked)}>
          <ThumbsUp className='size-4' aria-hidden='true' /> إعجاب <Count n={post.likes.length} />
        </button>
        <button type='button' aria-expanded={commentsOpen} onClick={() => setCommentsOpen(o => !o)} className={actionClass(false)}>
          <MessageSquare className='size-4' aria-hidden='true' /> تعليق <Count n={post.comments.length} />
        </button>
        <button type='button' aria-pressed={reposted} onClick={() => toggleUserPostAction(post.post_id, me.user_id, 'reposts')} className={actionClass(reposted)}>
          <Repeat2 className='size-4' aria-hidden='true' /> إعادة نشر <Count n={post.reposts.length} />
        </button>
        <button type='button' onClick={() => { navigator.clipboard?.writeText(post.body).catch(() => {}); toast('تم نسخ نص المنشور للمشاركة', 'info') }} className={actionClass(false)}>
          <Share2 className='size-4' aria-hidden='true' /> مشاركة
        </button>
      </div>

      {commentsOpen && (
        <CommentThread
          comments={post.comments}
          users={db.users}
          inputLabel='أضف تعليقاً'
          value={text}
          onChange={setText}
          onSubmit={e => { e.preventDefault(); if (!text.trim()) return; addUserPostComment(post.post_id, me.user_id, text.trim()); setText('') }}
        />
      )}
    </article>
  )
}

const dayMonth = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' })
const formatDay = iso => { try { return dayMonth.format(new Date(iso)) } catch { return iso } }

// How the job covers the seeker's needs: one sentence, then each needed accommodation once
function FitList({ match }) {
  const needed = match.covered.length + match.missing.length
  if (needed === 0) return <p className='text-[14px] text-[#595959]'>لم تحدد في ملفك تسهيلات تحتاجها</p>
  return (
    <div className='grid gap-2'>
      <p className='text-[15px] font-medium text-[#172B2C]'>
        {match.missing.length === 0
          ? 'يوفر كل التسهيلات التي تحتاجها'
          : <>يوفر <bdi className='tabular-nums'>{match.covered.length}</bdi> من <bdi className='tabular-nums'>{needed}</bdi> تسهيلات تحتاجها</>}
      </p>
      <ul className='flex flex-wrap gap-x-5 gap-y-1.5 text-[14px]'>
        {match.covered.map(id => (
          <li key={id} className='flex items-center gap-1.5 text-[#172B2C]'>
            <Check className='size-4 shrink-0 text-[#174B4E]' strokeWidth={2.4} aria-hidden='true' />
            <span className='sr-only'>متوفر: </span>{accName(id)}
          </li>
        ))}
        {match.missing.map(id => (
          <li key={`m-${id}`} className='flex items-center gap-1.5 text-[#8A3F24]'>
            <Minus className='size-4 shrink-0' aria-hidden='true' />
            <span className='sr-only'>غير متوفر: </span>{accName(id)}
          </li>
        ))}
      </ul>
    </div>
  )
}

// Icon-only social action with its count; the name stays available to screen readers and on hover
function SocialButton({ icon: Icon, label, count, pressed, expanded, onClick }) {
  return (
    <button
      type='button'
      aria-label={count > 0 ? `${label} (${count})` : label}
      title={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(actionClass(pressed), 'min-w-10 justify-center px-2.5')}
    >
      <Icon className='size-[18px]' aria-hidden='true' />
      <Count n={count} />
    </button>
  )
}

function JobPostCard({ job, org, match, profile, open, onToggle }) {
  const { db, me, toggleJobLike, toggleJobRepost, addJobComment } = useStore()
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentText, setCommentText] = useState('')

  const existing = db.applications.find(a => a.job_id === job.job_id && a.applicant_id === me.user_id)
  const social = db.jobSocial?.[job.job_id] ?? { likes: [], reposts: [], comments: [] }
  const liked = social.likes.includes(me.user_id)
  const reposted = social.reposts.includes(me.user_id)
  const titleId = `job-title-${job.job_id}`

  const handleShare = () => {
    const shareText = `${job.title} — ${org.name} (${job.location})`
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(shareText).catch(() => {})
    toast('تم نسخ تفاصيل الوظيفة للمشاركة', 'info')
  }

  return (
    <article className='grid gap-5' aria-labelledby={titleId}>
      <div className='flex items-center gap-3 text-[14px]'>
        <Avatar name={org.name} className='size-8 text-[13px]' />
        <p className='min-w-0 flex-1 truncate font-medium text-[#172B2C]'>{org.name}</p>
        <p className='shrink-0 text-[13px] text-[#595959]'><span className='sr-only'>نُشرت في </span>{formatDay(job.published_at)}</p>
      </div>

      {/* Title and the match: the one thing that should read instantly */}
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h2 id={titleId} className='text-[20px] font-semibold leading-[1.45] text-[#172B2C]'>{job.title}</h2>
          <p className='mt-1 text-[14px] text-[#595959]'>
            {WORK_ARRANGEMENTS[job.work_arrangement]}، {EMPLOYMENT_TYPES[job.employment_type]}، {job.location}
          </p>
        </div>
        <MatchScore score={match.score} size={56} />
      </div>

      <FitList match={match} />

      <p className='text-[15px] leading-[1.8] text-[#172B2C]'>{job.description}</p>

      <JobPostBanner job={job} org={org} />

      <details className='group rounded-xl border border-[#172B2C]/10 px-4'>
        <summary className={cn('flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-medium text-[#174B4E] [&::-webkit-details-marker]:hidden', focusRing)}>
          لماذا يناسبك
          <ChevronDown className='size-4 transition-transform group-open:rotate-180' aria-hidden='true' />
        </summary>
        <div className='grid gap-3 pb-4'>
          <Reasons reasons={match.reasons.filter(r => r.key !== 'acc')} />
          {job.accessibility_information && (
            <p className='border-t border-[#172B2C]/10 pt-3 text-[14px] leading-[1.7] text-[#595959]'>{job.accessibility_information}</p>
          )}
        </div>
      </details>

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-0.5'>
          <SocialButton icon={ThumbsUp} label='إعجاب' count={social.likes.length} pressed={liked} onClick={() => toggleJobLike(job.job_id, me.user_id)} />
          <SocialButton icon={MessageSquare} label='تعليق' count={social.comments.length} expanded={commentsOpen} onClick={() => setCommentsOpen(o => !o)} />
          <SocialButton
            icon={Repeat2}
            label='إعادة نشر'
            count={social.reposts.length}
            pressed={reposted}
            onClick={() => {
              toggleJobRepost(job.job_id, me.user_id)
              if (!reposted) toast('تمت إعادة نشر الوظيفة', 'info')
            }}
          />
          <SocialButton icon={Share2} label='مشاركة' onClick={handleShare} />
        </div>

        {existing
          ? (
              <Link
                to='/applications'
                className={cn('inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-[14px] font-medium text-[#174B4E] underline-offset-4 hover:underline', focusRing)}
              >
                <CheckCircle2 className='size-[18px]' aria-hidden='true' />
                حالة طلبك: {APPLICATION_STATUS[existing.status]}
              </Link>
            )
          : (
              <Button size='lg' variant={open ? 'outline' : 'default'} onClick={onToggle} aria-expanded={open}>
                {open ? 'إغلاق نموذج التقديم' : 'تقديم الآن'}
              </Button>
            )}
      </div>

      {commentsOpen && (
        <CommentThread
          comments={social.comments}
          users={db.users}
          inputLabel='أضف تعليقاً على الوظيفة'
          value={commentText}
          onChange={setCommentText}
          onSubmit={e => {
            e.preventDefault()
            if (!commentText.trim()) return
            addJobComment(job.job_id, me.user_id, commentText.trim())
            setCommentText('')
          }}
        />
      )}

      {open && !existing && <ApplyForm job={job} profile={profile} onDone={onToggle} />}
    </article>
  )
}

function ApplyForm({ job, profile, onDone }) {
  const { me, apply } = useStore()
  const { toast } = useToast()
  const [text, setText] = useState('')
  const [share, setShare] = useState(false)
  const [needs, setNeeds] = useState('')
  const [error, setError] = useState('')
  const needsHint = neededAccommodations(profile).map(accName).join('، ') || 'قارئ شاشة وساعات عمل مرنة'

  const submit = e => {
    e.preventDefault()
    if (text.trim().length < 10) return setError('اكتب نبذة لا تقل عن 10 أحرف توضّح خبرتك للشركة')
    apply(job.job_id, me.user_id, text.trim(), share ? needs.trim() : '')
    toast(`تم إرسال طلبك لوظيفة ${job.title}`)
    onDone()
  }

  return (
    <form onSubmit={submit} aria-label={`التقديم على وظيفة ${job.title}`} className='enter grid gap-5 rounded-xl border border-[#172B2C]/12 bg-white p-5'>
      <div className='grid gap-2'>
        <label htmlFor={`txt-${job.job_id}`} className='text-[15px] font-medium text-[#172B2C]'>نبذة عنك وعن خبرتك</label>
        <textarea
          id={`txt-${job.job_id}`}
          rows={3}
          placeholder='مثال: لدي خبرة سنتين في خدمة العملاء والعمل عن بعد'
          value={text}
          onChange={e => { setText(e.target.value); setError('') }}
          aria-invalid={!!error}
          aria-describedby={error ? `txt-err-${job.job_id}` : undefined}
          className={cn(fieldClass, 'leading-[1.7]')}
        />
        {error && <div id={`txt-err-${job.job_id}`}><Alert tone='error'>{error}</Alert></div>}
      </div>

      <div className='grid gap-3'>
        <Checkbox
          id={`sh-${job.job_id}`}
          checked={share}
          onChange={setShare}
          label='أريد مشاركة احتياجاتي وتسهيلات العمل طوعاً مع الشركة'
        />
        {share && (
          <textarea rows={2} aria-label='الاحتياجات التي تشاركها' placeholder={`مثال: أحتاج ${needsHint}`} value={needs} onChange={e => setNeeds(e.target.value)} className={cn(fieldClass, 'leading-[1.7]')} />
        )}
        <p className='flex items-start gap-2 text-[14px] leading-[1.6] text-[#595959]'>
          <Lock className='mt-0.5 size-4 shrink-0 text-[#8A3F24]' aria-hidden='true' />
          {share
            ? 'ترى الشركة هذا النص فقط، ولا تظهر لها بيانات الإعاقة المسجلة في ملفك.'
            : 'لن تظهر للشركة أي بيانات عن احتياجاتك ما لم تختر مشاركتها.'}
        </p>
      </div>

      <div><Button type='submit' size='lg' className='w-full sm:w-auto'>إرسال الطلب</Button></div>
    </form>
  )
}
