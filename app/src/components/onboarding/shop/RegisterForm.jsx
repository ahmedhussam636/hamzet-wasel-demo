import { useState } from 'react'
import { Alert, Checkbox } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { MIN_PASSWORD } from '@/lib/api/normalize'

function Row({ id, label, error, children }) {
  return (
    <Field invalid={!!error} className='gap-1.5'>
      <FieldLabel htmlFor={id} className='text-[14px] font-medium text-[#172B2C]'>{label}</FieldLabel>
      {children}
      <FieldError match={!!error}>{error}</FieldError>
    </Field>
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
          <Input id='reg-name' autoComplete='name' value={form.name} onChange={set('name')} placeholder='الاسم الكامل' />
        </Row>
        {isOrg && (
          <Row id='reg-org' label={meta.orgLabel} error={errors.organizationName}>
            <Input id='reg-org' autoComplete='organization' value={form.organizationName} onChange={set('organizationName')} placeholder={meta.orgLabel} />
          </Row>
        )}
        <Row id='reg-email' label='البريد الإلكتروني' error={errors.email}>
          <Input id='reg-email' type='email' dir='ltr' autoComplete='email' value={form.email} onChange={set('email')} placeholder='name@example.com' className='text-end' />
        </Row>
        <Row id='reg-phone' label='رقم الهاتف (مصر)' error={errors.phone}>
          <Input id='reg-phone' type='tel' dir='ltr' inputMode='numeric' autoComplete='tel' value={form.phone} onChange={set('phone')} placeholder='01xxxxxxxxx' className='text-end' />
        </Row>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Row id='reg-pass' label={`كلمة المرور (${MIN_PASSWORD} أحرف على الأقل)`} error={errors.password}>
          <PasswordInput id='reg-pass' shown={showPass} onShownChange={setShowPass} autoComplete='new-password' value={form.password} onChange={set('password')} />
        </Row>
        <Row id='reg-confirm' label='تأكيد كلمة المرور' error={errors.confirmPassword}>
          <PasswordInput id='reg-confirm' shown={showPass} onShownChange={setShowPass} showToggle={false} autoComplete='new-password' value={form.confirmPassword} onChange={set('confirmPassword')} />
        </Row>
      </div>

      <div className='grid gap-1'>
        <Checkbox id='reg-terms' checked={form.termsAccepted} invalid={!!errors.termsAccepted} onChange={v => onChange('termsAccepted', v)} label='أوافق على شروط الاستخدام وسياسة الخصوصية' />
        {errors.termsAccepted && <p role='alert' className='text-[13px] text-[#D93E39]'>{errors.termsAccepted}</p>}
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <Button type='submit' size='lg' loading={busy}>
        {busy ? 'جارٍ إرسال رمز التحقق…' : 'إرسال رمز التحقق والمتابعة'}
      </Button>
    </form>
  )
}
