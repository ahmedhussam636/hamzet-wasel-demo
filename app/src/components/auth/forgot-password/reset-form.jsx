import { useState } from 'react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { labelClass, resetProblem } from './utils'

const EMPTY = { token: '', password: '', confirm: '' }

// Step 2: the emailed code plus the new password
export function ResetForm({ email, onDone, onChangeEmail }) {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [shown, setShown] = useState(false)
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }))

  const reset = async e => {
    e.preventDefault()
    if (busy) return
    setError(''); setNote('')
    const problem = resetProblem(form)
    if (problem) return setError(problem)
    setBusy(true)
    try {
      await authApi.resetPassword({ email: email.trim(), token: form.token.trim(), newPassword: form.password, confirmPassword: form.confirm })
      setForm(EMPTY)
      onDone()
    } catch (err) {
      setForm(f => ({ ...f, password: '', confirm: '' }))
      setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  const resend = async () => {
    if (resending) return
    setResending(true); setError(''); setNote('')
    try {
      await authApi.forgotPassword(email.trim())
      setNote('أرسلنا رمزاً جديداً إن كان الحساب موجوداً.')
    } catch (err) { setError(errorMessage(err)) } finally { setResending(false) }
  }

  return (
    <form onSubmit={reset} className='mt-8 grid gap-5' noValidate>
      <p className='text-[15px] leading-[1.7] text-[#595959]'>
        أدخل الرمز المرسل إلى <bdi dir='ltr' className='font-medium text-[#172B2C]'>{email.trim()}</bdi> ثم اختر كلمة مرور جديدة.
      </p>
      <Field>
        <FieldLabel htmlFor='reset-token' className={labelClass}>رمز التحقق</FieldLabel>
        <Input id='reset-token' size='lg' dir='ltr' autoComplete='one-time-code' maxLength={200} value={form.token} onChange={set('token')} className='text-end' />
      </Field>
      <Field>
        <FieldLabel htmlFor='reset-password' className={labelClass}>كلمة المرور الجديدة</FieldLabel>
        <PasswordInput id='reset-password' size='lg' autoComplete='new-password' value={form.password} onChange={set('password')} shown={shown} onShownChange={setShown} />
        <FieldDescription id='reset-password-hint'>{MIN_PASSWORD} أحرف على الأقل</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor='reset-confirm' className={labelClass}>تأكيد كلمة المرور</FieldLabel>
        <PasswordInput id='reset-confirm' size='lg' autoComplete='new-password' value={form.confirm} onChange={set('confirm')} shown={shown} onShownChange={setShown} showToggle={false} />
      </Field>
      {error && <Alert tone='error'>{error}</Alert>}
      {note && <Alert tone='success'>{note}</Alert>}
      <Button size='lg' type='submit' loading={busy}>{busy ? 'جارٍ التغيير…' : 'حفظ كلمة المرور الجديدة'}</Button>
      <div className='flex flex-wrap justify-between gap-2'>
        <Button type='button' variant='ghost' loading={resending} onClick={resend}>إعادة إرسال الرمز</Button>
        <Button type='button' variant='ghost' disabled={busy} onClick={onChangeEmail}>تغيير البريد</Button>
      </div>
    </form>
  )
}
