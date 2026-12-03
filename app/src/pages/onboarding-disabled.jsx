import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/kit'
import { WizardFrame } from '@/components/onboarding-widgets'
import { DONE_STEP, NEED_LABEL, STEPS } from '@/components/onboarding/disabled/constants'
import { useDisabledSignup } from '@/components/onboarding/disabled/hooks'
import { StepAccount } from '@/components/onboarding/disabled/step-account'
import { StepDone } from '@/components/onboarding/disabled/step-done'
import { StepNeeds } from '@/components/onboarding/disabled/step-needs'
import { StepOtp } from '@/components/onboarding/disabled/step-otp'
import { StepWork } from '@/components/onboarding/disabled/step-work'
import { displaySummary } from '@/components/onboarding/disabled/utils'
import { WizardNav } from '@/components/onboarding/disabled/wizard-nav'
import { LookupsGate } from '@/components/settings/lookups-gate'
import { useA11y } from '@/lib/accessibility'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'

export default function DisabledUserOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { setNeeds } = useA11y()
  const signup = useDisabledSignup()
  const { step, form, set, preset, error, busy, next, back, otp, failedSaves } = signup

  const onNeedsChange = needTypes => {
    set({ needTypes })
    setNeeds(needTypes)
  }

  const summary = chosen => [
    ['الاسم', form.name],
    ['المدينة', form.city],
    ['الاحتياجات', form.needTypes.length ? form.needTypes.map(n => NEED_LABEL[n] || n).join('، ') : 'لم تحدد'],
    ['طريقة العرض', displaySummary(preset)],
    ['نظام العمل', form.workArr.length ? form.workArr.map(k => WORK_ARRANGEMENTS[k]).join('، ') : 'أي نظام'],
    ['نوع الدوام', form.empTypes.length ? form.empTypes.map(k => EMPLOYMENT_TYPES[k]).join('، ') : 'أي نوع'],
    ['تسهيلات تحتاجها', chosen.map(a => a.name).join('، ') || 'لا شيء'],
    ['حفظ الاحتياجات', form.consentNeeds ? 'بموافقتك، لتحسين الترشيح' : 'على هذا الجهاز فقط'],
  ]

  return (
    <WizardFrame steps={STEPS} current={step === DONE_STEP ? STEPS.length + 1 : step} title='حساب صاحب إعاقة' intro='يمكنك تعديل كل اختيار لاحقاً من الإعدادات.'>
      <LookupsGate>
        {lookups => {
          const accommodations = lookups.accommodations.filter(a => a.key)
          const neededAcc = accommodations.filter(a => form.needTypes.includes(a.category))
          const otherAcc = accommodations.filter(a => !form.needTypes.includes(a.category))
          const chosen = [...neededAcc, ...otherAcc.filter(a => form.extraAcc.includes(a.key))]
          return (
            <div className='enter' key={step}>
              {step === 1 && <StepAccount form={form} set={set} cities={lookups.cities} />}
              {step === 2 && <StepNeeds form={form} set={set} onNeedsChange={onNeedsChange} preset={preset} neededAcc={neededAcc} />}
              {step === 3 && <StepWork form={form} set={set} neededAcc={neededAcc} otherAcc={otherAcc} />}
              {step === 4 && <StepOtp {...otp} />}
              {step === DONE_STEP && <StepDone rows={summary(chosen)} failedSaves={failedSaves} />}
            </div>
          )
        }}
      </LookupsGate>

      {error && <Alert tone='error' className='mt-6'>{error}</Alert>}

      <WizardNav
        step={step}
        busy={busy}
        onBack={() => (step === 1 ? onBackToRole() : back())}
        onNext={next}
        onJobs={() => navigate('/jobs')}
        onSettings={() => navigate('/settings')}
      />
    </WizardFrame>
  )
}
