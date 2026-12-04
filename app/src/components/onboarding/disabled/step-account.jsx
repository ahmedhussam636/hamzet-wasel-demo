import { useState } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { NewPasswordInput, PasswordInput } from '@/components/ui/password-input'
import { headingClass, introClass, labelClass } from './utils'
import { PhoneField } from '@/components/ui/phone-field'

export function StepAccount({ form, set, cities }) {
  const [showPass, setShowPass] = useState(false)
  const bind = key => ({ value: form[key], onChange: e => set({ [key]: e.target.value }) })
  const cityNames = cities.map(c => c.name)

  return (
    <div className='grid gap-8'>
      <header>
        <h1 className={headingClass}>بيانات حسابك</h1>
        <p className={introClass}>البريد الإلكتروني وكلمة المرور هما ما ستستخدمه لتسجيل الدخول، وسنرسل رمز التحقق لرقم هاتفك في الخطوة الأخيرة.</p>
      </header>

      <div className='grid gap-5'>
        <div className='grid gap-5 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='du-name' className={labelClass}>الاسم الكامل</FieldLabel>
            <Input id='du-name' size='lg' autoComplete='name' maxLength={100} {...bind('name')} placeholder='الاسم كما تحب أن يظهر' />
          </Field>
          <Field>
            <FieldLabel htmlFor='du-city' className={labelClass}>المدينة</FieldLabel>
            <NativeSelect id='du-city' size='lg' {...bind('city')}>
              <option value=''>اختر المدينة</option>
              {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
            </NativeSelect>
          </Field>
        </div>

        <div className='grid gap-5 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='du-email' className={labelClass}>البريد الإلكتروني</FieldLabel>
            <Input id='du-email' size='lg' type='email' autoComplete='email' dir='ltr' maxLength={150} {...bind('email')} placeholder='name@example.com' className='text-end' />
          </Field>
          <Field>
            <FieldLabel htmlFor='du-phone' className={labelClass}>رقم الهاتف (مصر)</FieldLabel>
            <PhoneField id='du-phone' value={bind('phone').value} onChange={phone => bind('phone').onChange({ target: { value: phone } })} />
          </Field>
        </div>

        <div className='grid gap-5 sm:grid-cols-2'>
          <Field>
            <FieldLabel htmlFor='du-pass' className={labelClass}>كلمة المرور</FieldLabel>
            <NewPasswordInput id='du-pass' size='lg' shown={showPass} onShownChange={setShowPass} autoComplete='new-password' {...bind('password')} />
          </Field>
          <Field className='justify-start'>
            <FieldLabel htmlFor='du-pass2' className={labelClass}>تأكيد كلمة المرور</FieldLabel>
            <PasswordInput id='du-pass2' size='lg' shown={showPass} onShownChange={setShowPass} showToggle={false} autoComplete='new-password' {...bind('confirmPassword')} />
          </Field>
        </div>
      </div>
    </div>
  )
}
