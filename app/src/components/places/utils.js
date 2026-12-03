import { items, pick } from '@/lib/api/normalize'

export const LIMITS = { obstacle: 1000, obstacleMin: 10, comment: 500, name: 150, address: 300, source: 150, search: 100 }

const CLOSED_OBSTACLE = new Set(['resolved', 'rejected', 'closed', 'dismissed'])
const UNAVAILABLE = new Set(['unavailable', 'out_of_service', 'broken', 'not_available'])

export const toObstacle = (o, i) => ({
  id: String(pick(o, 'obstacleId', 'obstacle_id', 'id') ?? `o${i}`),
  placeId: pick(o, 'placeId', 'place_id') ?? null,
  description: pick(o, 'description') || '',
  latitude: pick(o, 'latitude'),
  longitude: pick(o, 'longitude'),
  status: String(pick(o, 'status') || '').toLowerCase(),
  reportedAt: pick(o, 'reportedAt', 'reported_at', 'createdAt'),
})

export const isActiveObstacle = o => !CLOSED_OBSTACLE.has(o.status)

export const toReview = (r, i) => ({
  id: String(pick(r, 'reviewId', 'review_id', 'id') ?? `r${i}`),
  userName: pick(r, 'userName', 'user_name') || 'مستخدم',
  rating: Number(pick(r, 'rating') ?? 0),
  comment: pick(r, 'comment') || '',
  createdAt: pick(r, 'createdAt', 'created_at'),
})

export const toFacility = f => (typeof f === 'string'
  ? { type: f, status: '', notes: '' }
  : { type: String(pick(f, 'type', 'key') || ''), status: String(pick(f, 'status') || '').toLowerCase(), notes: pick(f, 'notes') || '' })

export const isUnavailable = f => UNAVAILABLE.has(f.status)

export function toPlace(p) {
  const avg = pick(p, 'averageRating', 'average_rating')
  return {
    id: String(pick(p, 'placeId', 'place_id', 'id') ?? ''),
    name: pick(p, 'name') || '',
    address: pick(p, 'address') || '',
    latitude: pick(p, 'latitude'),
    longitude: pick(p, 'longitude'),
    lastVerifiedAt: pick(p, 'lastVerifiedAt', 'last_verified_at'),
    verificationSource: pick(p, 'verificationSource', 'verification_source') || '',
    facilities: items(pick(p, 'facilities')).map(toFacility).filter(f => f.type),
    averageRating: typeof avg === 'number' ? Math.round(avg * 10) / 10 : null,
    reviewsCount: Number(pick(p, 'reviewsCount', 'reviews_count') ?? 0),
    reviews: items(pick(p, 'reviews')).map(toReview),
    obstacles: items(pick(p, 'obstacles')).map(toObstacle),
  }
}

const toNumber = v => {
  const s = String(v ?? '').trim().replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫', '.')
  return s ? Number(s) : NaN
}

// { latitude, longitude } as numbers in range, or { error }
export function parseCoords(latitude, longitude) {
  const lat = toNumber(latitude)
  const lng = toNumber(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { error: 'أدخل خط العرض وخط الطول أرقاماً، أو استخدم موقعك الحالي' }
  if (lat < -90 || lat > 90) return { error: 'خط العرض يجب أن يكون بين -90 و 90' }
  if (lng < -180 || lng > 180) return { error: 'خط الطول يجب أن يكون بين -180 و 180' }
  return { latitude: lat, longitude: lng }
}

// Asks the browser for the position; only ever called from a button press
export function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('المتصفح لا يدعم تحديد الموقع الجغرافي'))
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }),
      () => reject(new Error('تعذر تحديد موقعك تلقائياً. أدخل الإحداثيات يدوياً')),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  })
}
