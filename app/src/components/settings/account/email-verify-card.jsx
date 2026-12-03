import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { useStore } from '@/lib/store'
import { CodeForm, VerifiedBadge } from './code-form'

export function EmailVerifyCard({ onError }) {
  const { me, patchMe, refreshMe } = useStore()
  const { toast } = useToast()
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState('')

  const send = async () => {
    if (busy) return
    setBusy('send'); onError('')
    try {
      await authApi.emailSendCode()
      setSent(true)
      toast('تم إرسال رمز التحقق إلى بريدك الإلكتروني')
    } catch (err) { onError(errorMessage(err)) } finally { setBusy('') }
  }

  const verify = async code => {
    setBusy('verify'); onError('')
    try {
      await authApi.emailVerify(code)
      setSent(false)
      patchMe({ email_verified: true })
      refreshMe().catch(() => {})
      toast('تم توثيق البريد الإلكتروني بنجاح')
      return true
    } catch (err) { onError(errorMessage(err)); return false } finally { setBusy('') }
  }

  return (
    <div className='grid content-start gap-3 rounded-xl border border-[#172B2C]/12 p-4'>
      <div className='flex items-center justify-between gap-2'>
        <span className='font-medium text-[#172B2C]'>البريد الإلكتروني</span>
        {me.email_verified
          ? <VerifiedBadge />
          : <Button type='button' size='sm' variant='outline' loading={busy === 'send'} onClick={send}>{sent ? 'إعادة الإرسال' : 'إرسال الرمز'}</Button>}
      </div>
      <bdi dir='ltr' className='text-[14px] text-[#595959]'>{me.email}</bdi>
      {sent && !me.email_verified && <CodeForm id='verify-email-code' label='رمز التحقق المرسل إلى بريدك' busy={busy === 'verify'} onSubmit={verify} />}
    </div>
  )
}
