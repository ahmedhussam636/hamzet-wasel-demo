import { RefreshCw, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { bigField, digitsOnly, headingClass, introClass, labelClass } from './utils'

export function StepOtp({ phone, code, onCode, resending, onResend }) {
  return (
    <div className='grid gap-6'>
      <header>
        <ShieldCheck className='size-10 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
        <h1 className={cn(headingClass, 'mt-4')}>تأكيد رقم الهاتف</h1>
        <p className={introClass}>
          أرسلنا رمز تحقق إلى الرقم <bdi dir='ltr' className='font-semibold text-[#172B2C]'>{phone}</bdi>. أدخله هنا لتفعيل حسابك.
        </p>
      </header>

      <div className='grid gap-2'>
        <label htmlFor='du-otp' className={labelClass}>رمز التحقق (OTP)</label>
        <input
          id='du-otp'
          dir='ltr'
          inputMode='numeric'
          autoComplete='one-time-code'
          value={code}
          onChange={e => onCode(digitsOnly(e.target.value))}
          className={cn(bigField, 'max-w-[240px] text-center text-[20px] tracking-widest')}
        />
      </div>

      <div>
        <Button type='button' variant='outline' size='sm' loading={resending} onClick={onResend}>
          {!resending && <RefreshCw className='size-4' aria-hidden='true' />}
          {resending ? 'جارٍ إعادة الإرسال…' : 'إعادة إرسال الرمز'}
        </Button>
      </div>
    </div>
  )
}
