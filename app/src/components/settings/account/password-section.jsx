import { useState } from 'react'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { SectionActions, SettingsSection } from '../settings-section'
import { field, labelClass } from '../utils'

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

  const type = show ? 'text' : 'password'
  const input = (id, key, autoComplete) => (
    <input id={id} type={type} dir='ltr' autoComplete={autoComplete} value={pw[key]} onChange={set(key)} className={cn(field, 'text-end')} />
  )

  return (
    <SettingsSection as='form' id='security' onSubmit={save} title='كلمة المرور' purpose={`استخدم ${MIN_PASSWORD} أحرف على الأقل، ولا تشاركها مع أحد`}>
      <div className='grid gap-5 sm:grid-cols-3'>
        <div className='grid gap-2'>
          <label htmlFor='pw-current' className={labelClass}>الحالية</label>
          {input('pw-current', 'current', 'current-password')}
        </div>
        <div className='grid gap-2'>
          <label htmlFor='pw-new' className={labelClass}>الجديدة</label>
          {input('pw-new', 'next', 'new-password')}
        </div>
        <div className='grid gap-2'>
          <label htmlFor='pw-confirm' className={labelClass}>تأكيد الجديدة</label>
          {input('pw-confirm', 'confirm', 'new-password')}
        </div>
      </div>
      <label className='flex min-h-10 w-fit cursor-pointer items-center gap-2 text-[14px] text-[#172B2C]'>
        <input type='checkbox' checked={show} onChange={e => setShow(e.target.checked)} className='size-5 accent-[#174B4E]' />
        إظهار كلمات المرور
      </label>

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>تغيير كلمة المرور</Button>
      </SectionActions>
    </SettingsSection>
  )
}
