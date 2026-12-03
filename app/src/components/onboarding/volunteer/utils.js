import { fieldClass } from '@/components/kit'
import { pick, isEgyptMobile, normalizeEgyptPhone, MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const bigField = cn(fieldClass, 'min-h-12 text-[16px]')
export const stepTitle = 'text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'
export const stepLead = 'mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'

export const STEPS = [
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
export const LAST_STEP = STEPS.length

export const INTERVIEW_TIMES = [
  { value: '10:00', label: '10:00 صباحاً' },
  { value: '12:00', label: '12:00 ظهراً' },
  { value: '14:00', label: '02:00 ظهراً' },
  { value: '17:00', label: '05:00 مساءً' },
  { value: '19:00', label: '07:00 مساءً' },
]
export const timeLabel = v => INTERVIEW_TIMES.find(t => t.value === v)?.label || v

export const SOCIALS = [
  { key: 'instagram', label: 'إنستغرام (Instagram)', placeholder: 'https://instagram.com/username', host: /(^|\.)instagram\.com$/i },
  { key: 'linkedin', label: 'لينكد إن (LinkedIn)', placeholder: 'https://linkedin.com/in/username', host: /(^|\.)linkedin\.com$/i },
  { key: 'facebook', label: 'فيسبوك (Facebook)', placeholder: 'https://facebook.com/username', host: /(^|\.)(facebook|fb)\.com$/i },
]

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'
export const MAX_IMAGE_MB = 5
const IMAGE_TYPES = new Set(IMAGE_ACCEPT.split(','))

// Map centre used until the volunteer picks a point (not sent unless a location is chosen)
export const DEFAULT_PIN = { x: 50, y: 50, lat: 31.0409, lng: 31.3785 }

export const INITIAL_FORM = {
  fullName: '', email: '', phone: '', password: '', confirmPassword: '', agreedTerms: false,
  helpMode: '',
  governorate: '', city: '', distanceKm: 5, pin: DEFAULT_PIN,
  idFront: null, idBack: null,
  instagram: '', linkedin: '', facebook: '',
  selfie: null,
  interviewDay: '', interviewTime: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isEmail = v => EMAIL_RE.test(String(v || '').trim())

// Explains exactly what is wrong with a social link, or '' when it is fine
function socialLinkProblem(value, social) {
  const domain = new URL(social.placeholder).hostname
  let u
  try { u = new URL(value.trim()) } catch {
    return `رابط ${social.label} غير مكتمل. اكتبه كاملاً، مثل ${social.placeholder}`
  }
  if (u.protocol !== 'https:') return `رابط ${social.label} يجب أن يبدأ بـ https://`
  if (!social.host.test(u.hostname)) {
    return `رابط ${social.label} يجب أن يكون على ${domain}، لكنك كتبت ${u.hostname}. تحقق من كتابة اسم الموقع`
  }
  if (u.pathname.replace(/\/+$/, '') === '') return `أضف اسم حسابك بعد ${domain}/ في رابط ${social.label}`
  return ''
}

function imageProblem(value, label) {
  const file = value?.file
  if (!file) return `ارفع ${label}`
  if (!IMAGE_TYPES.has(file.type)) return `${label}: الصيغ المقبولة JPG أو PNG أو WEBP`
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `${label}: الحد الأقصى ${MAX_IMAGE_MB} ميجابايت`
  return ''
}

// Approximate byte size of a data: URL from the selfie camera
const dataUrlBytes = s => Math.floor(((s.split(',')[1] || '').length * 3) / 4)

// Returns the first problem with the given step, or '' when it can continue
export function validateStep(step, f) {
  if (step === 1) {
    if (f.fullName.trim().length < 2) return 'أدخل الاسم الكامل (حرفين على الأقل)'
    if (!isEgyptMobile(f.phone)) return 'أدخل رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً)'
    if (!isEmail(f.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
    if (f.password.length < MIN_PASSWORD) return `كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD} أحرف`
    if (f.password !== f.confirmPassword) return 'كلمتا المرور غير متطابقتين'
    if (!f.agreedTerms) return 'للمتابعة، وافق على شروط الاستخدام وسياسة الخصوصية'
  }
  if (step === 2 && !f.helpMode) return 'اختر نوع المساعدة للمتابعة'
  if (step === 3 && f.helpMode === 'online_and_field') {
    if (!f.governorate) return 'اختر المحافظة'
    if (!f.city) return 'اختر المدينة'
  }
  if (step === 3 && f.governorate && !f.city) return 'اختر المدينة أو تخطَّ هذه الخطوة'
  if (step === 6) return imageProblem(f.idFront, 'صورة الوجه الأمامي للبطاقة') || imageProblem(f.idBack, 'صورة الوجه الخلفي للبطاقة')
  if (step === 7) {
    const filled = SOCIALS.filter(s => f[s.key].trim())
    if (!filled.length) return 'أضف رابط حساب تواصل اجتماعي واحد على الأقل للتوثيق'
    for (const s of filled) {
      const problem = socialLinkProblem(f[s.key], s)
      if (problem) return problem
    }
  }
  if (step === 8) {
    if (typeof f.selfie !== 'string' || !/^data:image\/(png|jpe?g|webp);base64,/i.test(f.selfie)) return 'يرجى التقاط صورة أمامية واضحة للوجه لاستكمال التحقق'
    if (dataUrlBytes(f.selfie) > MAX_IMAGE_MB * 1024 * 1024) return `صورة الوجه أكبر من ${MAX_IMAGE_MB} ميجابايت، التقط صورة جديدة`
  }
  if (step === 9) {
    if (!f.interviewDay) return 'اختر اليوم المناسب للمقابلة'
    if (!f.interviewTime) return 'اختر الوقت المناسب للمقابلة'
  }
  return ''
}

// POST /auth/register/volunteer body (VolunteerRegisterBody, snake_case)
export function buildRegisterBody(f, otpToken) {
  const socials = Object.fromEntries(SOCIALS.map(s => [s.key, f[s.key].trim()]).filter(([, v]) => v))
  const hasLocation = !!(f.governorate && f.city)
  return {
    email: f.email.trim(),
    phone: normalizeEgyptPhone(f.phone),
    password: f.password,
    confirm_password: f.confirmPassword,
    agreed_terms: true,
    full_name: f.fullName.trim(),
    help_mode: f.helpMode,
    ...(hasLocation ? { governorate: f.governorate, city: f.city, distance_km: f.distanceKm, pin: { lat: f.pin.lat, lng: f.pin.lng } } : {}),
    ...(otpToken ? { otp_verification_token: otpToken } : {}),
    socials,
    interview_day: f.interviewDay,
    interview_time: f.interviewTime,
  }
}

// The register endpoint returns either a session (camel or snake case) or a pending ticket
export function toAuthResponse(res) {
  const accessToken = pick(res, 'accessToken', 'access_token')
  if (!accessToken) return null
  return {
    ...res,
    accessToken,
    accessTokenExpiresAt: pick(res, 'accessTokenExpiresAt', 'access_token_expires_at'),
    refreshToken: pick(res, 'refreshToken', 'refresh_token'),
    accountStatus: pick(res, 'accountStatus', 'account_status'),
  }
}

// Which step a server field error belongs to, so the volunteer is taken back to fix it
const FIELD_STEP = { email: 1, phone: 1, password: 1, confirmpassword: 1, name: 1, fullname: 1, termsaccepted: 1, agreedterms: 1, helpmode: 2, governorate: 3, city: 3, distancekm: 3, socials: 7, interviewday: 9, interviewtime: 9 }
export function stepForFields(fields) {
  const steps = Object.keys(fields).map(k => FIELD_STEP[k]).filter(Boolean)
  return steps.length ? Math.min(...steps) : null
}
