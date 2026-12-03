import { useEffect, useState } from 'react'
import { auth, volunteer } from '@/lib/api/endpoints'
import { toUploadFile } from '@/lib/api/files'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { useAction } from '@/lib/async'
import { useStore } from '@/lib/store'
import { buildRegisterBody, SOCIALS, toAuthResponse } from './utils'

const RESEND_SECONDS = 60

function useCountdown() {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (sec <= 0) return undefined
    const t = setInterval(() => setSec(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [sec])
  return [sec, setSec]
}

// Pre-account OTP (POST /auth/onboarding/otp/send + verify) that yields a verification_token
export function useOnboardingOtp(onError) {
  const { run, isPending } = useAction()
  const [channel, setChannelState] = useState('phone')
  const [sentTo, setSentTo] = useState('')
  const [code, setCode] = useState('')
  const [verified, setVerified] = useState(null) // { target, token }
  const [resendSec, setResendSec] = useCountdown()

  const setChannel = ch => { setChannelState(ch); setSentTo(''); setCode('') }

  const send = async target => {
    if (isPending('otp-send') || resendSec > 0) return false
    const res = await run('otp-send', () => auth.onboardingOtpSend(channel, target), { success: 'تم إرسال رمز التحقق', onError })
    if (res.ok) { setSentTo(target); setCode(''); setResendSec(RESEND_SECONDS) }
    return res.ok
  }

  const verify = async target => {
    if (verified?.target === target) return true
    const res = await run('otp-verify', () => auth.onboardingOtpVerify(target, code.trim()), { onError })
    if (!res.ok) return false
    const token = pick(res.data, 'verification_token', 'verificationToken')
    if (!token) { onError('لم يؤكد الخادم رمز التحقق. أعد المحاولة'); return false }
    setVerified({ target, token })
    return true
  }

  return {
    channel, setChannel, sentTo, code, setCode, resendSec, verified, send, verify,
    sending: isPending('otp-send'), verifying: isPending('otp-verify'),
  }
}

// Verification uploads after sign-in. The evidence endpoint refuses (422) until both the
// e-mail and the phone are verified, so the photos wait in memory until the e-mail is confirmed.
const EVIDENCE = [
  { key: 'national_id_front', field: 'idFront', name: 'id-front.jpg', label: 'صورة الوجه الأمامي للبطاقة' },
  { key: 'national_id_back', field: 'idBack', name: 'id-back.jpg', label: 'صورة الوجه الخلفي للبطاقة' },
  { key: 'face_photo', field: 'selfie', name: 'selfie.jpg', label: 'صورة الوجه' },
]
const SOCIAL_JOB = { key: 'social_links', label: 'روابط التواصل الاجتماعي' }

function uploadJob(job, form) {
  if (job.key === SOCIAL_JOB.key) {
    return volunteer.socialLinks(SOCIALS.filter(s => form[s.key].trim()).map(s => ({ platform: s.key, url: form[s.key].trim() })))
  }
  return volunteer.uploadEvidence(job.key, toUploadFile(form[job.field], job.name))
}

// Runs the jobs one at a time; returns the ones that failed with the server's reason
async function runUploads(jobs, form) {
  const failed = []
  for (const job of jobs) {
    try { await uploadJob(job, form) } catch (err) { failed.push({ ...job, message: errorMessage(err) }) }
  }
  return failed
}

// Done screen state: pending evidence, e-mail verification, retries
export function useVerificationUploads(form, initial) {
  const { patchMe } = useStore()
  const { run, isPending } = useAction()
  const [emailVerified, setEmailVerified] = useState(initial.emailVerified)
  const [pending, setPending] = useState(initial.pending) // jobs not uploaded yet
  const [codeSent, setCodeSent] = useState(false)
  const [resendSec, setResendSec] = useCountdown()

  const upload = async () => {
    const res = await run('upload', () => runUploads(pending, form), { silent: true })
    if (res.ok) setPending(res.data)
  }

  const sendCode = async () => {
    if (resendSec > 0) return
    const res = await run('email-send', () => auth.emailSendCode(), { success: 'أرسلنا رمز التحقق إلى بريدك الإلكتروني' })
    if (res.ok) { setCodeSent(true); setResendSec(RESEND_SECONDS) }
  }

  const verifyCode = async code => {
    const res = await run('email-verify', () => auth.emailVerify(code.trim()), { success: 'تم تأكيد بريدك الإلكتروني' })
    if (!res.ok) return
    setEmailVerified(true)
    patchMe({ email_verified: true })
    const left = await runUploads(pending, form)
    setPending(left)
  }

  return {
    emailVerified, pending, codeSent, resendSec, sendCode, verifyCode, upload,
    sending: isPending('email-send'), verifying: isPending('email-verify'), uploading: isPending('upload'),
  }
}

// Volunteer sign-up: register (session at once when the phone OTP token is valid, otherwise a
// registration ticket confirmed with a code), then sign in and upload verification evidence.
export function useVolunteerRegistration({ signInApi, onError }) {
  const { run, isPending } = useAction()
  const [ticket, setTicket] = useState(null) // { id, phone }
  const [done, setDone] = useState(null) // { emailVerified, pending }
  const [resendSec, setResendSec] = useCountdown()

  const finish = async (authResponse, form) => {
    await signInApi(authResponse, { remember: true })
    const emailVerified = !!pick(authResponse, 'emailVerified', 'email_verified')
    const evidence = EVIDENCE.map(e => ({ ...e }))
    // Social links do not need the e-mail; the photos do
    const pending = await runUploads(emailVerified ? [SOCIAL_JOB, ...evidence] : [SOCIAL_JOB], form)
    setDone({ emailVerified, pending: emailVerified ? pending : [...pending, ...evidence] })
  }

  const submit = form => run('register', async () => {
    const res = await auth.registerVolunteer(buildRegisterBody(form, form.otpToken))
    const session = toAuthResponse(res)
    if (session) return finish(session, form)
    const id = pick(res, 'registration_ticket', 'registrationTicket')
    if (!id) throw new Error('لم يُرجع الخادم تذكرة التحقق. حاول مرة أخرى')
    setTicket({ id, phone: pick(res, 'phone') || form.phone })
    setResendSec(RESEND_SECONDS)
    return null
  }, { onError })

  const complete = (form, code) => run('complete', async () => {
    const res = await auth.registerComplete(ticket.id, code.trim())
    const session = toAuthResponse(res)
    if (!session) throw new Error('استجابة تأكيد الحساب غير مكتملة. حاول مرة أخرى')
    return finish(session, form)
  }, { onError })

  const resend = async () => {
    if (!ticket || resendSec > 0 || isPending('resend')) return
    const res = await run('resend', () => auth.registerResend(ticket.id), { success: 'تمت إعادة إرسال رمز التحقق', onError })
    if (res.ok) setResendSec(RESEND_SECONDS)
  }

  return {
    ticket, done, resendSec, submit, complete, resend,
    busy: isPending('register') || isPending('complete'), resending: isPending('resend'),
  }
}
