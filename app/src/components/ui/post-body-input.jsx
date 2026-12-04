import { useEffect, useMemo, useState } from 'react'
import { MentionInput } from '@/components/arc/mention-input/mention-input'
import { feed as feedApi } from '@/lib/api/endpoints'
import { items, pick } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

// Post text with @mentions and #hashtags, on the uiarc MentionInput.
// Mentions are inserted as plain "@name" / "#tag" text, so the post body the API
// receives is still a plain string (and PostCard already highlights #tags).

// Tags people in this community post about, offered before anyone has used them
const SEED_TAGS = [
  'وظائف', 'إتاحة', 'تطوع', 'لغة_الإشارة', 'دمج', 'تدريب', 'فرصة_عمل', 'كراسي_متحركة',
  'مكفوفين', 'صم', 'توظيف_دامج', 'حقوق', 'تعليم', 'نصائح', 'مساعدة',
]
const TAG_RE = /#([\p{L}\p{N}_]+)/gu

// One shared request per session for follow suggestions
let suggestionsPromise = null
function loadSuggestions() {
  suggestionsPromise ??= feedApi.followSuggestions(20)
    .then(res => items(res).map(s => ({
      id: String(pick(s, 'userId', 'organizationId', 'id', 'targetId') ?? ''),
      name: pick(s, 'name', 'displayName') || '',
      role: [pick(s, 'field'), pick(s, 'city')].filter(Boolean).join('، ') || undefined,
      avatar: pick(s, 'avatarUrl', 'logoUrl', 'avatar') || undefined,
    })).filter(p => p.id && p.name))
    .catch(() => { suggestionsPromise = null; return [] })
  return suggestionsPromise
}

// People and tags to suggest: follow suggestions plus the authors and tags of the posts on screen
export function useMentionSources(posts = []) {
  const { me } = useStore()
  const [suggested, setSuggested] = useState([])
  useEffect(() => {
    let alive = true
    loadSuggestions().then(list => { if (alive) setSuggested(list) })
    return () => { alive = false }
  }, [])

  return useMemo(() => {
    const people = new Map()
    for (const p of suggested) people.set(p.id, p)
    for (const post of posts) {
      const id = post.authorId != null ? String(post.authorId) : ''
      if (!id || id === String(me?.id) || !post.authorName || people.has(id)) continue
      people.set(id, { id, name: post.authorName, avatar: post.authorAvatar || undefined })
    }

    const counts = new Map()
    for (const post of posts) {
      for (const [, tag] of String(post.body || '').matchAll(TAG_RE)) counts.set(tag, (counts.get(tag) || 0) + 1)
    }
    for (const tag of SEED_TAGS) if (!counts.has(tag)) counts.set(tag, 0)
    const channels = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([tag, n]) => ({ id: tag, name: tag, description: n ? `في ${n} ${n === 1 ? 'منشور' : 'منشورات'}` : undefined }))

    return { people: [...people.values()], channels }
  }, [suggested, posts, me?.id])
}

const EMPTY = { text: '', mentions: [] }

export function PostBodyInput({ id, value, onChange, people, channels, placeholder, minRows = 3, maxRows = 10, disabled, className, ...aria }) {
  const [structured, setStructured] = useState(() => (value ? { text: value, mentions: [] } : EMPTY))
  // The composer clears the body after posting; follow it
  const synced = structured.text === value ? structured : { text: value || '', mentions: [] }
  if (synced !== structured) setStructured(synced)

  return (
    <MentionInput
      id={id}
      value={synced}
      onChange={next => { setStructured(next); onChange?.(next.text) }}
      people={people}
      channels={channels}
      placeholder={placeholder}
      minRows={minRows}
      maxRows={maxRows}
      disabled={disabled}
      aria-label={aria['aria-label']}
      aria-describedby={aria['aria-describedby']}
      className={cn('w-full', className)}
    />
  )
}
