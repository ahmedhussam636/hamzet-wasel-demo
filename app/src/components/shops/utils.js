// View models for ShopSummaryDto, ShopDetailDto and ProductDto (also used by the shop dashboard)
import { safeUrl } from '@/lib/api/client'
import { items, pick } from '@/lib/api/normalize'

export const SHOPS_PAGE_SIZE = 12

export const shopId = s => pick(s, 'organizationId', 'id', 'shopId')

export function shopView(s) {
  const ownerUserId = pick(s, 'ownerUserId', 'userId')
  return {
    id: String(shopId(s) ?? ''),
    name: pick(s, 'name') || 'متجر',
    field: pick(s, 'field') || '',
    description: pick(s, 'description') || '',
    location: [pick(s, 'governorate'), pick(s, 'city')].filter(Boolean).join('، '),
    website: safeUrl(pick(s, 'website')),
    contact: pick(s, 'contactInformation') || '',
    logoUrl: safeUrl(pick(s, 'logoUrl')),
    productsCount: pick(s, 'productsCount'),
    // Not in ShopDetailDto today; the chat button only shows if the backend starts sending it
    ownerUserId: ownerUserId ? String(ownerUserId) : '',
    products: items(pick(s, 'products') || []).map(productView),
  }
}

export function productView(p) {
  const price = pick(p, 'price')
  return {
    id: String(pick(p, 'productId', 'id') ?? ''),
    name: pick(p, 'name') || 'منتج',
    description: pick(p, 'description') || '',
    price: price === undefined || price === null || Number.isNaN(Number(price)) ? null : Number(price),
    available: pick(p, 'available') !== false,
  }
}

export const formatPrice = price => `${Number(price).toLocaleString('ar-EG')} ج.م`
