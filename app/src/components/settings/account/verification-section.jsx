import { useState } from 'react'
import { Alert } from '@/components/kit'
import { SettingsSection } from '../settings-section'
import { EmailVerifyCard } from './email-verify-card'
import { PhoneVerifyCard } from './phone-verify-card'

export function VerificationSection() {
  const [error, setError] = useState('')
  return (
    <SettingsSection id='verification' title='توثيق البريد والهاتف' purpose='تأكيد بريدك الإلكتروني ورقم هاتفك لزيادة موثوقية حسابك'>
      <div className='grid gap-5 sm:grid-cols-2'>
        <EmailVerifyCard onError={setError} />
        <PhoneVerifyCard onError={setError} />
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
    </SettingsSection>
  )
}
