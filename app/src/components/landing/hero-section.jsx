import { Link } from 'react-router-dom'
import { LandingStats } from './landing-stats'

// Each visitor picks the door that matches them; the sign-up flow opens on that role.
const DOORS = [
  { role: 'disabled_user', title: 'صاحب إعاقة', desc: 'وظائف مهيأة لاحتياجك، ومتطوعون موثقون يساعدونك في المهام اليومية' },
  { role: 'volunteer', title: 'متطوع', desc: 'ساعد عن بعد أو ميدانياً بعد التحقق من هويتك' },
  { role: 'company', title: 'شركة', desc: 'انشر وظائفك مع تسهيلات الإتاحة المتوفرة فيها' },
]

export function HeroSection({ stats }) {
  return (
    <section aria-labelledby='hero-title' className='bg-brand-solid text-white'>
      <div className='mx-auto grid max-w-[1200px] gap-12 px-4 pt-14 pb-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-20 lg:pt-24'>
        <div>
          <h1 id='hero-title' className='max-w-[14ch] text-white text-[38px] leading-[1.3] font-bold text-balance sm:text-[52px] lg:text-[60px]'>
            همزة وصل بين أصحاب الإعاقة والفرص الحقيقية
          </h1>
          <p className='mt-6 max-w-[46ch] text-[18px] leading-[1.8] text-[#E3EFEF]'>
            وظائف مهيأة، ومتطوعون موثقون، وجمعيات ومتاجر، وأدوات تواصل وإتاحة في منصة واحدة.
          </p>
        </div>

        <nav aria-labelledby='doors-title'>
          <h2 id='doors-title' className='text-[17px] font-semibold text-white'>أنشئ حسابك حسب دورك</h2>
          <ul className='mt-3 border-t border-white/20'>
            {DOORS.map(d => (
              <li key={d.role} className='border-b border-white/20'>
                <Link
                  to={`/register?role=${d.role}`}
                  className='group relative block py-4 ps-5 pe-2 transition-colors hover:bg-surface/[0.06] focus-visible:bg-surface/[0.08] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-white/70'
                >
                  <span aria-hidden='true' className='absolute inset-y-3 start-0 w-1 rounded-full bg-copper-solid opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' />
                  <span className='block text-[19px] font-semibold group-hover:underline group-hover:underline-offset-8'>{d.title}</span>
                  <span className='mt-1 block text-[15px] leading-[1.7] text-[#E3EFEF]/90'>{d.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className='mt-4 text-[15px] text-[#E3EFEF]'>
            جمعية أو متجر؟ <Link to='/register' className='font-medium text-white underline underline-offset-4'>اختر نوع حسابك</Link>
            <span className='mx-2 text-white/40' aria-hidden='true'>|</span>
            لديك حساب؟ <Link to='/login' className='font-medium text-white underline underline-offset-4'>تسجيل الدخول</Link>
          </p>
        </nav>
      </div>

      <div className='mx-auto max-w-[1200px] px-4 pb-10 sm:px-6'>
        <LandingStats state={stats} />
      </div>
    </section>
  )
}
