import { useState } from 'react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { inputClass, labelClass, resetProblem } from './utils'

const EMPTY = { token: '', password: '', confirm: '' }

// Step 2: the emailed code plus the new password
export function ResetForm({ email, onDone, onChangeEmail }) {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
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
      <div className='grid gap-2'>
        <label htmlFor='reset-token' className={labelClass}>رمز التحقق</label>
        <input id='reset-token' dir='ltr' autoComplete='one-time-code' maxLength={200} value={form.token} onChange={set('token')} className={inputClass} />
      </div>
      <div className='grid gap-2'>
        <label htmlFor='reset-password' className={labelClass}>كلمة المرور الجديدة</label>
        <input id='reset-password' type='password' dir='ltr' autoComplete='new-password' aria-describedby='reset-password-hint' value={form.password} onChange={set('password')} className={inputClass} />
        <p id='reset-password-hint' className='text-[13px] text-[#595959]'>{MIN_PASSWORD} أحرف على الأقل</p>
      </div>
      <div className='grid gap-2'>
        <label htmlFor='reset-confirm' className={labelClass}>تأكيد كلمة المرور</label>
        <input id='reset-confirm' type='password' dir='ltr' autoComplete='new-password' value={form.confirm} onChange={set('confirm')} className={inputClass} />
      </div>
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
