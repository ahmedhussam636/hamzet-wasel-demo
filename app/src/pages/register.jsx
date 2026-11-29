import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, Building2, ChevronLeft, HandHelping, User } from 'lucide-react'
import { Alert, cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import Logo from '@/components/shadcn-studio/logo'
import AssociationOnboarding from '@/pages/onboarding-association'
import CompanyOnboarding from '@/pages/onboarding-company'
import DisabledUserOnboarding from '@/pages/onboarding-disabled'
import VolunteerOnboarding from '@/pages/onboarding-volunteer'
import { cn } from '@/lib/utils'

const PUBLIC_ROLES = [
  { id: 'disabled_user', label: 'صاحب إعاقة', desc: 'واجهة تتكيف مع احتياجك، وظائف دامجة، وطلبات مساعدة', icon: User },
  { id: 'volunteer', label: 'متطوع', desc: 'مسار متكامل (9 خطوات): الموقع الجغرافي، التحقق، الهوية، والمقابلة', icon: HandHelping },
  { id: 'company', label: 'شركة', desc: 'مسار الشركات (5 خطوات): ملف الشركة، الهوية البصرية، ومستندات التحقق', icon: Briefcase },
  { id: 'association', label: 'جمعية', desc: 'مسار الجمعيات (4 خطوات): ملف الجمعية، مستند الإشهار، والاعتماد في الدليل', icon: Building2 },
]

export default function Register() {
  const [activeFlow, setActiveFlow] = useState(null)
  const [role, setRole] = useState('')
  const [error, setError] = useState('')

  const startRoleFlow = () => {
    setError('')
    if (!role) return setError('اختر نوع الحساب للمتابعة')
    setActiveFlow(role)
  }

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-white px-4 py-8 sm:px-6'>
      <div className='w-full max-w-[700px]'>
        <div className='mb-6 flex items-center justify-between'>
          <Logo />
          <Link to='/login' className='text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'>
            لديك حساب؟ تسجيل الدخول
          </Link>
        </div>

        <div className={`${cardClass} p-6 sm:p-8`}>
          {activeFlow === 'disabled_user' && <DisabledUserOnboarding onBackToRole={() => setActiveFlow(null)} />}
          {activeFlow === 'volunteer' && <VolunteerOnboarding onBackToRole={() => setActiveFlow(null)} />}
          {activeFlow === 'company' && <CompanyOnboarding onBackToRole={() => setActiveFlow(null)} />}
          {activeFlow === 'association' && <AssociationOnboarding onBackToRole={() => setActiveFlow(null)} />}

          {activeFlow === null && (
            <div className='enter'>
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>اختر نوع الحساب</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>لكل دور مسار تسجيل وتهيئة مخصص يناسب احتياجاته على همزة وصل.</p>
                </div>

                <div className='grid gap-3.5 sm:grid-cols-2'>
                  {PUBLIC_ROLES.map(r => {
                    const Icon = r.icon
                    const selected = role === r.id
                    return (
                      <button
                        key={r.id}
                        type='button'
                        aria-pressed={selected}
                        onClick={() => { setRole(r.id); setError('') }}
                        className={cn(
                          'flex items-start gap-3.5 rounded-xl border p-4 text-start transition-colors',
                          selected
                            ? 'border-2 border-[#174B4E] bg-white shadow-xs'
                            : 'border-[#172B2C]/16 bg-white/75 hover:border-[#174B4E]/45 hover:bg-white',
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg border transition-colors',
                            selected ? 'border-[#174B4E]/20 bg-[#E3EFEF] text-[#174B4E]' : 'border-[#172B2C]/12 bg-[#F5E8DF4D] text-[#595959]',
                          )}
                        >
                          <Icon className='size-5' strokeWidth={1.7} />
                        </span>
                        <span className='min-w-0'>
                          <span className='block text-[15px] font-semibold text-[#172B2C]'>{r.label}</span>
                          <span className='mt-1 block text-[13px] leading-relaxed text-[#595959]'>{r.desc}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

              <div className='mt-8 flex justify-end border-t border-[#172B2C]/12 pt-5'>
                <Button type='button' onClick={startRoleFlow}>
                  متابعة
                  <ChevronLeft className='size-4' />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
