// View models for the chat DTOs (ChatConversationDto, ChatMessageDto) and input checks.
import { safeUrl } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'

export const MESSAGES_PAGE_SIZE = 50
export const MAX_MESSAGE_LENGTH = 4000

// POST /chat/conversations takes { userId: uuid }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isUuid = value => UUID.test(String(value ?? '').trim())

export const conversationId = c => pick(c, 'conversationId', 'id')

export function conversationView(c) {
  const other = pick(c, 'other') || {}
  return {
    id: String(conversationId(c) ?? ''),
    title: pick(other, 'displayName', 'name') || 'محادثة',
    avatarUrl: safeUrl(pick(other, 'avatarUrl')),
    preview: pick(c, 'lastMessageBody', 'lastMessage') || '',
    updatedAt: pick(c, 'lastMessageAt', 'createdAt'),
    unread: Number(pick(c, 'unreadCount') || 0),
  }
}

export function messageView(m, meId) {
  const senderId = pick(m, 'senderId')
  const isMine = pick(m, 'isMine')
  return {
    id: String(pick(m, 'messageId', 'id') ?? ''),
    body: pick(m, 'body') || '',
    sentAt: pick(m, 'sentAt', 'createdAt'),
    mine: typeof isMine === 'boolean' ? isMine : !!senderId && String(senderId) === String(meId ?? ''),
  }
}
