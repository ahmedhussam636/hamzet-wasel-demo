import { useState } from 'react'
import { Checkbox } from '@/components/kit'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { NewPasswordInput, PasswordInput } from '@/components/ui/password-input'
import { StepHeading } from './step-heading'
import { TextField } from './text-field'
import { PhoneField } from '@/components/ui/phone-field'

// Step 1: name, phone, email, password. errors = server field errors keyed in lower case.
export function StepAccount({ form, set, errors = {} }) {
  const [showPass, setShowPass] = useState(false)
  const termsError = errors.termsaccepted || errors.agreedterms

  return (
    <div className='grid gap-4'>
      <StepHeading title='بيانات حسابك'>أدخل بياناتك الشخصية لإنشاء حساب التطوع.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-2'>
        <TextField id='v-name' label='الاسم الكامل' autoComplete='name' maxLength={100} value={form.fullName} error={errors.name || errors.fullname || errors.displayname} onChange={e => set({ fullName: e.target.value })} placeholder='الاسم كما في البطاقة' />
        <PhoneField id='v-phone' label='رقم الهاتف' value={form.phone} error={errors.phone} onChange={phone => set({ phone })} />
      </div>

      <TextField id='v-email' label='البريد الإلكتروني' type='email' ltr autoComplete='email' maxLength={254} value={form.email} error={errors.email} onChange={e => set({ email: e.target.value })} placeholder='name@domain.com' />

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field invalid={!!errors.password} className='gap-1.5'>
          <FieldLabel htmlFor='v-pass' className='text-[15px] font-medium'>كلمة المرور</FieldLabel>
          <NewPasswordInput
            id='v-pass'
            shown={showPass}
            onShownChange={setShowPass}
            autoComplete='new-password'
            value={form.password}
            onChange={e => set({ password: e.target.value })}
            aria-invalid={errors.password ? true : undefined}
          />
          <FieldError match={!!errors.password}>{errors.password}</FieldError>
        </Field>
        <Field invalid={!!errors.confirmpassword} className='gap-1.5'>
          <FieldLabel htmlFor='v-pass2' className='text-[15px] font-medium'>تأكيد كلمة المرور</FieldLabel>
          <PasswordInput
            id='v-pass2'
            size='lg'
            shown={showPass}
            onShownChange={setShowPass}
            showToggle={false}
            autoComplete='new-password'
            value={form.confirmPassword}
            onChange={e => set({ confirmPassword: e.target.value })}
            placeholder='أعد إدخال كلمة المرور'
          />
          <FieldError match={!!errors.confirmpassword}>{errors.confirmpassword}</FieldError>
        </Field>
      </div>

      <Checkbox id='v-terms' checked={form.agreedTerms} invalid={!!termsError} onChange={v => set({ agreedTerms: v })} label='أوافق على شروط الاستخدام وسياسة الخصوصية' />
      {termsError && <p className='text-[13px] text-danger'>{termsError}</p>}
    </div>
  )
}
