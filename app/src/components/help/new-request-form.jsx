import { useState } from 'react'
import { Lock } from 'lucide-react'
import { help } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { HELP_MODES } from '@/lib/constants'
import { Alert, Checkbox, Chip, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CATEGORIES, LIMITS, localToIso } from './utils'

const BLANK = { category: '', skillId: '', helpMode: 'online', area: '', scheduledAt: '', urgency: 'normal', description: '' }

function validate(form) {
  if (!form.category) return { category: 'اختر نوع المساعدة' }
  if (!form.area.trim()) return { area: 'حدد المنطقة التقريبية' }
  if (form.area.trim().length > 120) return { area: 'اسم المنطقة طويل جداً' }
  if (form.scheduledAt) {
    const iso = localToIso(form.scheduledAt)
    if (!iso) return { scheduledAt: 'الموعد غير صالح' }
    if (new Date(iso).getTime() < Date.now()) return { scheduledAt: 'اختر موعداً في المستقبل' }
  }
  const text = form.description.trim()
  if (text.length < LIMITS.descriptionMin) return { description: `صف ما تحتاجه في ${LIMITS.descriptionMin} أحرف على الأقل حتى نرشح لك المتطوع الأنسب` }
  if (text.length > LIMITS.descriptionMax) return { description: `الوصف أطول من ${LIMITS.descriptionMax} حرف` }
  return null
}

// POST /help/requests
export function NewRequestForm({ onCreated }) {
  const lookups = useLookups()
  const { run, isPending } = useAction()
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const pending = isPending('create')
  const set = patch => { setForm(f => ({ ...f, ...patch })); setErrors({}) }
  const cities = lookups?.cities || []
  const skills = lookups?.skills || []

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const invalid = validate(form)
    if (invalid) return setErrors(invalid)
    const skillId = form.skillId === '' ? null : Number(form.skillId)
    const res = await run('create', () => help.create({
      helpMode: form.helpMode,
      category: form.category,
      description: form.description.trim(),
      approximateArea: form.area.trim(),
      urgency: form.urgency,
      scheduledAt: localToIso(form.scheduledAt),
      skillId: Number.isInteger(skillId) ? skillId : null,
    }), { success: 'تم نشر الطلب', onError: msg => setErrors({ form: msg }) })
    if (res.ok) {
      setForm(BLANK)
      onCreated?.(res.data)
    }
  }

  const errorText = key => errors[key] && <p id={`req-${key}-err`} className='text-[13px] text-[#D93E39]'>{errors[key]}</p>

  return (
    <form onSubmit={submit} noValidate className={`${cardClass} grid gap-5 p-5 sm:p-6 lg:sticky lg:top-22`} aria-labelledby='new-req-title'>
      <h2 id='new-req-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>طلب مساعدة جديد</h2>

      <div className='grid gap-2'>
        <label htmlFor='req-category' className='text-[14px] font-medium text-[#172B2C]'>نوع المساعدة</label>
        <select id='req-category' value={form.category} onChange={e => set({ category: e.target.value })} aria-invalid={!!errors.category} aria-describedby={errors.category ? 'req-category-err' : undefined} className={cn(fieldClass, 'min-h-11')}>
          <option value=''>اختر نوع المساعدة</option>
          {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {errorText('category')}
      </div>

      {skills.length > 0 && (
        <div className='grid gap-2'>
          <label htmlFor='req-skill' className='text-[14px] font-medium text-[#172B2C]'>المهارة المطلوبة (اختياري)</label>
          <select id='req-skill' value={form.skillId} onChange={e => set({ skillId: e.target.value })} className={cn(fieldClass, 'min-h-11')}>
            <option value=''>بدون تحديد</option>
            {skills.filter(s => s.id !== undefined && s.id !== null).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      )}

      <fieldset className='grid gap-2'>
        <legend className='mb-2 text-[14px] font-medium text-[#172B2C]'>طريقة المساعدة</legend>
        <div className='grid grid-cols-2 gap-2'>
          {Object.entries(HELP_MODES).map(([k, v]) => <Chip key={k} pressed={form.helpMode === k} onClick={() => set({ helpMode: k })}>{v}</Chip>)}
        </div>
      </fieldset>

      <div className='grid grid-cols-2 gap-3'>
        <div className='grid gap-2'>
          <label htmlFor='req-area' className='text-[14px] font-medium text-[#172B2C]'>المنطقة التقريبية</label>
          {cities.length > 0 ? (
            <select id='req-area' value={form.area} onChange={e => set({ area: e.target.value })} aria-invalid={!!errors.area} aria-describedby={errors.area ? 'req-area-err' : undefined} className={cn(fieldClass, 'min-h-11')}>
              <option value=''>اختر</option>
              {cities.map(c => <option key={c.key || c.name} value={c.name}>{c.name}</option>)}
            </select>
          ) : (
            <input id='req-area' value={form.area} maxLength={120} onChange={e => set({ area: e.target.value })} aria-invalid={!!errors.area} aria-describedby={errors.area ? 'req-area-err' : undefined} className={fieldClass} />
          )}
          {errorText('area')}
        </div>
        <div className='grid gap-2'>
          <label htmlFor='req-when' className='text-[14px] font-medium text-[#172B2C]'>الموعد المفضل (اختياري)</label>
          <input id='req-when' type='datetime-local' value={form.scheduledAt} onChange={e => set({ scheduledAt: e.target.value })} aria-invalid={!!errors.scheduledAt} aria-describedby={errors.scheduledAt ? 'req-scheduledAt-err' : undefined} className={cn(fieldClass, 'min-h-11')} />
          {errorText('scheduledAt')}
        </div>
      </div>

      <div className='grid gap-2'>
        <label htmlFor='req-desc' className='text-[14px] font-medium text-[#172B2C]'>ماذا تحتاج</label>
        <textarea
          id='req-desc' rows={4}
          maxLength={LIMITS.descriptionMax}
          placeholder='مثال: أحتاج مساعدة في قراءة وتلخيص محاضرة PDF مدتها 30 دقيقة'
          value={form.description}
          onChange={e => set({ description: e.target.value })}
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'req-desc-err' : undefined}
          className={cn(fieldClass, 'leading-[1.7]')}
        />
        {errors.description && <div id='req-desc-err'><Alert tone='error'>{errors.description}</Alert></div>}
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
      {errors.form && <Alert tone='error'>{errors.form}</Alert>}
      <Button type='submit' size='lg' className='w-full' disabled={pending}>{pending ? 'جارٍ النشر…' : 'نشر الطلب'}</Button>
    </form>
  )
}
