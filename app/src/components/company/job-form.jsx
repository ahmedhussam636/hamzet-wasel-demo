import { useRef, useState } from 'react'
import { Alert, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { company as companyApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { useLookups } from '@/lib/lookups'
import { cn } from '@/lib/utils'
import { CatalogueChecklist } from './catalogue-checklist'
import { EMPTY_JOB_FORM, formToBody, jobToForm, labelClass, normalizeCompanyJob, validateJobForm } from './utils'

// Create (POST /company/jobs) or edit (PATCH /company/jobs/{id}) a job. Only approved companies
// may publish: a 403 or any other refusal shows the server's message above the buttons.
export function JobForm({ job, onDone }) {
  const lookups = useLookups()
  const { toast } = useToast()
  const editing = !!job
  const [f, setF] = useState(() => (job ? jobToForm(job, lookups) : EMPTY_JOB_FORM))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const busy = useRef(false)
  const set = patch => { setF(prev => ({ ...prev, ...patch })); setError('') }

  const cityOptions = lookups.cities.map(c => c.name)
  if (f.location && !cityOptions.includes(f.location)) cityOptions.unshift(f.location)

  const submit = async e => {
    e.preventDefault()
    if (busy.current) return
    const problem = validateJobForm(f)
    if (problem) return setError(problem)
    busy.current = true
    setSaving(true)
    try {
      const body = formToBody(f)
      const saved = editing ? await companyApi.updateJob(job.id, body) : await companyApi.createJob(body)
      toast(editing ? 'حُفظت تعديلات الوظيفة' : 'نُشرت الوظيفة وأصبحت ظاهرة للباحثين عن عمل')
      onDone(saved && typeof saved === 'object' ? normalizeCompanyJob(saved) : null)
    } catch (err) {
      setError(errorMessage(err) || 'تعذر حفظ الوظيفة')
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  const titleId = editing ? `edit-job-title-${job.id}` : 'new-job-title'
  return (
    <form onSubmit={submit} className={`${cardClass} enter grid gap-6 p-6`} aria-labelledby={titleId} aria-busy={saving || undefined}>
      <div>
        <h2 id={titleId} className='text-[20px] font-semibold text-[#172B2C]'>{editing ? 'تعديل الوظيفة' : 'وظيفة جديدة'}</h2>
        <p className='mt-1 text-[14px] text-[#595959]'>تُحسب نسبة توافق الوظيفة مع كل باحث من التسهيلات التي تختارها هنا</p>
      </div>
      <div className='grid gap-2'>
        <label htmlFor='jt' className={labelClass}>المسمى الوظيفي</label>
        <input id='jt' maxLength={200} placeholder='مثال: أخصائي خدمة عملاء عن بعد' value={f.title} onChange={e => set({ title: e.target.value })} className={fieldClass} />
      </div>
      <div className='grid gap-2'>
        <label htmlFor='jd' className={labelClass}>الوصف</label>
        <textarea id='jd' rows={3} maxLength={5000} placeholder='مثال: الرد على استفسارات العملاء عبر البريد والمحادثة النصية' value={f.description} onChange={e => set({ description: e.target.value })} className={fieldClass} />
      </div>
      <div className='grid gap-4 md:grid-cols-3'>
        <div className='grid gap-2'>
          <label htmlFor='je' className={labelClass}>نوع الدوام</label>
          <select id='je' value={f.employment_type} onChange={e => set({ employment_type: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            <option value='' disabled>اختر نوع الدوام</option>
            {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jw' className={labelClass}>نظام العمل</label>
          <select id='jw' value={f.work_arrangement} onChange={e => set({ work_arrangement: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            <option value='' disabled>اختر نظام العمل</option>
            {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='jl' className={labelClass}>المدينة</label>
          <select id='jl' value={f.location} onChange={e => set({ location: e.target.value })} className={cn(fieldClass, 'min-h-10')}>
            <option value=''>بدون مدينة محددة</option>
            {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <CatalogueChecklist
        idPrefix='jacc'
        legend='التسهيلات التي توفرها'
        options={lookups.accommodations}
        value={f.accommodations}
        onChange={v => set({ accommodations: v })}
        loading={lookups.loading}
      />
      <CatalogueChecklist
        idPrefix='jskill'
        legend='المهارات المطلوبة'
        options={lookups.skills}
        value={f.skills}
        onChange={v => set({ skills: v })}
        loading={lookups.loading}
        className='max-h-64 overflow-y-auto'
      />
      <div className='grid gap-2'>
        <label htmlFor='ja' className={labelClass}>معلومات إتاحة إضافية</label>
        <input id='ja' maxLength={1000} placeholder='مثال: المقر مزود بمصعد ومنحدر، والمقابلات متاحة عبر الإنترنت' value={f.accessibility_information} onChange={e => set({ accessibility_information: e.target.value })} className={fieldClass} />
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
      <div className='flex flex-wrap items-center gap-2 border-t border-[#172B2C]/10 pt-5'>
        <Button type='submit' size='lg' disabled={saving} className='h-10 px-4 text-[15px]'>
          {saving ? 'جارٍ الحفظ…' : editing ? 'حفظ التعديلات' : 'نشر الوظيفة'}
        </Button>
        <Button type='button' variant='ghost' size='lg' disabled={saving} className='h-10 px-4 text-[15px]' onClick={() => onDone(null)}>إلغاء</Button>
      </div>
    </form>
  )
}
