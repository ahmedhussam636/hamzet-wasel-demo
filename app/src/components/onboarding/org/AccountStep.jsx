import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { Field, StepHeading } from './Field'
import { bigField, errProps } from './utils'

// Step 1 of the organization wizards: name, official email, Egyptian mobile, password
export function AccountStep({ prefix, title, intro, nameLabel, namePlaceholder, emailPlaceholder, values, errors, onChange }) {
  const [showPass, setShowPass] = useState(false)
  const id = k => `${prefix}-${k}`
  const set = key => e => onChange(key, e.target.value)

  return (
    <div className='grid gap-4'>
      <StepHeading title={title}>{intro}</StepHeading>

      <Field id={id('name')} label={nameLabel} error={errors.name} className='grid gap-1.5'>
        <input id={id('name')} value={values.name} onChange={set('name')} placeholder={namePlaceholder} autoComplete='organization' className={bigField} {...errProps(id('name'), errors.name)} />
      </Field>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field id={id('email')} label='البريد الإلكتروني الرسمي' error={errors.email}>
          <input id={id('email')} type='email' dir='ltr' autoComplete='email' value={values.email} onChange={set('email')} placeholder={emailPlaceholder} className={cn(bigField, 'text-end')} {...errProps(id('email'), errors.email)} />
        </Field>

        <Field id={id('phone')} label='رقم الموبايل (مصر)' error={errors.phone}>
          <div
            dir='ltr'
            className={cn(
              'flex w-full items-stretch overflow-hidden rounded-lg border bg-white transition-colors focus-within:border-[#174B4E] focus-within:ring-3 focus-within:ring-[#174B4E]/15',
              errors.phone ? 'border-[#D93E39]/60' : 'border-[#172B2C]/20',
            )}
          >
            <span className='flex w-[64px] shrink-0 items-center justify-center border-r border-[#172B2C]/15 bg-[#F5E8DF]/40 text-[14px] font-medium tabular-nums text-[#172B2C]' aria-hidden='true'>+20</span>
            <input
              id={id('phone')}
              type='tel'
              inputMode='numeric'
              autoComplete='tel-national'
              value={values.phone}
              onChange={e => onChange('phone', e.target.value.replace(/[^\d٠-٩+]/g, ''))}
              placeholder='01xxxxxxxxx'
              className='min-h-12 min-w-0 flex-1 bg-transparent px-3 py-2 text-[15px] tabular-nums text-[#172B2C] placeholder:text-[#595959] focus:outline-none'
              {...errProps(id('phone'), errors.phone)}
            />
          </div>
        </Field>
      </div>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field id={id('pass')} label='كلمة المرور' error={errors.password}>
          <div className='relative'>
            <input id={id('pass')} type={showPass ? 'text' : 'password'} dir='ltr' autoComplete='new-password' value={values.password} onChange={set('password')} placeholder={`${MIN_PASSWORD} أحرف على الأقل`} className={cn(bigField, 'pl-10 text-end')} {...errProps(id('pass'), errors.password)} />
            <button type='button' onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} aria-pressed={showPass} className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'>
              {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
            </button>
          </div>
        </Field>
        <Field id={id('pass2')} label='تأكيد كلمة المرور' error={errors.confirmPassword}>
          <input id={id('pass2')} type={showPass ? 'text' : 'password'} dir='ltr' autoComplete='new-password' value={values.confirmPassword} onChange={set('confirmPassword')} placeholder='أعد إدخال كلمة المرور' className={cn(bigField, 'text-end')} {...errProps(id('pass2'), errors.confirmPassword)} />
        </Field>
      </div>
    </div>
  )
}
