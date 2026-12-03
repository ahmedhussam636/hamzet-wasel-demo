import { organization } from '@/lib/api/endpoints'
import { toUploadFile } from '@/lib/api/files'
import { normalizeEgyptPhone } from '@/lib/api/normalize'
import { DOC_RULE, IMAGE_RULE, fileProblem, validateAccount } from '../org/utils'

export const STEPS = [
  { id: 1, label: 'بيانات الحساب' },
  { id: 2, label: 'ملف الشركة' },
  { id: 3, label: 'الهوية البصرية' },
  { id: 4, label: 'التحقق' },
  { id: 5, label: 'تأكيد الهاتف' },
  { id: 6, label: 'التأكيد' },
]
export const OTP_STEP = 5
export const DONE_STEP = 6

export const EMPTY_ACCOUNT = { name: '', email: '', phone: '', password: '', confirmPassword: '' }
export const EMPTY_PROFILE = { field: '', hqCity: '', empCount: '', about: '' }
export const EMPTY_FILES = { logo: null, cover: null, commercialReg: null, taxCard: null, addressProof: null }

// Server field keys (lower case, no underscores) → local field names
export const SERVER_KEYS = { organizationname: 'name', companyname: 'name', termsaccepted: 'terms', field: 'field', hqcity: 'hqCity', employeecount: 'empCount', about: 'about', agreedterms: 'terms' }
const STEP_OF = { name: 1, email: 1, phone: 1, password: 1, confirmPassword: 1, field: 2, hqCity: 2, empCount: 2, about: 2 }
export const stepOfErrors = errs => Math.min(4, ...Object.keys(errs).filter(k => errs[k]).map(k => STEP_OF[k] || 4))

export function validateStep(step, { account, profile, files, agreedTerms }) {
  if (step === 1) return validateAccount(account, 'اسم الشركة')
  const errs = {}
  if (step === 2) {
    if (!profile.field) errs.field = 'اختر مجال عمل الشركة'
    if (!profile.hqCity) errs.hqCity = 'اختر المقر الرئيسي للشركة'
    if (!profile.empCount) errs.empCount = 'اختر عدد موظفي الشركة'
    if (profile.about.trim().length < 10) errs.about = 'اكتب نبذة مختصرة عن الشركة لا تقل عن 10 أحرف'
  }
  if (step === 3) {
    errs.logo = files.logo ? fileProblem(files.logo, IMAGE_RULE) : 'ارفع شعار الشركة للمتابعة'
    errs.cover = fileProblem(files.cover, IMAGE_RULE)
  }
  if (step === 4) {
    errs.commercialReg = files.commercialReg ? fileProblem(files.commercialReg, DOC_RULE) : 'ارفع السجل التجاري'
    errs.taxCard = files.taxCard ? fileProblem(files.taxCard, DOC_RULE) : 'ارفع البطاقة الضريبية'
    errs.addressProof = files.addressProof ? fileProblem(files.addressProof, DOC_RULE) : 'ارفع مستند إثبات العنوان'
    if (!agreedTerms) errs.terms = 'يجب الموافقة على شروط الاستخدام وسياسة الخصوصية'
  }
  return errs
}

// POST /auth/register/company body (files are uploaded after the account exists)
export const registerBody = ({ account, profile }) => ({
  company_name: account.name.trim(),
  email: account.email.trim(),
  phone: normalizeEgyptPhone(account.phone),
  password: account.password,
  confirm_password: account.confirmPassword,
  agreed_terms: true,
  field: profile.field,
  hq_city: profile.hqCity,
  employee_count: profile.empCount,
  about: profile.about.trim(),
})

export const uploadTasks = files => [
  { key: 'logo', label: 'رفع الشعار', run: () => organization.uploadLogo(toUploadFile(files.logo)) },
  files.cover && { key: 'cover', label: 'رفع صورة الغلاف', run: () => organization.uploadCover(toUploadFile(files.cover)) },
  { key: 'commercial_register', label: 'رفع السجل التجاري', run: () => organization.uploadDocument('commercial_register', toUploadFile(files.commercialReg)) },
  { key: 'tax_card', label: 'رفع البطاقة الضريبية', run: () => organization.uploadDocument('tax_card', toUploadFile(files.taxCard)) },
  { key: 'address_proof', label: 'رفع إثبات العنوان', run: () => organization.uploadDocument('address_proof', toUploadFile(files.addressProof)) },
].filter(Boolean)
