import { useState } from 'react'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { organization as organizationApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { SectionActions } from '../settings-section'
import { isWebsite, labelClass } from '../utils'
import { OrganizationMedia } from './organization-media'

const STATUS = { approved: 'معتمدة من الإدارة', pending: 'قيد مراجعة الإدارة', rejected: 'رفضت الإدارة الطلب' }
const text = (org, key) => pick(org, key) ?? ''

function TextField({ id, label, className, inputClassName, ...props }) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id} className={labelClass}>{label}</FieldLabel>
      <Input id={id} className={inputClassName} {...props} />
    </Field>
  )
}

// org = GET /me/organization. PUT replaces the record, so every field is sent back.
export function OrganizationForm({ org, isCompany, cities, onChange }) {
  const { toast } = useToast()
  const [form, setForm] = useState(() => ({
    name: text(org, 'name'),
    field: text(org, 'field'),
    governorate: text(org, 'governorate'),
    city: text(org, 'city'),
    website: text(org, 'website'),
    contactInformation: text(org, 'contactInformation'),
    description: text(org, 'description'),
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))
  const status = STATUS[pick(org, 'approvalStatus')] || 'غير معروفة'

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setError('')
    if (form.name.trim().length < 2) return setError(isCompany ? 'أدخل اسم الشركة' : 'أدخل اسم الجمعية')
    if (!isWebsite(form.website.trim())) return setError('أدخل رابط موقع صحيحاً يبدأ بـ https://')
    setBusy(true)
    try {
      const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || null]))
      const res = await organizationApi.update({ ...body, employeeCountRange: pick(org, 'employeeCountRange') ?? null })
      onChange(res && typeof res === 'object' ? res : body)
      toast(isCompany ? 'تم حفظ ملف الشركة' : 'تم حفظ ملف الجمعية')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={save} className='grid gap-6'>
      <p className={cn('text-[14px]', pick(org, 'approvalStatus') === 'approved' ? 'text-[#174B4E]' : 'text-[#C8401A]')}>حالة الحساب: {status}</p>

      <OrganizationMedia org={org} onUploaded={onChange} onError={setError} />

      <div className='grid gap-5 sm:grid-cols-2'>
        <TextField id='org-name' label={isCompany ? 'اسم الشركة' : 'اسم الجمعية'} maxLength={150} value={form.name} onChange={set('name')} />
        <TextField id='org-field' label='المجال' maxLength={100} value={form.field} onChange={set('field')} />
        <TextField id='org-gov' label='المحافظة' maxLength={60} value={form.governorate} onChange={set('governorate')} />
        <Field>
          <FieldLabel htmlFor='org-city' className={labelClass}>{isCompany ? 'مقر الشركة' : 'مقر الجمعية'}</FieldLabel>
          <NativeSelect id='org-city' value={form.city} onChange={set('city')}>
            <option value=''>اختر المدينة</option>
            {form.city && !cities.includes(form.city) && <option value={form.city}>{form.city}</option>}
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </Field>
        <TextField id='org-website' label='الموقع الإلكتروني' type='url' dir='ltr' inputMode='url' placeholder='https://' maxLength={200} value={form.website} onChange={set('website')} inputClassName='text-end' />
        <TextField id='org-contact' label='بيانات التواصل' maxLength={200} value={form.contactInformation} onChange={set('contactInformation')} />
      </div>
      <Field>
        <FieldLabel htmlFor='org-about' className={labelClass}>نبذة</FieldLabel>
        <Textarea id='org-about' rows={4} maxLength={1000} value={form.description} onChange={set('description')} />
      </Field>

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>{isCompany ? 'حفظ ملف الشركة' : 'حفظ ملف الجمعية'}</Button>
      </SectionActions>
    </form>
  )
}
