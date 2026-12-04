import { useState } from 'react'
import { Alert, Checkbox } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NewPasswordInput, PasswordInput } from '@/components/ui/password-input'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { SectionActions, SettingsSection } from '../settings-section'
import { labelClass } from '../utils'

const EMPTY = { current: '', next: '', confirm: '' }

export function PasswordSection() {
  const { toast } = useToast()
  const [pw, setPw] = useState(EMPTY)
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = key => e => setPw(p => ({ ...p, [key]: e.target.value }))

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setError('')
    if (!pw.current) return setError('أدخل كلمة المرور الحالية')
    if (pw.next.length < MIN_PASSWORD) return setError(`كلمة المرور الجديدة يجب ألا تقل عن ${MIN_PASSWORD} أحرف`)
    if (pw.next !== pw.confirm) return setError('كلمتا المرور الجديدتان غير متطابقتين')
    if (pw.next === pw.current) return setError('اختر كلمة مرور جديدة مختلفة عن الحالية')
    setBusy(true)
    try {
      await authApi.changePassword({ currentPassword: pw.current, newPassword: pw.next, confirmPassword: pw.confirm })
      toast('تم تغيير كلمة المرور')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      // Never keep passwords in memory longer than the request
      setPw(EMPTY)
      setBusy(false)
    }
  }

  const input = (id, key, autoComplete) => autoComplete === 'new-password' && key === 'next'
    ? <NewPasswordInput id={id} value={pw[key]} onChange={set(key)} shown={show} onShownChange={setShow} />
    : <PasswordInput id={id} autoComplete={autoComplete} value={pw[key]} onChange={set(key)} shown={show} onShownChange={setShow} showToggle={false} />

  return (
    <SettingsSection as='form' id='security' onSubmit={save} title='كلمة المرور' purpose={`استخدم ${MIN_PASSWORD} أحرف على الأقل، ولا تشاركها مع أحد`}>
      <div className='grid items-start gap-5 sm:grid-cols-2'>
        <Field className='sm:col-span-2 sm:max-w-[calc(50%-10px)]'>
          <FieldLabel htmlFor='pw-current' className={labelClass}>الحالية</FieldLabel>
          {input('pw-current', 'current', 'current-password')}
        </Field>
        <Field>
          <FieldLabel htmlFor='pw-new' className={labelClass}>الجديدة</FieldLabel>
          {input('pw-new', 'next', 'new-password')}
        </Field>
        <Field>
          <FieldLabel htmlFor='pw-confirm' className={labelClass}>تأكيد الجديدة</FieldLabel>
          {input('pw-confirm', 'confirm', 'new-password')}
        </Field>
      </div>
      <Checkbox id='pw-show' checked={show} onChange={setShow} label='إظهار كلمات المرور' className='min-h-10 w-fit items-center' />

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>تغيير كلمة المرور</Button>
      </SectionActions>
    </SettingsSection>
  )
}
