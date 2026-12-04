// Pure helpers for the help-request flow (POST/GET /help/requests...).
import { items, pick } from '@/lib/api/normalize'

// Categories the backend understands (free text is mapped server-side, but we send the keys)
export const CATEGORIES = {
  reading: 'قراءة',
  accompaniment: 'مرافقة',
  explanation: 'شرح وتوضيح',
  other: 'أخرى',
}

export const MODE_PHRASE = { online: 'مساعدة عن بعد', field: 'مساعدة ميدانية' }

// Server statuses: open → (volunteer confirms) accepted → in_progress → completed; or cancelled
export const STATUS_LABELS = {
  open: 'مفتوح',
  accepted: 'المحادثة مفتوحة',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}
export const AWAITING_LABEL = 'بانتظار تأكيد المتطوع'

export const OFFER_STATUS = {
  pending: 'بانتظار اختيارك',
  accepted: 'مقبول',
  selected: 'تم اختياره',
  declined: 'اعتذر المتطوع',
  rejected: 'غير مختار',
}
export const CLOSED_OFFER = new Set(['declined', 'rejected', 'withdrawn', 'cancelled'])

export const CHAT_STATUSES = new Set(['accepted', 'in_progress', 'completed'])
export const LIVE_CHAT_STATUSES = new Set(['accepted', 'in_progress'])

// The help flow is a real sequence, so each request shows where it stands in it
export const FLOW = ['نشر الطلب', 'اختيار متطوع', 'تأكيد المتطوع', 'المحادثة', 'التقييم']
export function flowStep(status, awaiting, rated) {
  if (status === 'open') return awaiting ? 2 : 1
  if (status === 'accepted' || status === 'in_progress') return 3
  if (status === 'completed') return rated ? 5 : 4
  return 0
}

export function statusTone(status) {
  if (status === 'open') return 'info'
  if (status === 'completed' || status === 'cancelled') return 'plain'
  return 'ok'
}

export const LIMITS = {
  descriptionMin: 10,
  descriptionMax: 1000,
  message: 1000,
  comment: 500,
  report: 1000,
  reportMin: 10,
}

export const linkButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-solid px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-2-solid focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30'

// HelpRequestDto → the fields the UI uses
export function toRequest(r) {
  return {
    id: String(pick(r, 'requestId', 'request_id', 'id') ?? ''),
    requesterId: pick(r, 'requesterId', 'requester_id'),
    requesterName: pick(r, 'requesterName', 'requester_name') || '',
    helpMode: pick(r, 'helpMode', 'help_mode') || 'online',
    category: pick(r, 'category') || '',
    skillId: pick(r, 'skillId', 'skill_id'),
    description: pick(r, 'description') || '',
    area: pick(r, 'approximateArea', 'approximate_area') || '',
    urgency: pick(r, 'urgency') || 'normal',
    scheduledAt: pick(r, 'scheduledAt', 'scheduled_at'),
    status: String(pick(r, 'status') || 'open').toLowerCase(),
    offersCount: Number(pick(r, 'offersCount', 'offers_count') ?? 0),
  }
}

// HelpRequestDetailDto → { request, offers, assignedVolunteerId, ... }
export function toDetail(d, fallback) {
  const raw = pick(d, 'request')
  return {
    request: raw ? toRequest(raw) : fallback,
    offers: items(pick(d, 'offers')).map(toOffer),
    assignedVolunteerId: pick(d, 'assignedVolunteerId', 'assigned_volunteer_id'),
    assignedVolunteerName: pick(d, 'assignedVolunteerName', 'assigned_volunteer_name') || '',
    chatOpen: !!pick(d, 'chatOpen', 'chat_open'),
    awaitingOfferId: pick(d, 'awaitingOfferId', 'awaiting_offer_id'),
  }
}

export function toOffer(o) {
  const rating = pick(o, 'averageRating', 'average_rating')
  return {
    id: String(pick(o, 'offerId', 'offer_id', 'id') ?? ''),
    volunteerId: pick(o, 'volunteerId', 'volunteer_id'),
    volunteerName: pick(o, 'volunteerName', 'volunteer_name') || 'متطوع',
    message: pick(o, 'message') || '',
    status: String(pick(o, 'status') || 'pending').toLowerCase(),
    rating: typeof rating === 'number' ? Math.round(rating * 10) / 10 : null,
    ratingsCount: Number(pick(o, 'ratingsCount', 'ratings_count') ?? 0),
  }
}

// VolunteerOfferMatchDto → { offer, score, reasons }
export function toMatch(m) {
  const match = pick(m, 'match') || {}
  const score = Number(pick(match, 'score') ?? 0)
  return {
    offer: toOffer(pick(m, 'offer') || {}),
    score: Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0,
    reasons: Array.isArray(match.reasons) ? match.reasons : [],
  }
}

export function toMessage(m, i) {
  return {
    id: String(pick(m, 'messageId', 'message_id', 'id') ?? `m${i}`),
    senderId: pick(m, 'senderId', 'sender_id'),
    senderName: pick(m, 'senderName', 'sender_name') || '',
    text: pick(m, 'text', 'text_body', 'body') || '',
    sentAt: pick(m, 'sentAt', 'sent_at', 'createdAt'),
  }
}

const timeFmt = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' })
export function time(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : timeFmt.format(d)
}

// DateTimePicker value ("YYYY-MM-DDTHH:mm", local time) → ISO string, or null when empty/invalid
export function localToIso(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}
