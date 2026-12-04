import { useState } from 'react'
import { MailCheck, RefreshCw } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

// Six-digit e-mail code, then the waiting identity photos are uploaded
function EmailCodeForm({ uploads, email }) {
  const [code, setCode] = useState('')
  const submit = e => {
    e.preventDefault()
    if (/^\d{6}$/.test(code) && !uploads.verifying) uploads.verifyCode(code)
  }
  return (
    <div className='grid gap-3'>
      <p className='text-[15px] leading-[1.7] text-[#172B2C]'>
        لإرسال صور الهوية للمراجعة، أكّد بريدك الإلكتروني <bdi dir='ltr' className='font-medium'>{email}</bdi> أولاً.
      </p>
      {!uploads.codeSent ? (
        <div><Button type='button' loading={uploads.sending} onClick={uploads.sendCode}><MailCheck className='size-4' aria-hidden='true' />إرسال رمز التأكيد إلى بريدي</Button></div>
      ) : (
        <form onSubmit={submit} className='grid gap-2'>
          <Field className='gap-2'>
            <FieldLabel htmlFor='vol-email-code' className='text-[14px] font-medium text-[#172B2C]'>الرمز المرسل إلى بريدك</FieldLabel>
            <div className='flex flex-wrap gap-2'>
              <Input
                id='vol-email-code'
                inputMode='numeric'
                autoComplete='one-time-code'
                dir='ltr'
                maxLength={6}
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
                className='w-40 text-center tracking-[0.3em] tabular-nums'
              />
              <Button type='submit' loading={uploads.verifying} disabled={code.length !== 6}>تأكيد وإرسال الصور</Button>
            </div>
          </Field>
          <p className='text-[13px] text-[#595959]'>
            لم يصلك الرمز؟{' '}
            {uploads.resendSec > 0
              ? <span className='tabular-nums'>أعد الطلب بعد {uploads.resendSec} ثانية</span>
              : <button type='button' onClick={uploads.sendCode} className='font-medium text-[#174B4E] underline underline-offset-4'>إعادة الإرسال</button>}
          </p>
        </form>
      )}
    </div>
  )
}

export function PendingUploads({ uploads, email }) {
  if (uploads.pending.length === 0) {
    return <Alert tone='success' className='w-full text-start'>تم إرسال كل مستندات التحقق للمراجعة.</Alert>
  }
  if (!uploads.emailVerified) {
    return (
      <div className='grid w-full gap-3 rounded-2xl border border-[#174B4E]/25 bg-[#F4F9F9] p-5 text-start'>
        <EmailCodeForm uploads={uploads} email={email} />
      </div>
    )
  }
  return (
    <Alert
      tone='warning'
      className='w-full text-start'
      action={<Button type='button' size='sm' variant='outline' loading={uploads.uploading} onClick={uploads.upload}><RefreshCw className='size-3.5' aria-hidden='true' />إعادة المحاولة</Button>}
    >
      <p>تعذر رفع:</p>
      <ul className='mt-1 list-disc ps-5'>
        {uploads.pending.map(p => <li key={p.key}>{p.label}{p.message ? ` (${p.message})` : ''}</li>)}
      </ul>
    </Alert>
  )
}
