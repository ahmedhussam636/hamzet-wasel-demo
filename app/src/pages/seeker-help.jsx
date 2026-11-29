import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CITIES, DAYS, HELP_MODES, REQUEST_STATUS, SKILLS, VOLUNTEER_MODES } from '@/lib/data'
import { matchVolunteer } from '@/lib/match'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, Empty, MatchScore, PageHeader, PopUp, Reasons, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const skillName = id => SKILLS.find(s => s.skill_id === id).name

export default function SeekerHelp() {
  const { db, me } = useStore()
  const mine = db.helpRequests.filter(r => r.requester_id === me.user_id && r.status !== 'cancelled')

  return (
    <div className='grid gap-8 lg:grid-cols-[360px_1fr]'>
      <NewRequest />
      <section className='grid min-w-0 content-start gap-6'>
        <PageHeader title='طلبات المساعدة' description='المتطوعون مرتبون حسب المهارة والمنطقة والتوثيق والتوفر، ولا تفتح المحادثة إلا بعد القبول المتبادل' />
        {mine.length === 0 && <Empty>لا توجد طلبات مساعدة بعد — أنشئ طلبك الأول من النموذج المجاور</Empty>}
        {mine.map(r => <RequestCard key={r.request_id} request={r} />)}
      </section>
    </div>
  )
}

function NewRequest() {
  const { me, createRequest } = useStore()
  const { toast } = useToast()
  const blank = { skill_id: 1, help_mode: 'online', approximate_area: me.city, preferred_day: DAYS[0], urgency: 'normal', description: '' }
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const set = patch => setForm(f => ({ ...f, ...patch }))

  const submit = e => {
    e.preventDefault()
    if (form.description.trim().length < 10) return setError('صف ما تحتاجه في 10 أحرف على الأقل حتى يصلك المتطوع الأنسب')
    createRequest({ ...form, requester_id: me.user_id, category: skillName(form.skill_id), skill_id: Number(form.skill_id), description: form.description.trim() })
    setForm(blank)
    toast('تم نشر طلب المساعدة بنجاح')
  }

  return (
    <form onSubmit={submit} className={`${cardClass} grid h-fit gap-4 p-5 lg:sticky lg:top-22`} aria-label='طلب مساعدة جديد'>
      <h2 className='text-[18px] font-semibold text-[#172B2C]'>طلب مساعدة جديد</h2>

      <div className='grid gap-1.5'>
        <label htmlFor='skill' className='text-[14px] font-medium'>نوع المساعدة</label>
        <select id='skill' value={form.skill_id} onChange={e => set({ skill_id: Number(e.target.value) })} className={fieldClass}>
          {SKILLS.map(s => <option key={s.skill_id} value={s.skill_id}>{s.name}</option>)}
        </select>
      </div>

      <fieldset className='grid gap-1.5'>
        <legend className='mb-1.5 text-[14px] font-medium'>طريقة المساعدة</legend>
        <div className='flex gap-2'>
          {Object.entries(HELP_MODES).map(([k, v]) => <Chip key={k} pressed={form.help_mode === k} onClick={() => set({ help_mode: k })}>{v}</Chip>)}
        </div>
      </fieldset>

      <div className='grid grid-cols-2 gap-3'>
        <div className='grid gap-1.5'>
          <label htmlFor='area' className='text-[14px] font-medium'>المنطقة التقريبية</label>
          <select id='area' value={form.approximate_area} onChange={e => set({ approximate_area: e.target.value })} className={fieldClass}>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className='grid gap-1.5'>
          <label htmlFor='day' className='text-[14px] font-medium'>اليوم المفضل</label>
          <select id='day' value={form.preferred_day} onChange={e => set({ preferred_day: e.target.value })} className={fieldClass}>
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className='grid gap-1.5'>
        <label htmlFor='desc' className='text-[14px] font-medium'>ماذا تحتاج</label>
        <textarea id='desc' rows={3} placeholder='مثال: أحتاج مساعدة في قراءة وتلخيص محاضرة PDF مدتها 30 دقيقة...' value={form.description} onChange={e => { set({ description: e.target.value }); setError('') }} aria-invalid={!!error} className={fieldClass} />
        {error && <Alert tone='error'>{error}</Alert>}
      </div>

      <Checkbox
        id='req-urgent'
        checked={form.urgency === 'urgent'}
        onChange={checked => set({ urgency: checked ? 'urgent' : 'normal' })}
        label='طلب عاجل'
      />
      <Alert tone='info'>لا نعرض رقم هاتفك أو عنوانك الدقيق، فقط المنطقة التقريبية.</Alert>
      <Button type='submit' size='lg'>نشر الطلب</Button>
    </form>
  )
}

function RequestCard({ request: r }) {
  const { db, me, selectOffer, completeRequest, submitFeedback, submitSafetyReport } = useStore()
  const { toast } = useToast()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reportOpen, setReportOpen] = useState(false)
  const [reportText, setReportText] = useState('')
  const asg = db.assignments[r.request_id]
  const offers = db.offers.filter(o => o.request_id === r.request_id)

  const ranked = Object.entries(db.volunteers)
    .map(([uid, v]) => ({ uid, v, user: db.users.find(u => u.user_id === uid), match: matchVolunteer(r, v), offer: offers.find(o => o.volunteer_id === uid) }))
    .filter(x => x.match.eligible)
    .sort((a, b) => (!!b.offer - !!a.offer) || b.match.score - a.match.score)

  const chosen = asg && ranked.find(x => x.offer?.offer_id === asg.offer_id)
  const chosenUid = chosen?.uid ?? (asg && db.offers.find(o => o.offer_id === asg.offer_id)?.volunteer_id)
  const myFeedback = db.feedbacks.find(f => f.request_id === r.request_id && f.author_id === me.user_id)
  const myReport = db.safetyReports.find(s => s.request_id === r.request_id && s.reporter_id === me.user_id)

  return (
    <article className={`${cardClass} grid gap-4 p-6`}>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div className='min-w-0'>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 className='text-[18px] font-semibold text-[#172B2C]'>{skillName(r.skill_id)}</h2>
            <Tag tone={r.status === 'open' ? 'info' : r.status === 'completed' ? 'plain' : 'ok'}>{REQUEST_STATUS[r.status]}</Tag>
            {r.urgency === 'urgent' && <Tag tone='warn'>عاجل</Tag>}
          </div>
          <p className='mt-1 text-[14px] text-[#595959]'>{HELP_MODES[r.help_mode]} · {r.approximate_area} · يوم {r.preferred_day}</p>
          <p className='mt-3 text-[15px] text-[#172B2C]'>{r.description}</p>
        </div>
      </div>

      {r.status === 'open' && (
        <div className='border-t border-[#172B2C]/12 pt-4'>
          <h3 className='mb-3 text-[15px] font-semibold text-[#172B2C]'>
            المتطوعون الأنسب <span className='font-normal text-[#595959]'>· {offers.filter(o => o.status === 'pending').length} عروض مستلمة</span>
          </h3>
          <ol className='grid gap-3'>
            {ranked.slice(0, 4).map(x => (
              <li key={x.uid} className='grid gap-3 rounded-xl border border-[#172B2C]/14 bg-white p-4 sm:grid-cols-[auto_1fr_auto] sm:items-center'>
                <MatchScore score={x.match.score} size={48} />
                <div className='min-w-0'>
                  <p className='text-[15px] font-semibold text-[#172B2C]'>{x.user.display_name}</p>
                  <p className='mb-2 text-[13px] text-[#595959]'>{VOLUNTEER_MODES[x.v.help_mode]} · {x.v.completed} مساعدة مكتملة{x.v.rating ? ` · تقييم ${x.v.rating}` : ''}</p>
                  <Reasons reasons={x.match.reasons} />
                  {x.offer && <p className='mt-2 rounded-lg bg-[#F5E8DF4D] px-3 py-2 text-[14px] text-[#172B2C]'>{x.offer.message}</p>}
                </div>
                {x.offer
                  ? <Button size='default' onClick={() => { selectOffer(x.offer.offer_id); toast(`تم اختيار عرض ${x.user.display_name} وبانتظار تأكيده`) }}>اختيار العرض</Button>
                  : <span className='text-[13px] text-[#595959]'>لم يرسل عرضاً بعد</span>}
              </li>
            ))}
          </ol>
        </div>
      )}

      {r.status === 'accepted' && chosen && (
        <Alert tone='info' title='بانتظار القبول المتبادل'>
          اخترت عرض {chosen.user.display_name}، وستُفتح المحادثة تلقائياً فور تأكيده المشاركة.
        </Alert>
      )}

      {r.status === 'in_progress' && chosen && (
        <Alert
          tone='success'
          title='تم القبول المتبادل'
          action={
            <div className='flex flex-wrap gap-2'>
              <Link to={`/chat/${r.request_id}`} className='inline-flex h-9 items-center rounded-lg bg-[#174B4E] px-3.5 text-[14px] font-medium text-white hover:bg-[#237272] transition-colors'>فتح المحادثة</Link>
              <Button variant='outline' size='default' onClick={() => { completeRequest(r.request_id); toast('تم إنهاء المساعدة بنجاح') }}>تمت المساعدة</Button>
            </div>
          }
        >
          أكد {chosen.user.display_name} المشاركة، والمحادثة مفتوحة لكما فقط.
        </Alert>
      )}

      {r.status === 'completed' && chosenUid && (
        <div className='rounded-xl border border-[#172B2C]/14 bg-white p-4'>
          {myFeedback ? (
            <Alert tone='success'>تم إرسال تقييمك ({myFeedback.rating} من 5): {myFeedback.comment || 'بدون تعليق'}</Alert>
          ) : (
            <form
              className='grid gap-3'
              onSubmit={e => {
                e.preventDefault()
                submitFeedback(r.request_id, me.user_id, chosenUid, Number(rating), comment.trim())
                toast('شكراً لك، تم حفظ تقييمك')
              }}
            >
              <p className='text-[14px] font-semibold text-[#172B2C]'>تقييم المساعدة</p>
              <div className='flex flex-wrap items-center gap-3'>
                <select aria-label='التقييم' value={rating} onChange={e => setRating(e.target.value)} className={cn(fieldClass, 'w-28 shrink-0')}>
                  {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} / 5</option>)}
                </select>
                <input placeholder='تعليق اختياري' value={comment} onChange={e => setComment(e.target.value)} className={cn(fieldClass, 'w-auto min-w-[180px] flex-1')} />
                <Button type='submit'>إرسال التقييم</Button>
              </div>
            </form>
          )}
        </div>
      )}

      {chosenUid && (
        <div>
          {myReport ? (
            <Alert tone='warning'>تم إرسال بلاغ السلامة للإدارة ({myReport.status === 'resolved' ? 'تمت المعالجة' : 'قيد المراجعة'}).</Alert>
          ) : (
            <button type='button' onClick={() => setReportOpen(true)} className='text-[13px] font-medium text-[#8A3F24] underline underline-offset-4 hover:text-[#D93E39]'>
              الإبلاغ عن مشكلة سلامة
            </button>
          )}
        </div>
      )}

      {/* PopUp Modal for filing a Safety Report */}
      <PopUp
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title='تقديم بلاغ سلامة'
        description='يصل البلاغ مباشرة إلى فريق الإدارة لمراجعته فوراً مع إمكانية تعليق الحساب المخالف.'
        actions={
          <>
            <Button
              variant='destructive'
              disabled={!reportText.trim()}
              onClick={() => {
                submitSafetyReport(me.user_id, chosenUid, r.request_id, reportText.trim())
                setReportText('')
                setReportOpen(false)
                toast('تم إرسال بلاغ السلامة إلى الإدارة', 'info')
              }}
            >
              إرسال البلاغ
            </Button>
            <Button variant='outline' onClick={() => setReportOpen(false)}>إلغاء</Button>
          </>
        }
      >
        <textarea
          rows={3}
          aria-label='تفاصيل بلاغ السلامة'
          placeholder='اشرح ما حدث بوضوح...'
          value={reportText}
          onChange={e => setReportText(e.target.value)}
          className={fieldClass}
        />
      </PopUp>
    </article>
  )
}
