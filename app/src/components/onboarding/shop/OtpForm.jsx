import { RefreshCw } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

// Step 2: the phone code that turns the registration ticket into an account
export function OtpForm({ code, onChange, onSubmit, onResend, onEdit, busy, resending, error }) {
  return (
    <form onSubmit={onSubmit} className='grid gap-4' noValidate>
      <Field className='gap-1.5'>
        <FieldLabel htmlFor='reg-otp' className='text-[14px] font-medium text-[#172B2C]'>رمز التحقق (OTP)</FieldLabel>
        <Input
          id='reg-otp'
          dir='ltr'
          inputMode='numeric'
          autoComplete='one-time-code'
          maxLength={8}
          value={code}
          onChange={e => onChange(e.target.value.replace(/[^\d٠-٩]/g, ''))}
          className='max-w-[240px] text-center text-[18px] tracking-widest'
        />
      </Field>

      {error && <Alert tone='error'>{error}</Alert>}

      <div className='flex flex-wrap gap-3'>
        <Button type='submit' size='lg' loading={busy} disabled={busy || !code.trim()}>
          {busy ? 'جارٍ التفعيل…' : 'تأكيد وإنشاء الحساب'}
        </Button>
        <Button type='button' size='lg' variant='outline' loading={resending} disabled={resending || busy} onClick={onResend}>
          {!resending && <RefreshCw className='size-4' aria-hidden='true' />}
          {resending ? 'جارٍ إعادة الإرسال…' : 'إعادة إرسال الرمز'}
        </Button>
        <Button type='button' size='lg' variant='ghost' disabled={busy} onClick={onEdit}>
          تعديل البيانات
        </Button>
      </div>
    </form>
  )
}
