import { fieldClass } from '@/components/kit'
import { MIN_PASSWORD, isEgyptMobile } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const bigField = cn(fieldClass, 'min-h-12 text-[16px]')
export const labelClass = 'text-[15px] font-medium text-[#172B2C]'
export const headingClass = 'text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'
export const introClass = 'mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'

export const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])
export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())
export const digitsOnly = v => String(v || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').slice(0, 8)

export function displaySummary(p) {
  const parts = []
  if (p.fontSize > 16) parts.push(`خط ${p.fontSize} بكسل`)
  if (p.highContrast) parts.push('تباين عالٍ')
  if (p.largeTargets) parts.push('أزرار أكبر')
  return parts.length ? parts.join('، ') : 'العرض القياسي'
}

// The first problem on a step, or '' when it can move on
export function validateStep(step, form, otpCode = '') {
  if (step === 1) {
    if (form.name.trim().length < 2) return 'أدخل الاسم الكامل (حرفين على الأقل)'
    if (!form.city) return 'اختر المدينة'
    if (!isEmail(form.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
    if (!isEgyptMobile(form.phone)) return 'أدخل رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً)'
    if (form.password.length < MIN_PASSWORD) return `كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD} أحرف`
    if (form.password !== form.confirmPassword) return 'كلمتا المرور غير متطابقتين'
  }
  if (step === 3 && !form.agreedTerms) return 'للمتابعة، وافق على شروط الاستخدام وسياسة الخصوصية'
  if (step === 4 && otpCode.length < 4) return 'أدخل رمز التحقق المرسل إلى هاتفك'
  return ''
}
