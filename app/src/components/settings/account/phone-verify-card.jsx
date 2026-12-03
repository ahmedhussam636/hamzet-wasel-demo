import { useState } from 'react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { isEgyptMobile, normalizeEgyptPhone } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { field } from '../utils'
import { CodeForm, VerifiedBadge } from './code-form'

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
    <div className='grid content-start gap-3 rounded-xl border border-[#172B2C]/12 p-4'>
      <div className='flex items-center justify-between gap-2'>
        <span className='font-medium text-[#172B2C]'>رقم الهاتف</span>
        {me.phone_verified && !editing
          ? <VerifiedBadge />
          : <Button type='button' size='sm' variant='outline' loading={busy === 'send'} onClick={send}>{sentTo ? 'إعادة الإرسال' : 'إرسال الرمز'}</Button>}
      </div>
      {editing ? (
        <div className='grid gap-2'>
          <label htmlFor='verify-phone' className='text-[14px] font-medium text-[#172B2C]'>الرقم (مصر)</label>
          <input
            id='verify-phone'
            dir='ltr'
            type='tel'
            autoComplete='tel'
            maxLength={16}
            value={phone}
            onChange={e => { setPhone(e.target.value.replace(/[^\d+٠-٩ ]/g, '')); setSentTo('') }}
            placeholder='01xxxxxxxxx'
            className={cn(field, 'text-end')}
          />
        </div>
      ) : (
        <div className='flex items-center justify-between gap-2'>
          <bdi dir='ltr' className='text-[14px] text-[#595959]'>{me.phone}</bdi>
          <Button type='button' size='sm' variant='ghost' onClick={() => setEditing(true)}>تغيير الرقم</Button>
        </div>
      )}
      {sentTo && <CodeForm id='verify-phone-code' label='رمز التحقق المرسل إلى هاتفك' busy={busy === 'verify'} onSubmit={verify} />}
    </div>
  )
}
