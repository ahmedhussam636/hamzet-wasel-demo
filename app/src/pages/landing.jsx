import { ContactForm } from '@/components/landing/contact-form'
import { HeroSection } from '@/components/landing/hero-section'
import { useLandingStats } from '@/components/landing/hooks'
import { InterestForm } from '@/components/landing/interest-form'
import { LandingHeader } from '@/components/landing/landing-header'
import { WaitlistSection } from '@/components/landing/waitlist-section'

export default function Landing() {
  const stats = useLandingStats()

  return (
    <div className='min-h-screen bg-white text-[#172B2C]'>
      <LandingHeader />
      <main>
        <HeroSection stats={stats} />
        <div className='mx-auto grid max-w-[1120px] gap-12 px-4 py-16 sm:px-6 [&>[id]]:scroll-mt-24'>
          <div id='interest'><InterestForm /></div>
          <div id='contact'><ContactForm /></div>
          <div id='waitlist'><WaitlistSection members={stats.data?.find(s => s.key === 'disabledUsers')?.value} /></div>
        </div>
      </main>
    </div>
  )
}
