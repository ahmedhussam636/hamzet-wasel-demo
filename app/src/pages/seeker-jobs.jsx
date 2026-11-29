import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, FileText, Image, MessageSquare, Plus, Repeat2, Share2, ThumbsUp, Video } from 'lucide-react'
import { ACCOMMODATIONS, APPLICATION_STATUS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { matchJob, neededAccommodations } from '@/lib/match'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Empty, MatchScore, Pagination, Reasons, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const accName = id => ACCOMMODATIONS.find(a => a.accommodation_id === id).name
const PER_PAGE = 4

const FEED_SUGGESTIONS = [
  { id: 'nti', badge: 'NTI', name: 'المعهد القومي للاتصالات (NTI)', sub: 'منح وتدريب تقني · مصر' },
  { id: 'iti', badge: 'ITI', name: 'معهد تكنولوجيا المعلومات (ITI)', sub: 'مسارات برمجة وتصميم · مصر' },
  { id: 'mansoura', badge: 'MU', name: 'جامعة المنصورة', sub: 'الخدمات الطلابية والدمج · المنصورة' },
]

function JobPostBanner({ job, org }) {
  return (
    <div className='overflow-hidden rounded-xl border border-[#172B2C]/14 bg-white'>
      <img
        src={`${import.meta.env.BASE_URL}1920x1080_Placeholder.png`}
        alt={`صورة إعلان وظيفة ${job.title} في ${org.name} (${WORK_ARRANGEMENTS[job.work_arrangement]} · ${EMPLOYMENT_TYPES[job.employment_type]})`}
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

  const submitPost = e => {
    e.preventDefault()
    if (!postBody.trim()) return
    addUserPost(me.user_id, { kind, body: postBody.trim(), mediaAlt: mediaAlt.trim(), transcript: transcript.trim() })
    setPostBody('')
    setMediaAlt('')
    setTranscript('')
    setKind('text')
    toast('تم نشر المنشور بنجاح')
  }

  return (
    <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]'>
      {/* Center Feed */}
      <section className='grid min-w-0 content-start gap-4' aria-label='الموجز والوظائف'>
        {/* Start a Post Box */}
        <form onSubmit={submitPost} className={`${cardClass} grid gap-3 p-4 sm:p-5`}>
          <div className='flex items-start gap-3'>
            <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]'>
              {me.display_name.slice(0, 1)}
            </div>
            <textarea
              rows={2}
              aria-label='ابدأ منشوراً'
              placeholder='ابدأ منشوراً (نص، صورة، أو فيديو)...'
              value={postBody}
              onChange={e => setPostBody(e.target.value)}
              className={fieldClass}
            />
          </div>

          {kind === 'photo' && (
            <input
              placeholder='وصف نصي للصورة (مطلوب للإتاحة)'
              value={mediaAlt}
              onChange={e => setMediaAlt(e.target.value)}
              className={fieldClass}
            />
          )}

          {kind === 'video' && (
            <input
              placeholder='نص الترجمة أو التفريغ للفيديو (للصم وضعاف السمع)'
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              className={fieldClass}
            />
          )}

          <div className='flex flex-wrap items-center justify-between gap-2 border-t border-[#172B2C]/12 pt-3'>
            <div className='flex flex-wrap items-center gap-1'>
              {[
                { id: 'text', label: 'نص', icon: FileText },
                { id: 'photo', label: 'صورة', icon: Image },
                { id: 'video', label: 'فيديو', icon: Video },
              ].map(t => {
                const Icon = t.icon
                return (
                  <button
                    key={t.id}
                    type='button'
                    aria-pressed={kind === t.id}
                    onClick={() => setKind(t.id)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                      kind === t.id ? 'bg-[#174B4E] text-white' : 'bg-white text-[#595959] hover:text-[#172B2C]',
                    )}
                  >
                    <Icon className='size-4' /> {t.label}
                  </button>
                )
              })}
            </div>
            <Button type='submit' size='sm' disabled={!postBody.trim()}>نشر</Button>
          </div>
        </form>

        {/* Quick Job Filters */}
        <div className={`${cardClass} flex flex-wrap items-center justify-between gap-2.5 p-3.5`} role='region' aria-label='تصفية الوظائف'>
          <div className='flex flex-wrap items-center gap-1.5'>
            {[
              { id: 'all', label: 'الكل' },
              ...Object.entries(WORK_ARRANGEMENTS).map(([id, label]) => ({ id, label })),
            ].map(opt => (
              <button
                key={opt.id}
                type='button'
                aria-pressed={workFilter === opt.id}
                onClick={() => { setWorkFilter(opt.id); setPage(1) }}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors',
                  workFilter === opt.id
                    ? 'border-[#174B4E] bg-[#174B4E] text-white'
                    : 'border-[#172B2C]/16 bg-white text-[#172B2C] hover:border-[#174B4E]/45',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className='flex items-center gap-2'>
            <select
              aria-label='تصفية حسب المدينة'
              value={cityFilter}
              onChange={e => { setCityFilter(e.target.value); setPage(1) }}
              className={cn(fieldClass, 'w-36 py-1.5 text-[13px]')}
            >
              <option value='all'>كل المدن</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {(workFilter !== 'all' || cityFilter !== 'all') && (
              <button
                type='button'
                onClick={() => { setWorkFilter('all'); setCityFilter('all'); setPage(1) }}
                className='text-[12px] font-medium text-[#8A3F24] underline underline-offset-4 hover:text-[#174B4E]'
              >
                مسح
              </button>
            )}
          </div>
        </div>

        {/* User-created Posts */}
        {safePage === 1 && userPosts.map(p => <UserPostCard key={p.post_id} post={p} />)}

        {/* Matched Job Posts */}
        <ol className='grid gap-4'>
          {ranked.length === 0 && userPosts.length === 0 && <Empty>لا توجد وظائف تطابق البحث الحالي</Empty>}
          {pagedJobs.map(({ job, org, owner, match }, i) => (
            <li key={job.job_id} className={`${cardClass} enter p-5 sm:p-6`} style={{ animationDelay: `${i * 30}ms` }}>
              <JobPostCard
                job={job}
                org={org}
                publisherName={owner?.display_name || org.name}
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

      {/* Left Rail: Add to your feed */}
      <aside className={`${cardClass} h-fit p-5 xl:sticky xl:top-22`} aria-label='أضف إلى موجزك'>
        <div className='flex items-center justify-between border-b border-[#172B2C]/12 pb-3'>
          <h2 className='text-[15px] font-semibold text-[#172B2C]'>أضف إلى موجزك</h2>
          <span className='text-[12px] font-medium tabular-nums text-[#595959]'>{following.length} / {FEED_SUGGESTIONS.length}</span>
        </div>

        <ul className='mt-4 grid gap-4'>
          {FEED_SUGGESTIONS.map(s => {
            const added = following.includes(s.id)
            return (
              <li key={s.id} className='grid gap-2.5 border-b border-[#172B2C]/10 pb-4 last:border-0 last:pb-0'>
                <div className='flex items-start gap-3'>
                  <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-white border border-[#172B2C]/14 text-[12px] font-semibold text-[#174B4E]'>
                    <bdi dir='ltr'>{s.badge}</bdi>
                  </div>
                  <div className='min-w-0 flex-1'>
                    <p className='text-[14px] font-semibold leading-snug text-[#172B2C]'>{s.name}</p>
                    <p className='mt-0.5 text-[12px] text-[#595959]'>{s.sub}</p>
                  </div>
                </div>
                <div className='ps-[52px]'>
                  <button
                    type='button'
                    aria-pressed={added}
                    onClick={() => {
                      toggleFollow(me.user_id, s.id)
                      toast(added ? `تمت إزالة ${s.badge} من موجزك` : `تمت إضافة ${s.badge} إلى موجزك`, 'info')
                    }}
                    className={cn(
                      'inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors',
                      added
                        ? 'border-[#174B4E] bg-[#174B4E] text-white'
                        : 'border-[#172B2C]/20 bg-white text-[#172B2C] hover:border-[#174B4E] hover:text-[#174B4E]',
                    )}
                  >
                    {added ? <><Check className='size-3.5' /> تمت الإضافة</> : <><Plus className='size-3.5' /> إضافة</>}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        <div className='mt-4 border-t border-[#172B2C]/12 pt-3'>
          <Link to='/directory' className='block text-center text-[13px] font-medium text-[#174B4E] hover:underline underline-offset-4'>
            استعراض دليل الجمعيات والمؤسسات
          </Link>
        </div>
      </aside>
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
    <article className={`${cardClass} grid gap-3 p-5`}>
      <div className='flex items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]'>
            {author?.display_name.slice(0, 1)}
          </div>
          <div>
            <p className='text-[15px] font-semibold leading-tight text-[#172B2C]'>{author?.display_name}</p>
            <p className='text-[12px] text-[#595959]'><bdi className='tabular-nums'>{post.created_at}</bdi></p>
          </div>
        </div>
        <Tag tone='info'>{post.kind === 'photo' ? 'صورة' : post.kind === 'video' ? 'فيديو' : 'منشور'}</Tag>
      </div>

      <p className='text-[15px] leading-relaxed text-[#172B2C]'>{post.body}</p>

      {post.kind === 'photo' && (
        <div className='overflow-hidden rounded-xl border border-[#172B2C]/14 bg-white'>
          <img src={`${import.meta.env.BASE_URL}1920x1080_Placeholder.png`} alt={post.mediaAlt || 'صورة مرفقة مع المنشور'} className='aspect-video w-full object-cover' />
        </div>
      )}
      {post.kind === 'video' && (
        <Alert tone='info' title='فيديو مرفق'>{post.transcript || 'بدون نص تفريغ'}</Alert>
      )}

      <div className='flex flex-wrap items-center gap-2 border-t border-[#172B2C]/12 pt-3'>
        <button type='button' aria-pressed={liked} onClick={() => toggleUserPostAction(post.post_id, me.user_id, 'likes')} className={cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors', liked ? 'bg-[#174B4E] text-white' : 'bg-white text-[#595959] hover:text-[#172B2C]')}>
          <ThumbsUp className='size-4' /> إعجاب ({post.likes.length})
        </button>
        <button type='button' onClick={() => setCommentsOpen(o => !o)} className='flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#595959] hover:text-[#172B2C]'>
          <MessageSquare className='size-4' /> تعليق ({post.comments.length})
        </button>
        <button type='button' aria-pressed={reposted} onClick={() => toggleUserPostAction(post.post_id, me.user_id, 'reposts')} className={cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors', reposted ? 'bg-[#174B4E] text-white' : 'bg-white text-[#595959] hover:text-[#172B2C]')}>
          <Repeat2 className='size-4' /> ريبوست ({post.reposts.length})
        </button>
        <button type='button' onClick={() => { navigator.clipboard?.writeText(post.body).catch(() => {}); toast('تم نسخ نص المنشور للمشاركة', 'info') }} className='flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#595959] hover:text-[#172B2C]'>
          <Share2 className='size-4' /> مشاركة
        </button>
      </div>

      {commentsOpen && (
        <div className='grid gap-2 border-t border-[#172B2C]/12 pt-3'>
          {post.comments.map(c => (
            <div key={c.comment_id} className='rounded-xl border border-[#172B2C]/10 bg-white px-3.5 py-2 text-[14px]'>
              <span className='font-semibold text-[#172B2C]'>{db.users.find(u => u.user_id === c.author_id)?.display_name}: </span>
              <span>{c.body}</span>
            </div>
          ))}
          <form className='flex gap-2' onSubmit={e => { e.preventDefault(); if (!text.trim()) return; addUserPostComment(post.post_id, me.user_id, text.trim()); setText('') }}>
            <input aria-label='أضف تعليقاً' placeholder='أضف تعليقاً...' value={text} onChange={e => setText(e.target.value)} className={cn(fieldClass, 'min-w-0 flex-1')} />
            <Button type='submit' size='sm'>إرسال</Button>
          </form>
        </div>
      )}
    </article>
  )
}

function JobPostCard({ job, org, publisherName, match, profile, open, onToggle }) {
  const { db, me, toggleJobLike, toggleJobRepost, addJobComment } = useStore()
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [commentText, setCommentText] = useState('')

  const existing = db.applications.find(a => a.job_id === job.job_id && a.applicant_id === me.user_id)
  const social = db.jobSocial?.[job.job_id] ?? { likes: [], reposts: [], comments: [] }
  const liked = social.likes.includes(me.user_id)
  const reposted = social.reposts.includes(me.user_id)

  const handleShare = () => {
    const shareText = `${job.title} — ${org.name} (${job.location})`
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(shareText).catch(() => {})
    toast('تم نسخ تفاصيل الوظيفة للمشاركة', 'info')
  }

  return (
    <article className='grid gap-4'>
      <div className='flex items-start justify-between gap-4'>
        <div className='flex items-center gap-3'>
          <div className='flex size-11 shrink-0 items-center justify-center rounded-full bg-[#174B4E] text-[15px] font-semibold text-white'>
            {publisherName.slice(0, 1)}
          </div>
          <div>
            <p className='text-[15px] font-semibold leading-tight text-[#172B2C]'>
              {publisherName} <span className='font-normal text-[#595959]'>· {org.name}</span>
            </p>
            <p className='text-[13px] text-[#595959]'>
              {job.location} · {WORK_ARRANGEMENTS[job.work_arrangement]} · <bdi className='tabular-nums'>{job.published_at}</bdi>
            </p>
          </div>
        </div>
        <MatchScore score={match.score} size={52} />
      </div>

      <div>
        <h2 className='text-[18px] font-semibold text-[#172B2C]'>{job.title}</h2>
        <p className='mt-1 text-[15px] leading-relaxed text-[#172B2C]'>{job.description}</p>
        {job.accessibility_information && <p className='mt-1.5 text-[14px] text-[#595959]'>{job.accessibility_information}</p>}
      </div>

      <JobPostBanner job={job} org={org} />

      <div className='flex flex-wrap gap-2' aria-label='التسهيلات المتوفرة'>
        {job.accommodations.map(id => <Tag key={id} tone={match.covered.includes(id) ? 'ok' : 'plain'}>{accName(id)}</Tag>)}
        {match.missing.map(id => <Tag key={id} tone='warn'>غير متوفر: {accName(id)}</Tag>)}
      </div>

      <div className='border-t border-[#172B2C]/12 pt-3'>
        <Reasons reasons={match.reasons} />
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/12 pt-3'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <button
            type='button'
            aria-pressed={liked}
            onClick={() => toggleJobLike(job.job_id, me.user_id)}
            className={cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors', liked ? 'bg-[#174B4E] text-white' : 'bg-white text-[#595959] hover:text-[#172B2C]')}
          >
            <ThumbsUp className='size-4' />
            <span>إعجاب ({social.likes.length})</span>
          </button>

          <button
            type='button'
            aria-expanded={commentsOpen}
            onClick={() => setCommentsOpen(o => !o)}
            className='flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#595959] hover:text-[#172B2C] transition-colors'
          >
            <MessageSquare className='size-4' />
            <span>تعليق ({social.comments.length})</span>
          </button>

          <button
            type='button'
            aria-pressed={reposted}
            onClick={() => {
              toggleJobRepost(job.job_id, me.user_id)
              if (!reposted) toast('تمت إعادة نشر الوظيفة', 'info')
            }}
            className={cn('flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors', reposted ? 'bg-[#174B4E] text-white' : 'bg-white text-[#595959] hover:text-[#172B2C]')}
          >
            <Repeat2 className='size-4' />
            <span>ريبوست ({social.reposts.length})</span>
          </button>

          <button
            type='button'
            onClick={handleShare}
            className='flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#595959] hover:text-[#172B2C] transition-colors'
          >
            <Share2 className='size-4' />
            <span>مشاركة</span>
          </button>
        </div>

        {existing
          ? <Link to='/applications' className='text-[14px] font-medium text-[#174B4E] underline underline-offset-4'>قدمت على هذه الوظيفة · {APPLICATION_STATUS[existing.status]}</Link>
          : <Button size='default' variant={open ? 'outline' : 'default'} onClick={onToggle} aria-expanded={open}>{open ? 'إلغاء' : 'تقديم الآن'}</Button>}
      </div>

      {commentsOpen && (
        <div className='grid gap-2 border-t border-[#172B2C]/12 pt-3'>
          {social.comments.map(c => {
            const author = db.users.find(u => u.user_id === c.author_id)
            return (
              <div key={c.comment_id} className='rounded-xl border border-[#172B2C]/10 bg-white px-3.5 py-2 text-[14px]'>
                <span className='font-semibold text-[#172B2C]'>{author?.display_name}: </span>
                <span>{c.body}</span>
              </div>
            )
          })}
          <form
            className='flex gap-2'
            onSubmit={e => {
              e.preventDefault()
              if (!commentText.trim()) return
              addJobComment(job.job_id, me.user_id, commentText.trim())
              setCommentText('')
            }}
          >
            <input aria-label='أضف تعليقاً على الوظيفة' placeholder='أضف تعليقاً...' value={commentText} onChange={e => setCommentText(e.target.value)} className={cn(fieldClass, 'min-w-0 flex-1')} />
            <Button type='submit' size='sm'>إرسال</Button>
          </form>
        </div>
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
    if (text.trim().length < 10) return setError('اكتب نبذة قصيرة لا تقل عن 10 أحرف لتوضيح خبرتك للشركة')
    apply(job.job_id, me.user_id, text.trim(), share ? needs.trim() : '')
    toast(`تم إرسال طلبك لوظيفة ${job.title}`)
    onDone()
  }

  return (
    <form onSubmit={submit} className='enter grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
      <div className='grid gap-2'>
        <label htmlFor={`txt-${job.job_id}`} className='text-[14px] font-semibold text-[#172B2C]'>نبذة عنك وعن خبرتك</label>
        <textarea id={`txt-${job.job_id}`} rows={3} placeholder='مثال: لدي خبرة سنتين في خدمة العملاء والعمل عن بُعد...' value={text} onChange={e => { setText(e.target.value); setError('') }} aria-invalid={!!error} className={fieldClass} />
        {error && <Alert tone='error'>{error}</Alert>}
      </div>
      <Checkbox
        id={`sh-${job.job_id}`}
        checked={share}
        onChange={setShare}
        label='أريد مشاركة احتياجاتي وتسهيلات العمل طوعاً مع الشركة'
      />
      {share && (
        <div className='grid gap-2'>
          <textarea rows={2} aria-label='الاحتياجات التي تشاركها' placeholder={`مثال: أحتاج ${needsHint}`} value={needs} onChange={e => setNeeds(e.target.value)} className={fieldClass} />
          <Alert tone='info'>الشركة ترى هذا النص فقط، ولا تظهر لها بيانات الإعاقة المسجلة في ملفك.</Alert>
        </div>
      )}
      <div><Button type='submit'>إرسال الطلب</Button></div>
    </form>
  )
}
