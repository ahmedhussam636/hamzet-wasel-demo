import Logo from '@/components/shadcn-studio/logo'
import { safeUrl } from '@/lib/api/client'

const HERO_IMAGE = safeUrl(import.meta.env.VITE_AUTH_HERO_IMAGE_URL || 'https://assets.watermelon.sh/auth-13.avif')

// Photo panel on wide screens
export function LoginHero() {
  return (
    <div className='relative hidden w-full flex-col p-4 lg:flex lg:min-h-screen lg:w-1/2'>
      <div className='relative h-full w-full overflow-hidden rounded-[24px] bg-warm'>
        {HERO_IMAGE && <img src={HERO_IMAGE} alt='' referrerPolicy='no-referrer' className='absolute inset-0 h-full w-full object-cover' />}
        <div className='absolute top-8 start-8 flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5'>
          <img src={`${import.meta.env.BASE_URL}logo-icon.png`} alt='' aria-hidden='true' className='h-8 w-auto object-contain' />
          <span className='text-[18px] font-semibold text-[#174B4E]'>همزة وصل</span>
        </div>
      </div>
    </div>
  )
}

// Small screens: the photo panel is hidden, so the logo sits above the form
export function LoginMobileHeader() {
  return (
    <header className='flex items-center border-b border-[#172B2C]/10 px-4 py-3 sm:px-8 lg:hidden'>
      <Logo />
    </header>
  )
}
