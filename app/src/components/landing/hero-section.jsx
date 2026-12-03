import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { LandingStats } from './landing-stats'

export function HeroSection({ stats }) {
  return (
    <section aria-labelledby='hero-title' className='grid gap-6 rounded-3xl bg-[#FAF6F2] p-8 sm:p-12'>
      <h1 id='hero-title' className='max-w-[18ch] text-[32px] font-semibold leading-[1.3] text-[#172B2C] sm:text-[44px]'>
        همزة وصل بين أصحاب الإعاقة والفرص الحقيقية
      </h1>
      <p className='max-w-[58ch] text-[17px] leading-[1.75] text-[#595959]'>
        وظائف مهيأة، متطوعون موثقون، جمعيات ومتاجر، وأدوات تواصل وإتاحة في منصة واحدة
      </p>
      <div className='flex flex-wrap gap-3'>
        <Link to='/register' className='inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#174B4E] px-6 text-[16px] font-medium text-white transition-colors hover:bg-[#237272]'>
          إنشاء حساب
          <ArrowLeft className='size-4' aria-hidden='true' />
        </Link>
        <Link to='/login' className='inline-flex min-h-12 items-center rounded-xl border border-[#172B2C]/20 bg-white px-6 text-[16px] font-medium text-[#172B2C] transition-colors hover:bg-[#F5E8DF4D]'>
          تسجيل الدخول
        </Link>
      </div>

      <LandingStats state={stats} />
    </section>
  )
}
