import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { field } from '../../utils'

// Turn 2FA off, or issue new recovery codes; both need the password and a current code
export function TwoFactorManage({ codesLeft, onDisabled, onCodes, onError }) {
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState('')

  const run = async (kind, fn) => {
    if (busy) return
    if (!password || code.length < 6) return onError('أدخل كلمة المرور ورمز التحقق الحالي')
    setBusy(kind); onError('')
    try { await fn({ password, code }) } catch (err) { onError(errorMessage(err)) } finally {
      setPassword(''); setCode(''); setBusy('')
    }
  }

  const disable = e => {
    e.preventDefault()
    run('disable', async body => { await authApi.twoFactorDisable(body); onDisabled() })
  }
  const regenerate = () => run('codes', async body => {
    const res = await authApi.twoFactorRecoveryCodes(body)
    const codes = pick(res, 'recoveryCodes', 'recovery_codes') || (Array.isArray(res) ? res : [])
    onCodes(codes.map(String))
  })

  return (
    <form onSubmit={disable} className='grid gap-4 rounded-xl border border-[#172B2C]/12 bg-[#FAF6F2] p-4'>
      <p className='text-[14px] text-[#595959]'>
        لإيقاف المصادقة الثنائية أو إصدار رموز استرداد جديدة، أدخل كلمة المرور ورمز التحقق الحالي.
        {typeof codesLeft === 'number' && <> المتبقي من رموز الاسترداد: <span className='font-semibold tabular-nums text-[#172B2C]'>{codesLeft}</span>.</>}
      </p>
      <div className='grid gap-3 sm:grid-cols-2'>
        <div className='grid gap-1.5'>
          <label htmlFor='2fa-password' className='text-[14px] font-medium text-[#172B2C]'>كلمة المرور</label>
          <input id='2fa-password' type='password' dir='ltr' autoComplete='current-password' value={password} onChange={e => setPassword(e.target.value)} className={cn(field, 'text-end')} />
        </div>
        <div className='grid gap-1.5'>
          <label htmlFor='2fa-code' className='text-[14px] font-medium text-[#172B2C]'>رمز التحقق</label>
          <input id='2fa-code' dir='ltr' inputMode='numeric' autoComplete='one-time-code' maxLength={8} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} className={cn(field, 'text-center tracking-widest')} />
        </div>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button type='button' variant='outline' loading={busy === 'codes'} disabled={!!busy} onClick={regenerate}>إصدار رموز استرداد جديدة</Button>
        <Button type='submit' variant='destructive' loading={busy === 'disable'} disabled={!!busy}>إيقاف المصادقة الثنائية</Button>
      </div>
    </form>
  )
}
