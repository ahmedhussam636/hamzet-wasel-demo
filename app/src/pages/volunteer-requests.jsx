import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Clock, MessageCircle } from 'lucide-react'
import { SKILLS, TRAINING_QUESTIONS, VOLUNTEER_MODES } from '@/lib/data'
import { matchVolunteer } from '@/lib/match'
import { useStore } from '@/lib/store'
import { Alert, Empty, MatchScore, PageHeader, ProgressBar, Radio, Reasons, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const skillName = id => SKILLS.find(s => s.skill_id === id).name
const firstName = name => name.split(' ')[0]
const MODE_PHRASE = { online: 'مساعدة عن بعد', field: 'مساعدة ميدانية' }

const linkButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#174B4E] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'

function ProfileRow({ label, children }) {
  return (
    <div className='flex items-baseline justify-between gap-3 border-b border-[#172B2C]/10 py-2.5 last:border-b-0'>
      <dt className='shrink-0 text-[14px] text-[#595959]'>{label}</dt>
      <dd className='text-end text-[14px] font-medium text-[#172B2C]'>{children}</dd>
    </div>
  )
}

export default function VolunteerRequests() {
  const { db, me, respondToSelection, passTraining } = useStore()
  const { toast } = useToast()
  const profile = db.volunteers[me.user_id]
  const [answers, setAnswers] = useState({})
  const [trainingErr, setTrainingErr] = useState('')
  const requester = r => db.users.find(u => u.user_id === r.requester_id)

  const myOffers = db.offers.filter(o => o.volunteer_id === me.user_id)
  const awaiting = Object.values(db.assignments).filter(a => a.status === 'awaiting_volunteer' && myOffers.some(o => o.offer_id === a.offer_id))
  const active = Object.values(db.assignments).filter(a => a.status === 'mutually_accepted' && myOffers.some(o => o.offer_id === a.offer_id))
    .map(a => db.helpRequests.find(r => r.request_id === a.request_id)).filter(r => r.status === 'in_progress')

  const ranked = db.helpRequests
    .filter(r => r.status === 'open')
    .map(r => ({ r, match: matchVolunteer(r, profile), offered: myOffers.some(o => o.request_id === r.request_id) }))
    .sort((a, b) => b.match.score - a.match.score)

  const answeredCount = Object.keys(answers).length
  const verified = profile.verification_status === 'verified'

  return (
    <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]'>
      <aside className={`${cardClass} order-last p-5 lg:sticky lg:top-22`} aria-labelledby='vol-profile-title'>
        <h2 id='vol-profile-title' className='text-[17px] font-semibold text-[#172B2C]'>ملفك التطوعي</h2>
        <p className={cn('mt-1.5 flex items-center gap-2 text-[14px] font-medium', verified ? 'text-[#174B4E]' : 'text-[#C8401A]')}>
          {verified ? <BadgeCheck className='size-4' strokeWidth={1.75} aria-hidden='true' /> : <Clock className='size-4' strokeWidth={1.75} aria-hidden='true' />}
          {verified ? 'هوية موثقة' : 'التوثيق قيد المراجعة'}
        </p>
        <dl className='mt-4'>
          <ProfileRow label='طريقة المساعدة'>{VOLUNTEER_MODES[profile.help_mode]}</ProfileRow>
          <ProfileRow label='منطقة الخدمة'>{profile.service_area}</ProfileRow>
          <ProfileRow label='أيام التوفر'>{profile.days.join('، ')}</ProfileRow>
          <ProfileRow label='ساعات أسبوعياً'><bdi className='tabular-nums'>{profile.weekly_hours}</bdi></ProfileRow>
        </dl>
        <p className='mb-2 mt-4 text-[14px] text-[#595959]'>المهارات</p>
        <div className='flex flex-wrap gap-2'>{profile.skills.map(s => <Tag key={s}>{skillName(s)}</Tag>)}</div>
      </aside>

      <div className='grid min-w-0 content-start gap-10'>
        <PageHeader
          title='طلبات المساعدة'
          description='الطلبات مرتبة حسب توافقها مع مهاراتك ومنطقتك وأيام توفرك. قدّم عرضاً على ما يناسبك، ثم أكد مشاركتك إذا اختارك صاحب الطلب'
        />

        {!profile.training_passed && (
          <form
            className={`${cardClass} grid gap-5 p-5 sm:p-6`}
            aria-labelledby='training-title'
            onSubmit={e => {
              e.preventDefault()
              const ok = TRAINING_QUESTIONS.every(q => Number(answers[q.id]) === q.correct)
              if (!ok) return setTrainingErr('بعض الإجابات غير صحيحة. راجع الأسئلة وأعد الإرسال لاجتياز الاختبار التوعوي')
              passTraining(me.user_id)
              toast('تم إرسال الإجابات واجتياز الاختبار التوعوي')
            }}
          >
            <div className='grid gap-3'>
              <div>
                <h2 id='training-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>الاختبار التوعوي للتعامل المحترم</h2>
                <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>أجب عن الأسئلة التالية قبل تقديم عروض المساعدة</p>
              </div>
              <ProgressBar label='تقدم الأسئلة' value={(answeredCount / TRAINING_QUESTIONS.length) * 100} />
            </div>
            {TRAINING_QUESTIONS.map(q => (
              <fieldset key={q.id} className='grid gap-2 rounded-xl border border-[#172B2C]/10 p-4'>
                <legend className='px-1 text-[15px] font-semibold text-[#172B2C]'>{q.question}</legend>
                {q.options.map((opt, idx) => (
                  <Radio
                    key={opt}
                    id={`${q.id}-${idx}`}
                    name={q.id}
                    checked={Number(answers[q.id]) === idx}
                    onChange={() => { setAnswers(a => ({ ...a, [q.id]: idx })); setTrainingErr('') }}
                    label={opt}
                  />
                ))}
              </fieldset>
            ))}
            {trainingErr && <Alert tone='error'>{trainingErr}</Alert>}
            <div><Button type='submit' size='lg'>إرسال الإجابات</Button></div>
          </form>
        )}

        {awaiting.length > 0 && (
          <section className='grid gap-3' aria-labelledby='awaiting-title'>
            <h2 id='awaiting-title' className='text-[20px] font-semibold text-[#172B2C]'>بانتظار تأكيدك</h2>
            {awaiting.map(a => {
              const r = db.helpRequests.find(x => x.request_id === a.request_id)
              return (
                <article key={a.request_id} className='grid gap-4 rounded-2xl border border-[#174B4E]/30 bg-[#E3EFEF] p-5 sm:p-6'>
                  <div>
                    <p className='text-[17px] font-semibold text-[#172B2C]'>اختار {firstName(requester(r).display_name)} عرضك: {skillName(r.skill_id)}</p>
                    <p className='mt-1 text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>
                    <p className='mt-1 text-[14px] text-[#595959]'>تُفتح المحادثة بينكما فور تأكيدك</p>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    <Button size='lg' onClick={() => { respondToSelection(r.request_id, true); toast('تم تأكيد المشاركة وفتح المحادثة') }}>تأكيد المشاركة</Button>
                    <Button size='lg' variant='outline' onClick={() => { respondToSelection(r.request_id, false); toast('تم الاعتذار عن الطلب', 'info') }}>الاعتذار عن الطلب</Button>
                  </div>
                </article>
              )
            })}
          </section>
        )}

        {active.length > 0 && (
          <section className='grid gap-3' aria-labelledby='active-title'>
            <h2 id='active-title' className='text-[20px] font-semibold text-[#172B2C]'>مساعدات جارية</h2>
            {active.map(r => (
              <div key={r.request_id} className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
                <div className='min-w-0'>
                  <p className='text-[17px] font-semibold text-[#172B2C]'>{skillName(r.skill_id)}</p>
                  <p className='mt-0.5 text-[14px] text-[#595959]'>مع {requester(r).display_name}</p>
                </div>
                <Link to={`/chat/${r.request_id}`} className={linkButton}>
                  <MessageCircle className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
                  فتح المحادثة
                </Link>
              </div>
            ))}
          </section>
        )}

        <section className='grid gap-4' aria-labelledby='open-title'>
          <div>
            <h2 id='open-title' className='text-[20px] font-semibold text-[#172B2C]'>طلبات تناسب مهاراتك</h2>
            <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>الأعلى توافقاً أولاً، ولا يظهر من موقع صاحب الطلب إلا المنطقة التقريبية</p>
          </div>
          {ranked.length === 0 && <Empty>لا توجد طلبات مفتوحة الآن. ستظهر هنا الطلبات الجديدة مرتبة حسب توافقها معك فور نشرها</Empty>}
          <ol className='grid gap-4'>
            {ranked.map(({ r, match, offered }, i) => (
              <li key={r.request_id} className={`${cardClass} enter p-5 sm:p-6`} style={{ animationDelay: `${i * 30}ms` }}>
                <div className='flex items-start justify-between gap-4 sm:gap-6'>
                  <div className='min-w-0'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <h3 className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{skillName(r.skill_id)}</h3>
                      {r.urgency === 'urgent' && <Tag tone='warn'>عاجل</Tag>}
                    </div>
                    <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>
                      من {firstName(requester(r).display_name)}، {MODE_PHRASE[r.help_mode]} في {r.approximate_area} يوم {r.preferred_day}
                    </p>
                  </div>
                  <MatchScore score={match.score} size={56} />
                </div>
                <p className='mt-3 text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>
                <div className='mt-4 border-t border-[#172B2C]/10 pt-4'><Reasons reasons={match.reasons} /></div>
                <OfferBox request={r} eligible={match.eligible} offered={offered} />
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}

function OfferBox({ request, eligible, offered }) {
  const { me, submitOffer } = useStore()
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [msg, setMsg] = useState('')

  if (offered) return <p className='mt-5 flex items-center gap-2 text-[14px] text-[#595959]'><Clock className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />أرسلت عرضك، وتنتظر اختيار صاحب الطلب</p>
  if (!eligible) return <Alert tone='warning' className='mt-5'>المساعدة الميدانية تتطلب هوية موثقة وتغطية لنفس المنطقة</Alert>
  if (!open) return <div className='mt-5'><Button size='lg' onClick={() => setOpen(true)}>تقديم عرض</Button></div>

  return (
    <form
      className='enter mt-5 grid gap-3 rounded-xl border border-[#172B2C]/12 p-4'
      onSubmit={e => {
        e.preventDefault()
        if (msg.trim()) {
          submitOffer(request.request_id, me.user_id, msg.trim())
          toast('تم إرسال العرض لصاحب الطلب')
        }
      }}
    >
      <label htmlFor={`m-${request.request_id}`} className='text-[14px] font-semibold text-[#172B2C]'>رسالة قصيرة لصاحب الطلب</label>
      <textarea id={`m-${request.request_id}`} rows={3} required placeholder='مثال: متاح يوم الأحد الساعة 4 عصراً، ويمكنني المساعدة عن بعد' value={msg} onChange={e => setMsg(e.target.value)} className={cn(fieldClass, 'leading-[1.7]')} />
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' size='lg'>إرسال العرض</Button>
        <Button type='button' size='lg' variant='ghost' onClick={() => setOpen(false)}>إلغاء</Button>
      </div>
    </form>
  )
}
