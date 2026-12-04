import { CheckCircle2, Mail, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { OtpCodeInput } from './otp-code-input'
import { StepHeading } from './step-heading'

// Step 5: pick phone or e-mail, send the code, type it. otp = useOnboardingOtp(); targets = { phone, email }.
export function StepOtp({ otp, targets, onEdit }) {
  const target = targets[otp.channel]
  const sent = !!otp.sentTo && otp.sentTo === target
  const verified = otp.verified?.target === target
  const channels = [
    { id: 'phone', label: 'عبر رقم الهاتف', value: targets.phone, icon: Phone },
    { id: 'email', label: 'عبر البريد الإلكتروني', value: targets.email, icon: Mail },
  ]

  return (
    <div className='grid gap-5'>
      <StepHeading title='التحقق من وسيلة التواصل'>اختر الوسيلة المفضلة لاستلام رمز التحقق المكون من 6 أرقام.</StepHeading>

      <div className='grid gap-3 sm:grid-cols-2' role='group' aria-label='وسيلة استلام الرمز'>
        {channels.map(ch => {
          const Icon = ch.icon
          const active = otp.channel === ch.id
          return (
            <button
              key={ch.id}
              type='button'
              aria-pressed={active}
              onClick={() => { otp.setChannel(ch.id); onEdit() }}
              className={cn(
                'flex items-center gap-3 rounded-xl border bg-white p-3.5 text-start transition-colors',
                active ? 'border-2 border-[#174B4E]' : 'border-[#172B2C]/16 hover:border-[#174B4E]/40',
              )}
            >
              <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E3EFEF] text-[#174B4E]' aria-hidden='true'>
                <Icon className='size-5' />
              </span>
              <span className='min-w-0'>
                <span className='block text-[14px] font-semibold text-[#172B2C]'>{ch.label}</span>
                <span className='block truncate text-[12px] text-[#595959]'><bdi dir='ltr'>{ch.value}</bdi></span>
              </span>
            </button>
          )
        })}
      </div>

      {verified ? (
        <p className='flex items-center gap-2 text-[15px] font-medium text-[#174B4E]' role='status'>
          <CheckCircle2 className='size-5' aria-hidden='true' /> تم التحقق بنجاح، اضغط «متابعة»
        </p>
      ) : !sent ? (
        <div>
          <Button type='button' loading={otp.sending} disabled={otp.resendSec > 0} onClick={() => otp.send(target)}>
            {otp.resendSec > 0 ? `إرسال الرمز بعد ${otp.resendSec} ث` : 'إرسال رمز التحقق'}
          </Button>
        </div>
      ) : (
        <div className='grid gap-3 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <p className='text-[14px] font-medium text-[#172B2C]'>أدخل رمز التحقق المرسل إلى <bdi dir='ltr'>{otp.sentTo}</bdi></p>
            <button
              type='button'
              disabled={otp.resendSec > 0 || otp.sending}
              onClick={() => otp.send(target)}
              className='inline-flex items-center gap-1.5 text-[13px] font-medium text-[#174B4E] underline underline-offset-4 disabled:cursor-not-allowed disabled:text-[#595959] disabled:no-underline'
              aria-busy={otp.sending || undefined}
            >
              {otp.sending && <Spinner className='size-3.5' aria-hidden='true' />}
              {otp.resendSec > 0 ? `إعادة الإرسال بعد ${otp.resendSec} ث` : 'إعادة إرسال الرمز'}
            </button>
          </div>
          <OtpCodeInput value={otp.code} onChange={v => { otp.setCode(v); onEdit() }} />
        </div>
      )}
    </div>
  )
}
