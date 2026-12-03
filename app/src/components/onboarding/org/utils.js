// Shared validation and server-error helpers for the company and association sign-up wizards.
import { fieldClass } from '@/components/kit'
import { fieldErrors } from '@/lib/api/client'
import { MIN_PASSWORD, isEgyptMobile } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const bigField = cn(fieldClass, 'min-h-12 text-[16px]')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const isEmail = v => EMAIL_RE.test(String(v || '').trim())

// Files the backend accepts: images JPG/PNG up to 5 MB, documents PDF or image up to 10 MB
export const IMAGE_RULE = { types: ['image/png', 'image/jpeg'], maxMb: 5, accept: 'image/png,image/jpeg', hint: 'PNG أو JPG حتى 5 ميجابايت' }
export const DOC_RULE = { types: ['application/pdf', 'image/png', 'image/jpeg'], maxMb: 10, accept: '.pdf,image/png,image/jpeg', hint: 'PDF أو صورة واضحة حتى 10 ميجابايت' }

export function fileProblem(value, rule) {
  const file = value?.file
  if (!file) return ''
  if (rule.types.length && !rule.types.includes(file.type)) {
    return rule === IMAGE_RULE ? 'اختر صورة بصيغة PNG أو JPG' : 'اختر ملف PDF أو صورة PNG/JPG'
  }
  if (file.size > rule.maxMb * 1024 * 1024) return `حجم الملف أكبر من ${rule.maxMb} ميجابايت`
  return ''
}

// Step 1 checks shared by both wizards; returns { field: message }
export function validateAccount({ name, email, phone, password, confirmPassword }, nameLabel) {
  const errs = {}
  if (name.trim().length < 2) errs.name = `أدخل ${nameLabel}`
  if (!isEmail(email)) errs.email = 'أدخل بريداً إلكترونياً صحيحاً مثل name@example.com'
  if (!isEgyptMobile(phone)) errs.phone = 'أدخل رقم موبايل مصري صحيح يبدأ بـ 01 (11 رقماً)'
  if (password.length < MIN_PASSWORD) errs.password = `كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD} أحرف`
  else if (password !== confirmPassword) errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
  return errs
}

export const toLatinDigits = v => String(v || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '')

export const firstError =errs => Object.values(errs || {}).find(Boolean) || ''
export const hasErrors = errs => Object.values(errs || {}).some(Boolean)

// Server field keys (lower case, no underscores) → the local field names the form uses
const ACCOUNT_KEYS = { email: 'email', phone: 'phone', password: 'password', confirmpassword: 'confirmPassword' }

export function mapServerErrors(err, extraKeys = {}) {
  const server = fieldErrors(err)
  const keys = { ...ACCOUNT_KEYS, ...extraKeys }
  const out = {}
  Object.entries(server).forEach(([k, msg]) => {
    if (keys[k] && msg) out[keys[k]] = msg
  })
  return out
}

// aria wiring for an input and its error line
export const errProps = (id, error) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
})
