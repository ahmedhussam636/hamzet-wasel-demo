import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { StepHeading } from './Field'

// Phone confirmation with the code the backend sent for the pending registration ticket
export function OtpStep({ prefix, phone, code, onChange, onResend, resending, onEdit, disabled }) {
  const id = `${prefix}-otp`
  return (
    <div className='grid gap-4'>
      <StepHeading title='تأكيد رقم الهاتف'>
        أرسلنا رمز تحقق إلى الرقم <bdi dir='ltr' className='tabular-nums'>{phone}</bdi>. أدخله لإنشاء الحساب.
      </StepHeading>

      <Field className='gap-1.5'>
        <FieldLabel htmlFor={id} className='text-[15px] font-medium'>رمز التحقق</FieldLabel>
        <Input
          id={id}
          size='lg'
          dir='ltr'
          inputMode='numeric'
          autoComplete='one-time-code'
          maxLength={8}
          value={code}
          onChange={e => onChange(e.target.value.replace(/[^\d٠-٩]/g, ''))}
          className='max-w-[240px] text-center text-[18px] tracking-widest'
        />
      </Field>

      <div className='flex flex-wrap gap-3'>
        <Button type='button' variant='outline' loading={resending} disabled={resending || disabled} onClick={onResend}>
          {!resending && <RefreshCw className='size-4' aria-hidden='true' />}
          {resending ? 'جارٍ إعادة الإرسال…' : 'إعادة إرسال الرمز'}
        </Button>
        <Button type='button' variant='ghost' disabled={disabled} onClick={onEdit}>
          تعديل البيانات
        </Button>
      </div>
    </div>
  )
}
