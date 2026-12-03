import { organization } from '@/lib/api/endpoints'
import { toUploadFile } from '@/lib/api/files'
import { normalizeEgyptPhone } from '@/lib/api/normalize'
import { DOC_RULE, IMAGE_RULE, fileProblem, validateAccount } from '../org/utils'

export const STEPS = [
  { id: 1, label: 'بيانات الحساب' },
  { id: 2, label: 'ملف الجمعية' },
  { id: 3, label: 'التحقق والموافقة' },
  { id: 4, label: 'تأكيد الهاتف' },
  { id: 5, label: 'التأكيد' },
]
export const OTP_STEP = 4
export const DONE_STEP = 5

// Fields of work shown to beneficiaries; the backend stores the field as free text
export const ASSOC_FIELDS = [
  'التأهيل والتدريب المهني',
  'الدعم التعليمي والأكاديمي',
  'الأجهزة التعويضية والتقنيات المساعدة',
  'الدعم النفسي والاجتماعي',
  'الدمج المجتمعي والأنشطة',
  'أخرى',
].map(name => ({ key: name, name }))

export const EMPTY_PROFILE = { field: '', city: '', about: '' }
export const EMPTY_FILES = { logo: null, license: null }

export const SERVER_KEYS = { organizationname: 'name', associationname: 'name', termsaccepted: 'terms', field: 'field', city: 'city', about: 'about', agreedterms: 'terms' }
const STEP_OF = { name: 1, email: 1, phone: 1, password: 1, confirmPassword: 1, field: 2, city: 2, about: 2 }
export const stepOfErrors = errs => Math.min(3, ...Object.keys(errs).filter(k => errs[k]).map(k => STEP_OF[k] || 3))

export function validateStep(step, { account, profile, files, agreedTerms }) {
  if (step === 1) return validateAccount(account, 'اسم الجمعية')
  const errs = {}
  if (step === 2) {
    if (!profile.field) errs.field = 'اختر مجال عمل الجمعية'
    if (!profile.city) errs.city = 'اختر المدينة / المقر الرئيسي'
    if (profile.about.trim().length < 10) errs.about = 'اكتب نبذة مختصرة عن الجمعية لا تقل عن 10 أحرف'
  }
  if (step === 3) {
    errs.logo = files.logo ? fileProblem(files.logo, IMAGE_RULE) : 'ارفع شعار الجمعية، فهو مطلوب لمراجعة الإدارة'
    errs.license = files.license ? fileProblem(files.license, DOC_RULE) : 'ارفع مستند ترخيص أو إشهار الجمعية للمراجعة'
    if (!agreedTerms) errs.terms = 'يجب الموافقة على شروط الاستخدام وسياسة الخصوصية'
  }
  return errs
}

// POST /auth/register/association body (files are uploaded after the account exists)
export const registerBody = ({ account, profile }) => ({
  association_name: account.name.trim(),
  email: account.email.trim(),
  phone: normalizeEgyptPhone(account.phone),
  password: account.password,
  confirm_password: account.confirmPassword,
  agreed_terms: true,
  field: profile.field,
  city: profile.city,
  about: profile.about.trim(),
})

export const uploadTasks = files => [
  { key: 'logo', label: 'رفع الشعار', run: () => organization.uploadLogo(toUploadFile(files.logo)) },
  { key: 'license', label: 'رفع مستند الإشهار', run: () => organization.uploadDocument('license', toUploadFile(files.license)) },
]
