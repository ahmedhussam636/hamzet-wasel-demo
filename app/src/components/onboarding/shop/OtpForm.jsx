import { RefreshCw } from 'lucide-react'
import { Alert, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Step 2: the phone code that turns the registration ticket into an account
export function OtpForm({ code, onChange, onSubmit, onResend, onEdit, busy, resending, error }) {
  return (
    <form onSubmit={onSubmit} className='grid gap-4' noValidate>
      <div className='grid gap-1.5'>
        <label htmlFor='reg-otp' className='text-[14px] font-medium text-[#172B2C]'>رمز التحقق (OTP)</label>
        <input
          id='reg-otp'
          dir='ltr'
          inputMode='numeric'
          autoComplete='one-time-code'
          maxLength={8}
          value={code}
          onChange={e => onChange(e.target.value.replace(/[^\d٠-٩]/g, ''))}
          className={cn(fieldClass, 'max-w-[240px] text-center text-[18px] tracking-widest')}
        />
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <div className='flex flex-wrap gap-3'>
        <Button type='submit' size='lg' disabled={busy || !code.trim()} aria-busy={busy || undefined}>
          {busy ? 'جارٍ التفعيل…' : 'تأكيد وإنشاء الحساب'}
        </Button>
        <Button type='button' size='lg' variant='outline' disabled={resending || busy} onClick={onResend}>
          <RefreshCw className='size-4' aria-hidden='true' />
          {resending ? 'جارٍ إعادة الإرسال…' : 'إعادة إرسال الرمز'}
        </Button>
        <Button type='button' size='lg' variant='ghost' disabled={busy} onClick={onEdit}>
          تعديل البيانات
        </Button>
      </div>
    </form>
  )
}
