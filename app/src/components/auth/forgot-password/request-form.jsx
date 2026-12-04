import { useState } from 'react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { isEmail, labelClass } from './utils'

// Step 1: ask the server to email a reset code
export function RequestForm({ email, onEmail, onSent }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const send = async e => {
    e.preventDefault()
    if (busy) return
    setError('')
    if (!isEmail(email)) return setError('أدخل بريداً إلكترونياً صحيحاً')
    setBusy(true)
    try {
      await authApi.forgotPassword(email.trim())
      onSent()
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={send} className='mt-8 grid gap-5' noValidate>
      <p className='text-[15px] leading-[1.7] text-[#595959]'>سنرسل رمزاً إلى البريد المسجل إن كان الحساب موجوداً.</p>
      <Field>
        <FieldLabel htmlFor='reset-email' className={labelClass}>البريد الإلكتروني</FieldLabel>
        <Input id='reset-email' size='lg' type='email' dir='ltr' autoComplete='email' maxLength={150} value={email} onChange={e => onEmail(e.target.value)} className='text-end' />
      </Field>
      {error && <Alert tone='error'>{error}</Alert>}
      <Button size='lg' type='submit' loading={busy}>{busy ? 'جارٍ الإرسال…' : 'إرسال رمز التحقق'}</Button>
    </form>
  )
}
