import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { useAsync } from '@/lib/async'
import { auth as authApi } from '@/lib/api/endpoints'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { SettingsSection } from '../../settings-section'
import { TwoFactorManage } from './manage-form'
import { RecoveryCodes } from './recovery-codes'
import { TwoFactorSetup } from './setup-form'

export function TwoFactorSection() {
  const { toast } = useToast()
  const status = useAsync(() => authApi.twoFactorStatus(), [])
  const [codes, setCodes] = useState([])
  const [error, setError] = useState('')

  const onEnabled = list => {
    setCodes(list)
    toast('تم تفعيل المصادقة الثنائية')
    status.reload()
  }
  const onDisabled = () => {
    setCodes([])
    toast('تم إيقاف المصادقة الثنائية', 'info')
    status.reload()
  }
  const onCodes = list => {
    setCodes(list)
    toast('تم إصدار رموز استرداد جديدة')
    status.reload()
  }

  return (
    <SettingsSection id='two-factor' title='المصادقة الثنائية (2FA)' purpose='حماية إضافية لحسابك باستخدام تطبيق مصادقة عند تسجيل الدخول'>
      <AsyncState state={status} isEmpty={() => false} loadingLabel='جاري تحميل حالة المصادقة الثنائية' rows={1}>
        {data => {
          const enabled = !!pick(data, 'enabled', 'isEnabled', 'twoFactorEnabled')
          return (
            <div className='grid gap-5'>
              <div className='flex items-center gap-2 text-[15px]'>
                <ShieldCheck className={cn('size-5', enabled ? 'text-[#174B4E]' : 'text-[#595959]')} aria-hidden='true' />
                <span className='font-medium text-[#172B2C]'>الحالة: {enabled ? 'مفعّلة' : 'غير مفعّلة'}</span>
              </div>
              {enabled
                ? <TwoFactorManage codesLeft={pick(data, 'recoveryCodesLeft')} onDisabled={onDisabled} onCodes={onCodes} onError={setError} />
                : <TwoFactorSetup onEnabled={onEnabled} onError={setError} />}
            </div>
          )
        }}
      </AsyncState>

      {codes.length > 0 && <RecoveryCodes codes={codes} onDone={() => setCodes([])} />}
      {error && <Alert tone='error'>{error}</Alert>}
    </SettingsSection>
  )
}
