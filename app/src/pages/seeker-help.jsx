import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Lock, MessageCircle } from 'lucide-react'
import { CITIES, DAYS, HELP_MODES, REQUEST_STATUS, SKILLS, VOLUNTEER_MODES } from '@/lib/data'
import { matchVolunteer } from '@/lib/match'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, Empty, MatchScore, PageHeader, PopUp, Reasons, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const skillName = id => SKILLS.find(s => s.skill_id === id).name
const MODE_PHRASE = { online: 'مساعدة عن بعد', field: 'مساعدة ميدانية' }

// The help flow is a real sequence, so each request shows where it stands in it
const FLOW = ['نشر الطلب', 'اختيار متطوع', 'تأكيد المتطوع', 'المحادثة', 'التقييم']
const flowStep = (status, rated) => ({ open: 1, accepted: 2, in_progress: 3, completed: rated ? 5 : 4 })[status] ?? 0

const linkButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#174B4E] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'

export default function SeekerHelp() {
  const { db, me } = useStore()
  const mine = db.helpRequests.filter(r => r.requester_id === me.user_id && r.status !== 'cancelled')

  return (
    <div className='grid gap-8'>
      <PageHeader
        title='طلبات المساعدة'
        description='انشر ما تحتاجه، ثم اختر متطوعاً من العروض المرتبة حسب توافقها مع طلبك. تُفتح المحادثة بعد أن يؤكد المتطوع مشاركته'
      />
      <div className='grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]'>
        <NewRequest />
        <section className='grid min-w-0 content-start gap-6' aria-label='طلباتك'>
          {mine.length === 0 && <Empty>لم تنشر أي طلب مساعدة بعد. اكتب ما تحتاجه في النموذج وانشره، وستظهر هنا عروض المتطوعين</Empty>}
          {mine.map(r => <RequestCard key={r.request_id} request={r} />)}
        </section>
      </div>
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
    if (form.description.trim().length < 10) return setError('صف ما تحتاجه في 10 أحرف على الأقل حتى نرشح لك المتطوع الأنسب')
    createRequest({ ...form, requester_id: me.user_id, category: skillName(form.skill_id), skill_id: Number(form.skill_id), description: form.description.trim() })
    setForm(blank)
    toast('تم نشر الطلب')
  }

  return (
    <form onSubmit={submit} className={`${cardClass} grid gap-5 p-5 sm:p-6 lg:sticky lg:top-22`} aria-labelledby='new-req-title'>
      <h2 id='new-req-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>طلب مساعدة جديد</h2>

      <div className='grid gap-2'>
        <label htmlFor='skill' className='text-[14px] font-medium text-[#172B2C]'>نوع المساعدة</label>
        <select id='skill' value={form.skill_id} onChange={e => set({ skill_id: Number(e.target.value) })} className={cn(fieldClass, 'min-h-11')}>
          {SKILLS.map(s => <option key={s.skill_id} value={s.skill_id}>{s.name}</option>)}
        </select>
      </div>

      <fieldset className='grid gap-2'>
        <legend className='mb-2 text-[14px] font-medium text-[#172B2C]'>طريقة المساعدة</legend>
        <div className='grid grid-cols-2 gap-2'>
          {Object.entries(HELP_MODES).map(([k, v]) => <Chip key={k} pressed={form.help_mode === k} onClick={() => set({ help_mode: k })}>{v}</Chip>)}
        </div>
      </fieldset>

      <div className='grid grid-cols-2 gap-3'>
        <div className='grid gap-2'>
          <label htmlFor='area' className='text-[14px] font-medium text-[#172B2C]'>المنطقة التقريبية</label>
          <select id='area' value={form.approximate_area} onChange={e => set({ approximate_area: e.target.value })} className={cn(fieldClass, 'min-h-11')}>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='day' className='text-[14px] font-medium text-[#172B2C]'>اليوم المفضل</label>
          <select id='day' value={form.preferred_day} onChange={e => set({ preferred_day: e.target.value })} className={cn(fieldClass, 'min-h-11')}>
            {DAYS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className='grid gap-2'>
        <label htmlFor='desc' className='text-[14px] font-medium text-[#172B2C]'>ماذا تحتاج</label>
        <textarea
          id='desc' rows={4}
          placeholder='مثال: أحتاج مساعدة في قراءة وتلخيص محاضرة PDF مدتها 30 دقيقة'
          value={form.description}
          onChange={e => { set({ description: e.target.value }); setError('') }}
          aria-invalid={!!error}
          aria-describedby={error ? 'desc-err' : undefined}
          className={cn(fieldClass, 'leading-[1.7]')}
        />
        {error && <div id='desc-err'><Alert tone='error'>{error}</Alert></div>}
      </div>

      <Checkbox
        id='req-urgent'
        checked={form.urgency === 'urgent'}
        onChange={checked => set({ urgency: checked ? 'urgent' : 'normal' })}
        label='طلب عاجل'
      />

      <p className='flex items-start gap-2 text-[14px] leading-[1.6] text-[#595959]'>
        <Lock className='mt-1 size-4 shrink-0 text-[#C8401A]' aria-hidden='true' />
        لا يظهر للمتطوعين رقم هاتفك أو عنوانك الدقيق، بل المنطقة التقريبية فقط
      </p>
      <Button type='submit' size='lg' className='w-full'>نشر الطلب</Button>
    </form>
  )
}

function FlowProgress({ step }) {
  const current = FLOW[Math.min(step, FLOW.length - 1)]
  const done = step >= FLOW.length
  return (
    <div>
      <p className='text-[14px] text-[#595959]'>
        {done
          ? <span className='font-semibold text-[#174B4E]'>اكتملت كل المراحل</span>
          : <>المرحلة <bdi className='tabular-nums'>{step + 1}</bdi> من <bdi className='tabular-nums'>{FLOW.length}</bdi>: <span className='font-semibold text-[#172B2C]'>{current}</span></>}
      </p>
      <ol className='mt-2.5 grid grid-cols-5 gap-1.5' aria-label='مراحل الطلب'>
        {FLOW.map((label, i) => {
          const isDone = i < step
          const active = i === step
          return (
            <li key={label} aria-current={active ? 'step' : undefined} className='min-w-0'>
              <span aria-hidden='true' className={cn('block h-1.5 rounded-full', isDone || active ? 'bg-[#174B4E]' : 'bg-[#172B2C]/12')} />
              <span className={cn('mt-1.5 hidden items-center gap-1 text-[13px] leading-5 sm:flex', active ? 'font-semibold text-[#172B2C]' : isDone ? 'text-[#172B2C]' : 'text-[#595959]')}>
                {isDone && <Check className='size-3.5 shrink-0 text-[#174B4E]' strokeWidth={2.4} aria-hidden='true' />}
                <span className='truncate'>{label}</span>
              </span>
              <span className='sr-only'>{isDone ? ' مكتملة' : active ? ' المرحلة الحالية' : ''}</span>
            </li>
          )
        })}
      </ol>
    </div>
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
  const pendingCount = offers.filter(o => o.status === 'pending').length
  const titleId = `req-${r.request_id}`

  return (
    <article className={`${cardClass} grid gap-6 p-5 sm:p-6`} aria-labelledby={titleId}>
      <header className='grid gap-4'>
        <div>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 id={titleId} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{skillName(r.skill_id)}</h2>
            <Tag tone={r.status === 'open' ? 'info' : r.status === 'completed' ? 'plain' : 'ok'}>{REQUEST_STATUS[r.status]}</Tag>
            {r.urgency === 'urgent' && <Tag tone='warn'>عاجل</Tag>}
          </div>
          <p className='mt-1 text-[14px] text-[#595959]'>{MODE_PHRASE[r.help_mode]} في {r.approximate_area}، يوم {r.preferred_day}</p>
          <p className='mt-3 text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>
        </div>
        <FlowProgress step={flowStep(r.status, !!myFeedback)} />
      </header>

      {r.status === 'open' && (
        <section className='border-t border-[#172B2C]/10 pt-5' aria-labelledby={`${titleId}-vols`}>
          <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
            <h3 id={`${titleId}-vols`} className='text-[17px] font-semibold text-[#172B2C]'>المتطوعون الأنسب لطلبك</h3>
            <p className='text-[14px] text-[#595959]'>العروض المستلمة: <bdi className='font-semibold tabular-nums text-[#172B2C]'>{pendingCount}</bdi></p>
          </div>
          <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>
            {pendingCount > 0 ? 'اختر عرضاً لترسل للمتطوع طلب تأكيد' : 'سيظهر زر الاختيار بجانب كل متطوع يرسل لك عرضاً'}
          </p>
          <ol className='mt-4 grid gap-3'>
            {ranked.slice(0, 4).map(x => (
              <li
                key={x.uid}
                className={cn(
                  'grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 rounded-xl border p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:p-5',
                  x.offer ? 'border-[#174B4E]/30' : 'border-[#172B2C]/10',
                )}
              >
                <MatchScore score={x.match.score} size={56} />
                <div className='min-w-0'>
                  <p className='text-[17px] font-semibold text-[#172B2C]'>{x.user.display_name}</p>
                  <p className='mt-0.5 text-[14px] text-[#595959]'>
                    {VOLUNTEER_MODES[x.v.help_mode]}، المساعدات المكتملة <bdi className='tabular-nums'>{x.v.completed}</bdi>
                    {x.v.rating ? <>، <span className='whitespace-nowrap'>التقييم <bdi className='tabular-nums'>{x.v.rating}</bdi> من 5</span></> : null}
                  </p>
                  <div className='mt-3'><Reasons reasons={x.match.reasons} /></div>
                  {x.offer && (
                    <blockquote className='mt-3 border-s-2 border-[#174B4E]/40 ps-3 text-[15px] leading-[1.7] text-[#172B2C]'>
                      <span className='block text-[13px] text-[#595959]'>رسالة العرض</span>
                      {x.offer.message}
                    </blockquote>
                  )}
                </div>
                <div className='col-span-2 sm:col-span-1'>
                  {x.offer
                    ? <Button size='lg' className='w-full sm:w-auto' onClick={() => { selectOffer(x.offer.offer_id); toast(`تم اختيار عرض ${x.user.display_name}، وننتظر تأكيده`) }}>اختيار العرض</Button>
                    : <p className='text-[13px] text-[#595959] sm:pt-2'>لم يرسل عرضاً بعد</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {r.status === 'accepted' && chosen && (
        <Alert tone='info' title={`بانتظار تأكيد ${chosen.user.display_name}`}>
          اخترت عرضه، وستُفتح المحادثة فور تأكيده المشاركة
        </Alert>
      )}

      {r.status === 'in_progress' && chosen && (
        <section className='grid gap-4 rounded-xl bg-[#E3EFEF] p-4 sm:p-5' aria-label='المساعدة جارية'>
          <div>
            <p className='text-[15px] font-semibold text-[#172B2C]'>أكد {chosen.user.display_name} المشاركة</p>
            <p className='mt-0.5 text-[14px] leading-[1.6] text-[#172B2C]'>المحادثة مفتوحة لكما فقط. عند انتهاء المساعدة أنهِ الطلب لتقييمها</p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <Link to={`/chat/${r.request_id}`} className={linkButton}>
              <MessageCircle className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
              فتح المحادثة
            </Link>
            <Button variant='outline' size='lg' onClick={() => { completeRequest(r.request_id); toast('تم إنهاء المساعدة') }}>إنهاء المساعدة</Button>
          </div>
        </section>
      )}

      {r.status === 'completed' && chosenUid && (
        myFeedback ? (
          <Alert tone='success'>تم إرسال تقييمك ({myFeedback.rating} من 5): {myFeedback.comment || 'بدون تعليق'}</Alert>
        ) : (
          <form
            className='grid gap-3 border-t border-[#172B2C]/10 pt-5'
            onSubmit={e => {
              e.preventDefault()
              submitFeedback(r.request_id, me.user_id, chosenUid, Number(rating), comment.trim())
              toast('تم إرسال تقييمك، شكراً لك')
            }}
          >
            <h3 className='text-[17px] font-semibold text-[#172B2C]'>تقييم المساعدة</h3>
            <div className='flex flex-wrap items-center gap-3'>
              <select aria-label='التقييم' value={rating} onChange={e => setRating(e.target.value)} className={cn(fieldClass, 'min-h-11 w-28 shrink-0')}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} من 5</option>)}
              </select>
              <input aria-label='تعليق اختياري' placeholder='تعليق اختياري' value={comment} onChange={e => setComment(e.target.value)} className={cn(fieldClass, 'min-h-11 w-auto min-w-[180px] flex-1')} />
              <Button type='submit' size='lg'>إرسال التقييم</Button>
            </div>
          </form>
        )
      )}

      {chosenUid && (
        myReport ? (
          <Alert tone='warning'>أرسلت بلاغ سلامة للإدارة، وحالته: {myReport.status === 'resolved' ? 'تمت المعالجة' : 'قيد المراجعة'}</Alert>
        ) : (
          <div>
            <button
              type='button'
              onClick={() => setReportOpen(true)}
              className='inline-flex min-h-10 items-center rounded-lg text-[14px] font-medium text-[#C8401A] underline underline-offset-4 hover:text-[#D93E39] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
            >
              الإبلاغ عن مشكلة سلامة
            </button>
          </div>
        )
      )}

      {/* PopUp Modal for filing a Safety Report */}
      <PopUp
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title='الإبلاغ عن مشكلة سلامة'
        description='يصل البلاغ مباشرة إلى فريق الإدارة لمراجعته فوراً، ويمكن تعليق الحساب المخالف'
        actions={
          <>
            <Button
              variant='destructive'
              size='lg'
              disabled={!reportText.trim()}
              onClick={() => {
                submitSafetyReport(me.user_id, chosenUid, r.request_id, reportText.trim())
                setReportText('')
                setReportOpen(false)
                toast('تم إرسال البلاغ إلى الإدارة', 'info')
              }}
            >
              إرسال البلاغ
            </Button>
            <Button variant='outline' size='lg' onClick={() => setReportOpen(false)}>إلغاء</Button>
          </>
        }
      >
        <textarea
          rows={4}
          aria-label='تفاصيل البلاغ'
          placeholder='اشرح ما حدث بوضوح'
          value={reportText}
          onChange={e => setReportText(e.target.value)}
          className={fieldClass}
        />
      </PopUp>
    </article>
  )
}
