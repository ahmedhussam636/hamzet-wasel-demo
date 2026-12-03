import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/kit'
import { WizardFrame } from '@/components/onboarding-widgets'
import { AccountStep } from '@/components/onboarding/org/AccountStep'
import { DoneStep } from '@/components/onboarding/org/DoneStep'
import { OtpStep } from '@/components/onboarding/org/OtpStep'
import { WizardNav } from '@/components/onboarding/org/WizardNav'
import { useOrgWizard } from '@/components/onboarding/org/useOrgWizard'
import { CompanyIdentityStep } from '@/components/onboarding/company/CompanyIdentityStep'
import { CompanyProfileStep } from '@/components/onboarding/company/CompanyProfileStep'
import { CompanyVerificationStep } from '@/components/onboarding/company/CompanyVerificationStep'
import {
  DONE_STEP, EMPTY_FILES, EMPTY_PROFILE, OTP_STEP, SERVER_KEYS, STEPS,
  registerBody, stepOfErrors, uploadTasks, validateStep,
} from '@/components/onboarding/company/constants'
import { auth } from '@/lib/api/endpoints'

// Company sign-up: POST /auth/register/company → phone OTP → logo, cover and documents → submit for review
export default function CompanyOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const w = useOrgWizard({
    formSteps: 4,
    emptyProfile: EMPTY_PROFILE,
    emptyFiles: EMPTY_FILES,
    validateStep,
    stepOfErrors,
    register: auth.registerCompany,
    serverKeys: SERVER_KEYS,
    buildBody: registerBody,
    buildTasks: uploadTasks,
  })
  const { step, errors, files, signup } = w
  const done = step === DONE_STEP
  const nextLabel = step === 4 ? 'إنشاء حساب الشركة' : step === OTP_STEP ? 'تأكيد وإنشاء الحساب' : 'متابعة'
  const busyLabel = step === OTP_STEP ? 'جارٍ التفعيل…' : 'جارٍ إرسال البيانات…'

  return (
    <WizardFrame steps={STEPS} current={step} title='حساب شركة'>
      <form onSubmit={w.onSubmit} noValidate>
        <div className='enter min-h-[290px]' key={step}>
          {step === 1 && (
            <AccountStep
              prefix='c'
              title='بيانات حساب الشركة'
              intro='أدخل بيانات التسجيل الرسمية الخاصة بالشركة.'
              nameLabel='اسم الشركة'
              namePlaceholder='نوران للبرمجيات'
              emailPlaceholder='hr@company.com'
              values={w.account}
              errors={errors}
              onChange={w.setAccountField}
            />
          )}
          {step === 2 && <CompanyProfileStep values={w.profile} errors={errors} onChange={w.setProfileField} />}
          {step === 3 && <CompanyIdentityStep files={files} errors={errors} onFile={w.setFile} onFileError={w.setFileError} />}
          {step === 4 && (
            <CompanyVerificationStep files={files} errors={errors} onFile={w.setFile} onFileError={w.setFileError} agreedTerms={w.agreedTerms} onAgree={w.setAgreed} />
          )}
          {step === OTP_STEP && (
            <OtpStep prefix='c' phone={signup.sentPhone} code={w.code} onChange={w.setCode} onResend={signup.resend} resending={signup.resending} onEdit={w.editAccount} disabled={signup.busy} />
          )}
          {done && (
            <DoneStep
              name={w.account.name.trim()}
              summary='يمكنك الآن استكمال إعدادات الحساب أو الانتقال للوحة الشركة.'
              approvalNote={<>حالة اعتماد الشركة الآن: <strong>قيد المراجعة</strong> من قِبل الإدارة، وسيُتاح نشر الوظائف فور الاعتماد.</>}
              finalize={w.finalize}
            />
          )}
        </div>

        {signup.error && <Alert tone='error' className='mt-4'>{signup.error}</Alert>}

        <WizardNav
          done={done}
          onBack={() => w.back(onBackToRole)}
          nextLabel={nextLabel}
          busy={signup.busy}
          busyLabel={busyLabel}
          homeLabel='الانتقال إلى لوحة الشركة'
          onHome={() => navigate('/company')}
          onSettings={() => navigate('/settings')}
          exitDisabled={w.finalize.status === 'working'}
        />
      </form>
    </WizardFrame>
  )
}
