import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { bigField, headingClass, introClass, labelClass } from './utils'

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
          <div className='grid gap-2'>
            <label htmlFor='du-name' className={labelClass}>الاسم الكامل</label>
            <input id='du-name' autoComplete='name' maxLength={100} {...bind('name')} placeholder='الاسم كما تحب أن يظهر' className={bigField} />
          </div>
          <div className='grid gap-2'>
            <label htmlFor='du-city' className={labelClass}>المدينة</label>
            <select id='du-city' {...bind('city')} className={bigField}>
              <option value=''>اختر المدينة</option>
              {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className='grid gap-5 sm:grid-cols-2'>
          <div className='grid gap-2'>
            <label htmlFor='du-email' className={labelClass}>البريد الإلكتروني</label>
            <input id='du-email' type='email' autoComplete='email' dir='ltr' maxLength={150} {...bind('email')} placeholder='name@example.com' className={cn(bigField, 'text-end')} />
          </div>
          <div className='grid gap-2'>
            <label htmlFor='du-phone' className={labelClass}>رقم الهاتف (مصر)</label>
            <input id='du-phone' type='tel' autoComplete='tel' dir='ltr' maxLength={16} {...bind('phone')} placeholder='01xxxxxxxxx' className={cn(bigField, 'text-end')} />
          </div>
        </div>

        <div className='grid gap-5 sm:grid-cols-2'>
          <div className='grid gap-2'>
            <label htmlFor='du-pass' className={labelClass}>كلمة المرور</label>
            <div className='relative'>
              <input id='du-pass' aria-describedby='du-pass-hint' autoComplete='new-password' type={showPass ? 'text' : 'password'} dir='ltr' {...bind('password')} className={cn(bigField, 'pl-12 text-end')} />
              <button type='button' onClick={() => setShowPass(s => !s)} aria-pressed={showPass} aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} className='absolute inset-y-0 left-0 flex w-12 items-center justify-center rounded-s-lg text-[#595959] hover:text-[#172B2C]'>
                {showPass ? <EyeOff className='size-[18px]' /> : <Eye className='size-[18px]' />}
              </button>
            </div>
            <p id='du-pass-hint' className='text-[13px] text-[#595959]'>{MIN_PASSWORD} أحرف على الأقل</p>
          </div>
          <div className='grid content-start gap-2'>
            <label htmlFor='du-pass2' className={labelClass}>تأكيد كلمة المرور</label>
            <input id='du-pass2' autoComplete='new-password' type={showPass ? 'text' : 'password'} dir='ltr' {...bind('confirmPassword')} className={cn(bigField, 'text-end')} />
          </div>
        </div>
      </div>
    </div>
  )
}
