// Readers for directory DTOs: the API mixes camelCase DTOs and snake_case "contract" fields
import { useEffect, useState } from 'react'
import { items as listOf, pick, prettyDate } from '@/lib/api/normalize'

export const labelClass = 'text-[14px] font-medium text-[#172B2C]'

export function normItem(it) {
  return {
    id: String(pick(it, 'itemId', 'item_id', 'id') ?? ''),
    orgId: String(pick(it, 'organizationId', 'organization_id') ?? ''),
    orgName: pick(it, 'organizationName', 'organization_name') || 'جمعية',
    type: pick(it, 'itemType', 'item_type', 'type') || 'service',
    title: pick(it, 'title') || '',
    description: pick(it, 'description') || '',
    startsAt: prettyDate(pick(it, 'startsAt', 'starts_at')),
    status: pick(it, 'publicationStatus', 'publication_status', 'status') || '',
    inquiriesCount: Number(pick(it, 'inquiriesCount', 'inquiries_count') ?? 0),
  }
}

export function normMessage(m, i, meId) {
  const senderId = String(pick(m, 'senderId', 'sender_id') ?? '')
  return {
    id: String(pick(m, 'messageId', 'message_id', 'id') ?? `m${i}`),
    mine: m?.isMine === true || (!!meId && senderId === String(meId)),
    senderName: pick(m, 'senderName', 'sender_name') || '',
    body: pick(m, 'body', 'text') || '',
    sentAt: pick(m, 'sentAt', 'sent_at', 'createdAt'),
  }
}

export function normInquiry(inq, meId) {
  const status = String(pick(inq, 'status') || 'open').toLowerCase()
  return {
    id: String(pick(inq, 'inquiryId', 'inquiry_id', 'id') ?? ''),
    itemTitle: pick(inq, 'itemTitle', 'item_title') || '',
    orgName: pick(inq, 'organizationName', 'organization_name') || 'الجمعية',
    senderName: pick(inq, 'senderName', 'sender_name') || 'السائل',
    subject: pick(inq, 'subject') || 'استفسار',
    replied: status === 'replied' || status === 'answered' || status === 'closed',
    messages: listOf(pick(inq, 'messages')).map((m, i) => normMessage(m, i, meId)),
  }
}

export function normOrg(o, me) {
  return {
    name: pick(o, 'name', 'organizationName') || me?.display_name || 'ملف الجمعية',
    approvalStatus: String(pick(o, 'approvalStatus', 'approval_status') || (me?.account_status === 'active' ? 'approved' : 'pending')).toLowerCase(),
    city: pick(o, 'city') || '',
    field: pick(o, 'field') || '',
    description: pick(o, 'description') || '',
  }
}

// Items grouped by the association that published them, in first-seen order
export function groupByOrg(list) {
  const groups = new Map()
  list.forEach(it => {
    const key = it.orgId || it.orgName
    if (!groups.has(key)) groups.set(key, { id: key, name: it.orgName, items: [] })
    groups.get(key).items.push(it)
  })
  return [...groups.values()]
}

// Replace one record in a list response (array or paged), matched by the id reader
export const replaceIn = (data, next, idOf) => {
  const list = listOf(data)
  const id = idOf(next)
  return list.some(x => idOf(x) === id) ? list.map(x => (idOf(x) === id ? next : x)) : [next, ...list]
}
export const inquiryId = x => String(pick(x, 'inquiryId', 'inquiry_id', 'id') ?? '')

export function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

// yyyy-mm-dd from a date input → ISO date-time for starts_at
export const dayToIso = day => (day ? new Date(`${day}T09:00:00`).toISOString() : undefined)
