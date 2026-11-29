import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accessibility, Check, CheckCircle2, ChevronLeft, ChevronRight,
  Ear, Eye, EyeOff, ShieldCheck, SlidersHorizontal,
} from 'lucide-react'
import { ACCOMMODATIONS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { resolvePreset, useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, fieldClass } from '@/components/kit'
import { WizardStepper } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const STEPS = [
  { id: 1, label: 'بيانات الحساب' },
  { id: 2, label: 'فئة الاحتياج' },
  { id: 3, label: 'المطابقة والخصوصية' },
  { id: 4, label: 'التأكيد' },
]

const NEED_CARDS = [
  { id: 'motor', label: 'حركية', desc: 'إعدادات وتفضيلات إتاحة حركية (أهداف لمس كبيرة ونماذج قصيرة)', icon: Accessibility },
  { id: 'visual', label: 'بصرية', desc: 'إعدادات وتفضيلات إتاحة بصرية (تباين عالٍ، خط كبير، وقارئ شاشة)', icon: Eye },
  { id: 'hearing', label: 'سمعية', desc: 'إعدادات وتفضيلات إتاحة سمعية (نص ومرئي أولاً وترجمة فورية)', icon: Ear },
]

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

export default function DisabledUserOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { setNeeds, setManual } = useA11y()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [createdId, setCreatedId] = useState(null)

  // Step 1: Basic Info
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)

  // Step 2: Adaptive Needs
  const [needTypes, setNeedTypes] = useState([])
  const [manualMode, setManualMode] = useState(false)

  // Step 3: Matching & Privacy
  const [workArr, setWorkArr] = useState([])
  const [empTypes, setEmpTypes] = useState([])
  const [extraAcc, setExtraAcc] = useState([])
  const [consentNeeds, setConsentNeeds] = useState(false)
  const [agreedTerms, setAgreedTerms] = useState(false)

  const preview = resolvePreset(needTypes, {})

  const handleNeedsChange = next => {
    setNeedTypes(next)
    setNeeds(next)
  }

  const validate = s => {
    setError('')
    if (s === 1) {
      if (name.trim().length < 2) return setError('أدخل الاسم الكامل (حرفين على الأقل)') || false
      if (!city) return setError('اختر المدينة') || false
      if (!email.includes('@') || !email.includes('.')) return setError('أدخل بريداً إلكترونياً صحيحاً') || false
      if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
        return setError('هذا البريد الإلكتروني مسجل بالفعل') || false
      }
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (password !== confirmPassword) return setError('كلمتا المرور غير متطابقتين') || false
    }
    if (s === 3) {
      if (!agreedTerms) return setError('يجب الموافقة على شروط الاستخدام وسياسة الخصوصية') || false
    }
    return true
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 3) {
      const uid = registerUser({
        role: 'disabled_user',
        email,
        display_name: name,
        city,
        need_types: needTypes,
        extra_accommodations: extraAcc,
        consent_needs: consentNeeds,
        work_arrangements: workArr,
        employment_types: empTypes,
      })
      setNeeds(needTypes)
      if (manualMode) setManual({ fontSize: 16, highContrast: false })
      setCreatedId(uid)
      toast('تم إنشاء حسابك بنجاح')
      setStep(4)
      return
    }
    setStep(s => s + 1)
  }

  const goTo = path => {
    if (createdId) signIn(createdId)
    navigate(path)
  }

  return (
    <div>
      <WizardStepper steps={STEPS} current={step} />

      <div className='enter min-h-[280px]' key={step}>
        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[22px] font-semibold text-[#172B2C]'>بيانات الحساب الأساسية</h1>
              <p className='mt-1 text-[14px] text-[#595959]'>أدخل بياناتك الأساسية لإنشاء حسابك على همزة وصل.</p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='du-name' className='text-[14px] font-medium'>الاسم الكامل</label>
                <input id='du-name' value={name} onChange={e => { setName(e.target.value); setError('') }} placeholder='مثال: سارة محمود' className={fieldClass} />
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='du-city' className='text-[14px] font-medium'>المدينة</label>
                <select id='du-city' value={city} onChange={e => { setCity(e.target.value); setError('') }} className={fieldClass}>
                  <option value=''>اختر المدينة</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='du-email' className='text-[14px] font-medium'>البريد الإلكتروني</label>
              <input id='du-email' type='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='مثال: name@example.com' className={cn(fieldClass, 'text-end')} />
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='du-pass' className='text-[14px] font-medium'>كلمة المرور</label>
                <div className='relative'>
                  <input id='du-pass' type={showPass ? 'text' : 'password'} dir='ltr' value={password} onChange={e => { setPassword(e.target.value); setError('') }} placeholder='مثال: 6 أحرف على الأقل' className={cn(fieldClass, 'pl-10 text-end')} />
                  <button type='button' onClick={() => setShowPass(s => !s)} aria-label='إظهار أو إخفاء كلمة المرور' className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'>
                    {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
                  </button>
                </div>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='du-pass2' className='text-[14px] font-medium'>تأكيد كلمة المرور</label>
                <input id='du-pass2' type={showPass ? 'text' : 'password'} dir='ltr' value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} placeholder='أعد إدخال كلمة المرور' className={cn(fieldClass, 'text-end')} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Adaptive Needs Cards */}
        {step === 2 && (
          <div className='grid gap-5'>
            <div className='text-center'>
              <h1 className='text-[22px] font-semibold text-[#172B2C]'>اختار فئة احتياجك</h1>
              <p className='mx-auto mt-1 max-w-md text-[14px] text-[#595959]'>
                اختر فئة أو أكثر علشان نضبط تجربة الإتاحة. الاختيارات دي خاصة وقابلة للتعديل في أي وقت.
              </p>
            </div>

            <div className='grid gap-3'>
              {NEED_CARDS.map(item => {
                const Icon = item.icon
                const selected = needTypes.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type='button'
                    aria-pressed={selected}
                    onClick={() => handleNeedsChange(toggle(needTypes, item.id))}
                    className={cn(
                      'flex w-full items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4 text-start transition-colors',
                      selected ? 'border-2 border-[#8A3F24] shadow-xs' : 'border-[#172B2C]/14 hover:border-[#174B4E]/45',
                    )}
                  >
                    <div className='flex items-center gap-3.5'>
                      <span
                        aria-hidden='true'
                        className={cn(
                          'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                          selected ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/25 bg-white',
                        )}
                      >
                        {selected && <Check className='size-3.5' strokeWidth={2.8} />}
                      </span>
                      <div>
                        <span className='block text-[17px] font-semibold text-[#172B2C]'>{item.label}</span>
                        <span className='mt-0.5 block text-[13px] text-[#595959]'>{item.desc}</span>
                      </div>
                    </div>
                    <span className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
                      <Icon className='size-6' strokeWidth={1.7} />
                    </span>
                  </button>
                )
              })}

              <button
                type='button'
                aria-pressed={manualMode}
                onClick={() => setManualMode(m => !m)}
                className={cn(
                  'flex w-full items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4 text-start transition-colors',
                  manualMode ? 'border-2 border-[#8A3F24] shadow-xs' : 'border-[#172B2C]/14 hover:border-[#174B4E]/45',
                )}
              >
                <div className='flex items-center gap-3.5'>
                  <span
                    aria-hidden='true'
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                      manualMode ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/25 bg-white',
                    )}
                  >
                    {manualMode && <Check className='size-3.5' strokeWidth={2.8} />}
                  </span>
                  <div>
                    <span className='block text-[16px] font-semibold text-[#172B2C]'>أفضّل ضبط الإعدادات بنفسي</span>
                    <span className='mt-0.5 block text-[13px] text-[#595959]'>تخصيص يدوي كامل لحجم الخط والتباين وقارئ الشاشة</span>
                  </div>
                </div>
                <span className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#F5E8DF] text-[#8A3F24]'>
                  <SlidersHorizontal className='size-5' strokeWidth={1.7} />
                </span>
              </button>
            </div>

            {needTypes.length > 0 && (
              <Alert tone='success' title='معاينة Preset Resolver الفورية'>
                حجم الخط: {preview.fontSize}px · تباين عالٍ: {preview.highContrast ? 'مفعّل' : 'قياسي'} · أهداف لمس كبيرة: {preview.largeTargets ? 'مفعّلة' : 'قياسية'} · واجهة نصية/مرئية: {preview.captionsFirst ? 'مفعّلة' : 'قياسية'}
              </Alert>
            )}
          </div>
        )}

        {/* STEP 3: Matching & Privacy */}
        {step === 3 && (
          <div className='grid gap-5'>
            <div>
              <h1 className='text-[22px] font-semibold text-[#172B2C]'>ملف المطابقة والموافقات</h1>
              <p className='mt-1 text-[14px] text-[#595959]'>حدّد تفضيلات العمل والتسهيلات وموافقات الخصوصية.</p>
            </div>

            <div className='grid gap-4 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
              <div className='grid gap-4 sm:grid-cols-2'>
                <div>
                  <p className='mb-2 text-[13px] font-semibold'>نظام العمل المفضل</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                      <Chip key={k} pressed={workArr.includes(k)} onClick={() => setWorkArr(toggle(workArr, k))}>{v}</Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <p className='mb-2 text-[13px] font-semibold'>نوع الدوام</p>
                  <div className='flex flex-wrap gap-1.5'>
                    {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                      <Chip key={k} pressed={empTypes.includes(k)} onClick={() => setEmpTypes(toggle(empTypes, k))}>{v}</Chip>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className='mb-2 text-[13px] font-semibold'>تسهيلات إضافية</p>
                <div className='grid gap-2 sm:grid-cols-2'>
                  {ACCOMMODATIONS.filter(a => !needTypes.includes(a.category)).slice(0, 4).map(a => (
                    <Checkbox
                      key={a.accommodation_id}
                      id={`du-acc-${a.accommodation_id}`}
                      checked={extraAcc.includes(a.accommodation_id)}
                      onChange={() => setExtraAcc(toggle(extraAcc, a.accommodation_id))}
                      label={a.name}
                    />
                  ))}
                </div>
              </div>

              <div className='border-t border-[#172B2C]/10 pt-3'>
                <Checkbox
                  id='du-consent'
                  checked={consentNeeds}
                  onChange={setConsentNeeds}
                  label={<span><span className='inline-flex items-center gap-1 font-semibold text-[#174B4E]'><ShieldCheck className='size-4' /> موافقة منفصلة:</span> أوافق على حفظ نوع احتياجي لتحسين ترشيح الوظائف (ولا يظهر لأي شركة).</span>}
                />
              </div>
            </div>

            <Checkbox id='du-terms' checked={agreedTerms} onChange={v => { setAgreedTerms(v); setError('') }} label='أوافق على شروط الاستخدام وسياسة الخصوصية وحماية البيانات' />
          </div>
        )}

        {/* STEP 4: Final Confirmation */}
        {step === 4 && (
          <div className='grid justify-items-center gap-4 py-6 text-center'>
            <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
              <CheckCircle2 className='size-8' strokeWidth={1.8} />
            </div>
            <div>
              <h1 className='text-[22px] font-semibold text-[#172B2C]'>تم إنشاء حسابك بنجاح</h1>
              <p className='mt-1 max-w-md text-[15px] text-[#595959]'>
                أهلاً بك يا {name}، أكمل الآن إعدادات حسابك (نبذة عنك، المجالات التي تهمك، ومهاراتك).
              </p>
            </div>
          </div>
        )}
      </div>

      {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

      <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
        {step < 4 ? (
          <Button type='button' variant='outline' onClick={() => (step === 1 ? onBackToRole() : setStep(s => s - 1))}>
            <ChevronRight className='size-4' />
            السابق
          </Button>
        ) : (
          <Button type='button' variant='ghost' onClick={() => goTo('/jobs')}>
            تخطي إلى الرئيسية
          </Button>
        )}

        {step < 4 ? (
          <Button type='button' onClick={next}>
            {step === 3 ? 'إنشاء الحساب' : 'متابعة'}
            <ChevronLeft className='size-4' />
          </Button>
        ) : (
          <Button type='button' size='lg' onClick={() => goTo('/settings')}>
            إكمال إعدادات الحساب
            <ChevronLeft className='size-4' />
          </Button>
        )}
      </div>
    </div>
  )
}
