import { useState } from 'react'
import { normalizeEgyptPhone } from '@/lib/api/normalize'
import { useOrgFinalize, useOrgSignup } from './hooks'
import { hasErrors, toLatinDigits } from './utils'

const EMPTY_ACCOUNT = { name: '', email: '', phone: '', password: '', confirmPassword: '' }

// State machine shared by the company and association wizards:
// form steps 1..formSteps → POST register → OTP step → done (uploads + submit for review).
export function useOrgWizard({ formSteps, emptyProfile, emptyFiles, validateStep, stepOfErrors, register, serverKeys, buildBody, buildTasks }) {
  const otpStep = formSteps + 1
  const doneStep = formSteps + 2
  const [step, setStep] = useState(1)
  const [account, setAccount] = useState(EMPTY_ACCOUNT)
  const [profile, setProfile] = useState(emptyProfile)
  const [files, setFiles] = useState(emptyFiles)
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [errors, setErrors] = useState({})
  const [code, setCode] = useState('')
  const signup = useOrgSignup({ register, serverKeys })
  const finalize = useOrgFinalize()

  const clearError = key => {
    setErrors(e => (e[key] ? { ...e, [key]: '' } : e))
    signup.setError('')
  }
  const setAccountField = (key, value) => { setAccount(a => ({ ...a, [key]: value })); clearError(key) }
  const setProfileField = (key, value) => { setProfile(p => ({ ...p, [key]: value })); clearError(key) }
  const setFile = (key, value) => { setFiles(f => ({ ...f, [key]: value })); clearError(key) }
  const setFileError = (key, message) => setErrors(e => ({ ...e, [key]: message }))
  const setAgreed = v => { setAgreedTerms(v); clearError('terms') }

  const finish = () => {
    setStep(doneStep)
    finalize.run(buildTasks(files))
  }

  const submitRegistration = async () => {
    const data = { account, profile, files, agreedTerms }
    for (let s = 1; s <= formSteps; s++) {
      const errs = validateStep(s, data)
      if (hasErrors(errs)) { setErrors(errs); setStep(s); return }
    }
    setErrors({})
    const res = await signup.submit(buildBody(data), normalizeEgyptPhone(account.phone))
    if (!res) return
    // The password is only needed for this one request
    if (res.outcome) setAccount(a => ({ ...a, password: '', confirmPassword: '' }))
    if (res.outcome === 'otp') { setCode(''); setStep(otpStep) }
    else if (res.outcome === 'signed-in') finish()
    else if (hasErrors(res.fieldErrs)) { setErrors(res.fieldErrs); setStep(stepOfErrors(res.fieldErrs)) }
  }

  const onSubmit = async e => {
    e.preventDefault()
    if (signup.busy || step === doneStep) return
    if (step < formSteps) {
      const errs = validateStep(step, { account, profile, files, agreedTerms })
      if (hasErrors(errs)) return setErrors(errs)
      setErrors({})
      return setStep(step + 1)
    }
    if (step === formSteps) return submitRegistration()
    const otp = toLatinDigits(code)
    if (otp.length < 4) return signup.setError('أدخل رمز التحقق المرسل إلى هاتفك')
    if (await signup.verify(otp)) finish()
  }

  const back = onBackToRole => {
    signup.setError('')
    if (step === 1) onBackToRole?.()
    else setStep(step === otpStep ? formSteps : step - 1)
  }

  return {
    step, otpStep, doneStep, account, profile, files, agreedTerms, errors, code, setCode, signup, finalize,
    setAccountField, setProfileField, setFile, setFileError, setAgreed, onSubmit, back, editAccount: () => { signup.setError(''); setStep(1) },
  }
}
