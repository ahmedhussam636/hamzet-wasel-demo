import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { CodeForm } from '../code-form'

// A QR image is shown only when the server sends one we can render safely (inline image or https)
const qrImage = v => (typeof v === 'string' && (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v) || /^https:\/\//i.test(v)) ? v : null)

// Start setup → add the key in an authenticator app → confirm with a code
export function TwoFactorSetup({ onEnabled, onError }) {
  const [setup, setSetup] = useState(null)
  const [busy, setBusy] = useState('')

  const start = async () => {
    if (busy) return
    setBusy('setup'); onError('')
    try { setSetup(await authApi.twoFactorSetup()) } catch (err) { onError(errorMessage(err)) } finally { setBusy('') }
  }

  const enable = async code => {
    setBusy('enable'); onError('')
    try {
      const res = await authApi.twoFactorEnable(code)
      const codes = pick(res, 'recoveryCodes', 'recovery_codes')
      setSetup(null)
      onEnabled(Array.isArray(codes) ? codes.map(String) : [])
      return true
    } catch (err) { onError(errorMessage(err)); return false } finally { setBusy('') }
  }

  if (!setup) {
    return (
      <div>
        <Button type='button' size='lg' loading={busy === 'setup'} onClick={start}>
          <KeyRound className='size-4' aria-hidden='true' />
          إعداد المصادقة الثنائية
        </Button>
      </div>
    )
  }

  const key = pick(setup, 'sharedKey', 'manualEntryKey', 'secret')
  const qr = qrImage(pick(setup, 'qrCodeImage', 'qrCode', 'authenticatorUri'))
  return (
    <div className='grid gap-4 rounded-xl border border-[#172B2C]/12 bg-[#FAF6F2] p-4'>
      <p className='text-[14px] leading-[1.7] text-[#172B2C]'>
        أضف المفتاح التالي في تطبيق المصادقة (مثل Google Authenticator أو Authy)، ثم أدخل الرمز المكون من 6 أرقام للتفعيل:
      </p>
      {qr && <img src={qr} alt='رمز QR لإضافة الحساب إلى تطبيق المصادقة' className='size-40 rounded-lg border border-[#172B2C]/12 bg-white p-2' />}
      {key && (
        <code dir='ltr' className='block break-all rounded-lg border border-[#172B2C]/15 bg-white px-3 py-2 text-center text-[15px] font-semibold tracking-wider text-[#174B4E]'>
          {key}
        </code>
      )}
      <CodeForm id='2fa-enable-code' label='رمز التفعيل' busy={busy === 'enable'} onSubmit={enable} />
      <div>
        <Button type='button' variant='outline' disabled={!!busy} onClick={() => setSetup(null)}>إلغاء</Button>
      </div>
    </div>
  )
}
