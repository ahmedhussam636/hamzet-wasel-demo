import { ContactForm } from '@/components/landing/contact-form'
import { HeroSection } from '@/components/landing/hero-section'
import { useLandingStats } from '@/components/landing/hooks'
import { InterestForm } from '@/components/landing/interest-form'
import { LandingHeader } from '@/components/landing/landing-header'
import { NewsletterForm } from '@/components/landing/newsletter-form'

export default function Landing() {
  const stats = useLandingStats()

  return (
    <div className='min-h-screen bg-white text-[#172B2C]'>
      <LandingHeader />
      <main className='mx-auto grid max-w-[1120px] gap-12 px-4 py-12 sm:px-6'>
        <HeroSection stats={stats} />
        <div className='grid items-start gap-8 lg:grid-cols-2'>
          <InterestForm />
          <ContactForm />
        </div>
        <NewsletterForm />
      </main>
    </div>
  )
}
