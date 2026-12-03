// Labels and shared class names for the admin dashboard
export const ACTION_LABEL = {
  approve_organization: 'اعتماد جهة',
  review_organization: 'مراجعة جهة',
  organization_review: 'مراجعة جهة',
  organization_review_decision: 'قرار مراجعة جهة',
  verify_volunteer: 'مراجعة توثيق متطوع',
  volunteer_review: 'مراجعة توثيق متطوع',
  volunteer_review_decision: 'قرار توثيق متطوع',
  resolve_report: 'معالجة بلاغ سلامة',
  resolve_safety_report: 'معالجة بلاغ سلامة',
  suspend_user: 'تعليق حساب مخالف',
  unsuspend_user: 'إعادة تفعيل حساب',
  ban_user: 'حظر حساب',
  delete_user: 'حذف حساب',
}

export const OUTCOME_LABEL = { success: 'تم', failure: 'تعذر' }

export const TARGET_LABEL = {
  organization: 'جهة',
  organization_review: 'مراجعة جهة',
  volunteer: 'متطوع',
  volunteer_review: 'مراجعة متطوع',
  safety_report: 'بلاغ سلامة',
  user: 'حساب',
}

export const ORG_TYPE_LABEL = { company: 'شركة', association: 'جمعية', shop: 'متجر' }

export const DOC_LABEL = {
  commercial_register: 'السجل التجاري',
  tax_card: 'البطاقة الضريبية',
  address_proof: 'إثبات العنوان',
  license: 'الترخيص',
}

export const EVIDENCE_LABEL = {
  national_id_front: 'البطاقة (الوجه الأمامي)',
  national_id_back: 'البطاقة (الوجه الخلفي)',
  face_photo: 'صورة الوجه',
}

export const SOCIAL_LABEL = { facebook: 'فيسبوك', linkedin: 'لينكد إن', instagram: 'إنستغرام' }

export const AUDIT_PER_PAGE = 10
export const QUEUE_PAGE_SIZE = 100

export const sectionTitle = 'text-[20px] font-semibold text-[#172B2C]'
export const queueRow = 'grid gap-4 px-5 py-5 sm:px-6'
export const actionBtn = 'h-10 px-4 text-[14px]'

export const shortId = id => (id ? String(id).slice(0, 8) : '')
export const orgTypeLabel = t => ORG_TYPE_LABEL[t] || t || 'جهة'
export const actionLabel = a => ACTION_LABEL[a] || a || ''
export const targetLabel = (type, id) => `${TARGET_LABEL[type] || type || ''} (${shortId(id)})`

export const matches = (q, ...values) => !q || values.some(v => typeof v === 'string' && v.includes(q))

export const DEFAULT_RESOLUTION = 'تحذير وإغلاق'
