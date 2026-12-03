import { pick } from '@/lib/api/normalize'

export const CATEGORY_LABEL = {
  reading: 'قراءة',
  accompaniment: 'مرافقة',
  explanation: 'شرح وتوضيح',
  other: 'مساعدة أخرى',
}

export const MODE_PHRASE = { online: 'مساعدة عن بعد', field: 'مساعدة ميدانية' }

export const VERIFICATION_LABEL = {
  unverified: 'لم يبدأ التوثيق بعد',
  pending: 'التوثيق قيد المراجعة',
  interview_scheduled: 'موعد المقابلة محدد',
  approved: 'هوية موثقة',
  rejected: 'لم يُقبل التوثيق',
}

export const OFFER_STATUS_LABEL = {
  pending: 'بانتظار اختيار صاحب الطلب',
  accepted: 'قُبل عرضك',
  rejected: 'اختار صاحب الطلب متطوعاً آخر',
  declined: 'اعتذرت عن هذا الطلب',
  withdrawn: 'سحبت العرض',
}

export const linkButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#174B4E] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'

export const sectionHeading = 'text-[20px] font-semibold text-[#172B2C]'

export const firstName = name => (typeof name === 'string' && name.trim() ? name.trim().split(/\s+/)[0] : 'صاحب الطلب')

// "Reading" / skill name / fallback — what the request is about
export function requestTitle(r, skillName) {
  if (r?.skillId) {
    const name = skillName(r.skillId)
    if (name && name !== String(r.skillId)) return name
  }
  return CATEGORY_LABEL[r?.category] || r?.category || 'طلب مساعدة'
}

// Whether the volunteer passed the awareness quiz, from GET /volunteer/me (field names vary)
export function trainingPassed(vm) {
  if (!vm || typeof vm !== 'object') return undefined
  const v = pick(vm, 'training_passed', 'trainingPassed')
  if (typeof v === 'boolean') return v
  const nested = pick(vm, 'training', 'quiz')
  if (nested && typeof nested.passed === 'boolean') return nested.passed
  return undefined
}

const LIVE = new Set(['open', 'accepted', 'in_progress'])
export const isLive = r => LIVE.has(r?.status)

// Sorts the volunteer's requests (with their detail) into awaiting-confirmation, active and sent offers
export function classifyMine(entries, myId) {
  const awaiting = []
  const active = []
  const offers = []
  entries.forEach(({ request, detail }) => {
    const list = Array.isArray(detail?.offers) ? detail.offers : []
    const myOffer = list.find(o => o.volunteerId === myId) || list[0] || null
    const item = { request, detail, myOffer }
    if (request.status === 'open' && detail?.awaitingOfferId && myOffer?.offerId === detail.awaitingOfferId) awaiting.push(item)
    else if ((request.status === 'accepted' || request.status === 'in_progress') && (detail?.assignedVolunteerId === myId || myOffer?.status === 'accepted')) active.push(item)
    else if (request.status === 'open' && myOffer) offers.push(item)
  })
  return { awaiting, active, offers }
}
