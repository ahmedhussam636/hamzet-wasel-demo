import { useState } from 'react'
import { ErrorBlock } from '@/components/async-state'
import { Alert, Chip } from '@/components/kit'
import { useToast } from '@/components/toast'
import { useA11y } from '@/lib/accessibility'
import { useAsync } from '@/lib/async'
import { accessibility as accessibilityApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { patchOnboardingSnapshot, readOnboardingSnapshot } from '@/lib/onboarding-prefs'
import { useStore } from '@/lib/store'
import { ConsentPanel } from './consent-panel'
import { DisplayEffect } from './display-effect'
import { grantNeedsConsent, needTypesOf, saveNeedTypes, withdrawNeedsConsent } from './hooks'
import { AutoSaveNote, SettingsSection } from './settings-section'
import { hintClass, legendClass, toggle } from './utils'
import { WithdrawConsentDialog } from './withdraw-consent-dialog'

// Need types, the display they produce on this device, and the consent that lets us store them
export function NeedsSection({ lookups, consent }) {
  const { me } = useStore()
  const { prefs, resolved, setNeeds } = useA11y()
  const { toast } = useToast()
  const server = useAsync(() => accessibilityApi.get(), [consent.granted], { enabled: consent.granted })
  const [override, setOverride] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)

  const snapshot = readOnboardingSnapshot(me?.user_id)
  const serverNeeds = consent.granted && server.data ? needTypesOf(server.data) : []
  const localNeeds = prefs.need_types?.length ? prefs.need_types : (snapshot?.needTypes || [])
  const needTypes = override ?? (serverNeeds.length ? serverNeeds : localNeeds)

  const apply = next => {
    setOverride(next)
    setNeeds(next)
    patchOnboardingSnapshot(me?.user_id, { needTypes: next })
  }

  const pickNeed = async key => {
    if (busy) return
    const prev = needTypes
    const next = toggle(prev, key)
    apply(next)
    setError('')
    if (!consent.granted) return
    setBusy('save')
    try {
      await saveNeedTypes(next)
      toast('تم حفظ اختيارك وإعادة ترتيب الوظائف', 'info')
    } catch (err) {
      apply(prev)
      setError(errorMessage(err))
    } finally { setBusy('') }
  }

  const grant = async () => {
    setBusy('grant'); setError('')
    try {
      await grantNeedsConsent(needTypes)
      consent.reload()
      toast('تم حفظ احتياجاتك في حسابك')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy('') }
  }

  const withdraw = async () => {
    setBusy('withdraw'); setError('')
    try {
      await withdrawNeedsConsent()
      setConfirmWithdraw(false)
      setOverride(null)
      patchOnboardingSnapshot(me?.user_id, { needTypes: [] })
      consent.reload()
      toast('تم سحب الموافقة وحذف بيانات الاحتياج', 'info')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy('') }
  }

  return (
    <SettingsSection
      id='needs'
      title='احتياجاتك وطريقة العرض'
      purpose='نضبط بها عرض المنصة لك، ونقدّم الوظائف التي توفر التسهيلات المناسبة'
      note={consent.granted ? <AutoSaveNote /> : null}
    >
      {consent.error && <ErrorBlock error={consent.error} onRetry={consent.reload} title='تعذر تحميل حالة الموافقة' />}
      {server.error && <ErrorBlock error={server.error} onRetry={server.reload} title='تعذر تحميل احتياجاتك المحفوظة' />}

      <fieldset aria-busy={busy === 'save'}>
        <legend className={legendClass}>نوع الاحتياج</legend>
        <p className={hintClass}>اختر كل ما ينطبق عليك.</p>
        <div className='mt-3 flex flex-wrap gap-2'>
          {lookups.need_types.map(n => (
            <Chip key={n.key} pressed={needTypes.includes(n.key)} onClick={() => pickNeed(n.key)}>{n.name}</Chip>
          ))}
        </div>
      </fieldset>

      <DisplayEffect resolved={resolved} />

      {!consent.loading && !consent.error && (
        <ConsentPanel
          granted={consent.granted}
          hasNeeds={needTypes.length > 0}
          busy={busy === 'grant'}
          onGrant={grant}
          onWithdraw={() => setConfirmWithdraw(true)}
        />
      )}

      {error && <Alert tone='error'>{error}</Alert>}

      <WithdrawConsentDialog
        open={confirmWithdraw}
        busy={busy === 'withdraw'}
        onConfirm={withdraw}
        onClose={() => setConfirmWithdraw(false)}
      />
    </SettingsSection>
  )
}
