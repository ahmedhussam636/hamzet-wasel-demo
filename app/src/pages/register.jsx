import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Briefcase, Building2, Check, CheckCircle2, ChevronLeft, ChevronRight,
  Eye, EyeOff, HandHelping, ShieldCheck, User,
} from 'lucide-react'
import {
  ACCOMMODATIONS, CITIES, DAYS, EMPLOYMENT_TYPES, NEED_TYPES,
  SKILLS, VOLUNTEER_MODES, WORK_ARRANGEMENTS,
} from '@/lib/data'
import { resolvePreset, useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, Stepper, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import Logo from '@/components/shadcn-studio/logo'
import { cn } from '@/lib/utils'

const PUBLIC_ROLES = [
  { id: 'disabled_user', label: 'صاحب إعاقة', desc: 'واجهة تتكيف مع احتياجك، وظائف دامجة، وطلبات مساعدة', icon: User },
  { id: 'volunteer', label: 'متطوع', desc: 'تصفح طلبات المساعدة وتقديم عروض بعد المراجعة والتوثيق', icon: HandHelping },
  { id: 'association', label: 'جمعية', desc: 'عرض الخدمات والبرامج والفعاليات واستقبال الاستفسارات', icon: Building2 },
  { id: 'company', label: 'شركة', desc: 'نشر وظائف دامجة بمعلومات الإتاحة وإدارة المتقدمين', icon: Briefcase },
]

const STEP_LABELS = [
  { id: 1, label: 'نوع الحساب' },
  { id: 2, label: 'بيانات الحساب' },
  { id: 3, label: 'التهيئة' },
  { id: 4, label: 'المطابقة والخصوصية' },
  { id: 5, label: 'الاكتمال' },
]

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

export default function Register() {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { setNeeds, setManual } = useA11y()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [role, setRole] = useState('disabled_user')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [city, setCity] = useState(CITIES[0])
  const [agreedTerms, setAgreedTerms] = useState(true)

  // Disabled user adaptive onboarding state
  const [needTypes, setNeedTypes] = useState([])
  const [extraAcc, setExtraAcc] = useState([8])
  const [consentNeeds, setConsentNeeds] = useState(true)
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
  const [orgDesc, setOrgDesc] = useState('')

  const [createdUserId, setCreatedUserId] = useState(null)
  const [error, setError] = useState('')

  const preview = resolvePreset(needTypes, {})
  const selectedRole = PUBLIC_ROLES.find(r => r.id === role)

  const handleNeedsChange = next => {
    setNeedTypes(next)
    setNeeds(next) // live Preset Resolver preview
  }

  const validateStep = current => {
    setError('')
    if (current === 2) {
      if (name.trim().length < 2) return setError('أدخل الاسم الكامل (حرفين على الأقل)') || false
      if (!email.includes('@') || !email.includes('.')) return setError('أدخل بريداً إلكترونياً صحيحاً') || false
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
        return setError('هذا البريد الإلكتروني مسجل بالفعل') || false
      }
    }
    if (current === 3) {
      if ((role === 'company' || role === 'association') && !orgName.trim()) {
        return setError(`أدخل اسم ${role === 'company' ? 'الشركة' : 'الجمعية'} للمتابعة`) || false
      }
      if (role === 'volunteer' && vSkills.length === 0) {
        return setError('اختر مهارة واحدة على الأقل لمطابقتك مع الطلبات المناسبة') || false
      }
    }
    if (current === 4) {
      if (!agreedTerms) return setError('يجب الموافقة على شروط الاستخدام وسياسة الخصوصية') || false
    }
    return true
  }

  const nextStep = () => {
    if (!validateStep(step)) return
    if (step === 4) {
      const userId = registerUser({
        role,
        email,
        display_name: name,
        city,
        need_types: needTypes,
        extra_accommodations: extraAcc,
        consent_needs: consentNeeds,
        work_arrangements: workArr,
        employment_types: empTypes,
        volunteer: role === 'volunteer'
          ? { help_mode: vMode, service_area: city, skill_level: 'beginner', weekly_hours: vHours, skills: vSkills, days: vDays }
          : null,
        organization: (role === 'company' || role === 'association')
          ? { name: orgName.trim(), field: orgField.trim() || 'خدمات عامة', description: orgDesc.trim() }
          : null,
      })
      if (role === 'disabled_user') {
        setNeeds(needTypes)
        if (manualMode) setManual({ fontSize: 16, highContrast: false })
      }
      setCreatedUserId(userId)
      toast('تم إنشاء حسابك بنجاح')
      setStep(5)
      return
    }
    setStep(s => Math.min(5, s + 1))
  }

  const prevStep = () => {
    setError('')
    setStep(s => Math.max(1, s - 1))
  }

  const finishAndEnter = () => {
    if (createdUserId) signIn(createdUserId)
    const home = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association' }
    navigate(home[role])
  }

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-white px-4 py-8 sm:px-6'>
      <div className='w-full max-w-[680px]'>
        {/* Top Brand Row */}
        <div className='mb-6 flex items-center justify-between'>
          <Logo />
          <Link to='/login' className='text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'>
            لديك حساب؟ تسجيل الدخول
          </Link>
        </div>

        {/* Centered Onboarding Wizard Card (matching reference sequence + site palette) */}
        <div className={`${cardClass} p-6 sm:p-8`}>
          {/* 5-Step Horizontal Stepper */}
          <nav aria-label='مراحل إنشاء الحساب' className='mb-8'>
            <ol className='flex items-start justify-between'>
              {STEP_LABELS.map((s, idx) => {
                const done = step > s.id
                const active = step === s.id
                return (
                  <li key={s.id} className='relative flex flex-1 flex-col items-center text-center'>
                    {/* Connecting line to next step */}
                    {idx < STEP_LABELS.length - 1 && (
                      <span
                        aria-hidden='true'
                        className={cn(
                          'pointer-events-none absolute top-[18px] start-[calc(50%+20px)] end-[calc(-50%+20px)] h-[2px] transition-colors',
                          done ? 'bg-[#174B4E]' : 'bg-[#172B2C]/15',
                        )}
                      />
                    )}
                    <span
                      aria-current={active ? 'step' : undefined}
                      className={cn(
                        'relative z-10 flex size-9 items-center justify-center rounded-full border-2 text-[14px] font-semibold tabular-nums transition-colors',
                        done
                          ? 'border-[#174B4E] bg-[#174B4E] text-white'
                          : active
                            ? 'border-[#174B4E] bg-[#174B4E] text-white ring-4 ring-[#174B4E]/18'
                            : 'border-[#172B2C]/20 bg-white text-[#595959]',
                      )}
                    >
                      {done ? <Check className='size-4' strokeWidth={2.5} /> : s.id}
                    </span>
                    <span
                      className={cn(
                        'mt-2 hidden text-[12px] sm:block',
                        active ? 'font-semibold text-[#172B2C]' : done ? 'font-medium text-[#174B4E]' : 'text-[#595959]',
                      )}
                    >
                      {s.label}
                    </span>
                  </li>
                )
              })}
            </ol>
          </nav>

          {/* Step Content Area */}
          <div className='enter min-h-[260px]' key={step}>
            {/* STEP 1: Account Type */}
            {step === 1 && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>اختر نوع الحساب</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>اختر الدور الذي يناسبك لتجهيز الواجهة والصلاحيات الخاصة بك.</p>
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
                        onClick={() => setRole(r.id)}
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
            )}

            {/* STEP 2: Account Info */}
            {step === 2 && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>بيانات الحساب</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>أدخل بياناتك الأساسية لإنشاء حساب {selectedRole.label}.</p>
                </div>

                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='grid gap-1.5'>
                    <label htmlFor='ob-name' className='text-[14px] font-medium text-[#172B2C]'>الاسم الكامل</label>
                    <input id='ob-name' value={name} onChange={e => { setName(e.target.value); setError('') }} placeholder='مثال: سارة محمود' className={fieldClass} />
                  </div>
                  <div className='grid gap-1.5'>
                    <label htmlFor='ob-city' className='text-[14px] font-medium text-[#172B2C]'>المدينة</label>
                    <select id='ob-city' value={city} onChange={e => setCity(e.target.value)} className={fieldClass}>
                      {CITIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='grid gap-1.5'>
                    <label htmlFor='ob-email' className='text-[14px] font-medium text-[#172B2C]'>البريد الإلكتروني</label>
                    <input id='ob-email' type='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='name@example.com' className={`${fieldClass} text-end`} />
                  </div>
                  <div className='grid gap-1.5'>
                    <label htmlFor='ob-pass' className='text-[14px] font-medium text-[#172B2C]'>كلمة المرور</label>
                    <div className='relative'>
                      <input
                        id='ob-pass'
                        type={showPass ? 'text' : 'password'}
                        dir='ltr'
                        value={password}
                        onChange={e => { setPassword(e.target.value); setError('') }}
                        placeholder='6 أحرف على الأقل'
                        className={`${fieldClass} ps-10 text-end`}
                      />
                      <button
                        type='button'
                        onClick={() => setShowPass(s => !s)}
                        aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                        className='absolute inset-y-0 start-0 flex items-center ps-3 text-[#595959] hover:text-[#172B2C]'
                      >
                        {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Role-specific Setup & Adaptive Interface */}
            {step === 3 && role === 'disabled_user' && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>تخصيص الواجهة التكيفية</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>نسأل عن الاحتياج لا التشخيص، ولا نطلب أي تقارير طبية. يمكنك اختيار أكثر من نوع.</p>
                </div>

                <div className='flex flex-wrap gap-2.5'>
                  {NEED_TYPES.map(n => (
                    <Chip key={n.name} pressed={needTypes.includes(n.name)} onClick={() => handleNeedsChange(toggle(needTypes, n.name))}>{n.label}</Chip>
                  ))}
                  <Chip pressed={manualMode} onClick={() => setManualMode(m => !m)}>أفضّل ضبط الإعدادات بنفسي</Chip>
                </div>

                {needTypes.length > 0 ? (
                  <Alert tone='success' title='معاينة Preset Resolver الفورية'>
                    حجم الخط: {preview.fontSize}px · تباين عالٍ: {preview.highContrast ? 'مفعّل' : 'قياسي'} · أهداف لمس كبيرة: {preview.largeTargets ? 'مفعّلة' : 'قياسية'} · واجهة نصية/مرئية: {preview.captionsFirst ? 'مفعّلة' : 'قياسية'}
                  </Alert>
                ) : (
                  <Alert tone='info'>نوع الاحتياج يغير شكل الواجهة وأدوات الإتاحة فقط، ولا يقيّد أي صلاحية على المنصة.</Alert>
                )}
              </div>
            )}

            {step === 3 && role === 'volunteer' && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>مهاراتك وأوقات توفرك</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>نستخدم هذه البيانات لمطابقتك مع طلبات المساعدة الأنسب لك.</p>
                </div>

                <div className='grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
                  <div>
                    <p className='mb-2 text-[14px] font-medium'>طريقة المساعدة</p>
                    <div className='flex flex-wrap gap-2'>
                      {Object.entries(VOLUNTEER_MODES).map(([k, v]) => (
                        <Chip key={k} pressed={vMode === k} onClick={() => setVMode(k)}>{v}</Chip>
                      ))}
                    </div>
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
                </div>
              </div>
            )}

            {step === 3 && (role === 'company' || role === 'association') && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>بيانات {role === 'company' ? 'الشركة' : 'الجمعية'}</h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>أدخل بيانات الجهة لإرسال طلب الاعتماد إلى إدارة المنصة.</p>
                </div>
                <div className='grid gap-4 sm:grid-cols-2'>
                  <div className='grid gap-1.5'>
                    <label htmlFor='org-n' className='text-[14px] font-medium'>اسم {role === 'company' ? 'الشركة' : 'الجمعية'}</label>
                    <input id='org-n' value={orgName} onChange={e => { setOrgName(e.target.value); setError('') }} className={fieldClass} />
                  </div>
                  <div className='grid gap-1.5'>
                    <label htmlFor='org-f' className='text-[14px] font-medium'>المجال</label>
                    <input id='org-f' value={orgField} onChange={e => setOrgField(e.target.value)} placeholder='مثال: تطوير برمجيات / تأهيل' className={fieldClass} />
                  </div>
                </div>
                <div className='grid gap-1.5'>
                  <label htmlFor='org-d' className='text-[14px] font-medium'>نبذة قصيرة</label>
                  <textarea id='org-d' rows={3} value={orgDesc} onChange={e => setOrgDesc(e.target.value)} className={fieldClass} />
                </div>
              </div>
            )}

            {/* STEP 4: Matching Preferences & Consent */}
            {step === 4 && (
              <div className='grid gap-5'>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>
                    {role === 'disabled_user' ? 'ملف المطابقة والموافقات' : 'المراجعة والموافقة'}
                  </h1>
                  <p className='mt-1 text-[14px] text-[#595959]'>
                    {role === 'disabled_user'
                      ? 'تفضيلات العمل هنا ترتّب لك الوظائف الأنسب، ويمكنك تعديلها في أي وقت من صفحة الإعدادات.'
                      : 'راجع شروط الانضمام والخصوصية قبل إرسال طلب التسجيل.'}
                  </p>
                </div>

                {role === 'disabled_user' ? (
                  <div className='grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
                    <div className='grid gap-4 sm:grid-cols-2'>
                      <div>
                        <p className='mb-2 text-[13px] font-semibold text-[#172B2C]'>نظام العمل المفضل</p>
                        <div className='flex flex-wrap gap-1.5'>
                          {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                            <Chip key={k} pressed={workArr.includes(k)} onClick={() => setWorkArr(toggle(workArr, k))}>{v}</Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className='mb-2 text-[13px] font-semibold text-[#172B2C]'>نوع الدوام</p>
                        <div className='flex flex-wrap gap-1.5'>
                          {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                            <Chip key={k} pressed={empTypes.includes(k)} onClick={() => setEmpTypes(toggle(empTypes, k))}>{v}</Chip>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className='mb-2 text-[13px] font-semibold text-[#172B2C]'>تسهيلات إضافية تفضّلها</p>
                      <div className='grid gap-2 sm:grid-cols-2'>
                        {ACCOMMODATIONS.filter(a => !needTypes.includes(a.category)).slice(0, 4).map(a => (
                          <Checkbox
                            key={a.accommodation_id}
                            id={`ob-acc-${a.accommodation_id}`}
                            checked={extraAcc.includes(a.accommodation_id)}
                            onChange={() => setExtraAcc(toggle(extraAcc, a.accommodation_id))}
                            label={a.name}
                          />
                        ))}
                      </div>
                    </div>

                    <div className='border-t border-[#172B2C]/10 pt-3'>
                      <Checkbox
                        id='ob-consent'
                        checked={consentNeeds}
                        onChange={setConsentNeeds}
                        label={
                          <span>
                            <span className='inline-flex items-center gap-1 font-semibold text-[#174B4E]'><ShieldCheck className='size-4' /> موافقة منفصلة:</span>{' '}
                            أوافق على حفظ نوع احتياجي لتحسين ترشيح الوظائف (ولا يظهر لأي شركة، ويمكن سحبه في أي وقت).
                          </span>
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <Alert tone='info' title='حالة المراجعة بعد التسجيل'>
                    {role === 'volunteer'
                      ? 'ستبدأ بحالة «قيد المراجعة» للمساعدة الميدانية حتى إتمام الاختبار التوعوي ومراجعة الإدارة.'
                      : 'تبدأ الجهة بحالة «قيد المراجعة» ولا يُنشر محتواها للجمهور قبل اعتماد إدارة المنصة.'}
                  </Alert>
                )}

                <Checkbox id='ob-terms' checked={agreedTerms} onChange={setAgreedTerms} label='أوافق على شروط الاستخدام وسياسة الخصوصية وحماية البيانات' />
              </div>
            )}

            {/* STEP 5: Complete */}
            {step === 5 && (
              <div className='grid justify-items-center gap-4 py-6 text-center'>
                <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
                  <CheckCircle2 className='size-8' strokeWidth={1.8} />
                </div>
                <div>
                  <h1 className='text-[22px] font-semibold text-[#172B2C]'>أهلاً بك يا {name}</h1>
                  <p className='mt-1 max-w-md text-[15px] text-[#595959]'>
                    تم إنشاء حسابك بصلاحيات «{selectedRole.label}» في {city} وتجهيز لوحتك الخاصة.
                  </p>
                </div>
                {role === 'disabled_user' && (
                  <Alert tone='success' className='w-full text-start'>
                    ملف المطابقة الخاص بك جاهز ومفعّل؛ يمكنك تعديله أو سحب موافقتك في أي وقت من صفحة <strong>الإعدادات</strong>.
                  </Alert>
                )}
                {role !== 'disabled_user' && (
                  <Alert tone='info' className='w-full text-start'>
                    حالة طلبك الآن: <strong>قيد المراجعة</strong> من قِبل الإدارة.
                  </Alert>
                )}
              </div>
            )}
          </div>

          {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

          {/* Footer Buttons (matching Back / Continue bar in reference, RTL-mirrored) */}
          <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
            {step > 1 && step < 5 ? (
              <Button type='button' variant='outline' onClick={prevStep}>
                <ChevronRight className='size-4' />
                السابق
              </Button>
            ) : <span />}

            {step < 5 ? (
              <Button type='button' onClick={nextStep}>
                {step === 4 ? 'إنشاء الحساب' : 'متابعة'}
                <ChevronLeft className='size-4' />
              </Button>
            ) : (
              <Button type='button' size='lg' onClick={finishAndEnter}>
                الانتقال إلى لوحتك
                <ChevronLeft className='size-4' />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
