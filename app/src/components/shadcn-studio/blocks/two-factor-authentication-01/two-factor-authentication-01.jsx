import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

import Logo from '@/components/shadcn-studio/logo'
import TwoFactorAuthenticationForm from '@/components/shadcn-studio/blocks/two-factor-authentication-01/two-factor-authentication-form'
import { useStore } from '@/lib/store'

const TwoFactorAuthentication = () => {
  const { db } = useStore()
  const user = db.users.find(u => u.user_id === sessionStorage.getItem('hw-pending'))

  return (
    <div className='flex min-h-screen flex-col bg-white'>
      <header className='flex items-center justify-between gap-4 border-b border-[#172B2C]/10 px-4 py-3 sm:px-8'>
        <Logo />
        <Link
          to='/login'
          className='inline-flex min-h-10 items-center gap-1 text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'
        >
          <ChevronRight className='size-4' aria-hidden='true' />
          العودة إلى تسجيل الدخول
        </Link>
      </header>

      <main className='enter mx-auto w-full max-w-[460px] flex-1 px-4 pb-32 pt-12 sm:px-6 sm:pt-20'>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>أدخل رمز التحقق</h1>
        <p className='mt-2 text-[16px] leading-[1.7] text-[#595959]'>
          {user ? (
            <>
              أرسلنا رمزاً من 6 أرقام إلى بريدك الإلكتروني{' '}
              <bdi dir='ltr' className='font-medium text-[#172B2C]'>{user.email}</bdi>
              ، ويمكنك أيضاً استخدام الرمز من تطبيق المصادقة.
            </>
          ) : (
            'لم نجد عملية دخول قيد التحقق. عد إلى صفحة تسجيل الدخول وأدخل بريدك وكلمة المرور أولاً.'
          )}
        </p>

        <div className='mt-8'>
          <TwoFactorAuthenticationForm />
        </div>
      </main>
    </div>
  )
}

export default TwoFactorAuthentication
