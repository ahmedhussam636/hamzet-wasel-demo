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
  { id: 2, label: 'ملف الشركة' },
  { id: 3, label: 'الهوية البصرية' },
  { id: 4, label: 'التحقق' },
  { id: 5, label: 'التأكيد' },
]

const FIELDS = ['تطوير البرمجيات والتكنولوجيا', 'الخدمات المصرفية والمالية', 'الرعاية الصحية', 'التعليم والتدريب', 'التجارة والتجزئة', 'الخدمات اللوجستية', 'أخرى']
const EMP_COUNTS = ['1 – 19 موظفاً', '20 – 50 موظفاً', '51 – 200 موظف', 'أكثر من 200 موظف']
const COUNTRY_CODES = ['+20', '+966', '+971', '+962']

export default function CompanyOnboarding({ onBackToRole }) {
  const navigate = useNavigate()
  const { db, registerUser, signIn } = useStore()
  const { toast } = useToast()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [createdId, setCreatedId] = useState(null)

  // Step 1: Basic Info
  const [companyName, setCompanyName] = useState('دلتا للحلول الرقمية')
  const [email, setEmail] = useState(() => demoEmail('hr.delta'))
  const [countryCode, setCountryCode] = useState('+20')
  const [phone, setPhone] = useState('1012345678')
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [confirmPassword, setConfirmPassword] = useState(DEMO_PASSWORD)
  const [showPass, setShowPass] = useState(false)

  // Step 2: Company Setup
  const [field, setField] = useState(FIELDS[0])
  const [hqCity, setHqCity] = useState('المنصورة')
  const [empCount, setEmpCount] = useState(EMP_COUNTS[1])
  const [about, setAbout] = useState('شركة برمجيات في المنصورة تطور تطبيقات للويب والجوال، ومكتبنا في الدور الأرضي بمدخل بدون درج.')

  // Step 3: Visual Identity
  const [logoFile, setLogoFile] = useState(() => demoFile('شعار-دلتا.png'))
  const [coverFile, setCoverFile] = useState(() => demoFile('غلاف-دلتا.jpg'))

  // Step 4: Company Verification
  const [commercialReg, setCommercialReg] = useState(() => demoFile('السجل-التجاري.pdf'))
  const [taxCard, setTaxCard] = useState(() => demoFile('البطاقة-الضريبية.pdf'))
  const [addressProof, setAddressProof] = useState(() => demoFile('إثبات-العنوان.pdf'))
  const [agreedTerms, setAgreedTerms] = useState(true)

  const validate = s => {
    setError('')
    if (s === 1) {
      if (companyName.trim().length < 2) return setError('أدخل اسم الشركة') || false
      if (!email.includes('@') || !email.includes('.')) return setError('أدخل البريد الإلكتروني الرسمي للشركة بشكل صحيح') || false
      if (db.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) return setError('هذا البريد الإلكتروني مسجل بالفعل') || false
      if (phone.replace(/\D/g, '').length < 8) return setError('أدخل رقم هاتف صحيحاً') || false
      if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف') || false
      if (password !== confirmPassword) return setError('كلمتا المرور غير متطابقتين') || false
    }
    if (s === 2) {
      if (!field) return setError('اختر مجال عمل الشركة') || false
      if (!hqCity) return setError('اختر المقر الرئيسي للشركة') || false
      if (!empCount) return setError('اختر عدد موظفي الشركة') || false
      if (about.trim().length < 10) return setError('اكتب نبذة مختصرة عن الشركة لا تقل عن 10 أحرف') || false
    }
    if (s === 3) {
      if (!logoFile) return setError('يرجى رفع شعار الشركة للمتابعة') || false
    }
    if (s === 4) {
      if (!commercialReg || !taxCard || !addressProof) return setError('يرجى رفع جميع مستندات التحقق الثلاثة (السجل التجاري، البطاقة الضريبية، وإثبات العنوان)') || false
      if (!agreedTerms) return setError('يجب الموافقة على شروط الاستخدام وسياسة الخصوصية') || false
    }
    return true
  }

  const next = () => {
    if (!validate(step)) return
    if (step === 4) {
      const uid = registerUser({
        password,
        role: 'company',
        email,
        display_name: companyName,
        city: hqCity,
        phone: `${countryCode}${phone}`,
        organization: {
          name: companyName.trim(),
          field,
          description: about.trim(),
          employee_count: empCount,
          logo_name: logoFile?.name || null,
          cover_name: coverFile?.name || null,
          verification_docs: {
            commercial_register: commercialReg?.name,
            tax_card: taxCard?.name,
            address_proof: addressProof?.name,
          },
        },
      })
      setCreatedId(uid)
      toast('تم إنشاء حساب الشركة وإرسال مستندات التحقق للمراجعة')
      setStep(5)
      return
    }
    setStep(s => s + 1)
  }

  const goTo = path => {
    if (createdId) signIn(createdId)
    navigate(path)
  }

  return (
    <WizardFrame steps={STEPS} current={step} title='حساب شركة'>

      <div className='enter min-h-[290px]' key={step}>
        {/* STEP 1: Basic Company Account Info */}
        {step === 1 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>بيانات حساب الشركة</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>أدخل بيانات التسجيل الرسمية الخاصة بالشركة.</p>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='c-name' className='text-[15px] font-medium'>اسم الشركة</label>
              <input id='c-name' value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder='نوران للبرمجيات' className={bigField} />
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='c-email' className='text-[15px] font-medium'>البريد الإلكتروني الرسمي</label>
                <input id='c-email' type='email' dir='ltr' value={email} onChange={e => { setEmail(e.target.value); setError('') }} placeholder='hr@company.com' className={cn(bigField, 'text-end')} />
              </div>

              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='c-phone' className='text-[15px] font-medium'>رقم الهاتف</label>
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
                    id='c-phone'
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
                <label htmlFor='c-pass' className='text-[15px] font-medium'>كلمة المرور</label>
                <div className='relative'>
                  <input id='c-pass' type={showPass ? 'text' : 'password'} dir='ltr' value={password} onChange={e => { setPassword(e.target.value); setError('') }} placeholder='6 أحرف على الأقل' className={cn(bigField, 'pl-10 text-end')} />
                  <button type='button' onClick={() => setShowPass(s => !s)} aria-label='إظهار أو إخفاء كلمة المرور' className='absolute inset-y-0 left-0 flex items-center pl-3 text-[#595959] hover:text-[#172B2C]'>
                    {showPass ? <Eye className='size-4' /> : <EyeOff className='size-4' />}
                  </button>
                </div>
              </div>
              <div className='grid min-w-0 gap-1.5'>
                <label htmlFor='c-pass2' className='text-[15px] font-medium'>تأكيد كلمة المرور</label>
                <input id='c-pass2' type={showPass ? 'text' : 'password'} dir='ltr' value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setError('') }} placeholder='أعد إدخال كلمة المرور' className={cn(bigField, 'text-end')} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Company Setup */}
        {step === 2 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تهيئة ملف الشركة</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>عرّف الباحثين عن عمل بمجال شركتك ومقرها وحجم فريقها.</p>
            </div>

            <div className='grid gap-4 sm:grid-cols-3'>
              <div className='grid gap-1.5'>
                <label htmlFor='c-field' className='text-[15px] font-medium'>مجال العمل</label>
                <select id='c-field' value={field} onChange={e => { setField(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر مجال العمل</option>
                  {FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='c-hq' className='text-[15px] font-medium'>المقر الرئيسي</label>
                <select id='c-hq' value={hqCity} onChange={e => { setHqCity(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر المقر الرئيسي</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className='grid gap-1.5'>
                <label htmlFor='c-emp' className='text-[15px] font-medium'>عدد الموظفين</label>
                <select id='c-emp' value={empCount} onChange={e => { setEmpCount(e.target.value); setError('') }} className={bigField}>
                  <option value=''>اختر عدد الموظفين</option>
                  {EMP_COUNTS.map(ec => <option key={ec} value={ec}>{ec}</option>)}
                </select>
              </div>
            </div>

            <div className='grid gap-1.5'>
              <label htmlFor='c-about' className='text-[15px] font-medium'>نبذة عن الشركة</label>
              <textarea id='c-about' rows={4} value={about} onChange={e => { setAbout(e.target.value); setError('') }} placeholder='شركة متخصصة في تطوير البرمجيات وتوفير بيئة عمل دامجة ومرنة...' className={bigField} />
            </div>
          </div>
        )}

        {/* STEP 3: Visual Identity */}
        {step === 3 && (
          <div className='grid gap-5'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>شعار الشركة وصورة الغلاف</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>ارفع شعار الشركة وصورة الغلاف ليتعرف عليها الباحثون عن عمل.</p>
            </div>

            <FileUploadField id='c-logo' label='الصورة الشخصية / شعار الشركة' hint='PNG أو JPG بحجم مناسب' value={logoFile} onChange={setLogoFile} />
            <FileUploadField id='c-cover' label='صورة الغلاف' hint='صورة عريضة لواجهة صفحة الشركة' value={coverFile} onChange={setCoverFile} optional />
          </div>
        )}

        {/* STEP 4: Company Verification */}
        {step === 4 && (
          <div className='grid gap-4'>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>التحقق من الشركة</h1>
              <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>ارفع المستندات الرسمية لاعتماد الشركة والسماح بنشر الوظائف الدامجة.</p>
            </div>

            <FileUploadField id='c-reg' label='السجل التجاري' hint='PDF أو صورة واضحة' accept='.pdf,image/*' isImage={false} value={commercialReg} onChange={setCommercialReg} />
            <FileUploadField id='c-tax' label='البطاقة الضريبية / التجارية' hint='PDF أو صورة واضحة' accept='.pdf,image/*' isImage={false} value={taxCard} onChange={setTaxCard} />
            <FileUploadField id='c-addr' label='مستند إثبات العنوان' hint='إيصال مرافق أو عقد مقر رسمي' accept='.pdf,image/*' isImage={false} value={addressProof} onChange={setAddressProof} />

            <Checkbox id='c-terms' checked={agreedTerms} onChange={setAgreedTerms} label='أؤكد صحة المستندات المرفوعة وأوافق على شروط الاستخدام وسياسة الخصوصية' />
          </div>
        )}

        {/* STEP 5: Final Confirmation */}
        {step === 5 && (
          <div className='grid justify-items-center gap-4 py-6 text-center'>
            <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
              <CheckCircle2 className='size-8' strokeWidth={1.75} />
            </div>
            <div>
              <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تم إنشاء حسابك</h1>
              <p className='mt-2 max-w-md text-[16px] leading-[1.7] text-[#595959]'>
                تم تسجيل «{companyName}» واستلام مستندات التحقق بنجاح. يمكنك الآن استكمال إعدادات الحساب أو الانتقال للوحة الشركة.
              </p>
            </div>
            <Alert tone='info' className='w-full text-start'>
              حالة اعتماد الشركة الآن: <strong>قيد المراجعة</strong> من قِبل الإدارة، وسيُتاح نشر الوظائف فور الاعتماد.
            </Alert>
          </div>
        )}
      </div>

      {error && <Alert tone='error' className='mt-4'>{error}</Alert>}

      <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
        {step < 5 ? (
          <Button type='button' variant='outline' onClick={() => (step === 1 ? onBackToRole() : setStep(s => s - 1))}>
            <ChevronRight className='size-4' />
            السابق
          </Button>
        ) : (
          <Button type='button' variant='ghost' onClick={() => goTo('/company')}>
            الانتقال إلى لوحة الشركة
          </Button>
        )}

        {step < 5 ? (
          <Button type='button' onClick={next}>
            {step === 4 ? 'إنشاء حساب الشركة' : 'متابعة'}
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
