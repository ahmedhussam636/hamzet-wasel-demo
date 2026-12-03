import { pick } from '@/lib/api/normalize'

// NotificationDto → view model
export function notificationView(n) {
  return {
    id: String(pick(n, 'id', 'notificationId') ?? ''),
    title: pick(n, 'titleAr', 'title') || 'إشعار جديد',
    body: pick(n, 'bodyAr', 'body', 'message') || '',
    createdAt: pick(n, 'createdAt'),
    isRead: pick(n, 'isRead') === true || !!pick(n, 'readAt'),
  }
}
