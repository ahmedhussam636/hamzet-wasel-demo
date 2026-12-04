import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, Building2, ChevronLeft, HandHelping, Store, User } from 'lucide-react'
import { OnboardingFrame } from '@/components/onboarding-widgets'
import AssociationOnboarding from '@/pages/onboarding-association'
import CompanyOnboarding from '@/pages/onboarding-company'
import DisabledUserOnboarding from '@/pages/onboarding-disabled'
import VolunteerOnboarding from '@/pages/onboarding-volunteer'
import ApiRegisterFlow from '@/pages/onboarding-api-register'

const PUBLIC_ROLES = [
  { id: 'disabled_user', label: 'صاحب إعاقة', desc: 'ابحث عن وظائف مهيأة لاحتياجك، واطلب مساعدة من متطوعين موثقين', steps: 5, icon: User },
  { id: 'volunteer', label: 'متطوع', desc: 'ساعد أصحاب الإعاقة عن بعد أو ميدانياً بعد التحقق من هويتك', steps: 9, icon: HandHelping },
  { id: 'company', label: 'شركة', desc: 'انشر وظائفك مع تسهيلات الإتاحة المتوفرة فيها، واستقبل الطلبات', steps: 6, icon: Briefcase },
  { id: 'association', label: 'جمعية', desc: 'أضف جمعيتك إلى دليل الجمعيات بعد اعتماد مستند الإشهار', steps: 5, icon: Building2 },
  { id: 'shop', label: 'متجر', desc: 'اعرض منتجاتك وأدواتك المساعدة وتواصل مع العملاء مباشرة', steps: 2, icon: Store },
]

const FLOWS = {
  disabled_user: DisabledUserOnboarding,
  volunteer: VolunteerOnboarding,
  company: CompanyOnboarding,
  association: AssociationOnboarding,
}

function RoleRail() {
  return (
    <div>
      <h2 className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>حساب جديد</h2>
      <p className='mt-2 text-[14px] leading-[1.7] text-[#595959]'>
        همزة وصل تربط أصحاب الإعاقة في مصر بوظائف مهيأة لاحتياجاتهم، وبمتطوعين موثقين يساعدونهم في المهام اليومية.
      </p>
      <p className='mt-4 text-[14px] leading-[1.7] text-[#595959]'>
        تنضم الشركات والجمعيات والمتاجر بعد مراجعة مستنداتها من فريق المنصة.
      </p>
      <p className='mt-8 border-t border-[#172B2C]/10 pt-6 text-[14px] leading-[1.7] text-[#172B2C]'>
        يمكنك تكبير الخط أو تشغيل قارئ الشاشة في أي وقت من زر «الإتاحة» أسفل الصفحة.
      </p>
    </div>
  )
}

export default function Register() {
  const [params] = useSearchParams()
  // ?role= from the landing page opens that role's flow directly; anything else shows the picker
  const [activeFlow, setActiveFlow] = useState(() => {
    const r = params.get('role')
    return FLOWS[r] || r === 'shop' ? r : null
  })

  if (activeFlow === 'shop') {
    return <ApiRegisterFlow role='shop' onBackToRole={() => setActiveFlow(null)} />
  }
  const Flow = activeFlow && FLOWS[activeFlow]
  if (Flow) return <Flow onBackToRole={() => setActiveFlow(null)} />

  return (
    <OnboardingFrame rail={<RoleRail />}>
      <div className='enter'>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>كيف ستستخدم همزة وصل؟</h1>
        <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>اختر نوع حسابك، ولكل نوع خطوات تسجيل خاصة به.</p>

        <ul className='mt-8 grid gap-3'>
          {PUBLIC_ROLES.map(r => {
            const Icon = r.icon
            return (
              <li key={r.id}>
                <button
                  type='button'
                  onClick={() => setActiveFlow(r.id)}
                  className='group flex min-h-[88px] w-full items-center gap-4 rounded-2xl border border-[#172B2C]/14 bg-white p-4 text-start transition-colors hover:border-[#174B4E]/50 hover:bg-[#F4F9F9] sm:p-5'
                >
                  <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
                    <Icon className='size-5' aria-hidden='true' />
                  </span>
                  <span className='min-w-0 flex-1'>
                    <span className='block text-[17px] font-semibold text-[#172B2C]'>{r.label}</span>
                    <span className='mt-0.5 block text-[14px] leading-[1.6] text-[#595959]'>{r.desc}</span>
                  </span>
                  <span className='hidden shrink-0 text-[13px] tabular-nums text-[#595959] sm:block'>{r.steps} خطوات</span>
                  <ChevronLeft className='size-5 shrink-0 text-[#595959] transition-colors group-hover:text-[#174B4E]' aria-hidden='true' />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </OnboardingFrame>
  )
}
