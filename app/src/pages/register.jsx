import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { CITIES, DAYS, EMPLOYMENT_TYPES, NEED_TYPES, SKILLS, VOLUNTEER_MODES, WORK_ARRANGEMENTS } from '@/lib/data'
import { resolvePreset, useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, Stepper, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import Logo from '@/components/shadcn-studio/logo'

const PUBLIC_ROLES = [
  { id: 'disabled_user', label: 'صاحب إعاقة', desc: 'واجهة تتكيف مع احتياجك، وظائف دامجة، وطلبات مساعدة' },
  { id: 'volunteer', label: 'متطوع', desc: 'تصفح طلبات المساعدة وتقديم عروض بعد المراجعة' },
  { id: 'association', label: 'جمعية', desc: 'عرض الخدمات والبرامج والفعاليات بعد الاعتماد' },
  { id: 'company', label: 'شركة', desc: 'نشر وظائف دامجة وإدارة طلبات التوظيف بعد الاعتماد' },
]

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

export default function Register() {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { setNeeds, setManual } = useA11y()
  const { toast } = useToast()
  const [role, setRole] = useState('disabled_user')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState(CITIES[0])
  const [agreedTerms, setAgreedTerms] = useState(true)

  // Disabled user adaptive onboarding state
  const [needTypes, setNeedTypes] = useState([])
  const [consentNeeds, setConsentNeeds] = useState(false)
  const [manualMode, setManualMode] = useState(false)
  const [workArr, setWorkArr] = useState(['remote', 'hybrid'])
  const [empTypes, setEmpTypes] = useState(['full_time', 'part_time'])

  // Volunteer onboarding state
  const [vMode, setVMode] = useState('online_only')
  const [vSkills, setVSkills] = useState([1])
  const [vDays, setVDays] = useState(['السبت'])
  const [vHours, setVHours] = useState(4)

  // Org onboarding state
  const [orgName, setOrgName] = useState('')
  const [orgField, setOrgField] = useState('')
  const [error, setError] = useState('')

  const preview = resolvePreset(needTypes, {})

  const handleNeedsChange = next => {
    setNeedTypes(next)
    setNeeds(next) // live preview via Preset Resolver
  }

  const submit = e => {
    e.preventDefault()
    if (!name.trim() || !email.includes('@')) return setError('أدخل الاسم وبريداً إلكترونياً صحيحاً')
    if (!agreedTerms) return setError('يجب الموافقة على شروط الاستخدام أولاً')
    if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) return setError('هذا البريد مسجل بالفعل')
    if ((role === 'company' || role === 'association') && !orgName.trim()) return setError('أدخل اسم الجهة')

    const userId = registerUser({
      role,
      email,
      display_name: name,
      city,
      need_types: needTypes,
      consent_needs: consentNeeds,
      work_arrangements: workArr,
      employment_types: empTypes,
      volunteer: role === 'volunteer' ? { help_mode: vMode, service_area: city, skill_level: 'beginner', weekly_hours: vHours, skills: vSkills, days: vDays } : null,
      organization: (role === 'company' || role === 'association') ? { name: orgName.trim(), field: orgField.trim() || 'خدمات عامة', description: '' } : null,
    })

    if (role === 'disabled_user') {
      setNeeds(needTypes)
      if (manualMode) setManual({ fontSize: 16, highContrast: false })
    }
    signIn(userId)
    toast('تم إنشاء حسابك وتجهيز لوحتك بنجاح')
    const home = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association' }
    navigate(home[role])
  }

  return (
    <div className='min-h-screen bg-white px-4 py-10'>
      <div className='mx-auto max-w-2xl'>
        <div className='mb-6 flex items-center justify-between'>
          <Logo />
          <Link to='/login' className='text-[14px] text-primary underline underline-offset-4'>لديك حساب؟ تسجيل الدخول</Link>
        </div>

        <form onSubmit={submit} className={`${cardClass} grid gap-6 p-6 sm:p-8`} noValidate>
          <div>
            <h1 className='text-2xl font-medium'>إنشاء حساب جديد</h1>
            <p className='mt-1 text-[15px] text-muted-foreground'>اختر نوع حسابك لتجهيز لوحتك وصلاحياتك منذ أول دخول</p>
          </div>

          <fieldset className='grid gap-2'>
            <legend className='mb-2 text-[14px] font-medium'>نوع الحساب</legend>
            <div className='grid gap-3 sm:grid-cols-2'>
              {PUBLIC_ROLES.map(r => (
                <button
                  key={r.id} type='button' aria-pressed={role === r.id} onClick={() => setRole(r.id)}
                  className={`rounded-xl border p-3.5 text-start transition-colors ${role === r.id ? 'border-primary bg-mint/40' : 'border-line hover:bg-warm'}`}
                >
                  <span className='block text-[15px] font-medium'>{r.label}</span>
                  <span className='mt-0.5 block text-[13px] text-muted-foreground'>{r.desc}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className='grid gap-4 sm:grid-cols-3'>
            <div className='grid gap-1.5'>
              <label htmlFor='r-name' className='text-[14px] font-medium'>الاسم</label>
              <input id='r-name' value={name} onChange={e => setName(e.target.value)} className={fieldClass} />
            </div>
            <div className='grid gap-1.5'>
              <label htmlFor='r-email' className='text-[14px] font-medium'>البريد الإلكتروني</label>
              <input id='r-email' type='email' dir='ltr' value={email} onChange={e => setEmail(e.target.value)} className={`${fieldClass} text-end`} />
            </div>
            <div className='grid gap-1.5'>
              <label htmlFor='r-city' className='text-[14px] font-medium'>المدينة</label>
              <select id='r-city' value={city} onChange={e => setCity(e.target.value)} className={fieldClass}>
                {CITIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Role-specific Onboarding */}
          {role === 'disabled_user' && (
            <div className='grid gap-4 rounded-xl border border-line bg-warm p-5'>
              <div>
                <h2 className='text-[16px] font-medium'>تخصيص الواجهة (اختياري ومتعدد)</h2>
                <p className='text-[14px] text-muted-foreground'>نسأل عن الاحتياج لا التشخيص، ولا نطلب تقارير طبية. نوع الإعاقة يغير شكل الواجهة فقط ولا يقيّد أي صلاحية.</p>
              </div>
              <div className='flex flex-wrap gap-2'>
                {NEED_TYPES.map(n => (
                  <Chip key={n.name} pressed={needTypes.includes(n.name)} onClick={() => handleNeedsChange(toggle(needTypes, n.name))}>{n.label}</Chip>
                ))}
                <Chip pressed={manualMode} onClick={() => setManualMode(m => !m)}>أفضّل ضبط الإعدادات بنفسي</Chip>
              </div>

              {needTypes.length > 0 && (
                <div className='rounded-lg bg-white p-3 text-[14px]'>
                  <p className='font-medium text-primary'>معاينة Preset Resolver الفورية:</p>
                  <p className='mt-1 text-muted-foreground'>
                    حجم الخط: {preview.fontSize}px · تباين عالٍ: {preview.highContrast ? 'مفعّل' : 'عادي'} · أهداف لمس كبيرة: {preview.largeTargets ? 'مفعّلة' : 'قياسية'} · واجهة نصية/مرئية: {preview.captionsFirst ? 'مفعّلة' : 'قياسية'}
                  </p>
                </div>
              )}

              <div className='grid gap-3 sm:grid-cols-2'>
                <div>
                  <p className='mb-1.5 text-[13px] font-medium'>نظام العمل المفضل</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                      <Chip key={k} pressed={workArr.includes(k)} onClick={() => setWorkArr(toggle(workArr, k))}>{v}</Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className='mb-1.5 text-[13px] font-medium'>نوع الدوام</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                      <Chip key={k} pressed={empTypes.includes(k)} onClick={() => setEmpTypes(toggle(empTypes, k))}>{v}</Chip>
                    ))}
                  </div>
                </div>
              </div>

              <Checkbox
                id='reg-consent'
                checked={consentNeeds}
                onChange={setConsentNeeds}
                label={
                  <span>
                    <span className='inline-flex items-center gap-1 font-semibold text-[#174B4E]'><ShieldCheck className='size-4' /> موافقة منفصلة:</span>{' '}
                    أوافق على حفظ نوع احتياجي في حسابي لتحسين ترشيح الوظائف (إن لم توافق تبقى التخصيصات على جهازك فقط).
                  </span>
                }
              />
            </div>
          )}

          {role === 'volunteer' && (
            <div className='grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
              <h2 className='text-[16px] font-semibold text-[#172B2C]'>بيانات التطوع المبدئية</h2>
              <div className='flex flex-wrap gap-2'>
                {Object.entries(VOLUNTEER_MODES).map(([k, v]) => (
                  <Chip key={k} pressed={vMode === k} onClick={() => setVMode(k)}>{v}</Chip>
                ))}
              </div>
              <Stepper label='ساعات التطوع أسبوعياً' value={vHours} min={1} max={20} onChange={setVHours} format={v => `${v} س`} />
              <div>
                <p className='mb-2 text-[14px] font-medium'>المهارات</p>
                <div className='flex flex-wrap gap-2'>
                  {SKILLS.map(s => (
                    <Chip key={s.skill_id} pressed={vSkills.includes(s.skill_id)} onClick={() => setVSkills(toggle(vSkills, s.skill_id))}>{s.name}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className='mb-2 text-[14px] font-medium'>أيام التوفر</p>
                <div className='flex flex-wrap gap-2'>
                  {DAYS.map(d => (
                    <Chip key={d} pressed={vDays.includes(d)} onClick={() => setVDays(toggle(vDays, d))}>{d}</Chip>
                  ))}
                </div>
              </div>
              <Alert tone='info'>حسابك سيبدأ بحالة «قيد المراجعة» للمساعدة الميدانية حتى إتمام الاختبار التوعوي ومراجعة الإدارة.</Alert>
            </div>
          )}

          {(role === 'company' || role === 'association') && (
            <div className='grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
              <h2 className='text-[16px] font-semibold text-[#172B2C]'>بيانات {role === 'company' ? 'الشركة' : 'الجمعية'} لطلب الاعتماد</h2>
              <div className='grid gap-3 sm:grid-cols-2'>
                <div className='grid gap-1.5'>
                  <label htmlFor='org-n' className='text-[14px] font-medium'>اسم الجهة</label>
                  <input id='org-n' value={orgName} onChange={e => setOrgName(e.target.value)} className={fieldClass} />
                </div>
                <div className='grid gap-1.5'>
                  <label htmlFor='org-f' className='text-[14px] font-medium'>المجال</label>
                  <input id='org-f' value={orgField} onChange={e => setOrgField(e.target.value)} className={fieldClass} />
                </div>
              </div>
              <Alert tone='info'>تبدأ الجهة بحالة «قيد المراجعة» ولا يظهر محتواها للجمهور قبل اعتماد الإدارة.</Alert>
            </div>
          )}

          <Checkbox id='reg-terms' checked={agreedTerms} onChange={setAgreedTerms} label='أوافق على شروط الاستخدام وسياسة الخصوصية' />

          {error && <Alert tone='error'>{error}</Alert>}

          <Button type='submit' size='lg'>إنشاء الحساب والبدء</Button>
        </form>
      </div>
    </div>
  )
}
