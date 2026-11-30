import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check, CheckCircle2, ChevronLeft, ChevronRight, Eye, EyeOff,
  Globe, Mail, MapPin, Phone, ShieldCheck,
} from 'lucide-react'
import { DAYS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, fieldClass } from '@/components/kit'
import { FileUploadField, InteractiveLocationMap, SelfieCameraCapture, WizardFrame } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { cn } from '@/lib/utils'
import { DEMO_PASSWORD, demoEmail, demoFile } from '@/lib/demo'

const bigField = cn(fieldClass, 'min-h-12 text-[16px]')

const STEPS = [
  { id: 1, label: 'البيانات الأساسية' },
  { id: 2, label: 'نوع المساعدة' },
  { id: 3, label: 'الموقع الجغرافي' },
  { id: 4, label: 'تمهيد التحقق' },
  { id: 5, label: 'تحقق OTP' },
  { id: 6, label: 'مستندات الهوية' },
  { id: 7, label: 'التواصل الاجتماعي' },
  { id: 8, label: 'التحقق الحيوي' },
  { id: 9, label: 'موعد المقابلة' },
]

const GOV_CITIES = {
  الدقهلية: ['المنصورة', 'طلخا', 'ميت غمر', 'السنبلاوين'],
  القاهرة: ['مدينة نصر', 'المعادي', 'التجمع الخامس', 'مصر الجديدة'],
  الجيزة: ['الدقي', 'المهندسين', 'الشيخ زايد', '6 أكتوبر'],
  الإسكندرية: ['سموحة', 'سيدي جابر', 'المنتزه', 'ميامي'],
}

const INTERVIEW_TIMES = ['10:00 صباحاً', '12:00 ظهراً', '02:00 ظهراً', '05:00 مساءً', '07:00 مساءً']
const DEMO_OTP = '123456'

export default function VolunteerOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [done, setDone] = useState(false)
  const [createdId, setCreatedId] = useState(null)
  const [error, setError] = useState('')

  // Step 1
  const [fullName, setFullName] = useState('يوسف عبد الرحمن')
  const [email, setEmail] = useState(() => demoEmail('youssef.abdelrahman'))
  const [phone, setPhone] = useState('+201012345678')
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [confirmPassword, setConfirmPassword] = useState(DEMO_PASSWORD)
  const [showPass, setShowPass] = useState(false)

  // Step 2: Help Mode
  const [helpMode, setHelpMode] = useState('online_and_field')

  // Step 3: Location
  const [gov, setGov] = useState('الدقهلية')
  const [city, setCity] = useState('المنصورة')
  const [distanceKm, setDistanceKm] = useState(5)
  const [pin, setPin] = useState({ x: 50, y: 50, lat: 31.0409, lng: 31.3785 })

  // Step 5: OTP Verification
  const [otpChannel, setOtpChannel] = useState('phone')
  const [otpSent, setOtpSent] = useState(true)
  const [otpCode, setOtpCode] = useState(DEMO_OTP)
  const [resendSec, setResendSec] = useState(0)

  useEffect(() => {
    if (resendSec <= 0) return
    const timer = setInterval(() => setResendSec(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer)
  }, [resendSec])

  // Step 6: ID Docs
  const [idFront, setIdFront] = useState(() => demoFile('بطاقة-الوجه-الأمامي.jpg'))
  const [idBack, setIdBack] = useState(() => demoFile('بطاقة-الوجه-الخلفي.jpg'))

  // Step 7: Social Links
  const [instagram, setInstagram] = useState('')
  const [linkedin, setLinkedin] = useState('https://linkedin.com/in/youssef-abdelrahman')
  const [facebook, setFacebook] = useState('')

  // Step 8: Selfie
  const [selfie, setSelfie] = useState(`${import.meta.env.BASE_URL}1920x1080_Placeholder.png`)

  // Step 9: Interview Schedule
  const [interviewDay, setInterviewDay] = useState('الاثنين')
  const [interviewTime, setInterviewTime] = useState(INTERVIEW_TIMES[0])

  const changeGov = nextGov => {
    setGov(nextGov)
    setCity('')
    setError('')
  }

  const validate = s => {
    setError('')
    if (s === 1) {
      if (fullName.trim().length < 2) return setError('أدخل الاسم الكامل') || false
      if (!email.includes('@') || !email.includes('.')) return setError('أدخل بريداً إلكترونياً صحيحاً') || false
      if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) return setError('هذا البريد الإلكتروني مسجل بالفعل') || false
      if (phone.replace(/\D/g, '').length < 8) return setError('أدخل رقم هاتف صحيحاً') || false
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (password !== confirmPassword) return setError('كلمتا المرور غير متطابقتين') || false
    }
    if (s === 2) {
      if (!helpMode) return setError('اختر نوع المساعدة للمتابعة') || false
    }
    if (s === 3 && helpMode === 'online_and_field') {
      if (!gov) return setError('اختر المحافظة') || false
      if (!city) return setError('اختر المدينة') || false
    }
    if (s === 5) {
      if (!otpChannel) return setError('اختر وسيلة إرسال رمز التحقق أولاً') || false
      if (!otpSent) return setError('اضغط «إرسال رمز التحقق» أولاً') || false
      if (otpCode !== DEMO_OTP) return setError('رمز التحقق غير صحيح (الرمز التجريبي: 123456)') || false
    }
    if (s === 6) {
      if (!idFront || !idBack) return setError('يرجى رفع صورتي البطاقة الشخصية (الوجه الأمامي والخلفي)') || false
    }
    if (s === 7) {
      if (!instagram.trim() && !linkedin.trim() && !facebook.trim()) {
        return setError('أضف رابط حساب تواصل اجتماعي واحد على الأقل للتوثيق') || false
      }
    }
    if (s === 8) {
      if (!selfie) return setError('يرجى التقاط صورة أمامية واضحة للوجه لاستكمال التحقق') || false
    }
    if (s === 9) {
      if (!interviewDay) return setError('اختر اليوم المناسب للمقابلة') || false
      if (!interviewTime) return setError('اختر الوقت المناسب للمقابلة') || false
    }
    return true
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 9) {
      const uid = registerUser({
        password,
        role: 'volunteer',
        email,
        display_name: fullName,
        city: city || 'عن بُعد',
        phone,
        volunteer: {
          help_mode: helpMode,
          service_area: city || 'عن بُعد',
          governorate: gov || '',
          distance_km: helpMode === 'online_only' && !city ? 0 : distanceKm,
          pin: city ? pin : null,
          skill_level: 'beginner',
          weekly_hours: 4,
          skills: [1, 4],
          days: [interviewDay],
          otp_verified: true,
          id_docs: { front: idFront?.name, back: idBack?.name },
          socials: { instagram, linkedin, facebook },
          selfie_captured: true,
          interview_slot: `${interviewDay} — ${interviewTime}`,
        },
      })
      setCreatedId(uid)
      setDone(true)
      toast('تم تسجيل حساب المتطوع وحجز موعد المقابلة بنجاح')
      return
    }
    setStep(s => s + 1)
  }

  const goTo = path => {
    if (createdId) signIn(createdId)
    navigate(path)
  }

  if (done) {
    return (
      <WizardFrame steps={STEPS} current={STEPS.length + 1} title='حساب متطوع'>
      <div className='enter grid justify-items-center gap-4 py-6 text-center'>
        <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
          <CheckCircle2 className='size-8' strokeWidth={1.75} />
        </div>
        <div>
          <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تم إنشاء حسابك</h1>
          <p className='mt-2 max-w-md text-[16px] leading-[1.7] text-[#595959]'>
            أهلاً بك يا {fullName}، تم استلام بيانات التوثيق وحجز موعد المقابلة يوم <strong>{interviewDay}</strong> الساعة <strong>{interviewTime}</strong>.
          </p>
        </div>
        <Alert tone='info' className='w-full text-start'>
          حسابك الآن <strong>قيد المراجعة</strong> من قِبل فريق الإدارة حتى إتمام المقابلة الشخصية.
        </Alert>
        <div className='mt-4 flex flex-wrap justify-center gap-3'>
          <Button type='button' size='lg' onClick={() => goTo('/settings')}>
            إكمال إعدادات الحساب
            <ChevronLeft className='size-4' />
          </Button>
          <Button type='button' variant='outline' size='lg' onClick={() => goTo('/volunteer')}>
            الانتقال إلى لوحة المتطوع
          </Button>
        </div>
      </div>
      </WizardFrame>
    )
  }

  return (
    <WizardFrame steps={STEPS} current={step} title='حساب متطوع'>

      <div className='enter min-h-[290px]' key={step}>
        {/* STEP 1: Basic Volunteer Account Info */}
        {step === 1 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>بيانات حسابك</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>أدخل بياناتك الشخصية لإنشاء حساب التطوع.</p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='v-name' className='text-[15px] font-medium'>الاسم الكامل</label>
                <input id='v-name' value={fullName} onChange={e => { setFullName(e.target.value); setError('') }} placeholder='عمر خالد' className={bigField} />
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-phone' className='text-[15px] font-medium'>رقم الهاتف</label>
                <input id='v-phone' type='tel' dir='ltr' value={phone} onChange={e => { setPhone(e.target.value.replace(/[^\d+]/g, '')); setError('') }} placeholder='+201012345678' className={cn(bigField, 'text-end')} />
              </div>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='v-email' className='text-[15px] font-medium'>البريد الإلكتروني</label>
              <input id='v-email' type='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='name@example.com' className={cn(bigField, 'text-end')} />
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='v-pass' className='text-[15px] font-medium'>كلمة المرور</label>
                <div className='relative'>
                  <input id='v-pass' type={showPass ? 'text' : 'password'} dir='ltr' value={password} onChange={e => { setPassword(e.target.value); setError('') }} placeholder='6 أحرف على الأقل' className={cn(bigField, 'pl-10 text-end')} />
                  <button type='button' onClick={() => setShowPass(s => !s)} aria-label='إظهار أو إخفاء كلمة المرور' className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'>
                    {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
                  </button>
                </div>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-pass2' className='text-[15px] font-medium'>تأكيد كلمة المرور</label>
                <input id='v-pass2' type={showPass ? 'text' : 'password'} dir='ltr' value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} placeholder='أعد إدخال كلمة المرور' className={cn(bigField, 'text-end')} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Help Mode Selection Cards */}
        {step === 2 && (
          <div className='grid gap-5'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تحديد نوع المساعدة</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>اختر الطريقة التي تفضل تقديم المساعدة بها للمستفيدين.</p>
            </div>

            <div className='grid gap-3.5'>
              {[
                {
                  id: 'online_only',
                  title: 'أونلاين فقط (Online Only)',
                  desc: 'تقديم المساعدة عن بُعد عبر المكالمات الصوتية أو مكالمات الفيديو والشرح.',
                  icon: Globe,
                },
                {
                  id: 'online_and_field',
                  title: 'أونلاين وأوفلاين (Online & Offline)',
                  desc: 'تقديم المساعدة ميدانياً وعن بُعد، مع تحديد نطاق الموقع الجغرافي من البداية حتى النهاية.',
                  icon: MapPin,
                },
              ].map(opt => {
                const Icon = opt.icon
                const selected = helpMode === opt.id
                return (
                  <button
                    key={opt.id}
                    type='button'
                    aria-pressed={selected}
                    onClick={() => setHelpMode(opt.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4 text-start transition-colors',
                      selected ? 'border-[#174B4E] bg-[#F4F9F9] ring-1 ring-[#174B4E]' : 'border-[#172B2C]/14 hover:border-[#174B4E]/50',
                    )}
                  >
                    <div className='flex items-start gap-3.5'>
                      <span
                        aria-hidden='true'
                        className={cn(
                          'mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                          selected ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/25 bg-white',
                        )}
                      >
                        {selected && <Check className='size-3.5' strokeWidth={2.8} />}
                      </span>
                      <div>
                        <span className='block text-[16px] font-semibold text-[#172B2C]'>{opt.title}</span>
                        <span className='mt-1 block text-[13px] leading-relaxed text-[#595959]'>{opt.desc}</span>
                      </div>
                    </div>
                    <span className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
                      <Icon className='size-6' strokeWidth={1.75} />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Geographic Location & Interactive Map */}
        {step === 3 && (
          <div className='grid gap-4'>
            <div className='flex flex-wrap items-start justify-between gap-2'>
              <div>
                <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>
                  تحديد الموقع الجغرافي {helpMode === 'online_only' && <span className='text-[14px] font-normal text-[#595959]'>(اختياري)</span>}
                </h1>
                <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>
                  {helpMode === 'online_only'
                    ? 'اخترت المساعدة أونلاين فقط؛ يمكنك تحديد موقعك الآن أو تخطي هذه الخطوة وتفعيله لاحقاً من إعدادات الحساب.'
                    : 'حدد المحافظة والمدينة ونطاق الحركة لتلقي الطلبات الأقرب لك.'}
                </p>
              </div>
              {helpMode === 'online_only' && (
                <Button type='button' variant='ghost' size='sm' onClick={() => { setError(''); setStep(4) }}>
                  تخطي هذه الخطوة
                </Button>
              )}
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='v-gov' className='text-[15px] font-medium'>المحافظة</label>
                <select id='v-gov' value={gov} onChange={e => changeGov(e.target.value)} className={bigField}>
                  <option value=''>اختر المحافظة</option>
                  {Object.keys(GOV_CITIES).map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-city' className='text-[15px] font-medium'>المدينة</label>
                <select id='v-city' value={city} disabled={!gov} onChange={e => { setCity(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر المدينة</option>
                  {(GOV_CITIES[gov] || []).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className='grid gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
              <div className='flex items-center justify-between text-[14px]'>
                <label htmlFor='v-dist' className='font-medium text-[#172B2C]'>نطاق المسافة المتاحة للتحرك</label>
                <span className='font-semibold tabular-nums text-[#174B4E]'>{distanceKm} كم</span>
              </div>
              <input
                id='v-dist'
                type='range'
                min={1}
                max={30}
                value={distanceKm}
                onChange={e => setDistanceKm(Number(e.target.value))}
                className='w-full accent-[#174B4E]'
              />
            </div>

            <InteractiveLocationMap pin={pin} onChange={setPin} radiusKm={distanceKm} areaLabel={gov && city ? `${gov} - ${city}` : 'اختر المحافظة والمدينة'} />
          </div>
        )}

        {/* STEP 4: Verification Intro Screen */}
        {step === 4 && (
          <div className='grid justify-items-center gap-5 py-6 text-center'>
            <div className='flex size-16 items-center justify-center rounded-2xl bg-[#E3EFEF] text-[#174B4E]'>
              <ShieldCheck className='size-9' strokeWidth={1.75} />
            </div>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>التحقق من الهوية</h1>
              <p className='mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#595959]'>
                لضمان أمان وسلامة المجتمع، نحتاج إلى التحقق من هويتك قبل تفعيل الحساب.
              </p>
            </div>
            <Alert tone='info' className='w-full text-start'>
              تشمل الخطوات التالية: رمز تحقق (OTP)، صورة البطاقة الشخصية، روابط التواصل، صورة للوجه، واختيار موعد مقابلة قصيرة.
            </Alert>
            <Button type='button' size='lg' onClick={next}>
              بدء التحقق
              <ChevronLeft className='size-4' />
            </Button>
          </div>
        )}

        {/* STEP 5: OTP Verification */}
        {step === 5 && (
          <div className='grid gap-5'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>التحقق من وسيلة التواصل</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>اختر الوسيلة المفضلة لاستلام رمز التحقق المكون من 6 أرقام.</p>
            </div>

            <div className='grid gap-3 sm:grid-cols-2'>
              {[
                { id: 'phone', label: 'عبر رقم الهاتف', value: phone || '+2010...', icon: Phone },
                { id: 'email', label: 'عبر البريد الإلكتروني', value: email || 'name@example.com', icon: Mail },
              ].map(ch => {
                const Icon = ch.icon
                const active = otpChannel === ch.id
                return (
                  <button
                    key={ch.id}
                    type='button'
                    aria-pressed={active}
                    onClick={() => { setOtpChannel(ch.id); setOtpSent(false); setOtpCode(''); setError('') }}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border bg-white p-3.5 text-start transition-colors',
                      active ? 'border-2 border-[#174B4E]' : 'border-[#172B2C]/16 hover:border-[#174B4E]/40',
                    )}
                  >
                    <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E3EFEF] text-[#174B4E]'>
                      <Icon className='size-5' />
                    </span>
                    <span className='min-w-0'>
                      <span className='block text-[14px] font-semibold text-[#172B2C]'>{ch.label}</span>
                      <span className='block truncate text-[12px] text-[#595959]'><bdi dir='ltr'>{ch.value}</bdi></span>
                    </span>
                  </button>
                )
              })}
            </div>

            {!otpSent ? (
              <div>
                <Button
                  type='button'
                  onClick={() => {
                    if (!otpChannel) return setError('اختر وسيلة إرسال رمز التحقق أولاً')
                    setError('')
                    setOtpSent(true)
                    setResendSec(30)
                    toast('تم إرسال رمز التحقق (الرمز التجريبي: 123456)', 'info')
                  }}
                >
                  إرسال رمز التحقق
                </Button>
              </div>
            ) : (
              <div className='grid gap-3 rounded-xl border border-[#172B2C]/14 bg-white p-5'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <p className='text-[14px] font-medium text-[#172B2C]'>أدخل رمز التحقق المرسل إليك</p>
                  <button
                    type='button'
                    disabled={resendSec > 0}
                    onClick={() => {
                      setResendSec(30)
                      toast('تمت إعادة إرسال رمز التحقق (الرمز التجريبي: 123456)', 'info')
                    }}
                    className='text-[13px] font-medium text-[#174B4E] underline underline-offset-4 disabled:cursor-not-allowed disabled:text-[#595959] disabled:no-underline'
                  >
                    {resendSec > 0 ? `إعادة الإرسال بعد ${resendSec} ث` : 'إعادة إرسال الرمز'}
                  </button>
                </div>
                <div dir='ltr'>
                  <InputOTP maxLength={6} value={otpCode} onChange={v => { setOtpCode(v); setError('') }}>
                    <InputOTPGroup className='w-full justify-center gap-2.5 *:data-[slot=input-otp-slot]:rounded-lg *:data-[slot=input-otp-slot]:border'>
                      {[0, 1, 2, 3, 4, 5].map(i => <InputOTPSlot key={i} index={i} className='size-11 text-lg tabular-nums' />)}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <p className='text-center text-[13px] text-[#595959]'>الرمز التجريبي: <bdi dir='ltr' className='font-semibold text-[#172B2C]'>123456</bdi></p>
              </div>
            )}
          </div>
        )}

        {/* STEP 6: ID Documents Upload */}
        {step === 6 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>رفع مستندات الهوية</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>ارفع صورة واضحة للبطاقة الشخصية من الوجهين. تُحفظ المستندات مشفّرة للتحقق فقط.</p>
            </div>
            <div className='grid gap-4 sm:grid-cols-2'>
              <FileUploadField id='v-idf' label='البطاقة الشخصية (الوجه الأمامي)' hint='صورة واضحة ومقروءة' value={idFront} onChange={setIdFront} />
              <FileUploadField id='v-idb' label='البطاقة الشخصية (الوجه الخلفي)' hint='صورة واضحة ومقروءة' value={idBack} onChange={setIdBack} />
            </div>
          </div>
        )}

        {/* STEP 7: Social Media Accounts */}
        {step === 7 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>حسابات التواصل الاجتماعي</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>أدخل روابط حساباتك الشخصية لتعزيز الموثوقية أثناء المراجعة (حساب واحد على الأقل).</p>
            </div>
            <div className='grid gap-3'>
              <div className='grid gap-1.5'>
                <label htmlFor='v-ig' className='text-[15px] font-medium'>إنستغرام (Instagram)</label>
                <input id='v-ig' type='url' dir='ltr' value={instagram} onChange={e => setInstagram(e.target.value)} placeholder='https://instagram.com/username' className={`${bigField} text-end`} />
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-li' className='text-[15px] font-medium'>لينكد إن (LinkedIn)</label>
                <input id='v-li' type='url' dir='ltr' value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder='https://linkedin.com/in/username' className={`${bigField} text-end`} />
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-fb' className='text-[15px] font-medium'>فيسبوك (Facebook)</label>
                <input id='v-fb' type='url' dir='ltr' value={facebook} onChange={e => setFacebook(e.target.value)} placeholder='https://facebook.com/username' className={`${bigField} text-end`} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: Biometric Selfie Verification */}
        {step === 8 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>صورة للتحقق من وجهك</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>
                نحتاج إلى صورة واضحة للتأكد من هويتك واستكمال إجراءات التحقق.
              </p>
            </div>

            <SelfieCameraCapture value={selfie} onChange={setSelfie} />

            <Alert tone='info'>
              تُستخدم صورتك للتحقق من هويتك فقط، ويتم التعامل معها بسرية تامة.
            </Alert>
          </div>
        )}

        {/* STEP 9: Interview Schedule */}
        {step === 9 && (
          <div className='grid gap-5'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تحديد موعد المقابلة الشخصية</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>اختر اليوم والوقت المناسبين لإجراء مقابلة قصيرة عبر الإنترنت مع فريق همزة وصل.</p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='v-iday' className='text-[15px] font-medium'>اليوم المناسب</label>
                <select id='v-iday' value={interviewDay} onChange={e => { setInterviewDay(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر اليوم المناسب</option>
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='v-itime' className='text-[15px] font-medium'>الوقت المناسب</label>
                <select id='v-itime' value={interviewTime} onChange={e => { setInterviewTime(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر الوقت المناسب</option>
                  {INTERVIEW_TIMES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            {interviewDay && interviewTime && (
              <Alert tone='success' title='ملخص الموعد المختار'>
                ستُعقد المقابلة القصيرة يوم <strong>{interviewDay}</strong> الساعة <strong>{interviewTime}</strong>، وسنرسل لك الرابط عبر بريدك الإلكتروني.
              </Alert>
            )}
          </div>
        )}
      </div>

      {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

      {/* Footer Navigation (Step 4 has its own central CTA button) */}
      <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
        <Button type='button' variant='outline' onClick={() => (step === 1 ? onBackToRole() : setStep(s => s - 1))}>
          <ChevronRight className='size-4' />
          السابق
        </Button>

        {step !== 4 && (
          <Button type='button' onClick={next}>
            {step === 9 ? 'تأكيد الموعد وإنشاء الحساب' : 'متابعة'}
            <ChevronLeft className='size-4' />
          </Button>
        )}
      </div>
    </WizardFrame>
  )
}
