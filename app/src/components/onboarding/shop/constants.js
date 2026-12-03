import { MIN_PASSWORD, isEgyptMobile, normalizeEgyptPhone } from '@/lib/api/normalize'
import { isEmail } from '../org/utils'

export const ORG_ROLES = new Set(['company', 'association', 'shop'])

export const ROLE_META = {
  disabled_user: { label: 'صاحب إعاقة', nameLabel: 'الاسم الكامل' },
  volunteer: { label: 'متطوع', nameLabel: 'الاسم الكامل' },
  company: { label: 'شركة', nameLabel: 'اسم مسؤول الحساب', orgLabel: 'اسم الشركة' },
  association: { label: 'جمعية', nameLabel: 'اسم مسؤول الحساب', orgLabel: 'اسم الجمعية' },
  shop: { label: 'متجر', nameLabel: 'اسم صاحب المتجر', orgLabel: 'اسم المتجر' },
}

export const EMPTY_FORM = { name: '', organizationName: '', email: '', phone: '', password: '', confirmPassword: '', termsAccepted: false }

// Server field keys (lower case, no underscores) → form keys
export const SERVER_KEYS = {
  name: 'name', organizationname: 'organizationName', email: 'email', phone: 'phone',
  password: 'password', confirmpassword: 'confirmPassword', termsaccepted: 'termsAccepted',
}

export function validateForm(form, meta, isOrg) {
  const errs = {}
  if (form.name.trim().length < 2) errs.name = 'أدخل الاسم (حرفين على الأقل)'
  if (isOrg && form.organizationName.trim().length < 2) errs.organizationName = `أدخل ${meta.orgLabel}`
  if (!isEmail(form.email)) errs.email = 'أدخل بريداً إلكترونياً صحيحاً'
  if (!isEgyptMobile(form.phone)) errs.phone = 'أدخل رقم هاتف مصري صحيح يبدأ بـ 01 (11 رقماً)'
  if (form.password.length < MIN_PASSWORD) errs.password = `كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD} أحرف`
  else if (form.password !== form.confirmPassword) errs.confirmPassword = 'كلمتا المرور غير متطابقتين'
  if (!form.termsAccepted) errs.termsAccepted = 'للمتابعة، وافق على شروط الاستخدام وسياسة الخصوصية'
  return errs
}

// POST /auth/register body
export const registerBody = (form, role, isOrg) => ({
  role,
  name: form.name.trim(),
  organizationName: isOrg ? form.organizationName.trim() : undefined,
  email: form.email.trim(),
  phone: normalizeEgyptPhone(form.phone),
  password: form.password,
  confirmPassword: form.confirmPassword,
  termsAccepted: true,
  policyVersion: '1.0',
})
