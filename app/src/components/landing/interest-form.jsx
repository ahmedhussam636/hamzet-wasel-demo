import { Users } from 'lucide-react'
import { Alert, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { landing as landingApi } from '@/lib/api/endpoints'
import { isEgyptMobile, normalizeEgyptPhone } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { ROLES, isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'

const EMPTY = { role: 'disabled_user', name: '', email: '', phone: '', city: '', note: '' }

function validate(v) {
  if (v.name.trim().length < 2) return 'أدخل الاسم الكامل'
  if (!isEmail(v.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
  if (v.phone.trim() && !isEgyptMobile(v.phone)) return 'أدخل رقم هاتف مصري صحيح يبدأ بـ 01، أو اتركه فارغاً'
  return ''
}

const submit = (v, website) => landingApi.interest({
  role: v.role,
  name: v.name.trim(),
  email: v.email.trim(),
  phone: v.phone.trim() ? normalizeEgyptPhone(v.phone) : null,
  city: v.city.trim() || null,
  note: v.note.trim() || null,
  website,
})

export function InterestForm() {
  const f = usePublicForm(EMPTY, { validate, submit, success: 'تم تسجيل اهتمامك بنجاح، سنتواصل معك قريباً' })
  const { values: v, set } = f

  return (
    <form onSubmit={f.onSubmit} noValidate className={cn(cardClass, 'relative grid gap-4 p-6')} aria-labelledby='interest-title'>
      <div className='flex items-center gap-2.5'>
        <Users className='size-5 text-[#174B4E]' aria-hidden='true' />
        <h2 id='interest-title' className='text-[20px] font-semibold'>سجّل اهتمامك بالانضمام</h2>
      </div>
      <div className='grid gap-3 sm:grid-cols-2'>
        <select value={v.role} onChange={set('role')} aria-label='نوع الحساب' className={fieldClass}>
          {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <input value={v.name} onChange={set('name')} maxLength={100} autoComplete='name' placeholder='الاسم الكامل' aria-label='الاسم الكامل' className={fieldClass} />
        <input type='email' dir='ltr' value={v.email} onChange={set('email')} maxLength={150} autoComplete='email' placeholder='name@example.com' aria-label='البريد الإلكتروني' className={cn(fieldClass, 'text-end')} />
        <input type='tel' dir='ltr' value={v.phone} onChange={set('phone')} maxLength={16} autoComplete='tel' placeholder='01xxxxxxxxx' aria-label='رقم الهاتف (اختياري)' className={cn(fieldClass, 'text-end')} />
      </div>
      <input value={v.city} onChange={set('city')} maxLength={80} placeholder='المحافظة / المدينة' aria-label='المحافظة أو المدينة' className={fieldClass} />
      <textarea rows={3} value={v.note} onChange={set('note')} maxLength={1000} placeholder='ملاحظة أو احتياج خاص (اختياري)' aria-label='ملاحظة (اختياري)' className={fieldClass} />
      <Honeypot value={f.website} onChange={f.setWebsite} />
      {f.error && <Alert tone='error'>{f.error}</Alert>}
      <Button type='submit' size='lg' loading={f.busy}>
        {f.busy ? 'جارٍ التسجيل…' : 'إرسال الطلب'}
      </Button>
    </form>
  )
}
