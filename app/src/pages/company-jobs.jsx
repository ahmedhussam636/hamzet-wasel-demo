import { useState } from 'react'
import { BadgeCheck, Check, Clock, Lock, Plus } from 'lucide-react'
import { ACCOMMODATIONS, APPLICATION_STATUS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Empty, PageHeader, cardClass, fieldClass, panelClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const accName = id => ACCOMMODATIONS.find(a => a.accommodation_id === id)?.name ?? id
const labelClass = 'text-[14px] font-medium text-[#172B2C]'

export default function CompanyJobs() {
  const { db, me } = useStore()
  const org = db.organizations.find(o => o.owner_user_id === me.user_id)
  const jobs = db.jobs.filter(j => j.organization_id === org.organization_id)
  const [selected, setSelected] = useState(jobs[0]?.job_id)
  const [creating, setCreating] = useState(false)
  const job = jobs.find(j => j.job_id === selected)
  const approved = org.approval_status === 'approved'

  return (
    <div className='grid gap-8'>
      <PageHeader
        title={org.name}
        description={
          <span className={cn('flex items-center gap-2', !approved && 'text-[#8A3F24]')}>
            {approved
              ? <BadgeCheck className='size-4 shrink-0 text-[#174B4E]' strokeWidth={1.75} />
              : <Clock className='size-4 shrink-0' strokeWidth={1.75} />}
            {approved ? 'حساب معتمد، يمكنك نشر الوظائف ومراجعة المتقدمين' : 'حسابك قيد مراجعة الإدارة، ولا يمكن نشر الوظائف قبل الاعتماد'}
          </span>
        }
        action={!creating && approved && <Button size='lg' className='h-10 px-4 text-[15px]' onClick={() => setCreating(true)}><Plus className='size-4' />نشر وظيفة</Button>}
      />

      {creating && <JobForm org={org} onDone={newId => { setCreating(false); if (newId) setSelected(newId) }} />}

      <div className='grid items-start gap-6 lg:grid-cols-[300px_1fr]'>
        <nav aria-label='وظائف الشركة'>
          <div className={`${cardClass} overflow-hidden`}>
            <h2 className='border-b border-[#172B2C]/10 px-4 py-3 text-[14px] font-medium text-[#595959]'>وظائفك المنشورة <span className='tabular-nums'>({jobs.length})</span></h2>
            {jobs.length === 0 && <p className='p-5 text-[14px] leading-[1.7] text-[#595959]'>لم تنشر أي وظيفة بعد، اضغط «نشر وظيفة» لإضافة أول وظيفة</p>}
            {jobs.map(j => {
              const count = db.applications.filter(a => a.job_id === j.job_id).length
              const active = selected === j.job_id
              return (
                <button
                  key={j.job_id}
                  type='button'
                  onClick={() => setSelected(j.job_id)}
                  aria-current={active}
                  className={cn(
                    'flex min-h-16 w-full items-center justify-between gap-3 border-b border-[#172B2C]/10 border-s-[3px] px-4 py-3 text-start transition-colors last:border-b-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-[#174B4E]/30',
                    active ? 'border-s-[#174B4E] bg-[#E3EFEF]/60' : 'border-s-transparent hover:bg-[#E3EFEF]/30',
                  )}
                >
                  <span className='min-w-0'>
                    <span className={cn('block text-[15px] font-medium', active ? 'text-[#174B4E]' : 'text-[#172B2C]')}>{j.title}</span>
                    <span className='block text-[13px] text-[#595959]'>{EMPLOYMENT_TYPES[j.employment_type]}، {WORK_ARRANGEMENTS[j.work_arrangement]}</span>
                  </span>
                  <span className='shrink-0 text-center'>
                    <span className='block text-[17px] font-semibold leading-none tabular-nums text-[#172B2C]'>{count}</span>
                    <span className='mt-1 block text-[12px] text-[#595959]'>{count === 1 ? 'متقدم' : 'متقدمين'}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </nav>

        {job ? <Applicants job={job} /> : <Empty>اختر وظيفة من القائمة لعرض المتقدمين لها</Empty>}
      </div>
    </div>
  )
}

function Applicants({ job }) {
  const { db, me, setApplicationStatus } = useStore()
  const { toast } = useToast()
  const apps = db.applications.filter(a => a.job_id === job.job_id)

  return (
    <section aria-labelledby='job-title' className='grid gap-6'>
      <div className={`${cardClass} grid gap-5 p-6`}>
        <div>
          <h2 id='job-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{job.title}</h2>
          <p className='mt-1 text-[14px] text-[#595959]'>
            {EMPLOYMENT_TYPES[job.employment_type]}، {WORK_ARRANGEMENTS[job.work_arrangement]} في {job.location}
          </p>
        </div>
        <div>
          <h3 className='text-[14px] font-medium text-[#595959]'>التسهيلات التي توفرها الوظيفة</h3>
          <ul className='mt-3 grid gap-2 sm:grid-cols-2'>
            {job.accommodations.map(id => (
              <li key={id} className='flex items-start gap-2 text-[15px] text-[#172B2C]'>
                <Check className='mt-1 size-4 shrink-0 text-[#174B4E]' strokeWidth={2.2} aria-hidden='true' />
                {accName(id)}
              </li>
            ))}
          </ul>
        </div>
        <p className='flex items-start gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] leading-[1.7] text-[#595959]'>
          <Lock className='mt-1 size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />
          ترى فقط ما اختار المتقدم مشاركته من احتياجات، ولا تظهر للشركات بيانات الإعاقة المسجلة في ملفه
        </p>
      </div>

      <div className='grid gap-3'>
        <h3 className='text-[17px] font-semibold text-[#172B2C]'>المتقدمون <span className='font-normal tabular-nums text-[#595959]'>({apps.length})</span></h3>
        {apps.length === 0 && <Empty>لا يوجد متقدمون لهذه الوظيفة بعد، وستظهر الطلبات هنا فور وصولها</Empty>}
        <ul className='grid gap-3'>
          {apps.map(a => {
            const user = db.users.find(u => u.user_id === a.applicant_id)
            return (
              <li key={a.application_id} className={`${cardClass} grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-start`}>
                <div className='grid min-w-0 gap-3'>
                  <div>
                    <p className='text-[17px] font-semibold text-[#172B2C]'>{user.display_name}</p>
                    <p className='text-[13px] text-[#595959]'>من {user.city}، تقدم في <bdi className='tabular-nums'>{a.submitted_at}</bdi></p>
                  </div>
                  <p className='text-[15px] leading-[1.7] text-[#172B2C]'>{a.application_text}</p>
                  <div className={cn('rounded-xl px-4 py-3', a.voluntarily_shared_needs ? panelClass : 'border border-dashed border-[#172B2C]/16')}>
                    <p className='text-[13px] text-[#595959]'>احتياجات شاركها المتقدم</p>
                    <p className={cn('mt-0.5 text-[15px] leading-[1.7]', a.voluntarily_shared_needs ? 'text-[#172B2C]' : 'text-[#595959]')}>
                      {a.voluntarily_shared_needs || 'لم يشارك أي احتياجات'}
                    </p>
                  </div>
                </div>
                <div className='grid gap-1.5'>
                  <label htmlFor={`st-${a.application_id}`} className='text-[13px] text-[#595959]'>حالة الطلب</label>
                  <select
                    id={`st-${a.application_id}`}
                    value={a.status}
                    onChange={e => {
                      const nextStatus = e.target.value
                      setApplicationStatus(a.application_id, nextStatus, me.user_id)
                      toast(`تغيرت حالة طلب ${user.display_name} إلى «${APPLICATION_STATUS[nextStatus]}»`, 'info')
                    }}
                    className={cn(fieldClass, 'min-h-10 sm:w-44')}
                  >
                    {Object.entries(APPLICATION_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function JobForm({ org, onDone }) {
  const { db, publishJob } = useStore()
  const { toast } = useToast()
  const [f, setF] = useState({ title: '', description: '', employment_type: 'full_time', work_arrangement: 'remote', location: org.city, accommodations: [], skills: '', accessibility_information: '' })
  const [error, setError] = useState('')
  const set = patch => setF(prev => ({ ...prev, ...patch }))

  const submit = e => {
    e.preventDefault()
    if (!f.title.trim() || f.description.trim().length < 10) return setError('أدخل المسمى الوظيفي ووصفا لا يقل عن 10 أحرف')
    if (f.accommodations.length === 0) return setError('اختر تسهيلا واحدا على الأقل حتى تظهر الوظيفة في المطابقة')
    publishJob({ ...f, organization_id: org.organization_id, title: f.title.trim(), description: f.description.trim(), skills: f.skills.split(/[،,]/).map(s => s.trim()).filter(Boolean) })
    toast('نُشرت الوظيفة وأصبحت ظاهرة للباحثين عن عمل')
    onDone(null)
  }

  return (
    <form onSubmit={submit} className={`${cardClass} enter grid gap-6 p-6`} aria-labelledby='new-job-title'>
      <div>
        <h2 id='new-job-title' className='text-[20px] font-semibold text-[#172B2C]'>وظيفة جديدة</h2>
        <p className='mt-1 text-[14px] text-[#595959]'>تُحسب نسبة توافق الوظيفة مع كل باحث من التسهيلات التي تختارها هنا</p>
      </div>
      <div className='grid gap-4 md:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='jt' className={labelClass}>المسمى الوظيفي</label>
          <input id='jt' placeholder='مثال: أخصائي خدمة عملاء عن بعد' value={f.title} onChange={e => set({ title: e.target.value })} className={fieldClass} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='js' className={labelClass}>المهارات المطلوبة</label>
          <input id='js' placeholder='مثال: خدمة عملاء، Excel' value={f.skills} onChange={e => set({ skills: e.target.value })} className={fieldClass} />
        </div>
      </div>
      <div className='grid gap-2'>
        <label htmlFor='jd' className={labelClass}>الوصف</label>
        <textarea id='jd' rows={3} placeholder='مثال: الرد على استفسارات العملاء عبر البريد والمحادثة النصية' value={f.description} onChange={e => set({ description: e.target.value })} className={fieldClass} />
      </div>
      <div className='grid gap-4 md:grid-cols-3'>
        <div className='grid gap-2'>
          <label htmlFor='je' className={labelClass}>نوع الدوام</label>
          <select id='je' value={f.employment_type} onChange={e => set({ employment_type: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jw' className={labelClass}>نظام العمل</label>
          <select id='jw' value={f.work_arrangement} onChange={e => set({ work_arrangement: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jl' className={labelClass}>المدينة</label>
          <select id='jl' value={f.location} onChange={e => set({ location: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <fieldset className='grid gap-3'>
        <legend className={cn(labelClass, 'mb-3')}>التسهيلات التي توفرها</legend>
        <div className={`${panelClass} grid gap-2 p-4 sm:grid-cols-2`}>
          {ACCOMMODATIONS.map(a => (
            <Checkbox
              key={a.accommodation_id}
              id={`jacc-${a.accommodation_id}`}
              checked={f.accommodations.includes(a.accommodation_id)}
              onChange={() => set({ accommodations: f.accommodations.includes(a.accommodation_id) ? f.accommodations.filter(x => x !== a.accommodation_id) : [...f.accommodations, a.accommodation_id] })}
              label={a.name}
            />
          ))}
        </div>
      </fieldset>
      <div className='grid gap-2'>
        <label htmlFor='ja' className={labelClass}>معلومات إتاحة إضافية</label>
        <input id='ja' placeholder='مثال: المقر مزود بمصعد ومنحدر، والمقابلات متاحة عبر الإنترنت' value={f.accessibility_information} onChange={e => set({ accessibility_information: e.target.value })} className={fieldClass} />
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
      <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/10 pt-5'>
        <div className='flex gap-2'>
          <Button type='submit' size='lg' className='h-10 px-4 text-[15px]'>نشر الوظيفة</Button>
          <Button type='button' variant='ghost' size='lg' className='h-10 px-4 text-[15px]' onClick={() => onDone(null)}>إلغاء</Button>
        </div>
        <p className='text-[13px] text-[#595959]'>الوظائف المنشورة على المنصة حاليا: <span className='tabular-nums'>{db.jobs.length}</span></p>
      </div>
    </form>
  )
}
