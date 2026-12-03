import { useState } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { organization as orgApi } from '@/lib/api/endpoints'
import { safeUrl } from '@/lib/api/client'
import { useAction } from '@/lib/async'
import { pick } from '@/lib/api/normalize'
import { Alert, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useGovernorateNames } from '@/components/shops/hooks'
import { OrgImageUpload } from './org-image-upload'
import { REVIEW_STATUS, orgPayload, orgToForm, websiteError } from './utils'

const labelClass = 'text-[14px] font-medium'

// The shop's organisation profile: GET/PUT /me/organization, PUT logo/cover,
// POST /me/organization/submit. org / review are the loaded DTOs; onChanged() reloads them.
export function ShopProfileForm({ org, review, onChanged }) {
  const { run, isPending, anyPending } = useAction()
  const governorates = useGovernorateNames()
  const [form, setForm] = useState(() => orgToForm(org))
  const [error, setError] = useState('')
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))
  const onError = msg => setError(msg)

  const status = pick(review, 'reviewStatus', 'approvalStatus') || pick(org, 'approvalStatus')
  const canSubmit = pick(review, 'canSubmit') ?? pick(org, 'canSubmit')
  const missing = pick(review, 'missingDocuments') || pick(org, 'missingDocuments') || []
  const govOptions = form.governorate && !governorates.includes(form.governorate) ? [form.governorate, ...governorates] : governorates

  const save = async e => {
    e.preventDefault()
    if (anyPending) return
    setError('')
    if (!form.name.trim()) return setError('أدخل اسم المتجر')
    const webErr = websiteError(form.website)
    if (webErr) return setError(webErr)
    const res = await run('save', () => orgApi.update(orgPayload(form, org)), { success: 'تم حفظ بيانات المتجر', onError })
    if (res.ok) onChanged()
  }

  const upload = async (kind, file) => {
    setError('')
    const res = await run(
      kind,
      () => (kind === 'logo' ? orgApi.uploadLogo(file) : orgApi.uploadCover(file)),
      { success: kind === 'logo' ? 'تم رفع شعار المتجر' : 'تم رفع صورة الغلاف', onError },
    )
    if (res.ok) onChanged()
  }

  const submitForReview = async () => {
    setError('')
    const res = await run('submit', () => orgApi.submit(), { success: 'تم إرسال ملف المتجر لمراجعة الإدارة', onError })
    if (res.ok) onChanged()
  }

  const field = (id, key, text, props = {}) => (
    <div className='grid gap-1.5'>
      <label htmlFor={id} className={labelClass}>{text}</label>
      <input id={id} value={form[key]} onChange={set(key)} className={fieldClass} {...props} />
    </div>
  )

  return (
    <form onSubmit={save} className={cn(cardClass, 'grid gap-5 p-5 sm:p-6')} aria-busy={anyPending}>
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-[#172B2C]/10 pb-4'>
        <div>
          <h2 className='text-[18px] font-semibold text-[#172B2C]'>ملف المتجر</h2>
          {status && (
            <p className='mt-1 inline-flex items-center gap-1.5 text-[14px] text-[#174B4E]'>
              <CheckCircle2 className='size-4' aria-hidden='true' />
              حالة المراجعة: {REVIEW_STATUS[status] || String(status)}
            </p>
          )}
        </div>
        <Button type='button' variant='outline' disabled={anyPending || canSubmit === false} onClick={submitForReview}>
          <Send className='size-4' aria-hidden='true' />
          {isPending('submit') ? 'جارٍ الإرسال…' : 'إرسال للمراجعة'}
        </Button>
      </div>

      {missing.length > 0 && (
        <Alert tone='warning' title='مستندات مطلوبة قبل الإرسال للمراجعة'>
          {missing.map(String).join('، ')}
        </Alert>
      )}

      <div className='grid gap-4 sm:grid-cols-2'>
        {field('shop-name', 'name', 'اسم المتجر', { required: true, maxLength: 200 })}
        {field('shop-field', 'field', 'التخصص', { maxLength: 200 })}
        <div className='grid gap-1.5'>
          <label htmlFor='shop-gov' className={labelClass}>المحافظة</label>
          <select id='shop-gov' value={form.governorate} onChange={set('governorate')} className={fieldClass}>
            <option value=''>اختر المحافظة</option>
            {govOptions.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        {field('shop-city', 'city', 'المدينة / المنطقة', { maxLength: 200 })}
        {field('shop-web', 'website', 'الموقع الإلكتروني', { type: 'url', dir: 'ltr', className: cn(fieldClass, 'text-end'), placeholder: 'https://' })}
        {field('shop-contact', 'contactInformation', 'بيانات التواصل', { maxLength: 300 })}
      </div>

      <div className='grid gap-1.5'>
        <label htmlFor='shop-desc' className={labelClass}>نبذة عن المتجر</label>
        <textarea id='shop-desc' rows={3} value={form.description} onChange={set('description')} maxLength={2000} className={fieldClass} />
      </div>

      <div className='flex flex-wrap gap-4'>
        <OrgImageUpload label={isPending('logo') ? 'جارٍ الرفع…' : 'رفع شعار المتجر'} imageUrl={safeUrl(pick(org, 'logoUrl'))} imageAlt='شعار المتجر الحالي' disabled={anyPending} onUpload={f => upload('logo', f)} />
        <OrgImageUpload label={isPending('cover') ? 'جارٍ الرفع…' : 'رفع صورة الغلاف'} imageUrl={safeUrl(pick(org, 'coverUrl'))} imageAlt='صورة الغلاف الحالية' disabled={anyPending} onUpload={f => upload('cover', f)} />
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <div>
        <Button type='submit' size='lg' disabled={anyPending}>
          {isPending('save') ? 'جارٍ الحفظ…' : 'حفظ بيانات المتجر'}
        </Button>
      </div>
    </form>
  )
}
