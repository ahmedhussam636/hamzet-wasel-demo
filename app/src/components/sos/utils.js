import { items, normalizeEgyptPhone, isEgyptMobile, pick } from '@/lib/api/normalize'

export const LIMITS = { message: 500, name: 80, destination: 120 }

const toNumber = v => {
  const s = String(v ?? '').trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫', '.')
  if (!s) return NaN
  return Number(s)
}

// { latitude, longitude } as numbers, or an Arabic error message
export function parseCoords({ latitude, longitude }) {
  const lat = toNumber(latitude)
  const lng = toNumber(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { error: 'حدد موقعك أولاً بالضغط على «تحديد موقعي الحالي» أو أدخل الإحداثيات' }
  if (lat < -90 || lat > 90) return { error: 'خط العرض يجب أن يكون بين -90 و 90' }
  if (lng < -180 || lng > 180) return { error: 'خط الطول يجب أن يكون بين -180 و 180' }
  return { latitude: lat, longitude: lng }
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// A contact's destination is an Egyptian mobile or an email; returns the cleaned value or an error
export function parseDestination(raw) {
  const v = String(raw || '').trim()
  if (!v) return { error: 'أدخل رقم الهاتف أو البريد' }
  if (v.includes('@')) return EMAIL.test(v) && v.length <= LIMITS.destination ? { value: v.toLowerCase() } : { error: 'البريد الإلكتروني غير صالح' }
  return isEgyptMobile(v) ? { value: normalizeEgyptPhone(v) } : { error: 'رقم الهاتف غير صالح، اكتبه بصيغة 01xxxxxxxxx' }
}

export const toContact = (c, i) => ({
  id: String(pick(c, 'contactId', 'contact_id', 'id') ?? `c${i}`),
  name: pick(c, 'displayName', 'display_name', 'name') || '',
  destination: pick(c, 'maskedDestination', 'masked_destination', 'destination') || '',
})

export const toAlert = (a, i) => ({
  id: String(pick(a, 'alertId', 'alert_id', 'id') ?? `a${i}`),
  message: pick(a, 'message') || '',
  latitude: pick(a, 'latitude'),
  longitude: pick(a, 'longitude'),
  createdAt: pick(a, 'createdAt', 'created_at'),
  deliveries: items(pick(a, 'deliveries')).map(d => ({ name: pick(d, 'contactName', 'contact_name') || '', status: String(pick(d, 'status') || '') })),
})

export const DELIVERY_STATUS = {
  sent: { label: 'تم الإرسال', tone: 'ok' },
  delivered: { label: 'تم التسليم', tone: 'ok' },
  queued: { label: 'قيد الإرسال', tone: 'info' },
  pending: { label: 'قيد الإرسال', tone: 'info' },
  failed: { label: 'تعذر الإرسال', tone: 'danger' },
}

// Open a position in a map app; coordinates are numbers so the URL is safe
export const mapUrl = (lat, lng) => `https://www.google.com/maps?q=${Number(lat)},${Number(lng)}`
