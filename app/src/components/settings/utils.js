// Shared helpers for the settings screens
import { fieldClass } from '@/components/kit'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const field = cn(fieldClass, 'min-h-11')
export const legendClass = 'text-[15px] font-semibold text-[#172B2C]'
export const hintClass = 'mt-1 text-[14px] leading-[1.6] text-[#595959]'
export const labelClass = 'text-[15px] font-medium text-[#172B2C]'
export const dangerOutline = 'border-[#D93E39]/40 text-[#D93E39] hover:border-[#D93E39] hover:bg-[#D93E39]/8'

export const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())

// Images the server accepts for avatars, logos and covers
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const IMAGE_ACCEPT = IMAGE_TYPES.join(',')
export function imageError(file, maxMb = 5) {
  if (!file) return 'اختر صورة أولاً'
  if (!IMAGE_TYPES.includes(file.type)) return 'اختر صورة بصيغة JPG أو PNG أو WEBP'
  if (file.size > maxMb * 1024 * 1024) return `حجم الصورة أكبر من ${maxMb} ميجابايت. اختر صورة أصغر`
  return ''
}

// Only plain https/http links are saved as an organization website
export function isWebsite(v) {
  if (!v) return true
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

// Ids out of catalogue objects returned by the API ({ id } | { skillId } | number)
export const idsOf = list => (Array.isArray(list) ? list : [])
  .map(x => (typeof x === 'number' ? x : pick(x, 'id', 'skillId', 'accommodationId')))
  .filter(v => v !== undefined && v !== null)

// The fake map in InteractiveLocationMap is centred on Mansoura; turn coordinates into a pin and back
const LAT0 = 31.0409
const LNG0 = 31.3785
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export function pinFrom(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return { x: 50, y: 50, lat: LAT0, lng: LNG0 }
  return { x: clamp(50 + (lng - LNG0) / 0.0025, 8, 92), y: clamp(50 - (lat - LAT0) / 0.0025, 10, 90), lat, lng }
}

export const SHIFT_TYPES = { day: 'صباحي', evening: 'مسائي', night: 'ليلي', flexible: 'مرن' }

export const ROLE_DESCRIPTION = {
  disabled_user: 'بيانات حسابك، ونبذتك ومهاراتك، واحتياجاتك والعمل الذي تبحث عنه',
  volunteer: 'بيانات حسابك، ونبذتك ومهاراتك، ونطاق التطوع',
  company: 'بيانات حسابك وملف الشركة الذي يراه الباحثون عن عمل',
  association: 'بيانات حسابك وملف الجمعية الذي يظهر في الدليل',
  shop: 'بيانات حسابك وكلمة المرور',
  admin: 'بيانات حساب الإدارة وكلمة المرور',
}
