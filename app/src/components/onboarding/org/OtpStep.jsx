import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { StepHeading } from './Field'
import { bigField } from './utils'

// Phone confirmation with the code the backend sent for the pending registration ticket
export function OtpStep({ prefix, phone, code, onChange, onResend, resending, onEdit, disabled }) {
  const id = `${prefix}-otp`
  return (
    <div className='grid gap-4'>
      <StepHeading title='تأكيد رقم الهاتف'>
        أرسلنا رمز تحقق إلى الرقم <bdi dir='ltr' className='tabular-nums'>{phone}</bdi>. أدخله لإنشاء الحساب.
      </StepHeading>

      <div className='grid gap-1.5'>
        <label htmlFor={id} className='text-[15px] font-medium'>رمز التحقق</label>
        <input
          id={id}
          dir='ltr'
          inputMode='numeric'
          autoComplete='one-time-code'
          maxLength={8}
          value={code}
          onChange={e => onChange(e.target.value.replace(/[^\d٠-٩]/g, ''))}
          className={cn(bigField, 'max-w-[240px] text-center text-[18px] tracking-widest')}
        />
      </div>

      <div className='flex flex-wrap gap-3'>
        <Button type='button' variant='outline' disabled={resending || disabled} onClick={onResend}>
          <RefreshCw className='size-4' aria-hidden='true' />
          {resending ? 'جارٍ إعادة الإرسال…' : 'إعادة إرسال الرمز'}
        </Button>
        <Button type='button' variant='ghost' disabled={disabled} onClick={onEdit}>
          تعديل البيانات
        </Button>
      </div>
    </div>
  )
}
