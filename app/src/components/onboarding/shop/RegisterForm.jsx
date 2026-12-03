import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Alert, Checkbox, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { errProps } from '../org/utils'

function Row({ id, label, error, children }) {
  return (
    <div className='grid gap-1.5'>
      <label htmlFor={id} className='text-[14px] font-medium text-[#172B2C]'>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className='text-[13px] text-[#D93E39]'>{error}</p>}
    </div>
  )
}

// Step 1: account details for POST /auth/register
export function RegisterForm({ meta, isOrg, form, errors, onChange, onSubmit, busy, error }) {
  const [showPass, setShowPass] = useState(false)
  const set = key => e => onChange(key, e.target.value)

  return (
    <form onSubmit={onSubmit} className='grid gap-4' noValidate>
      <div className='grid gap-4 sm:grid-cols-2'>
        <Row id='reg-name' label={meta.nameLabel} error={errors.name}>
          <input id='reg-name' autoComplete='name' value={form.name} onChange={set('name')} placeholder='الاسم الكامل' className={fieldClass} {...errProps('reg-name', errors.name)} />
        </Row>
        {isOrg && (
          <Row id='reg-org' label={meta.orgLabel} error={errors.organizationName}>
            <input id='reg-org' autoComplete='organization' value={form.organizationName} onChange={set('organizationName')} placeholder={meta.orgLabel} className={fieldClass} {...errProps('reg-org', errors.organizationName)} />
          </Row>
        )}
        <Row id='reg-email' label='البريد الإلكتروني' error={errors.email}>
          <input id='reg-email' type='email' dir='ltr' autoComplete='email' value={form.email} onChange={set('email')} placeholder='name@example.com' className={cn(fieldClass, 'text-end')} {...errProps('reg-email', errors.email)} />
        </Row>
        <Row id='reg-phone' label='رقم الهاتف (مصر)' error={errors.phone}>
          <input id='reg-phone' type='tel' dir='ltr' inputMode='numeric' autoComplete='tel' value={form.phone} onChange={set('phone')} placeholder='01xxxxxxxxx' className={cn(fieldClass, 'text-end')} {...errProps('reg-phone', errors.phone)} />
        </Row>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Row id='reg-pass' label={`كلمة المرور (${MIN_PASSWORD} أحرف على الأقل)`} error={errors.password}>
          <div className='relative'>
            <input id='reg-pass' type={showPass ? 'text' : 'password'} dir='ltr' autoComplete='new-password' value={form.password} onChange={set('password')} className={cn(fieldClass, 'ps-11 text-end')} {...errProps('reg-pass', errors.password)} />
            <button type='button' onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} aria-pressed={showPass} className='absolute inset-y-1 end-1 flex items-center px-2 text-[#174B4E]'>
              {showPass ? <EyeOff className='size-4' /> : <Eye className='size-4' />}
            </button>
          </div>
        </Row>
        <Row id='reg-confirm' label='تأكيد كلمة المرور' error={errors.confirmPassword}>
          <input id='reg-confirm' type={showPass ? 'text' : 'password'} dir='ltr' autoComplete='new-password' value={form.confirmPassword} onChange={set('confirmPassword')} className={cn(fieldClass, 'text-end')} {...errProps('reg-confirm', errors.confirmPassword)} />
        </Row>
      </div>

      <div className='grid gap-1'>
        <Checkbox id='reg-terms' checked={form.termsAccepted} onChange={v => onChange('termsAccepted', v)} label='أوافق على شروط الاستخدام وسياسة الخصوصية' />
        {errors.termsAccepted && <p role='alert' className='text-[13px] text-[#D93E39]'>{errors.termsAccepted}</p>}
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <Button type='submit' size='lg' disabled={busy} aria-busy={busy || undefined}>
        {busy ? 'جارٍ إرسال رمز التحقق…' : 'إرسال رمز التحقق والمتابعة'}
      </Button>
    </form>
  )
}
