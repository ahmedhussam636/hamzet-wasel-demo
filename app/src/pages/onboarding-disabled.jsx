import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Accessibility, Check, CheckCircle2, ChevronLeft, ChevronRight, Ear, Eye, EyeOff, Lock, Minus } from 'lucide-react'
import { ACCOMMODATIONS, CITIES, EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { resolvePreset, useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, fieldClass } from '@/components/kit'
import { WizardFrame } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DEMO_PASSWORD, demoEmail } from '@/lib/demo'

const STEPS = [
  { id: 1, label: 'بيانات الحساب', hint: 'الاسم والمدينة وبيانات الدخول' },
  { id: 2, label: 'احتياجاتك', hint: 'نضبط بها طريقة عرض المنصة لك' },
  { id: 3, label: 'العمل الذي تبحث عنه', hint: 'نرتب بها الوظائف حسب توافقها معك' },
  { id: 4, label: 'حسابك جاهز', hint: 'ملخص ما اخترته' },
]

const NEEDS = [
  { id: 'motor', label: 'الحركة', desc: 'أزرار ومساحات ضغط أكبر، ووظائف بمداخل ومكاتب مهيأة', icon: Accessibility },
  { id: 'visual', label: 'البصر', desc: 'خط أكبر وتباين أعلى، ووظائف ببرامج متوافقة مع قارئ الشاشة', icon: Eye },
  { id: 'hearing', label: 'السمع', desc: 'وظائف توفر مترجم لغة إشارة أو اجتماعات بترجمة نصية', icon: Ear },
]
const NEED_LABEL = Object.fromEntries(NEEDS.map(n => [n.id, n.label]))

// A real seed job (j2) so the preview shows how matching reads a listing
const SAMPLE_JOB = { title: 'مختبر برمجيات يدوي', org: 'نوران للبرمجيات، القاهرة', accommodations: [1, 2, 3, 8] }

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])
const bigField = cn(fieldClass, 'min-h-12 text-[16px]')

function displaySummary(p) {
  const parts = []
  if (p.fontSize > 16) parts.push(`خط ${p.fontSize} بكسل`)
  if (p.highContrast) parts.push('تباين عالٍ')
  if (p.largeTargets) parts.push('أزرار أكبر')
  return parts.length ? parts.join('، ') : 'العرض القياسي'
}

// The one rich moment: a job card drawn with the settings the person just chose
function DisplayPreview({ preset, needed }) {
  const hc = preset.highContrast
  const ink = hc ? '#000000' : '#172B2C'
  const sub = hc ? '#172B2C' : '#595959'
  const line = hc ? '#172B2C' : 'rgba(23,43,44,0.14)'
  const shown = needed.length ? needed : ACCOMMODATIONS.filter(a => SAMPLE_JOB.accommodations.includes(a.accommodation_id)).slice(0, 2)

  return (
    <div
      aria-hidden='true'
      className='rounded-2xl border bg-white p-5'
      style={{ fontSize: preset.fontSize, borderColor: line, borderWidth: hc ? 2 : 1 }}
    >
      <p style={{ fontSize: '1.125em', fontWeight: 600, color: ink, lineHeight: 1.4 }}>{SAMPLE_JOB.title}</p>
      <p style={{ fontSize: '0.8125em', color: sub, marginTop: '0.25em' }}>{SAMPLE_JOB.org}</p>

      <ul className='grid' style={{ gap: '0.5em', marginTop: '1em' }}>
        {shown.map(a => {
          const ok = SAMPLE_JOB.accommodations.includes(a.accommodation_id)
          return (
            <li key={a.accommodation_id} className='flex items-center' style={{ gap: '0.5em', fontSize: '0.875em', color: ok ? ink : sub }}>
              {ok
                ? <Check style={{ width: '1.1em', height: '1.1em', color: '#174B4E' }} strokeWidth={2.5} />
                : <Minus style={{ width: '1.1em', height: '1.1em' }} />}
              <span>{ok ? a.name : `غير متوفر: ${a.name}`}</span>
            </li>
          )
        })}
      </ul>

      <span
        className='inline-flex items-center justify-center rounded-lg bg-[#174B4E] font-medium text-white'
        style={{ marginTop: '1.25em', minHeight: preset.largeTargets ? 48 : 36, paddingInline: preset.largeTargets ? '1.5em' : '1em', fontSize: '0.875em', outline: hc ? '2px solid #000' : 'none', outlineOffset: 2 }}
      >
        تقديم الآن
      </span>
    </div>
  )
}

function SettingRow({ label, value, on }) {
  return (
    <div className='flex items-baseline justify-between gap-3 border-b border-[#172B2C]/10 py-2.5 last:border-b-0'>
      <dt className='text-[14px] text-[#595959]'>{label}</dt>
      <dd className={cn('text-[14px]', on ? 'font-semibold text-[#174B4E]' : 'text-[#172B2C]')}>{value}</dd>
    </div>
  )
}

export default function DisabledUserOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { setNeeds, setManual } = useA11y()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [createdId, setCreatedId] = useState(null)

  // Step 1: account
  const [name, setName] = useState('منة الله يوسف')
  const [city, setCity] = useState('المنصورة')
  const [email, setEmail] = useState(() => demoEmail('menna.youssef'))
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [confirmPassword, setConfirmPassword] = useState(DEMO_PASSWORD)
  const [showPass, setShowPass] = useState(false)

  // Step 2: needs
  const [needTypes, setNeedTypes] = useState(['motor'])
  const [manualMode, setManualMode] = useState(false)

  // Step 3: work and privacy
  const [workArr, setWorkArr] = useState(['remote', 'hybrid'])
  const [empTypes, setEmpTypes] = useState(['full_time'])
  const [extraAcc, setExtraAcc] = useState([8])
  const [consentNeeds, setConsentNeeds] = useState(true)
  const [agreedTerms, setAgreedTerms] = useState(true)

  const preset = resolvePreset(needTypes, manualMode ? { fontSize: 16, highContrast: false } : {})
  const neededAcc = ACCOMMODATIONS.filter(a => needTypes.includes(a.category))
  const otherAcc = ACCOMMODATIONS.filter(a => !needTypes.includes(a.category))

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
        return setError('هذا البريد الإلكتروني مسجل بالفعل، سجّل الدخول به أو استخدم بريداً آخر') || false
      }
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (password !== confirmPassword) return setError('كلمتا المرور غير متطابقتين') || false
    }
    if (s === 3 && !agreedTerms) return setError('للمتابعة، وافق على شروط الاستخدام وسياسة الخصوصية') || false
    return true
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 3) {
      const uid = registerUser({
        password,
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
      toast('تم إنشاء حسابك')
      setStep(4)
      return
    }
    setStep(s => s + 1)
  }

  const goTo = path => {
    if (createdId) signIn(createdId)
    navigate(path)
  }

  const summary = [
    ['الاسم', name],
    ['المدينة', city],
    ['الاحتياجات', needTypes.length ? needTypes.map(n => NEED_LABEL[n]).join('، ') : 'لم تحدد'],
    ['طريقة العرض', displaySummary(preset)],
    ['نظام العمل', workArr.length ? workArr.map(k => WORK_ARRANGEMENTS[k]).join('، ') : 'أي نظام'],
    ['نوع الدوام', empTypes.length ? empTypes.map(k => EMPLOYMENT_TYPES[k]).join('، ') : 'أي نوع'],
    ['تسهيلات تحتاجها', [...neededAcc, ...ACCOMMODATIONS.filter(a => extraAcc.includes(a.accommodation_id))].map(a => a.name).join('، ') || 'لا شيء'],
  ]

  return (
    <WizardFrame steps={STEPS} current={step === 4 ? STEPS.length + 1 : step} title='حساب صاحب إعاقة' intro='يمكنك تعديل كل اختيار لاحقاً من الإعدادات.'>
      <div className='enter' key={step}>
        {/* STEP 1: account */}
        {step === 1 && (
          <div className='grid gap-8'>
            <header>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>بيانات حسابك</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>البريد الإلكتروني وكلمة المرور هما ما ستستخدمه لتسجيل الدخول.</p>
            </header>

            <div className='grid gap-5'>
              <div className='grid gap-5 sm:grid-cols-2'>
                <div className='grid gap-2'>
                  <label htmlFor='du-name' className='text-[15px] font-medium text-[#172B2C]'>الاسم الكامل</label>
                  <input id='du-name' autoComplete='name' value={name} onChange={e => { setName(e.target.value); setError('') }} placeholder='سارة محمود' className={bigField} />
                </div>
                <div className='grid gap-2'>
                  <label htmlFor='du-city' className='text-[15px] font-medium text-[#172B2C]'>المدينة</label>
                  <select id='du-city' value={city} onChange={e => { setCity(e.target.value); setError('') }} className={bigField}>
                    <option value=''>اختر المدينة</option>
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className='grid gap-2'>
                <label htmlFor='du-email' className='text-[15px] font-medium text-[#172B2C]'>البريد الإلكتروني</label>
                <input id='du-email' type='email' autoComplete='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='name@example.com' className={cn(bigField, 'text-end')} />
              </div>

              <div className='grid gap-5 sm:grid-cols-2'>
                <div className='grid gap-2'>
                  <label htmlFor='du-pass' className='text-[15px] font-medium text-[#172B2C]'>كلمة المرور</label>
                  <div className='relative'>
                    <input id='du-pass' aria-describedby='du-pass-hint' autoComplete='new-password' type={showPass ? 'text' : 'password'} dir='ltr' value={password} onChange={e => { setPassword(e.target.value); setError('') }} className={cn(bigField, 'pl-12 text-end')} />
                    <button type='button' onClick={() => setShowPass(s => !s)} aria-pressed={showPass} aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} className='absolute inset-y-0 left-0 flex w-12 items-center justify-center rounded-s-lg text-[#595959] hover:text-[#172B2C]'>
                      {showPass ? <EyeOff className='size-[18px]' /> : <Eye className='size-[18px]' />}
                    </button>
                  </div>
                  <p id='du-pass-hint' className='text-[13px] text-[#595959]'>6 أحرف على الأقل</p>
                </div>
                <div className='grid content-start gap-2'>
                  <label htmlFor='du-pass2' className='text-[15px] font-medium text-[#172B2C]'>تأكيد كلمة المرور</label>
                  <input id='du-pass2' autoComplete='new-password' type={showPass ? 'text' : 'password'} dir='ltr' value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} className={cn(bigField, 'text-end')} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: needs, with the live display preview */}
        {step === 2 && (
          <div className='grid gap-8'>
            <header>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>ما الذي يسهّل عليك استخدام المنصة؟</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>
                اختر كل ما ينطبق عليك. نغيّر طريقة العرض فوراً، ونقدّم لك الوظائف التي توفر التسهيلات المناسبة.
              </p>
            </header>

            <fieldset className='grid gap-3'>
              <legend className='sr-only'>الاحتياجات</legend>
              {NEEDS.map(item => {
                const Icon = item.icon
                const selected = needTypes.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type='button'
                    aria-pressed={selected}
                    onClick={() => handleNeedsChange(toggle(needTypes, item.id))}
                    className={cn(
                      'flex min-h-[80px] w-full items-center gap-4 rounded-2xl border bg-white p-4 text-start transition-colors sm:px-5',
                      selected ? 'border-[#174B4E] bg-[#F4F9F9] ring-1 ring-[#174B4E]' : 'border-[#172B2C]/14 hover:border-[#174B4E]/50',
                    )}
                  >
                    <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors', selected ? 'bg-[#174B4E] text-white' : 'bg-[#E3EFEF] text-[#174B4E]')}>
                      <Icon className='size-5' aria-hidden='true' />
                    </span>
                    <span className='min-w-0 flex-1'>
                      <span className='block text-[17px] font-semibold text-[#172B2C]'>{item.label}</span>
                      <span className='mt-0.5 block text-[14px] leading-[1.6] text-[#595959]'>{item.desc}</span>
                    </span>
                    <span
                      aria-hidden='true'
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors',
                        selected ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/30 bg-white',
                      )}
                    >
                      {selected && <Check className='size-4' strokeWidth={2.8} />}
                    </span>
                  </button>
                )
              })}
            </fieldset>

            <section aria-labelledby='preview-title' className='grid gap-4'>
              <h2 id='preview-title' className='text-[17px] font-semibold text-[#172B2C]'>هكذا ستظهر لك الوظائف</h2>
              <div className='grid items-start gap-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]'>
                <DisplayPreview preset={preset} needed={neededAcc} />
                <dl aria-live='polite'>
                  <SettingRow label='حجم الخط' value={`${preset.fontSize} بكسل`} on={preset.fontSize > 16} />
                  <SettingRow label='التباين' value={preset.highContrast ? 'عالٍ' : 'قياسي'} on={preset.highContrast} />
                  <SettingRow label='الأزرار' value={preset.largeTargets ? 'أكبر للمس' : 'قياسية'} on={preset.largeTargets} />
                  <SettingRow label='تسهيلات نبحث عنها' value={neededAcc.length ? `${neededAcc.length}` : 'لا شيء بعد'} on={neededAcc.length > 0} />
                </dl>
              </div>
            </section>

            <div className='grid gap-4 border-t border-[#172B2C]/10 pt-6'>
              <Checkbox
                id='du-manual'
                checked={manualMode}
                onChange={setManualMode}
                label='أفضّل إبقاء العرض القياسي وضبطه بنفسي من زر «الإتاحة»'
              />
              <p className='flex items-start gap-2 text-[14px] leading-[1.6] text-[#595959]'>
                <Lock className='mt-0.5 size-4 shrink-0 text-[#8A3F24]' aria-hidden='true' />
                احتياجاتك لا تظهر لأي شركة إلا إذا اخترت مشاركتها عند التقديم على وظيفة.
              </p>
            </div>
          </div>
        )}

        {/* STEP 3: the work they want, then privacy */}
        {step === 3 && (
          <div className='grid gap-8'>
            <header>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>ما العمل الذي تبحث عنه؟</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>نرتب الوظائف حسب توافقها مع إجاباتك. يمكنك اختيار أكثر من إجابة.</p>
            </header>

            <fieldset>
              <legend className='mb-3 text-[15px] font-semibold text-[#172B2C]'>أين تفضّل أن تعمل؟</legend>
              <div className='flex flex-wrap gap-2'>
                {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                  <Chip key={k} pressed={workArr.includes(k)} onClick={() => setWorkArr(toggle(workArr, k))}>{v}</Chip>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className='mb-3 text-[15px] font-semibold text-[#172B2C]'>ما نوع الدوام المناسب لك؟</legend>
              <div className='flex flex-wrap gap-2'>
                {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                  <Chip key={k} pressed={empTypes.includes(k)} onClick={() => setEmpTypes(toggle(empTypes, k))}>{v}</Chip>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className='text-[15px] font-semibold text-[#172B2C]'>تسهيلات أخرى تحتاجها</legend>
              {neededAcc.length > 0 && (
                <p className='mt-1 max-w-[60ch] text-[14px] leading-[1.6] text-[#595959]'>أضفنا تلقائياً ما يرتبط باحتياجاتك: {neededAcc.map(a => a.name).join('، ')}</p>
              )}
              <div className='mt-3 grid gap-3 sm:grid-cols-2'>
                {otherAcc.map(a => (
                  <Checkbox
                    key={a.accommodation_id}
                    id={`du-acc-${a.accommodation_id}`}
                    checked={extraAcc.includes(a.accommodation_id)}
                    onChange={() => setExtraAcc(toggle(extraAcc, a.accommodation_id))}
                    label={a.name}
                  />
                ))}
              </div>
            </fieldset>

            <section aria-labelledby='privacy-title' className='grid gap-4 rounded-2xl bg-[#FAF6F2] p-5'>
              <h2 id='privacy-title' className='flex items-center gap-2 text-[15px] font-semibold text-[#172B2C]'>
                <Lock className='size-4 text-[#8A3F24]' aria-hidden='true' />
                الخصوصية
              </h2>
              <Checkbox
                id='du-consent'
                checked={consentNeeds}
                onChange={setConsentNeeds}
                label='أوافق على حفظ احتياجاتي لتحسين ترشيح الوظائف، ولا تظهر لأي شركة إلا إذا اخترت مشاركتها عند التقديم'
              />
              <Checkbox
                id='du-terms'
                checked={agreedTerms}
                onChange={v => { setAgreedTerms(v); setError('') }}
                label='أوافق على شروط الاستخدام وسياسة الخصوصية وحماية البيانات'
              />
            </section>
          </div>
        )}

        {/* STEP 4: a receipt of what was set */}
        {step === 4 && (
          <div className='grid gap-8'>
            <header>
              <CheckCircle2 className='size-10 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
              <h1 className='mt-4 text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تم إنشاء حسابك</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>هذا ما ضبطناه لك، ويمكنك تغيير أي شيء منه من الإعدادات.</p>
            </header>

            <dl className='rounded-2xl border border-[#172B2C]/12 px-5 py-2'>
              {summary.map(([k, v]) => (
                <div key={k} className='grid gap-1 border-b border-[#172B2C]/10 py-3 last:border-b-0 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-4'>
                  <dt className='text-[14px] text-[#595959]'>{k}</dt>
                  <dd className='text-[15px] text-[#172B2C]'>{v}</dd>
                </div>
              ))}
            </dl>

            <p className='text-[15px] leading-[1.7] text-[#172B2C]'>
              الخطوة التالية: أضف نبذة عنك ومهاراتك، فهي جزء من حساب توافقك مع كل وظيفة.
            </p>
          </div>
        )}
      </div>

      {error && <Alert tone='error' className='mt-6'>{error}</Alert>}

      <div className='mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/12 pt-6'>
        {step < 4 ? (
          <Button type='button' variant='outline' size='lg' onClick={() => (step === 1 ? onBackToRole() : setStep(s => s - 1))}>
            <ChevronRight className='size-4' aria-hidden='true' />
            {step === 1 ? 'تغيير نوع الحساب' : 'السابق'}
          </Button>
        ) : (
          <Button type='button' variant='outline' size='lg' onClick={() => goTo('/jobs')}>
            عرض الوظائف
          </Button>
        )}

        {step < 4 ? (
          <Button type='button' size='lg' onClick={next}>
            {step === 3 ? 'إنشاء الحساب' : 'متابعة'}
            <ChevronLeft className='size-4' aria-hidden='true' />
          </Button>
        ) : (
          <Button type='button' size='lg' onClick={() => goTo('/settings')}>
            إكمال ملفك
            <ChevronLeft className='size-4' aria-hidden='true' />
          </Button>
        )}
      </div>
    </WizardFrame>
  )
}
