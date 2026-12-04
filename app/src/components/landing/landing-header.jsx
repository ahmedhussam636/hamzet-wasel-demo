import { Link } from 'react-router-dom'
import { Contrast, Minus, Plus } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { useA11y } from '@/lib/accessibility'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '#interest', label: 'سجّل اهتمامك' },
  { href: '#contact', label: 'تواصل معنا' },
]

// The app runs on HashRouter, so a bare #anchor would change the route: scroll and move focus by hand
function goToSection(e) {
  const target = document.getElementById(e.currentTarget.getAttribute('href').slice(1))
  if (!target) return
  e.preventDefault()
  const reduce = document.documentElement.classList.contains('rm') || matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}


export function LandingHeader() {
  return (
    <header className='sticky top-0 z-20 border-b border-[#172B2C]/10 bg-white'>
      <div className='mx-auto flex h-[4.25rem] max-w-[1200px] items-center gap-3 px-4 sm:gap-6 sm:px-6'>
        <Link to='/welcome' aria-label='همزة وصل، الصفحة الرئيسية' className='shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'>
          <Logo />
        </Link>

        <nav aria-label='أقسام الصفحة' className='max-lg:hidden'>
          <ul className='flex items-center gap-1'>
            {NAV.map(n => (
              <li key={n.href}>
                <a href={n.href} onClick={goToSection} className='inline-flex min-h-10 items-center rounded-lg px-3 text-[15px] text-[#595959] transition-colors hover:text-[#172B2C] hover:underline hover:underline-offset-8'>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className='ms-auto flex items-center gap-2 sm:gap-3'>
          <span aria-hidden='true' className='h-7 w-px bg-[#172B2C]/12 max-sm:hidden' />
          <Link to='/login' className='inline-flex min-h-11 items-center rounded-xl px-3 text-[15px] font-medium text-[#174B4E] hover:bg-[#E3EFEF] max-sm:hidden'>
            تسجيل الدخول
          </Link>
          <Link to='/register' className='inline-flex min-h-11 items-center rounded-xl bg-[#174B4E] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#237272] max-[460px]:hidden'>
            إنشاء حساب
          </Link>
        </div>
      </div>
    </header>
  )
}
