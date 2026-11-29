import { useState } from 'react'
import { BadgeCheck, Plus } from 'lucide-react'
import { ACCOMMODATIONS, APPLICATION_STATUS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Empty, PageHeader, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function CompanyJobs() {
  const { db, me } = useStore()
  const org = db.organizations.find(o => o.owner_user_id === me.user_id)
  const jobs = db.jobs.filter(j => j.organization_id === org.organization_id)
  const [selected, setSelected] = useState(jobs[0]?.job_id)
  const [creating, setCreating] = useState(false)
  const job = jobs.find(j => j.job_id === selected)

  return (
    <div className='grid gap-6'>
      <PageHeader
        title={org.name}
        description={
          <span className='flex items-center gap-2'>
            <BadgeCheck className='size-4 text-primary' strokeWidth={1.5} />
            {org.approval_status === 'approved' ? 'حساب شركة معتمد من الإدارة، ويمكنه نشر الوظائف' : 'حساب الشركة قيد مراجعة الإدارة — النشر موقوف حتى الاعتماد'}
          </span>
        }
        action={!creating && org.approval_status === 'approved' && <Button size='lg' className='h-10 px-4 text-[15px]' onClick={() => setCreating(true)}><Plus className='size-4' />نشر وظيفة</Button>}
      />

      {creating && <JobForm org={org} onDone={newId => { setCreating(false); if (newId) setSelected(newId) }} />}

      <div className='grid gap-6 lg:grid-cols-[340px_1fr]'>
        <nav aria-label='وظائف الشركة' className={`${cardClass} h-fit p-2`}>
          {jobs.length === 0 && <p className='p-4 text-[14px] text-muted-foreground'>لا توجد وظائف منشورة</p>}
          {jobs.map(j => {
            const count = db.applications.filter(a => a.job_id === j.job_id).length
            return (
              <button
                key={j.job_id}
                type='button'
                onClick={() => setSelected(j.job_id)}
                aria-current={selected === j.job_id}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start transition-colors',
                  selected === j.job_id ? 'border-[#174B4E]/30 bg-white shadow-2xs' : 'border-transparent hover:bg-white/75',
                )}
              >
                <span>
                  <span className='block text-[15px] font-medium'>{j.title}</span>
                  <span className='block text-[13px] text-muted-foreground'>{WORK_ARRANGEMENTS[j.work_arrangement]} · {EMPLOYMENT_TYPES[j.employment_type]}</span>
                </span>
                <span className='text-[13px] tabular-nums text-muted-foreground'>{count} متقدم</span>
              </button>
            )
          })}
        </nav>

        {job ? <Applicants job={job} /> : <Empty>اختر وظيفة لعرض المتقدمين</Empty>}
      </div>
    </div>
  )
}

function Applicants({ job }) {
  const { db, me, setApplicationStatus } = useStore()
  const { toast } = useToast()
  const apps = db.applications.filter(a => a.job_id === job.job_id)

  return (
    <section className={`${cardClass} p-6`}>
      <h2 className='text-lg font-medium'>{job.title}</h2>
      <div className='mt-2 flex flex-wrap gap-2'>
        {job.accommodations.map(id => <Tag key={id} tone='ok'>{ACCOMMODATIONS.find(a => a.accommodation_id === id).name}</Tag>)}
      </div>
      <Alert tone='info' className='mt-4'>
        ترى فقط ما اختار المتقدم مشاركته من احتياجات. بيانات الإعاقة المسجلة في ملفه لا تظهر للشركات
      </Alert>

      <h3 className='mb-3 mt-6 text-[15px] font-medium'>المتقدمون <span className='font-normal tabular-nums text-muted-foreground'>({apps.length})</span></h3>
      {apps.length === 0 && <Empty>لا يوجد متقدمون بعد</Empty>}
      <ul className='grid gap-3'>
        {apps.map(a => {
          const user = db.users.find(u => u.user_id === a.applicant_id)
          return (
            <li key={a.application_id} className='grid gap-3 rounded-xl border border-[#172B2C]/14 bg-white p-4 sm:grid-cols-[1fr_auto] sm:items-start'>
              <div className='min-w-0'>
                <p className='text-[15px] font-medium'>{user.display_name} <span className='text-[13px] font-normal text-muted-foreground'>· {user.city} · <bdi className='tabular-nums'>{a.submitted_at}</bdi></span></p>
                <p className='mt-1 text-[15px]'>{a.application_text}</p>
                <p className={cn('mt-2 text-[14px]', a.voluntarily_shared_needs ? 'text-foreground' : 'text-muted-foreground')}>
                  {a.voluntarily_shared_needs ? `احتياجات شاركها: ${a.voluntarily_shared_needs}` : 'لم يشارك أي احتياجات'}
                </p>
              </div>
              <div className='grid gap-1'>
                <label htmlFor={`st-${a.application_id}`} className='text-[13px] text-muted-foreground'>الحالة</label>
                <select
                  id={`st-${a.application_id}`}
                  value={a.status}
                  onChange={e => {
                    const nextStatus = e.target.value
                    setApplicationStatus(a.application_id, nextStatus, me.user_id)
                    toast(`تم تحديث حالة ${user.display_name} إلى «${APPLICATION_STATUS[nextStatus]}»`, 'info')
                  }}
                  className={cn(fieldClass, 'w-40')}
                >
                  {Object.entries(APPLICATION_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </li>
          )
        })}
      </ul>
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
    toast('تم نشر الوظيفة الدامجة بنجاح')
    onDone(null)
  }

  return (
    <form onSubmit={submit} className={`${cardClass} enter grid gap-5 p-6`} aria-label='نشر وظيفة'>
      <h2 className='text-[17px] font-medium'>وظيفة جديدة</h2>
      <div className='grid gap-4 md:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='jt' className='text-[14px] font-medium'>المسمى الوظيفي</label>
          <input id='jt' placeholder='مثال: أخصائي خدمة عملاء عن بُعد' value={f.title} onChange={e => set({ title: e.target.value })} className={fieldClass} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='js' className='text-[14px] font-medium'>المهارات المطلوبة</label>
          <input id='js' placeholder='مثال: خدمة عملاء، Excel' value={f.skills} onChange={e => set({ skills: e.target.value })} className={fieldClass} />
        </div>
      </div>
      <div className='grid gap-2'>
        <label htmlFor='jd' className='text-[14px] font-medium'>الوصف</label>
        <textarea id='jd' rows={3} placeholder='مثال: الرد على استفسارات العملاء عبر البريد والمحادثة النصية...' value={f.description} onChange={e => set({ description: e.target.value })} className={fieldClass} />
      </div>
      <div className='grid gap-4 md:grid-cols-3'>
        <div className='grid gap-2'>
          <label htmlFor='je' className='text-[14px] font-medium'>نوع الدوام</label>
          <select id='je' value={f.employment_type} onChange={e => set({ employment_type: e.target.value })} className={fieldClass}>
            {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jw' className='text-[14px] font-medium'>نظام العمل</label>
          <select id='jw' value={f.work_arrangement} onChange={e => set({ work_arrangement: e.target.value })} className={fieldClass}>
            {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jl' className='text-[14px] font-medium'>المدينة</label>
          <select id='jl' value={f.location} onChange={e => set({ location: e.target.value })} className={fieldClass}>
            {CITIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <fieldset>
        <legend className='mb-2 text-[14px] font-medium'>التسهيلات المتوفرة</legend>
        <div className='grid gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-4 sm:grid-cols-2'>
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
        <label htmlFor='ja' className='text-[14px] font-medium'>معلومات إتاحة إضافية</label>
        <input id='ja' placeholder='مثال: المقر مزود بمصعد ومنحدر، والمقابلات متاحة أونلاين' value={f.accessibility_information} onChange={e => set({ accessibility_information: e.target.value })} className={fieldClass} />
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
      <div className='flex gap-2'>
        <Button type='submit' size='lg' className='h-10 px-4 text-[15px]'>نشر</Button>
        <Button type='button' variant='ghost' size='lg' className='h-10 px-4 text-[15px]' onClick={() => onDone(null)}>إلغاء</Button>
      </div>
      <p className='text-[13px] text-muted-foreground'>عدد الوظائف المنشورة على المنصة: <span className='tabular-nums'>{db.jobs.length}</span></p>
    </form>
  )
}
