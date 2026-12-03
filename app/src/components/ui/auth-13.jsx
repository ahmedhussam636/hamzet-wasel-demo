import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MotionConfig, motion } from 'motion/react'
import { GoogleSignInButton } from '@/components/auth/login/google-sign-in-button'
import { LoginForm } from '@/components/auth/login/login-form'
import { LoginHero, LoginMobileHeader } from '@/components/auth/login/login-hero'
import { containerVariants, itemVariants, linkClass } from '@/components/auth/login/styles'
import { useCompleteSignIn } from '@/components/auth/use-complete-sign-in'

export default function Auth13() {
  const completeSignIn = useCompleteSignIn()
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const onResponse = response => completeSignIn(response, { remember })

  return (
    <MotionConfig>
      <div className='flex min-h-screen w-full flex-col bg-white font-sans text-[#172B2C] antialiased selection:bg-primary/15 selection:text-primary lg:flex-row'>
        <LoginHero />
        <LoginMobileHeader />

        <div className='flex w-full flex-col items-center justify-center px-4 pb-28 pt-10 sm:px-12 sm:py-12 lg:w-1/2'>
          <motion.div variants={containerVariants} initial='hidden' animate='visible' className='w-full max-w-[420px]'>
            <motion.div variants={itemVariants} className='mb-8'>
              <h1 className='text-[32px] font-semibold leading-[1.25] text-[#172B2C] sm:text-[40px]'>الدخول إلى همزة وصل</h1>
              <p className='mt-3 text-[16px] leading-[1.7] text-[#595959] text-balance'>الوظائف المهيأة والمتطوعون الموثقون في حساب واحد</p>
            </motion.div>

            <LoginForm
              submitting={submitting}
              setSubmitting={setSubmitting}
              error={error}
              setError={setError}
              remember={remember}
              setRemember={setRemember}
              onResponse={onResponse}
            />

            <motion.div variants={itemVariants} className='mt-3'>
              <GoogleSignInButton disabled={submitting} onBusy={setSubmitting} onError={setError} onResponse={onResponse} />
            </motion.div>

            <motion.div variants={itemVariants} className='mt-8 flex flex-wrap items-center justify-between gap-3 text-[15px] text-[#595959]'>
              <p>
                ليس لديك حساب بعد؟{' '}
                <Link to='/register' className={`font-semibold ${linkClass}`}>إنشاء حساب</Link>
              </p>
              <Link to='/welcome' className={linkClass}>تعرّف على المنصة</Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  )
}
