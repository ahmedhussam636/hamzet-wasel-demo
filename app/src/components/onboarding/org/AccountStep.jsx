import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { NewPasswordInput, PasswordInput } from '@/components/ui/password-input'
import { Field, StepHeading } from './Field'
import { PhoneField } from '@/components/ui/phone-field'

// Step 1 of the organization wizards: name, official email, Egyptian mobile, password
export function AccountStep({ prefix, title, intro, nameLabel, namePlaceholder, emailPlaceholder, values, errors, onChange }) {
  const [showPass, setShowPass] = useState(false)
  const id = k => `${prefix}-${k}`
  const set = key => e => onChange(key, e.target.value)

  return (
    <div className='grid gap-4'>
      <StepHeading title={title}>{intro}</StepHeading>

      <Field id={id('name')} label={nameLabel} error={errors.name} className='grid gap-1.5'>
        <Input id={id('name')} size='lg' value={values.name} onChange={set('name')} placeholder={namePlaceholder} autoComplete='organization' />
      </Field>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field id={id('email')} label='البريد الإلكتروني الرسمي' error={errors.email}>
          <Input id={id('email')} size='lg' type='email' dir='ltr' autoComplete='email' value={values.email} onChange={set('email')} placeholder={emailPlaceholder} className='text-end' />
        </Field>

        <Field id={id('phone')} label='رقم الموبايل (مصر)' error={errors.phone}>
          <PhoneField id={id('phone')} value={values.phone} onChange={phone => onChange('phone', phone)} />
        </Field>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field id={id('pass')} label='كلمة المرور' error={errors.password}>
          <NewPasswordInput id={id('pass')} shown={showPass} onShownChange={setShowPass} value={values.password} onChange={set('password')} aria-invalid={errors.password ? true : undefined} />
        </Field>
        <Field id={id('pass2')} label='تأكيد كلمة المرور' error={errors.confirmPassword}>
          <PasswordInput id={id('pass2')} size='lg' shown={showPass} onShownChange={setShowPass} showToggle={false} autoComplete='new-password' value={values.confirmPassword} onChange={set('confirmPassword')} placeholder='أعد إدخال كلمة المرور' />
        </Field>
      </div>
    </div>
  )
}
