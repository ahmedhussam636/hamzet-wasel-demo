import { Link } from 'react-router-dom'
import Logo from '@/components/shadcn-studio/logo'

export function LandingHeader() {
  return (
    <header className='sticky top-0 z-20 border-b border-[#172B2C]/12 bg-white/95 backdrop-blur-xs'>
      <div className='mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6'>
        <Logo />
        <div className='flex items-center gap-2'>
          <Link to='/login' className='inline-flex min-h-10 items-center rounded-lg border border-[#172B2C]/18 px-4 text-[14px] font-medium hover:bg-[#FAF6F2]'>
            تسجيل الدخول
          </Link>
          <Link to='/register' className='inline-flex min-h-10 items-center rounded-lg bg-[#174B4E] px-4 text-[14px] font-medium text-white hover:bg-[#237272]'>
            إنشاء حساب
          </Link>
        </div>
      </div>
    </header>
  )
}
