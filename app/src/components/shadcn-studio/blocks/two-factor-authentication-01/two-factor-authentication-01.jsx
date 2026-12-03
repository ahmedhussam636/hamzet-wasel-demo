import { Link, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import Logo from '@/components/shadcn-studio/logo'
import TwoFactorAuthenticationForm from '@/components/shadcn-studio/blocks/two-factor-authentication-01/two-factor-authentication-form'

const linkClass = 'font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'

const TwoFactorAuthentication = () => {
  // The pending token only lives in router state: a reload or a shared link starts over at /login
  const { state } = useLocation()
  const pendingToken = typeof state?.pendingToken === 'string' ? state.pendingToken : ''

  return (
    <div className='flex min-h-screen flex-col bg-white'>
      <header className='flex items-center justify-between gap-4 border-b border-[#172B2C]/10 px-4 py-3 sm:px-8'>
        <Logo />
        <Link to='/login' className={`inline-flex min-h-10 items-center gap-1 text-[14px] ${linkClass}`}>
          <ChevronRight className='size-4' aria-hidden='true' />
          العودة إلى تسجيل الدخول
        </Link>
      </header>

      <main className='enter mx-auto w-full max-w-[460px] flex-1 px-4 pb-32 pt-12 sm:px-6 sm:pt-20'>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>أدخل رمز التحقق</h1>
        {pendingToken ? (
          <>
            <p className='mt-2 text-[16px] leading-[1.7] text-[#595959]'>
              أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة المرتبط بحسابك، أو الرمز الذي وصلك.
            </p>
            <div className='mt-8'>
              <TwoFactorAuthenticationForm pendingToken={pendingToken} remember={!!state?.remember} />
            </div>
          </>
        ) : (
          <p className='mt-2 text-[16px] leading-[1.7] text-[#595959]'>
            لم نجد عملية دخول قيد التحقق.{' '}
            <Link to='/login' className={linkClass}>عد إلى صفحة تسجيل الدخول</Link>
            {' '}وأدخل بريدك وكلمة المرور أولاً.
          </p>
        )}
      </main>
    </div>
  )
}

export default TwoFactorAuthentication
