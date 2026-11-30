import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react'
import { CITIES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, fieldClass } from '@/components/kit'
import { FileUploadField, WizardFrame } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DEMO_PASSWORD, demoEmail, demoFile } from '@/lib/demo'

const bigField = cn(fieldClass, 'min-h-12 text-[16px]')

const STEPS = [
  { id: 1, label: 'بيانات الحساب' },
  { id: 2, label: 'ملف الجمعية' },
  { id: 3, label: 'التحقق والموافقة' },
  { id: 4, label: 'التأكيد' },
]

const ASSOC_FIELDS = [
  'التأهيل والتدريب المهني',
  'الدعم التعليمي والأكاديمي',
  'الأجهزة التعويضية والتقنيات المساعدة',
  'الدعم النفسي والاجتماعي',
  'الدمج المجتمعي والأنشطة',
  'أخرى',
]
const COUNTRY_CODES = ['+20', '+966', '+971', '+962']

export default function AssociationOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [createdId, setCreatedId] = useState(null)

  // Step 1: Basic Account Info
  const [assocName, setAssocName] = useState('جمعية الأمل لذوي الإعاقة')
  const [email, setEmail] = useState(() => demoEmail('info.alamal'))
  const [countryCode, setCountryCode] = useState('+20')
  const [phone, setPhone] = useState('1098765432')
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [confirmPassword, setConfirmPassword] = useState(DEMO_PASSWORD)
  const [showPass, setShowPass] = useState(false)

  // Step 2: Association Profile
  const [field, setField] = useState(ASSOC_FIELDS[0])
  const [city, setCity] = useState('المنصورة')
  const [about, setAbout] = useState('نقدم برامج تأهيل مهني ودورات حاسب آلي لذوي الإعاقة في الدقهلية، ونساعد في استخراج بطاقة الخدمات المتكاملة.')

  // Step 3: Verification & Terms
  const [logoFile, setLogoFile] = useState(() => demoFile('شعار-الأمل.png'))
  const [licenseDoc, setLicenseDoc] = useState(() => demoFile('مستند-الإشهار.pdf'))
  const [agreedTerms, setAgreedTerms] = useState(true)

  const validate = s => {
    setError('')
    if (s === 1) {
      if (assocName.trim().length < 2) return setError('أدخل اسم الجمعية') || false
      if (!email.includes('@') || !email.includes('.')) return setError('أدخل البريد الإلكتروني الرسمي للجمعية بشكل صحيح') || false
      if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
        return setError('هذا البريد الإلكتروني مسجل بالفعل') || false
      }
      if (phone.replace(/\D/g, '').length < 8) return setError('أدخل رقم هاتف صحيحاً') || false
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (password !== confirmPassword) return setError('كلمتا المرور غير متطابقتين') || false
    }
    if (s === 2) {
      if (!field) return setError('اختر مجال عمل الجمعية') || false
      if (!city) return setError('اختر المدينة / المقر الرئيسي') || false
      if (about.trim().length < 10) return setError('اكتب نبذة مختصرة عن الجمعية لا تقل عن 10 أحرف') || false
    }
    if (s === 3) {
      if (!licenseDoc) return setError('يرجى رفع مستند ترخيص أو إشهار الجمعية للمراجعة') || false
      if (!agreedTerms) return setError('يجب الموافقة على شروط الاستخدام وسياسة الخصوصية') || false
    }
    return true
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 3) {
      const uid = registerUser({
        password,
        role: 'association',
        email,
        display_name: assocName,
        city,
        phone: `${countryCode}${phone}`,
        organization: {
          name: assocName.trim(),
          field,
          description: about.trim(),
          logo_name: logoFile?.name || null,
          license_doc: licenseDoc?.name || null,
        },
      })
      setCreatedId(uid)
      toast('تم تسجيل الجمعية وإرسال طلب الاعتماد للإدارة')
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
    <WizardFrame steps={STEPS} current={step} title='حساب جمعية'>

      <div className='enter min-h-[280px]' key={step}>
        {/* STEP 1: Basic Info */}
        {step === 1 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>بيانات حساب الجمعية</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>أدخل بيانات التسجيل الرسمية الخاصة بالجمعية.</p>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='a-name' className='text-[15px] font-medium'>اسم الجمعية</label>
              <input id='a-name' value={assocName} onChange={e => { setAssocName(e.target.value); setError('') }} placeholder='جمعية النور للتأهيل والدعم' className={bigField} />
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='a-email' className='text-[15px] font-medium'>البريد الإلكتروني الرسمي</label>
                <input id='a-email' type='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='info@association.org' className={cn(bigField, 'text-end')} />
              </div>

              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='a-phone' className='text-[15px] font-medium'>رقم الهاتف</label>
                <div
                  dir='ltr'
                  className='flex w-full items-stretch overflow-hidden rounded-lg border border-[#172B2C]/20 bg-white transition-colors focus-within:border-[#174B4E] focus-within:ring-3 focus-within:ring-[#174B4E]/15'
                >
                  <select
                    aria-label='رمز الدولة'
                    value={countryCode}
                    onChange={e => { setCountryCode(e.target.value); setError('') }}
                    className='w-[82px] shrink-0 border-r border-[#172B2C]/15 bg-[#F5E8DF]/40 px-2 py-2 text-[14px] font-medium tabular-nums text-[#172B2C] focus:outline-none'
                  >
                    {COUNTRY_CODES.map(code => <option key={code} value={code}>{code}</option>)}
                  </select>
                  <input
                    id='a-phone'
                    type='tel'
                    inputMode='numeric'
                    value={phone}
                    onChange={e => { setPhone(e.target.value.replace(/[^\d]/g, '')); setError('') }}
                    placeholder='1012345678'
                    className='min-w-0 flex-1 bg-transparent px-3 py-2 text-[15px] tabular-nums text-[#172B2C] placeholder:text-[#595959] focus:outline-none'
                  />
                </div>
              </div>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='a-pass' className='text-[15px] font-medium'>كلمة المرور</label>
                <div className='relative'>
                  <input id='a-pass' type={showPass ? 'text' : 'password'} dir='ltr' value={password} onChange={e => { setPassword(e.target.value); setError('') }} placeholder='6 أحرف على الأقل' className={cn(bigField, 'pl-10 text-end')} />
                  <button type='button' onClick={() => setShowPass(s => !s)} aria-label='إظهار أو إخفاء كلمة المرور' className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'>
                    {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
                  </button>
                </div>
              </div>
              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='a-pass2' className='text-[15px] font-medium'>تأكيد كلمة المرور</label>
                <input id='a-pass2' type={showPass ? 'text' : 'password'} dir='ltr' value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} placeholder='أعد إدخال كلمة المرور' className={cn(bigField, 'text-end')} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Association Profile */}
        {step === 2 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تهيئة ملف الجمعية</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>عرّف المستفيدين بمجال خدمات الجمعية ونطاق عملها.</p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid gap-1.5'>
                <label htmlFor='a-field' className='text-[15px] font-medium'>مجال العمل</label>
                <select id='a-field' value={field} onChange={e => { setField(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر مجال عمل الجمعية</option>
                  {ASSOC_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='a-city' className='text-[15px] font-medium'>المقر الرئيسي</label>
                <select id='a-city' value={city} onChange={e => { setCity(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر المدينة</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='a-about' className='text-[15px] font-medium'>نبذة عن الجمعية</label>
              <textarea id='a-about' rows={4} value={about} onChange={e => { setAbout(e.target.value); setError('') }} placeholder='نقدم برامج تدريبية واستشارات وخدمات دعم مجتمعي لأصحاب الإعاقة...' className={bigField} />
            </div>
          </div>
        )}

        {/* STEP 3: Verification & Terms */}
        {step === 3 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>التحقق واعتماد الجمعية</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>ارفع مستند الإشهار الرسمي لاعتماد الجمعية والظهور في الدليل.</p>
            </div>

            <FileUploadField id='a-logo' label='شعار الجمعية' hint='PNG أو JPG بحجم مناسب' value={logoFile} onChange={setLogoFile} optional />
            <FileUploadField id='a-lic' label='مستند إشهار / ترخيص الجمعية' hint='PDF أو صورة واضحة' accept='.pdf,image/*' isImage={false} value={licenseDoc} onChange={v => { setLicenseDoc(v); setError('') }} />

            <Alert tone='info'>تبدأ الجمعية بحالة «قيد المراجعة» ولا تظهر في الدليل العام قبل اعتماد الإدارة.</Alert>

            <Checkbox id='a-terms' checked={agreedTerms} onChange={v => { setAgreedTerms(v); setError('') }} label='أؤكد صحة البيانات والمستندات وأوافق على شروط الاستخدام وسياسة الخصوصية' />
          </div>
        )}

        {/* STEP 4: Final Confirmation */}
        {step === 4 && (
          <div className='grid justify-items-center gap-4 py-6 text-center'>
            <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
              <CheckCircle2 className='size-8' strokeWidth={1.75} />
            </div>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تم إنشاء حسابك</h1>
              <p className='mt-2 max-w-md text-[16px] leading-[1.7] text-[#595959]'>
                تم تسجيل «{assocName}» واستلام مستندات الاعتماد بنجاح. يمكنك الآن استكمال إعدادات الحساب أو الانتقال للوحة الجمعية.
              </p>
            </div>
            <Alert tone='info' className='w-full text-start'>
              حالة اعتماد الجمعية الآن: <strong>قيد المراجعة</strong> من قِبل الإدارة، وستظهر خدماتكم في الدليل فور الاعتماد.
            </Alert>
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
          <Button type='button' variant='ghost' onClick={() => goTo('/association')}>
            الانتقال إلى لوحة الجمعية
          </Button>
        )}

        {step < 4 ? (
          <Button type='button' onClick={next}>
            {step === 3 ? 'إنشاء حساب الجمعية' : 'متابعة'}
            <ChevronLeft className='size-4' />
          </Button>
        ) : (
          <Button type='button' size='lg' onClick={() => goTo('/settings')}>
            إكمال إعدادات الحساب
            <ChevronLeft className='size-4' />
          </Button>
        )}
      </div>
    </WizardFrame>
  )
}
