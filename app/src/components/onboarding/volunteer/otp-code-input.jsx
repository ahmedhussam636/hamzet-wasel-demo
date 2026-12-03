import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

// Six-digit code entry, always left-to-right
export function OtpCodeInput({ value, onChange, label = 'رمز التحقق' }) {
  return (
    <div dir='ltr'>
      <InputOTP maxLength={6} value={value} onChange={v => onChange(v.replace(/\D/g, ''))} aria-label={label} inputMode='numeric' autoComplete='one-time-code'>
        <InputOTPGroup className='w-full justify-center gap-2.5 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:border'>
          {[0, 1, 2, 3, 4, 5].map(i => <InputOTPSlot key={i} index={i} className='size-11 text-lg tabular-nums' />)}
        </InputOTPGroup>
      </InputOTP>
    </div>
  )
}
