import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/kit'
import { WizardFrame } from '@/components/onboarding-widgets'
import { AccountStep } from '@/components/onboarding/org/AccountStep'
import { DoneStep } from '@/components/onboarding/org/DoneStep'
import { OtpStep } from '@/components/onboarding/org/OtpStep'
import { WizardNav } from '@/components/onboarding/org/WizardNav'
import { useOrgWizard } from '@/components/onboarding/org/useOrgWizard'
import { AssociationProfileStep } from '@/components/onboarding/association/AssociationProfileStep'
import { AssociationVerificationStep } from '@/components/onboarding/association/AssociationVerificationStep'
import {
  DONE_STEP, EMPTY_FILES, EMPTY_PROFILE, OTP_STEP, SERVER_KEYS, STEPS,
  registerBody, stepOfErrors, uploadTasks, validateStep,
} from '@/components/onboarding/association/constants'
import { auth } from '@/lib/api/endpoints'

// Association sign-up: POST /auth/register/association → phone OTP → logo and license → submit for review
export default function AssociationOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const w = useOrgWizard({
    formSteps: 3,
    emptyProfile: EMPTY_PROFILE,
    emptyFiles: EMPTY_FILES,
    validateStep,
    stepOfErrors,
    register: auth.registerAssociation,
    serverKeys: SERVER_KEYS,
    buildBody: registerBody,
    buildTasks: uploadTasks,
  })
  const { step, errors, files, signup } = w
  const done = step === DONE_STEP
  const nextLabel = step === 3 ? 'إنشاء حساب الجمعية' : step === OTP_STEP ? 'تأكيد وإنشاء الحساب' : 'متابعة'
  const busyLabel = step === OTP_STEP ? 'جارٍ التفعيل…' : 'جارٍ إرسال البيانات…'

  return (
    <WizardFrame steps={STEPS} current={step} title='حساب جمعية'>
      <form onSubmit={w.onSubmit} noValidate>
        <div className='enter min-h-[280px]' key={step}>
          {step === 1 && (
            <AccountStep
              prefix='a'
              title='بيانات حساب الجمعية'
              intro='أدخل بيانات التسجيل الرسمية الخاصة بالجمعية.'
              nameLabel='اسم الجمعية'
              namePlaceholder='جمعية النور للتأهيل والدعم'
              emailPlaceholder='info@association.org'
              values={w.account}
              errors={errors}
              onChange={w.setAccountField}
            />
          )}
          {step === 2 && <AssociationProfileStep values={w.profile} errors={errors} onChange={w.setProfileField} />}
          {step === 3 && (
            <AssociationVerificationStep files={files} errors={errors} onFile={w.setFile} onFileError={w.setFileError} agreedTerms={w.agreedTerms} onAgree={w.setAgreed} />
          )}
          {step === OTP_STEP && (
            <OtpStep prefix='a' phone={signup.sentPhone} code={w.code} onChange={w.setCode} onResend={signup.resend} resending={signup.resending} onEdit={w.editAccount} disabled={signup.busy} />
          )}
          {done && (
            <DoneStep
              name={w.account.name.trim()}
              summary='يمكنك الآن استكمال إعدادات الحساب أو الانتقال للوحة الجمعية.'
              approvalNote={<>حالة اعتماد الجمعية الآن: <strong>قيد المراجعة</strong> من قِبل الإدارة، وستظهر خدماتكم في الدليل فور الاعتماد.</>}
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
          homeLabel='الانتقال إلى لوحة الجمعية'
          onHome={() => navigate('/association')}
          onSettings={() => navigate('/settings')}
          exitDisabled={w.finalize.status === 'working'}
        />
      </form>
    </WizardFrame>
  )
}
