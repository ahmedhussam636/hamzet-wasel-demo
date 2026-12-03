// Form helpers for the shop dashboard: products (ProductRequest) and the organisation profile (PUT /me/organization)
import { pick } from '@/lib/api/normalize'

export const EMPTY_PRODUCT = { name: '', description: '', price: '', available: true }
export const MAX_PRICE = 10_000_000

export function productToForm(p) {
  return {
    name: p?.name || '',
    description: p?.description || '',
    price: p?.price == null ? '' : String(p.price),
    available: p?.available !== false,
  }
}

// → { payload } for POST/PUT /shops/products, or { error } in Arabic
export function validateProduct(form) {
  const name = form.name.trim()
  if (!name) return { error: 'أدخل اسم المنتج' }
  if (name.length > 200) return { error: 'اسم المنتج طويل جداً' }
  const raw = String(form.price).trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  let price = null
  if (raw !== '') {
    price = Number(raw)
    if (!Number.isFinite(price) || price < 0) return { error: 'السعر يجب أن يكون رقماً موجباً أو صفراً' }
    if (price > MAX_PRICE) return { error: 'السعر أكبر من المسموح' }
    price = Math.round(price * 100) / 100
  }
  return {
    payload: {
      name,
      description: form.description.trim() || null,
      price,
      available: !!form.available,
    },
  }
}

export const REVIEW_STATUS = { pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض' }

// PUT /me/organization/logo and /cover: JPG/PNG up to 5 MB
export const ORG_IMAGE_TYPES = ['image/jpeg', 'image/png']
export function orgImageError(file) {
  if (!file) return 'اختر صورة'
  if (!ORG_IMAGE_TYPES.includes(file.type)) return 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG.'
  if (file.size > 5 * 1024 * 1024) return 'حجم الصورة أكبر من الحد المسموح (5 ميجابايت).'
  return ''
}

export const ORG_FIELDS = ['name', 'field', 'description', 'governorate', 'city', 'website', 'contactInformation']

export function orgToForm(org) {
  return Object.fromEntries(ORG_FIELDS.map(k => [k, pick(org, k) || '']))
}

// Keeps employeeCountRange as stored so the PUT does not clear it
export function orgPayload(form, org) {
  const body = Object.fromEntries(ORG_FIELDS.map(k => [k, String(form[k] || '').trim() || null]))
  body.employeeCountRange = pick(org, 'employeeCountRange') || null
  return body
}

export function websiteError(value) {
  const v = String(value || '').trim()
  if (!v) return ''
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:' ? '' : 'رابط الموقع يجب أن يبدأ بـ https://'
  } catch {
    return 'رابط الموقع غير صحيح. مثال: https://example.com'
  }
}
