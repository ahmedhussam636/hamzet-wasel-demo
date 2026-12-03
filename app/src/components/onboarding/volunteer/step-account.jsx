import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Checkbox } from '@/components/kit'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { StepHeading } from './step-heading'
import { TextField } from './text-field'
import { bigField } from './utils'

// Step 1: name, phone, email, password. errors = server field errors keyed in lower case.
export function StepAccount({ form, set, errors = {} }) {
  const [showPass, setShowPass] = useState(false)
  const passType = showPass ? 'text' : 'password'

  return (
    <div className='grid gap-4'>
      <StepHeading title='بيانات حسابك'>أدخل بياناتك الشخصية لإنشاء حساب التطوع.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-2'>
        <TextField id='v-name' label='الاسم الكامل' autoComplete='name' maxLength={100} value={form.fullName} error={errors.name || errors.fullname || errors.displayname} onChange={e => set({ fullName: e.target.value })} placeholder='الاسم كما في البطاقة' />
        <TextField id='v-phone' label='رقم الهاتف' type='tel' ltr autoComplete='tel' inputMode='tel' maxLength={16} value={form.phone} error={errors.phone} onChange={e => set({ phone: e.target.value.replace(/[^\d+٠-٩]/g, '') })} placeholder='01xxxxxxxxx' />
      </div>

      <TextField id='v-email' label='البريد الإلكتروني' type='email' ltr autoComplete='email' maxLength={254} value={form.email} error={errors.email} onChange={e => set({ email: e.target.value })} placeholder='name@domain.com' />

      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='grid gap-1.5'>
          <label htmlFor='v-pass' className='text-[15px] font-medium'>كلمة المرور</label>
          <div className='relative'>
            <input
              id='v-pass'
              type={passType}
              dir='ltr'
              autoComplete='new-password'
              value={form.password}
              aria-invalid={!!errors.password || undefined}
              aria-describedby={errors.password ? 'v-pass-err' : undefined}
              onChange={e => set({ password: e.target.value })}
              placeholder={`${MIN_PASSWORD} أحرف على الأقل`}
              className={cn(bigField, 'pl-10 text-end')}
            />
            <button
              type='button'
              onClick={() => setShowPass(s => !s)}
              aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              aria-pressed={showPass}
              className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'
            >
              {showPass ? <Eye className='size-4' aria-hidden='true' /> : <EyeOff className='size-4' aria-hidden='true' />}
            </button>
          </div>
          {errors.password && <p id='v-pass-err' className='text-[13px] text-[#D93E39]'>{errors.password}</p>}
        </div>
        <TextField id='v-pass2' label='تأكيد كلمة المرور' type={passType} ltr autoComplete='new-password' value={form.confirmPassword} error={errors.confirmpassword} onChange={e => set({ confirmPassword: e.target.value })} placeholder='أعد إدخال كلمة المرور' />
      </div>

      <Checkbox id='v-terms' checked={form.agreedTerms} onChange={v => set({ agreedTerms: v })} label='أوافق على شروط الاستخدام وسياسة الخصوصية' />
      {(errors.termsaccepted || errors.agreedterms) && <p className='text-[13px] text-[#D93E39]'>{errors.termsaccepted || errors.agreedterms}</p>}
    </div>
  )
}
