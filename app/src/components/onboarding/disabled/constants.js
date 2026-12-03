import { Accessibility, Ear, Eye } from 'lucide-react'

export const STEPS = [
  { id: 1, label: 'بيانات الحساب', hint: 'الاسم والمدينة والهاتف وبيانات الدخول' },
  { id: 2, label: 'احتياجاتك', hint: 'نضبط بها طريقة عرض المنصة لك' },
  { id: 3, label: 'العمل الذي تبحث عنه', hint: 'نرتب بها الوظائف حسب توافقها معك' },
  { id: 4, label: 'تأكيد الهاتف (OTP)', hint: 'تفعيل حسابك برمز التحقق' },
  { id: 5, label: 'حسابك جاهز', hint: 'ملخص ما اخترته' },
]
export const DONE_STEP = 5

// The need types the API accepts (visual | motor | hearing), with the copy and icon each card shows
export const NEEDS = [
  { id: 'motor', label: 'الحركة', desc: 'أزرار ومساحات ضغط أكبر، ووظائف بمداخل ومكاتب مهيأة', icon: Accessibility },
  { id: 'visual', label: 'البصر', desc: 'خط أكبر وتباين أعلى، ووظائف ببرامج متوافقة مع قارئ الشاشة', icon: Eye },
  { id: 'hearing', label: 'السمع', desc: 'وظائف توفر مترجم لغة إشارة أو اجتماعات بترجمة نصية', icon: Ear },
]
export const NEED_LABEL = Object.fromEntries(NEEDS.map(n => [n.id, n.label]))

// Standard display kept when the person prefers to adjust it by hand
export const MANUAL_DISPLAY = { fontSize: 16, highContrast: false }

export const EMPTY_FORM = {
  name: '',
  city: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  needTypes: [],
  manualMode: false,
  workArr: [],
  empTypes: [],
  extraAcc: [],
  consentNeeds: false,
  agreedTerms: false,
}
