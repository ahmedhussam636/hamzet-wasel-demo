import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group'
import { PasswordInput } from '@/components/ui/password-input'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { Field, StepHeading } from './Field'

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
          <InputGroup dir='ltr'>
            <InputGroupInput
              id={id('phone')}
              size='lg'
              type='tel'
              inputMode='numeric'
              autoComplete='tel-national'
              value={values.phone}
              onChange={e => onChange('phone', e.target.value.replace(/[^\d٠-٩+]/g, ''))}
              placeholder='01xxxxxxxxx'
              className='tabular-nums'
            />
            <InputGroupAddon align='inline-start' aria-hidden='true'>
              <InputGroupText className='font-medium tabular-nums text-[#172B2C]'>+20</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field id={id('pass')} label='كلمة المرور' error={errors.password}>
          <PasswordInput id={id('pass')} size='lg' shown={showPass} onShownChange={setShowPass} autoComplete='new-password' value={values.password} onChange={set('password')} placeholder={`${MIN_PASSWORD} أحرف على الأقل`} />
        </Field>
        <Field id={id('pass2')} label='تأكيد كلمة المرور' error={errors.confirmPassword}>
          <PasswordInput id={id('pass2')} size='lg' shown={showPass} onShownChange={setShowPass} showToggle={false} autoComplete='new-password' value={values.confirmPassword} onChange={set('confirmPassword')} placeholder='أعد إدخال كلمة المرور' />
        </Field>
      </div>
    </div>
  )
}
