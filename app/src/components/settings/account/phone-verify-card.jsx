import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { isEgyptMobile, normalizeEgyptPhone } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { CodeForm, VerifiedBadge } from './code-form'
import { PhoneField } from '@/components/ui/phone-field'

// Verify the current number, or verify a new one to change it
export function PhoneVerifyCard({ onError }) {
  const { me, patchMe, refreshMe } = useStore()
  const { toast } = useToast()
  const [editing, setEditing] = useState(!me.phone_verified)
  const [phone, setPhone] = useState(me.phone || '')
  const [sentTo, setSentTo] = useState('')
  const [busy, setBusy] = useState('')

  const send = async () => {
    if (busy) return
    if (!isEgyptMobile(phone)) return onError('أدخل رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً)')
    const clean = normalizeEgyptPhone(phone)
    setBusy('send'); onError('')
    try {
      await authApi.phoneSendCode(clean)
      setSentTo(clean)
      toast('تم إرسال رمز التحقق إلى رقم الهاتف')
    } catch (err) { onError(errorMessage(err)) } finally { setBusy('') }
  }

  const verify = async code => {
    setBusy('verify'); onError('')
    try {
      await authApi.phoneVerify(code)
      patchMe({ phone: sentTo, phone_verified: true })
      setSentTo(''); setEditing(false)
      refreshMe().catch(() => {})
      toast('تم توثيق رقم الهاتف بنجاح')
      return true
    } catch (err) { onError(errorMessage(err)); return false } finally { setBusy('') }
  }

  return (
    <div className='grid content-start gap-3 rounded-xl border border-ink/12 p-4'>
      <div className='flex items-center justify-between gap-2'>
        <span className='font-medium text-ink'>رقم الهاتف</span>
        {me.phone_verified && !editing
          ? <VerifiedBadge />
          : <Button type='button' size='sm' variant='outline' loading={busy === 'send'} onClick={send}>{sentTo ? 'إعادة الإرسال' : 'إرسال الرمز'}</Button>}
      </div>
      {editing ? (
        <Field>
          <FieldLabel htmlFor='verify-phone'>الرقم (مصر)</FieldLabel>
          <PhoneField id='verify-phone' value={phone} onChange={next => { setPhone(next); setSentTo('') }} />
        </Field>
      ) : (
        <div className='flex items-center justify-between gap-2'>
          <bdi dir='ltr' className='text-[14px] text-ink-muted'>{me.phone}</bdi>
          <Button type='button' size='sm' variant='ghost' onClick={() => setEditing(true)}>تغيير الرقم</Button>
        </div>
      )}
      {sentTo && <CodeForm id='verify-phone-code' label='رمز التحقق المرسل إلى هاتفك' busy={busy === 'verify'} onSubmit={verify} />}
    </div>
  )
}
