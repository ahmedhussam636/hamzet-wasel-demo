// Helpers that read API payloads defensively: the backend mixes camelCase DTOs with
// snake_case "contract" fields, and lists come either as arrays or as { items, totalCount }.

// First defined, non-null value among the keys
export function pick(obj, ...keys) {
  if (!obj || typeof obj !== 'object') return undefined
  for (const k of keys) {
    const v = obj[k]
    if (v !== undefined && v !== null) return v
  }
  return undefined
}

// Items of a paged result or a plain array; anything else becomes []
export function items(data) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.items)) return data.items
  if (data && Array.isArray(data.data)) return data.data
  return []
}

export function total(data) {
  if (data && typeof data.totalCount === 'number') return data.totalCount
  return items(data).length
}

// A display name from a lookup-ish value: "x", { name }, { nameAr }, { key }, { label }
export function label(v) {
  if (v === null || v === undefined) return ''
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  return String(pick(v, 'nameAr', 'name', 'label', 'title', 'text', 'key', 'id') ?? '')
}

export const labels = list => (Array.isArray(list) ? list.map(label).filter(Boolean) : [])

// yyyy-mm-dd for dates the UI prints next to "في"
export function day(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10)
  return d.toISOString().slice(0, 10)
}

const dayMonth = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })
export function prettyDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? String(iso) : dayMonth.format(d)
}

const dateTime = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' })
export function prettyDateTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? String(iso) : dateTime.format(d)
}

// Match-reason DTO ({ code, matched, text }) → the { key, ok, label } shape <Reasons> renders
export function reasons(list) {
  return (Array.isArray(list) ? list : []).map((r, i) => ({
    key: r.code || r.key || `r${i}`,
    ok: !!pick(r, 'matched', 'ok'),
    label: pick(r, 'text', 'label', 'code') || '',
  }))
}

export const DAY_LABELS = {
  saturday: 'السبت', sunday: 'الأحد', monday: 'الاثنين', tuesday: 'الثلاثاء',
  wednesday: 'الأربعاء', thursday: 'الخميس', friday: 'الجمعة',
}
export const DAY_KEYS = Object.fromEntries(Object.entries(DAY_LABELS).map(([k, v]) => [v, k]))

export const ROLE_LABELS = {
  disabled_user: 'صاحب إعاقة', volunteer: 'متطوع', company: 'شركة', association: 'جمعية', shop: 'متجر', admin: 'إدارة المنصة',
}

export const ACCOUNT_STATUS_LABELS = {
  active: 'نشط', pending_approval: 'بانتظار الاعتماد', suspended: 'معلّق', banned: 'محظور', deleted: 'محذوف',
}

// Egyptian mobile as the backend expects it (01xxxxxxxxx); accepts +20 / 0020 prefixes and Arabic digits
export function normalizeEgyptPhone(raw) {
  const digits = String(raw || '')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\d+]/g, '')
  let p = digits.replace(/^\+20/, '0').replace(/^0020/, '0')
  if (/^1\d{9}$/.test(p)) p = `0${p}`
  return p
}
export const isEgyptMobile = p => /^01[0125]\d{8}$/.test(normalizeEgyptPhone(p))

// The backend asks for 8+ characters
export const MIN_PASSWORD = 8
